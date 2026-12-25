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
    <img_name>/walk/<facing>/<n>.png  walk cycle per facing 1-5 (--walk, units only)
    manifest.json                     {img_name: {frames, w, h, ax, ay, walk: {facing: {frames, w, h, ax, ay}}}}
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

    sid = class_name[1:] if class_name.startswith("#") else symbols.get(class_name)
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
            xml_root = ET.parse(xml_path).getroot()
            bounds = sprite_bounds(xml_root, name, 1)
            if bounds:
                ax, ay = -bounds[0], -bounds[1]
            # Unit class sprites use 30 frames (six animation states x five
            # facings). Their directional idle frames can have distinct visible
            # bounds, so export an origin for every frame rather than assuming
            # frame 1's registration point applies to all five directions.
            if len(frames) == 30:
                frame_origins = {}
                for frame_no, _ in frames:
                    frame_bounds = sprite_bounds(xml_root, name, frame_no)
                    if frame_bounds:
                        frame_origins[str(frame_no)] = {
                            "ax": round(-frame_bounds[0], 2),
                            "ay": round(-frame_bounds[1], 2),
                        }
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
    if "frame_origins" in locals() and frame_origins:
        entry["frameOrigins"] = frame_origins
    return name, entry, None


def walk_children(root, class_name, label="ANDAR", labels_out=None):
    """Find the walk cycle of a unit sprite.

    A unit's class sprite has one frame per (animation, facing), numbered
    animation * 5 + facing. The idle frames are plain shapes, but the walk
    ("ANDAR" frame label) frames each hold a nested sprite with the actual
    walk cycle. Returns ({facing: (characterId, matrix)}, None) for facings
    1-5, or (None, reason) when the unit has no usable walk cycle.
    """
    tags = root.find("tags")
    sprites, symbols = {}, {}
    for t in tags:
        ty = t.get("type", "")
        if ty == "DefineSpriteTag":
            sprites[t.get("spriteId")] = t
        elif ty == "SymbolClassTag":
            symbols.update(zip([i.text for i in t.find("names")], [i.text for i in t.find("tags")]))
    cls = sprites.get(symbols.get(class_name))
    if cls is None:
        return None, "class sprite not found"

    display, frames, labels, frame_no = {}, {}, {}, 1
    for item in cls.find("subTags"):
        ty = item.get("type", "")
        if ty == "FrameLabelTag":
            labels.setdefault(item.get("name"), frame_no)
        elif ty.startswith("PlaceObject"):
            depth = item.get("depth")
            if item.get("placeFlagHasCharacter") == "true":
                display[depth] = (item.get("characterId"), _matrix(item))
            elif item.get("placeFlagMove") == "true" and depth in display:
                char, old = display[depth]
                display[depth] = (char, _matrix(item) if item.get("placeFlagHasMatrix") == "true" else old)
        elif ty in ("RemoveObject2Tag", "RemoveObjectTag"):
            display.pop(item.get("depth"), None)
        elif ty == "ShowFrameTag":
            frames[frame_no] = dict(display)
            frame_no += 1

    if labels_out is not None:
        labels_out.update(labels)
    # A few units name their walk differently (big dragons, colossi).
    names = ("ANDAR", "ANDAR CERCA", "Caminar", "andar") if label == "ANDAR" else (label,)
    start = next((labels[n] for n in names if n in labels), None)
    if start is None:
        return None, f"no {label} frame label"
    result = {}
    for facing in range(1, 6):
        shown = [(c, m) for c, m in frames.get(start + facing - 1, {}).values() if c in sprites and abs(m[0]) > 0.01 and abs(m[3]) > 0.01]
        if len(shown) != 1:
            return None, f"walk facing {facing} shows {len(shown)} nested sprites (expected 1)"
        char, m = shown[0]
        # Facings may be mirrored (scaleX < 0) and uniformly scaled; skew/rotation is unsupported.
        if m[3] <= 0 or abs(abs(m[0]) - m[3]) > 0.01 or abs(m[1]) > 0.01 or abs(m[2]) > 0.01:
            return None, f"walk facing {facing} is scaled or rotated"
        result[facing] = (char, m)
    return result, None


