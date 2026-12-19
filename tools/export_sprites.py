#!/usr/bin/env python3
"""
Export the game's vector SWF sprites to PNG for the HTML5 (PixiJS) client.

For every item in the game config, assets/buildingsprites/<img_name>.swf holds a
class sprite named <img_name>. This tool uses the free JPEXS Free Flash
Decompiler (FFDec, needs Java) to render each frame of that sprite to a PNG and
works out where the sprite's origin (registration point) lies inside the PNG, so
the client can place it exactly where Flash did.

Output (default client/assets/sprites/):
    <img_name>/1.png, 2.png, ...      one PNG per frame of the class sprite
    manifest.json                     {img_name: {frames, w, h, ax, ay}}
                                      ax/ay = origin position inside the PNG, in pixels

Usage:
    python tools/export_sprites.py --ffdec /path/to/ffdec.jar --initial
    python tools/export_sprites.py --ffdec /path/to/ffdec.jar --names casa1,arbol1
    python tools/export_sprites.py --ffdec /path/to/ffdec.jar --all --workers 4

Get FFDec from https://github.com/jindrapetrik/jpexs-decompiler/releases
(the ffdec_*.zip contains ffdec.jar). Exporting every sprite takes a while;
re-running skips sprites that are already exported.
"""
import argparse
import json
import math
import os
import re
import shutil
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRITES_SRC = os.path.join(ROOT, "assets", "buildingsprites")
CONFIG = os.path.join(ROOT, "config", "game_config_20120826.json")
INITIAL = os.path.join(ROOT, "villages", "initial.json")

TWIPS = 20.0


def run_ffdec(ffdec, args, timeout=3000):
    # Official FFDec release ZIPs include the launcher JAR and dependency JARs.
    # Running only the launcher with -jar omits those dependencies (for example
    # com.jpexs.decompiler.flash.helpers.Freed), so use the full distribution
    # classpath when --ffdec points to an extracted release directory.
    if os.path.isdir(ffdec):
        classpath = os.pathsep.join([
            os.path.join(ffdec, "*"),
            os.path.join(ffdec, "lib", "*"),
        ])
        cmd = ["java", "-Djava.awt.headless=true", "-cp", classpath,
               "com.jpexs.decompiler.flash.gui.Main"] + args
    else:
        # Keep support for existing local setups that provide a standalone JAR.
        cmd = ["java", "-Djava.awt.headless=true", "-jar", ffdec] + args
    return subprocess.run(cmd, capture_output=True, text=True, timeout=timeout)


# ---------------------------------------------------------------------------
# Origin of a sprite, from the SWF's XML dump
# ---------------------------------------------------------------------------

def _matrix(node):
    """Returns (a, b, c, d, tx, ty) of a PlaceObject's matrix, in pixels."""
    m = node.find("matrix")
    if m is None:
        return (1, 0, 0, 1, 0, 0)
    has_scale = m.get("hasScale") == "true"
    has_rot = m.get("hasRotate") == "true"
    a = float(m.get("scaleX")) if has_scale else 1.0
    d = float(m.get("scaleY")) if has_scale else 1.0
    b = float(m.get("rotateSkew0")) if has_rot else 0.0
    c = float(m.get("rotateSkew1")) if has_rot else 0.0
    return (a, b, c, d, float(m.get("translateX")) / TWIPS, float(m.get("translateY")) / TWIPS)


def _compose(outer, inner):
    """Matrix that applies `inner` first, then `outer`."""
    a1, b1, c1, d1, tx1, ty1 = outer
    a2, b2, c2, d2, tx2, ty2 = inner
    return (a1 * a2 + c1 * b2, b1 * a2 + d1 * b2,
            a1 * c2 + c1 * d2, b1 * c2 + d1 * d2,
            a1 * tx2 + c1 * ty2 + tx1, b1 * tx2 + d1 * ty2 + ty1)


def _union(bounds, rect):
    if rect is None:
        return bounds
    if bounds is None:
        return rect
    return (min(bounds[0], rect[0]), min(bounds[1], rect[1]),
            max(bounds[2], rect[2]), max(bounds[3], rect[3]))


