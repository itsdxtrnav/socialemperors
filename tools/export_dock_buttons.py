#!/usr/bin/env python3
"""Export the original bottom-dock tool tiles and the ADD ALLY card.

The right-hand column of the original dock (GuiMC / Symbol1) is made of six
button sprites, and the friends strip has two arrow pairs. This writes them to
client/assets/ui/ as dock_*.png and adds their registration points to
client/assets/ui/manifest.json ("left"/"top" = where the trimmed PNG sits in
the 760x125 dock lane, derived from the instance position in Symbol1).

    python tools/export_dock_buttons.py --ffdec /path/to/ffdec.jar --swf-xml client.xml

--swf-xml is the output of `ffdec -swf2xml SocialEmpires0926bsec.swf client.xml`.
The existing files from export_ui.py are not touched.
"""
import argparse
import json
import os
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image
from export_sprites import sprite_bounds
from export_ui import frame_path, run_ffdec, SWF, OUT

# name -> (sprite id, frame, original instance name in Symbol1, x, y of its origin in the dock)
BUTTONS = {
    "dock_pointer": (30, 1, "normalMouse", 584.45, 14.45),
    "dock_build": (35, 1, "storeButton", 638.6, -3.5),
    "dock_darts": (78, 1, "gamesButton", 726.2, 30.6),
    "dock_square": (73, 1, "herramientaCuadrado", 588.5, 71.5),
    "dock_world": (49, 1, "achievementsButton", 647.0, 66.1),
    "dock_gift": (41, 1, "giftButton", 701.0, 68.1),
}
ADD_ALLY_ICON_BITMAP = 3948   # AddNeighborsIcon: "ADD ALLY" + silhouette, transparent
FRIEND_CARD = "friend_card.png"


def export_bitmap(ffdec, bitmap_id, out_dir):
    cmd = ["java", "-Djava.awt.headless=true", "-Xmx2g", "-jar", ffdec, "-onerror", "ignore",
           "-selectid", str(bitmap_id), "-export", "image", out_dir, SWF]
    subprocess.run(cmd, check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)
    for name in os.listdir(out_dir):
        if name.startswith(f"{bitmap_id}_"):
            return os.path.join(out_dir, name)


def button_bounds(root, sprite_id):
    """Bounds of a sprite that only holds a button: its up-state shapes (SimpleButton has no bounds of its own)."""
    tags = root.find("tags")
    shapes, buttons, sprites = {}, {}, {}
    for t in tags:
        ty = t.get("type", "")
        if ty.startswith("DefineShape"):
            r = t.find("shapeBounds")
            shapes[t.get("shapeId")] = tuple(float(r.get(k)) / 20 for k in ("Xmin", "Ymin", "Xmax", "Ymax"))
        elif ty == "DefineButton2Tag":
            buttons[t.get("buttonId")] = t
        elif ty == "DefineSpriteTag":
            sprites[t.get("spriteId")] = t
    out = None
    for item in sprites[str(sprite_id)].find("subTags"):
        if not item.get("type", "").startswith("PlaceObject") or item.get("characterId") not in buttons:
            continue
        for rec in buttons[item.get("characterId")].find("characters"):
            m = rec.find("placeMatrix")
            if rec.get("buttonStateUp") != "true" or rec.get("characterId") not in shapes:
                continue
            tx, ty_ = float(m.get("translateX")) / 20, float(m.get("translateY")) / 20
            x0, y0, x1, y1 = shapes[rec.get("characterId")]
            box = (x0 + tx, y0 + ty_, x1 + tx, y1 + ty_)
            out = box if out is None else (min(out[0], box[0]), min(out[1], box[1]), max(out[2], box[2]), max(out[3], box[3]))
    return out


def blank_card():
    """The original ally card with its baked text removed (rows copied from the clean middle)."""
    card = Image.open(os.path.join(OUT, FRIEND_CARD)).convert("RGBA")
    for y0, y1, src in ((3, 39, 41), (79, 116, 77)):
        row = card.crop((3, src, 85, src + 1))
        for y in range(y0, y1):
            card.paste(row, (3, y))
    return card


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True)
    ap.add_argument("--swf-xml", required=True)
    args = ap.parse_args()
    root = ET.parse(args.swf_xml).getroot()
    manifest_path = os.path.join(OUT, "manifest.json")
    manifest = json.load(open(manifest_path, encoding="utf-8"))
    with tempfile.TemporaryDirectory(prefix="se_dock_") as tmp:
        run_ffdec(args.ffdec, [b[0] for b in BUTTONS.values()], tmp)
        for name, (sid, frame, inst, x, y) in BUTTONS.items():
            src = frame_path(tmp, sid, frame)
            im = Image.open(src).convert("RGBA")
            b = button_bounds(root, sid) or sprite_bounds(root, f"#{sid}", frame)
            # FFDec pads the frame for filters (drop shadows, glows), so trim it and centre the visible
            # pixels on the middle of the button's shape bounds to recover the position in the dock.
            im = im.crop(im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox())
            im.save(os.path.join(OUT, name + ".png"), optimize=True)
            left = x + (b[0] + b[2]) / 2 - im.width / 2
            top = y + (b[1] + b[3]) / 2 - im.height / 2
            manifest["images"][name] = {"symbol_id": sid, "frame": frame, "instance": inst, "x": x, "y": y,
                                        "width": im.width, "height": im.height,
                                        "left": round(left, 2), "top": round(top, 2)}
        icon = Image.open(export_bitmap(args.ffdec, ADD_ALLY_ICON_BITMAP, tmp)).convert("RGBA")
    card = blank_card()
    card.alpha_composite(icon, ((card.width - icon.width) // 2, 8))
    card.save(os.path.join(OUT, "ally_add_card.png"), optimize=True)
    manifest["images"]["ally_add_card"] = {"width": card.width, "height": card.height,
                                           "note": "friend_card.png without its text plus AddNeighborsIcon"}
    with open(manifest_path, "w", encoding="utf-8") as out:
        json.dump(manifest, out, indent=2)
        out.write("\n")
    print("wrote", ", ".join(list(BUTTONS) + ["ally_add_card"]))


if __name__ == "__main__":
    main()