def canvas_origins(ffdec, ids, src, tmp, timeout):
    """{characterId: (x, y)}: where FFDec's canvas starts in each sprite's own space.

    Read from the SVG export: the canvas can be larger than the shape bounds (filter margins), so
    bounds computed from the XML misplaced some units, e.g. the Silver Paladin's attack."""
    svg_dir = os.path.join(tmp, "svg")
    run_ffdec(ffdec, ["-selectid", ",".join(ids), "-format", "sprite:svg", "-export", "sprite", svg_dir, src], timeout=timeout)
    origins = {}
    for d in os.listdir(svg_dir) if os.path.isdir(svg_dir) else []:
        m = re.match(r"DefineSprite_(\d+)(?:_|$)", d)
        first = os.path.join(svg_dir, d, "1.svg")
        if m and os.path.exists(first):
            with open(first, encoding="utf-8") as f:
                g = re.search(r'<g transform="matrix\([^,]+,[^,]+,[^,]+,[^,]+,\s*([-\d.]+),\s*([-\d.]+)\)', f.read(4000))
            if g:
                origins[m.group(1)] = (-float(g.group(1)), -float(g.group(2)))
    return origins


def export_walk(ffdec, name, out_dir, timeout=3000, max_px=100000, label="ANDAR", subdir="walk"):
    """Export the 5 walk cycles (one per facing) of a unit sprite.

    Only the nested walk sprites are exported (-selectid), which is much
    faster than the full class export. Frames are cropped to the visible
    area, which is shared by all frames of a facing so the feet never jitter.
    """
    from PIL import Image
    src = os.path.join(SPRITES_SRC, name + ".swf")
    if not os.path.exists(src):
        return name, None, "no swf"
    with tempfile.TemporaryDirectory(prefix="se_walk_") as tmp:
        xml_path = os.path.join(tmp, "swf.xml")
        try:
            run_ffdec(ffdec, ["-swf2xml", src, xml_path], timeout=min(timeout, 600))
            root = ET.parse(xml_path).getroot()
        except Exception as exc:
            return name, None, f"could not read SWF structure: {type(exc).__name__}"
        kids, reason = walk_children(root, name, label)
        if not kids:
            return name, None, reason
        ids = sorted({c for c, _ in kids.values()}, key=int)
        png_dir = os.path.join(tmp, "png")
        try:
            r = run_ffdec(ffdec, ["-selectid", ",".join(ids), "-format", "sprite:png",
                                  "-export", "sprite", png_dir, src], timeout=timeout)
        except subprocess.TimeoutExpired:
            return name, None, f"FFDec walk export timed out after {timeout} seconds"
        by_id = {}
        for d in os.listdir(png_dir) if os.path.isdir(png_dir) else []:
            m = re.match(r"DefineSprite_(\d+)(?:_|$)", d)
            if m:
                by_id[m.group(1)] = os.path.join(png_dir, d)

        origins = canvas_origins(ffdec, ids, src, tmp, timeout)
        staged = {}
        for facing, (char, matrix) in kids.items():
            folder = by_id.get(char)
            if folder is None:
                output = (r.stderr or "") + (r.stdout or "")
                why = "FFDec ran out of memory" if "OutOfMemoryError" in output else "walk frames not exported"
                return name, None, f"{why} (facing {facing})"
            files = sorted((int(f[:-4]), f) for f in os.listdir(folder) if re.fullmatch(r"\d+\.png", f))
            if not files:
                return name, None, f"no walk frames (facing {facing})"
            if char not in origins:
                return name, None, f"no canvas origin for walk facing {facing}"
            left, top = origins[char]   # the PNG's top-left corner in the nested sprite's own space
            with Image.open(os.path.join(folder, files[0][1])) as first:
                right = left + first.width
            flip = matrix[0] < 0
            s = matrix[3]
            # Origin inside the PNG. A mirrored placement flips the PNG, so its
            # left edge then lies at class-space x = tx - xmax.
            ax = (s * right - matrix[4]) if flip else -(matrix[4] + s * left)
            ay = -(matrix[5] + s * top)
            images = [Image.open(os.path.join(folder, f)).convert("RGBA") for _, f in files]
            if abs(s - 1) > 0.01:
                images = [im.resize((max(1, round(im.width * s)), max(1, round(im.height * s))), Image.LANCZOS)
                          for im in images]
            if flip:
                images = [im.transpose(Image.FLIP_LEFT_RIGHT) for im in images]
            box = None
            for im in images:
                b = im.getchannel("A").getbbox()
                if b:
                    box = b if box is None else (min(box[0], b[0]), min(box[1], b[1]),
                                                 max(box[2], b[2]), max(box[3], b[3]))
            if box is None:
                return name, None, f"walk facing {facing} is empty"
            w, h = box[2] - box[0], box[3] - box[1]
            images = [im.crop(box) for im in images]
            # Oversized cycles are stored smaller; "res" (image pixels per game pixel) lets the
            # client draw them at full size. ax/ay/w/h stay in game pixels.
            res = 1
            if w * h > max_px:
                res = round((max_px / (w * h)) ** 0.5, 4)
                size = (max(1, round(w * res)), max(1, round(h * res)))
                images = [im.resize(size, Image.LANCZOS) for im in images]
            staged[facing] = (images, round(ax - box[0], 2), round(ay - box[1], 2), w, h, res)

        walk = {}
        final = os.path.join(out_dir, name, subdir)
        shutil.rmtree(final, ignore_errors=True)
        for facing, (images, ax, ay, w, h, res) in staged.items():
            os.makedirs(os.path.join(final, str(facing)), exist_ok=True)
            for n, im in enumerate(images, 1):
                # 256-colour palette PNG: visually the same for this art, ~2.5x smaller,
                # which matters with ~500 units x 5 facings x ~12 frames in git.
                im.quantize(256, method=Image.FASTOCTREE).save(
                    os.path.join(final, str(facing), f"{n}.png"), optimize=True)
            walk[str(facing)] = {"frames": len(images), "w": w, "h": h, "ax": ax, "ay": ay}
            if res != 1:
                walk[str(facing)]["res"] = res
    return name, walk, None