def sprite_bounds(root, class_name, frame=1):
    """Bounds (xmin, ymin, xmax, ymax) in pixels of one frame of a class sprite."""
    tags = root.find("tags")
    shapes, sprites, symbols = {}, {}, {}
    for t in tags:
        ty = t.get("type", "")
        if ty.startswith("DefineShape"):
            r = t.find("shapeBounds")
            shapes[t.get("shapeId")] = (float(r.get("Xmin")) / TWIPS, float(r.get("Ymin")) / TWIPS,
                                        float(r.get("Xmax")) / TWIPS, float(r.get("Ymax")) / TWIPS)
        elif ty == "DefineSpriteTag":
            sprites[t.get("spriteId")] = t
        elif ty == "SymbolClassTag":
            ids = [i.text for i in t.find("tags")]
            names = [i.text for i in t.find("names")]
            symbols.update(zip(names, ids))

    def frame_items(sprite, frame_no):
        """Display list (depth -> (characterId, matrix)) at the given frame."""
        display = {}
        current = 1
        for item in sprite.find("subTags"):
            ty = item.get("type", "")
            if ty.startswith("PlaceObject"):
                depth = item.get("depth")
                if item.get("placeFlagHasCharacter") == "true":
                    display[depth] = (item.get("characterId"), _matrix(item))
                elif item.get("placeFlagMove") == "true" and depth in display:
                    char, old = display[depth]
                    display[depth] = (char, _matrix(item) if item.get("placeFlagHasMatrix") == "true" else old)
            elif ty == "RemoveObject2Tag" or ty == "RemoveObjectTag":
                display.pop(item.get("depth"), None)
            elif ty == "ShowFrameTag":
                if current >= frame_no:
                    break
                current += 1
        return display

    def char_bounds(char_id, matrix, frame_no, depth=0):
        if depth > 12:
            return None
        if char_id in shapes:
            x0, y0, x1, y1 = shapes[char_id]
            a, b, c, d, tx, ty = matrix
            pts = [(a * x + c * y + tx, b * x + d * y + ty) for x in (x0, x1) for y in (y0, y1)]
            return (min(p[0] for p in pts), min(p[1] for p in pts),
                    max(p[0] for p in pts), max(p[1] for p in pts))
        if char_id in sprites:
            bounds = None
            for child, m in frame_items(sprites[char_id], frame_no).values():
                bounds = _union(bounds, char_bounds(child, _compose(matrix, m), 1, depth + 1))
            return bounds
        return None

    sid = symbols.get(class_name)
    if sid is None:
        return None
    return char_bounds(sid, (1, 0, 0, 1, 0, 0), frame)


# ---------------------------------------------------------------------------
# Export
# ---------------------------------------------------------------------------

def export_one(ffdec, name, out_dir, timeout=3000):
    src = os.path.join(SPRITES_SRC, name + ".swf")
    if not os.path.exists(src):
        return name, None, "no swf"
    final = os.path.join(out_dir, name)
    with tempfile.TemporaryDirectory(prefix="se_sprite_") as tmp:
        try:
            r = run_ffdec(ffdec, ["-selectclass", name, "-format", "sprite:png",
                                  "-export", "sprite", tmp, src], timeout=timeout)
        except subprocess.TimeoutExpired:
            return name, None, f"FFDec sprite export timed out after {timeout} seconds"
        class_dir = None
        for d in os.listdir(tmp) if os.path.isdir(tmp) else []:
            if d.endswith("_" + name):
                class_dir = os.path.join(tmp, d)
        if class_dir is None:
            output = (r.stderr or "") + (r.stdout or "")
            if "OutOfMemoryError" in output:
                return name, None, ("FFDec ran out of memory rendering the class sprite (FFDec bug, "
                                    "not fixed by a bigger heap or zoom; known for 2099_medieval_slayer)")
            return name, None, "class sprite not exported: " + output[-200:]
        frames = sorted((int(f[:-4]), f) for f in os.listdir(class_dir) if re.fullmatch(r"\d+\.png", f))
        if not frames:
            return name, None, "no frames"

        # Origin of the sprite inside the PNG: PNGs start at the top-left of the
        # sprite's content bounds, so the origin is at (-xmin, -ymin).
        xml_path = os.path.join(tmp, "swf.xml")
        ax = ay = None
        try:
            # Origin metadata is optional; do not let a slow XML dump block
            # an otherwise successful sprite export for another 15 minutes.
            run_ffdec(ffdec, ["-swf2xml", src, xml_path],
                      timeout=min(timeout, 120))
            bounds = sprite_bounds(ET.parse(xml_path).getroot(), name, 1)
            if bounds:
                ax, ay = -bounds[0], -bounds[1]
        except Exception:
            pass

        os.makedirs(final, exist_ok=True)
        for n, f in frames:
            shutil.copyfile(os.path.join(class_dir, f), os.path.join(final, f"{n}.png"))

    from PIL import Image
    w, h = Image.open(os.path.join(final, "1.png")).size
    entry = {"frames": len(frames), "w": w, "h": h}
    if ax is not None:
        entry["ax"] = round(ax, 2)
        entry["ay"] = round(ay, 2)
    return name, entry, None


