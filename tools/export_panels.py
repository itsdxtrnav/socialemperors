#!/usr/bin/env python3
"""Export clean pieces of the original selection panel (EP_*_MC) for the HTML5 client.

The panel movieclips in the client SWF contain baked placeholder text ("NOMBRE DE UNIDAD", "XXXX",
"XXX/XXX"), hover-only tooltip bubbles that cover the buttons, and a grey portrait placeholder. This script
removes those children from a copy of the SWF XML, rebuilds a SWF with FFDec (-xml2swf), exports the panels
and writes, under client/assets/ui/panels/:

  art_<panel>.png          frame and fixed decoration of each panel (no text, no buttons)
  btn_move/flip/store/upgrade.png, icon_*.png, hp_bar.png
  layout.json              where everything goes, in the panel's own coordinates (px), taken from the SWF

    ffdec -swf2xml assets/flash/SocialEmpires0926bsec.swf client.xml
    python tools/export_panels.py --ffdec /path/to/ffdec.jar --swf-xml client.xml
"""
import argparse
import json
import os
import subprocess
import tempfile
import xml.etree.ElementTree as ET

import numpy as np
from PIL import Image
from scipy import ndimage as ndi
from export_ui import SWF, OUT as UI_OUT
from export_sprites import sprite_bounds

OUT = os.path.join(UI_OUT, "panels")
PANELS = {"house": 3514, "farm": 3528, "townhall": 3559, "barracks": 3593, "nest": 3594}
TEXT_AND_POPUPS = {"tip", "upgradeinfo", "menu", "mcBuyWithCash", "mcImageSelected", "mcVida", "txNombre", "mcAttack",
                   "mcDefense", "mcRange", "mcPop", "barraTiempo", "btHurryup", "txCapacity", "earns", "iconResources",
                   "iconResourcesFood", "txNombreUnidad", "cost", "costText", "costFood"}
BUTTONS = {"btMove", "btSell", "btPutInStorage", "btFlip"}
STAT_ICONS = {"attack": 1478, "interval": 1502, "range": 1506, "pop": 3512, "speed": 3487}   # icon + baked "XXXX"; only the icon is kept
HP_BAR = 3443
LAYOUT_NAMES = {"txNombre", "mcAttack", "mcDefense", "mcRange", "mcPop", "mcVida", "mcImageSelected", "txNombreUnidad",
                "mcImageTrainable", "cost", "costFood", "costText", "iconResources", "iconResourcesFood", "txCapacity",
                "earns", "mcContained", "btMove", "btFlip", "btPutInStorage", "btSell", "btHurryup", "barraTiempo", "btnAbrir"}


def ffdec(jar, args):
    subprocess.run(["java", "-Djava.awt.headless=true", "-Xmx4g", "-jar", jar] + args, check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=1500)


def export_sprites(jar, swf, ids, out):
    ffdec(jar, ["-onerror", "ignore", "-selectid", ",".join(map(str, ids)), "-format", "sprite:png", "-export", "sprite", out, swf])


def frame1(out, sid):
    for name in os.listdir(out):
        if name.startswith(f"DefineSprite_{sid}_") or name == f"DefineSprite_{sid}":
            return Image.open(os.path.join(out, name, "1.png")).convert("RGBA")


def strip(tree_root, drop):
    n = 0
    for tag in tree_root.find("tags"):
        if tag.get("type") == "DefineSpriteTag" and tag.get("spriteId") in {str(i) for i in PANELS.values()}:
            sub = tag.find("subTags")
            for it in list(sub):
                if it.get("type", "").startswith("PlaceObject") and it.get("name") in drop:
                    sub.remove(it)
                    n += 1
    return n


def greenify_bar(bar):
    """The exported bar has the red "lost life" layer (barraRoja) on top at full width.
    In the original that layer is shrunk to (1 - life/maxLife) of the bar, over a green (#009933) base.
    Paint the red pixels green; the client draws the red part itself (see .bp-hp-lost in style.css)."""
    arr = np.array(bar.convert("RGBA"))
    red = (arr[..., 0] > 120) & (arr[..., 1] < 40) & (arr[..., 3] > 200)
    shade = arr[..., 0][red] / 204.0
    arr[..., 0][red] = 0
    arr[..., 1][red] = (153 * shade).astype(np.uint8)
    arr[..., 2][red] = (51 * shade).astype(np.uint8)
    return Image.fromarray(arr)


def child_positions(root):
    """name -> (x, y) of every named child of each panel, in px."""
    res = {}
    for tag in root.find("tags"):
        if tag.get("type") == "DefineSpriteTag" and tag.get("spriteId") in {str(i) for i in PANELS.values()}:
            pos = {}
            for it in tag.find("subTags"):
                if it.get("type", "").startswith("PlaceObject") and it.get("name") in LAYOUT_NAMES:
                    m = it.find("matrix")
                    pos[it.get("name")] = [round(float(m.get("translateX")) / 20, 2), round(float(m.get("translateY")) / 20, 2)]
            res[tag.get("spriteId")] = pos
    return res