# Frame labels of a unit's class sprite (Spanish names in the original). QUIETO is the idle pose
# that is already exported as plain frames; ANDAR is exported by --walk.
ANIM_LABELS = {"ATAQUE": "attack", "MUERTE": "death", "PICAR": "pick", "APAGANDO": "extinguish"}


def export_anims(ffdec, name, out_dir, timeout=3000, max_px=100000, only_labels=None):
    """Export every other animation of a unit (attack, death, pick/chop/mine, extinguish...).

    One folder per animation: <name>/anim/<label>/<facing>/<n>.png. Returns ({LABEL: {facing: {...}}}, None).
    Animations a unit does not have are skipped; an empty result is not an error.
    """
    src = os.path.join(SPRITES_SRC, name + ".swf")
    if not os.path.exists(src):
        return name, None, "no swf"
    with tempfile.TemporaryDirectory(prefix="se_lbl_") as tmp:
        xml_path = os.path.join(tmp, "swf.xml")
        try:
            run_ffdec(ffdec, ["-swf2xml", src, xml_path], timeout=min(timeout, 600))
            root = ET.parse(xml_path).getroot()
        except Exception as exc:
            return name, None, f"could not read SWF structure: {type(exc).__name__}"
        labels = {}
        walk_children(root, name, "ANDAR", labels)
    result, problems = {}, []
    for label in labels:
        if label in ("QUIETO", "ANDAR") or (only_labels and label not in only_labels):
            continue
        _, anim, err = export_walk(ffdec, name, out_dir, timeout, max_px, label, os.path.join("anim", label))
        if anim:
            result[label] = anim
        else:
            problems.append(f"{label}: {err}")
    if not result and problems:
        return name, None, "; ".join(problems)
    return name, result, None