def names_for_items(item_ids=None, only_initial=False, only_units=False):
    config = json.load(open(CONFIG, encoding="utf-8"))
    by_id = {int(i["id"]): i for i in config["items"]}
    if only_initial:
        village = json.load(open(INITIAL))
        wanted = {it[0] for m in village["maps"] for it in m["items"]}
        return sorted({by_id[i]["img_name"] for i in wanted if i in by_id})
    if only_units:
        return sorted({i["img_name"] for i in by_id.values()
                       if i.get("type") == "u" and i.get("img_name")})
    return sorted({i["img_name"] for i in by_id.values() if i.get("img_name")})


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True, help="path to ffdec.jar")
    ap.add_argument("--out", default=os.path.join(ROOT, "client", "assets", "sprites"))
    group = ap.add_mutually_exclusive_group(required=True)
    group.add_argument("--initial", action="store_true", help="only sprites used by the starting village")
    group.add_argument("--units", action="store_true", help="all unit sprites, including every exported animation frame")
    group.add_argument("--all", action="store_true", help="every sprite in the game config")
    group.add_argument("--names", help="comma separated img_names, e.g. casa1,arbol1")
    ap.add_argument("--workers", type=int, default=3)
    ap.add_argument("--timeout", type=int, default=3000,
                    help="maximum FFDec runtime per sprite in seconds (default: 3000; the biggest "
                         "dragons have ~150-frame timelines and need ~15 min on a busy 2-core machine)")
    ap.add_argument("--force", action="store_true", help="re-export sprites that already exist")
    args = ap.parse_args()

    if args.names:
        names = [n.strip() for n in args.names.split(",") if n.strip()]
    else:
        names = names_for_items(only_initial=args.initial, only_units=args.units)

    os.makedirs(args.out, exist_ok=True)
    manifest_path = os.path.join(args.out, "manifest.json")
    manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
    todo = [n for n in names if args.force or n not in manifest]
    print(f"{len(names)} sprites requested, {len(todo)} to export")

    failed = []
    def save_manifest():
        # Atomic replacement prevents an interrupted runner from leaving a
        # truncated manifest. Save after every completed sprite so progress
        # survives even if a later export fails or the job is cancelled.
        temp_path = manifest_path + ".tmp"
        with open(temp_path, "w", encoding="utf-8") as handle:
            json.dump(manifest, handle, indent=1, sort_keys=True)
            handle.write("\n")
        os.replace(temp_path, manifest_path)

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futures = {
            pool.submit(export_one, args.ffdec, name, args.out, args.timeout): name
            for name in todo
        }
        for i, fut in enumerate(as_completed(futures), 1):
            name = futures[fut]
            try:
                result_name, entry, err = fut.result()
                name = result_name
            except Exception as exc:
                entry = None
                err = f"unexpected exporter error: {type(exc).__name__}: {exc}"
            if entry:
                manifest[name] = entry
            else:
                failed.append((name, err))
            save_manifest()
            if i % 25 == 0 or i == len(todo):
                print(f"  {i}/{len(todo)}", flush=True) 
    print(f"Done: {len(todo) - len(failed)} exported, {len(failed)} failed.")
    for name, err in failed[:20]:
        print(f"  - {name}: {err}")
    if failed:
        print(f"ERROR: {len(failed)} sprite export(s) failed.", file=sys.stderr)
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