def trim(im, thr=8):
    box = im.getchannel("A").point(lambda a: 255 if a > thr else 0).getbbox()
    return im.crop(box), box


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True)
    ap.add_argument("--swf-xml", required=True)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    tree = ET.parse(args.swf_xml)
    root = tree.getroot()
    positions = child_positions(root)
    layout = {"panels": {}, "buttons": {}, "icons": {}}
    with tempfile.TemporaryDirectory(prefix="se_panels_") as tmp:
        swf_a, swf_b = os.path.join(tmp, "with_buttons.swf"), os.path.join(tmp, "no_buttons.swf")
        # A: panels keep their buttons (only the house panel is used, to cut the buttons out)
        strip(root, TEXT_AND_POPUPS)
        tree.write(os.path.join(tmp, "a.xml"), encoding="utf-8", xml_declaration=True)
        ffdec(args.ffdec, ["-xml2swf", os.path.join(tmp, "a.xml"), swf_a])
        # B: panels without buttons (the frame and fixed decoration)
        strip(root, BUTTONS)
        tree.write(os.path.join(tmp, "b.xml"), encoding="utf-8", xml_declaration=True)
        ffdec(args.ffdec, ["-xml2swf", os.path.join(tmp, "b.xml"), swf_b])
        a_dir, b_dir, c_dir = (os.path.join(tmp, d) for d in ("a", "b", "c"))
        export_sprites(args.ffdec, swf_a, [PANELS["house"]], a_dir)
        export_sprites(args.ffdec, swf_b, list(PANELS.values()), b_dir)
        export_sprites(args.ffdec, SWF, list(STAT_ICONS.values()) + [HP_BAR], c_dir)
        bounds_root = root  # the stripped tree is fine for bounds: remaining children keep their positions

        def origin(sid, im):
            """Panel-space position of the exported PNG's top-left pixel (FFDec pads 5 px and trims to 3)."""
            b = sprite_bounds(bounds_root, f"#{sid}", 1)
            box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
            return (b[0] - box[0], b[1] - box[1])

        for name, sid in PANELS.items():
            im = frame1(b_dir, sid)
            ox, oy = origin(sid, im) if name != "nest" else (0, 16)
            im.save(os.path.join(OUT, f"art_{name}.png"), optimize=True)
            layout["panels"][name] = {"art": f"art_{name}.png", "left": round(ox, 2), "top": round(oy, 2),
                                      "parts": positions[str(sid)], "size": [im.width, im.height]}
        # buttons: cut the four button images out of the house panel (right-hand side)
        house = frame1(a_dir, PANELS["house"])
        ox, oy = origin(PANELS["house"], frame1(b_dir, PANELS["house"]))
        # The four buttons sit in a 2x2 grid with touching shadows: split the cluster at its midlines.
        alpha = np.array(house)[:, :, 3] > 8
        alpha[:, :425] = False
        ys, xs = np.nonzero(alpha)
        x0, y0, x1, y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        mx, my = (x0 + x1) // 2, (y0 + y1) // 2
        cells = {"move": (x0, y0, mx, my), "flip": (mx, y0, x1, my), "store": (x0, my, mx, y1), "upgrade": (mx, my, x1, y1)}
        for key, cell in cells.items():
            part, tb = trim(house.crop(cell), 40)
            # drop the neighbouring button's shadow that crosses the cut: keep only the largest piece
            mask = np.array(part)[:, :, 3] > 40
            lab, n = ndi.label(mask)
            if n > 1:
                sizes = ndi.sum(mask, lab, range(1, n + 1))
                keep = lab == (1 + int(np.argmax(sizes)))
                arr = np.array(part)
                arr[~ndi.binary_dilation(keep, iterations=3)] = 0
                part = Image.fromarray(arr)
                part, tb2 = trim(part, 8)
                tb = (tb[0] + tb2[0], tb[1] + tb2[1])
            part.save(os.path.join(OUT, f"btn_{key}.png"), optimize=True)
            layout["buttons"][key] = {"left": round(ox + cell[0] + tb[0], 2), "top": round(oy + cell[1] + tb[1], 2),
                                      "width": part.width, "height": part.height}
        # stat icons: keep only the icon (the baked text starts about 20 px in)
        for key, sid in STAT_ICONS.items():
            im = frame1(c_dir, sid)
            icon, box = trim(im.crop((0, 0, 16 if key == "pop" else 19, im.height)))
            icon.save(os.path.join(OUT, f"icon_{key}.png"), optimize=True)
            layout["icons"][key] = {"width": icon.width, "height": icon.height}
        bar, box = trim(frame1(c_dir, HP_BAR).crop((0, 0, 82, 12)))
        bar = greenify_bar(bar)
        bar.save(os.path.join(OUT, "hp_bar.png"), optimize=True)
        layout["icons"]["hp_bar"] = {"width": bar.width, "height": bar.height}
    with open(os.path.join(OUT, "layout.json"), "w", encoding="utf-8") as f:
        json.dump(layout, f, indent=1)
        f.write("\n")
    print("wrote", len(os.listdir(OUT)), "files to", os.path.relpath(OUT, os.path.dirname(UI_OUT)))


if __name__ == "__main__":
    main()