# The 20x20-tile land blocks (items 1000-1006) have 4-20 frames of 2160x1080 px each, so they are
# not exported as sprites: tools/build_terrain.py turns the two frames the game uses into WebP
# textures in client/assets/terrain/. Export them explicitly with --names if you need them.
LAND_SPRITES = {"terreno", "terrenodesierto", "terrenohielo", "terrenomar2", "terrenomineral",
                "terrenonubes", "terrenoselva"}


def names_for_items(item_ids=None, only_initial=False, only_units=False):
    return sorted(n for n in _all_names(item_ids, only_initial, only_units) if n not in LAND_SPRITES)


def _all_names(item_ids=None, only_initial=False, only_units=False):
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
    ap.add_argument("--walk", action="store_true",
                    help="export the walk cycles (5 facings) of units that are already in the manifest, "
                         "instead of the idle frames; use with --units or --names")
    ap.add_argument("--anims", action="store_true",
                    help="export every other animation (attack, death, pick, extinguish...) of units already in the "
                         "manifest into <name>/anim/<LABEL>/<facing>/<n>.png; use with --units or --names")
    ap.add_argument("--walk-max-px", type=int, default=100000,
                    help="store walk cycles whose cropped frames exceed this many pixels scaled down to it (default: 100000, about 316x316; full-size big cycles cost several MB per unit)")
    ap.add_argument("--anim-labels", help="with --anims: only these labels, comma separated, e.g. ATAQUE,MUERTE (much faster)")
    args = ap.parse_args()
    only_labels = set(args.anim_labels.split(",")) if args.anim_labels else None

    if args.names:
        names = [n.strip() for n in args.names.split(",") if n.strip()]
    else:
        names = names_for_items(only_initial=args.initial, only_units=args.units)

    os.makedirs(args.out, exist_ok=True)
    manifest_path = os.path.join(args.out, "manifest.json")
    manifest = json.load(open(manifest_path)) if os.path.exists(manifest_path) else {}
    if args.anims:
        todo = [n for n in names if n in manifest and "walk" in manifest[n] and (args.force or "anims" not in manifest[n])]
    elif args.walk:
        todo = [n for n in names if n in manifest and (args.force or "walk" not in manifest[n])]
    else:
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
        def submit(name):
            if args.anims:
                return pool.submit(export_anims, args.ffdec, name, args.out, args.timeout, args.walk_max_px, only_labels)
            if args.walk:
                return pool.submit(export_walk, args.ffdec, name, args.out, args.timeout, args.walk_max_px)
            return pool.submit(export_one, args.ffdec, name, args.out, args.timeout)

        futures = {
            submit(name): name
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
            if entry is not None and args.anims:
                # A targeted --anim-labels export must merge into the manifest;
                # replacing the whole map would silently discard the villager's
                # other original actions (attack, death, extinguish).
                if only_labels:
                    existing = manifest[name].setdefault("anims", {})
                    existing.update(entry)
                else:
                    manifest[name]["anims"] = {**manifest[name].get("anims", {}), **entry}
            elif entry and args.walk:
                # The exporter discovers frame bounds but not the idle/rest frame.
                # Keep the source-derived rest index for each facing.
                previous = manifest[name].get("walk", {})
                for facing, values in entry.items():
                    rest = previous.get(facing, {}).get("rest")
                    if rest is not None:
                        values["rest"] = rest
                manifest[name]["walk"] = entry
            elif entry:
                # A re-export of the idle frames must not drop walk cycles / animations exported earlier.
                for keep in ("walk", "anims"):
                    if keep in manifest.get(name, {}):
                        entry[keep] = manifest[name][keep]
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
