#!/usr/bin/env python3
"""Export clean pieces of the original BUILD window (StoreMC, BuildButtonLargeMC, TabMC...) for the HTML5 client.

The movieclips contain baked placeholder text ("dfv", "123405", "defense", the editor filter box). This script
strips those children from a copy of the SWF XML, rebuilds a SWF with FFDec (-xml2swf), exports the pieces and
writes, under client/assets/ui/store/:

  frame.png          StoreMC: wooden frame, BUILD stall sign, resource icons, Get More Cash button, close button
  card.png           BuildButtonLargeMC card background (no name/cost/thumbnail)
  tab_1..8.png       TabMC icons (one per frame) with the empty name pill; tab_on.png is the selected arrow
  pill_1..5.png      PastillaSubcategoriaMC (sub-category pill, stretched to the text width like in Flash)
  badge_new.png, badge_limited.png, unlock_box.png
  layout.json        positions in the original's own coordinates (px)

    ffdec -swf2xml assets/flash/SocialEmpires0926bsec.swf client.xml
    python tools/export_store.py --ffdec /path/to/ffdec.jar --swf-xml client.xml
"""
import argparse
import json
import os
import subprocess
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image
from export_ui import SWF, OUT as UI_OUT
from export_sprites import sprite_bounds

OUT = os.path.join(UI_OUT, "store")
STORE, CARD, TAB, TABSEL, PILL, NEW, LIMITED, UNLOCK = 794, 3667, 628, 627, 4025, 3660, 3663, 3666
ARROWS = 795          # MenuTabMC: the page-left / page-right arrows (item window sits at 73,170)
WINDOW = (73, 170)
TAB_ICON = 626
DROP = {  # sprite id -> children to remove (by instance name, or "#<characterId>")
    STORE: {"coinText", "dollarText", "woodText", "stoneText", "foodText", "txtFilter"},
    CARD: {"itemName", "xpgained", "xpgainedLabel", "cost", "iconResources", "holder", "newIcon", "limited_mc",
           "bufHolder", "hitZone", "unlockAt"},
    TAB_ICON: {"iconLbl"},
    UNLOCK: {"levelText"},
}
NAMED = {"closeButt", "btnCash", "coinText", "dollarText", "woodText", "stoneText", "foodText", "itemName", "xpgained",
         "xpgainedLabel", "cost", "iconResources", "holder", "newIcon", "limited_mc", "unlockAt", "tabColor", "icon"}


def ffdec(jar, args):
    subprocess.run(["java", "-Djava.awt.headless=true", "-Xmx4g", "-jar", jar] + args, check=True,
                   stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=1500)


def export(jar, swf, ids, out):
    ffdec(jar, ["-onerror", "ignore", "-selectid", ",".join(map(str, ids)), "-format", "sprite:png", "-export", "sprite", out, swf])


def frames(out, sid):
    for name in os.listdir(out):
        if name.startswith(f"DefineSprite_{sid}_") or name == f"DefineSprite_{sid}":
            d = os.path.join(out, name)
            return [Image.open(os.path.join(d, f)).convert("RGBA") for f in sorted(os.listdir(d), key=lambda s: int(s.split(".")[0]))]


def strip(root):
    for tag in root.find("tags"):
        if tag.get("type") == "DefineSpriteTag" and int(tag.get("spriteId")) in DROP:
            drop = DROP[int(tag.get("spriteId"))]
            sub = tag.find("subTags")
            for it in list(sub):
                if it.get("type", "").startswith("PlaceObject") and (it.get("name") in drop or "#" + str(it.get("characterId")) in drop):
                    sub.remove(it)


def positions(root, sid):
    res = {}
    for tag in root.find("tags"):
        if tag.get("type") == "DefineSpriteTag" and tag.get("spriteId") == str(sid):
            for it in tag.find("subTags"):
                if it.get("type", "").startswith("PlaceObject") and it.get("name") in NAMED:
                    m = it.find("matrix")
                    res[it.get("name")] = [round(float(m.get("translateX")) / 20, 2), round(float(m.get("translateY")) / 20, 2)]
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
    layout = {"store": positions(root, STORE), "card": positions(root, CARD), "tab": positions(root, TAB)}
    with tempfile.TemporaryDirectory(prefix="se_store_") as tmp:
        origins_root = root
        strip(root)
        tree.write(os.path.join(tmp, "a.xml"), encoding="utf-8", xml_declaration=True)
        swf = os.path.join(tmp, "clean.swf")
        ffdec(args.ffdec, ["-xml2swf", os.path.join(tmp, "a.xml"), swf])
        out = os.path.join(tmp, "out")
        export(args.ffdec, swf, [STORE, CARD, TAB_ICON, TABSEL, PILL, NEW, LIMITED, UNLOCK, ARROWS], out)

        def origin(sid, im):
            b = sprite_bounds(origins_root, f"#{sid}", 1)
            box = im.getchannel("A").point(lambda a: 255 if a > 8 else 0).getbbox()
            return [round(b[0] - box[0], 2), round(b[1] - box[1], 2)]

        for name, sid in (("frame", STORE), ("card", CARD)):
            im = frames(out, sid)[0]
            im.save(os.path.join(OUT, name + ".png"), optimize=True)
            layout[name + "_art"] = {"origin": origin(sid, im), "size": im.size}
        for i, im in enumerate(frames(out, TAB_ICON), 1):
            im.save(os.path.join(OUT, f"tab_{i}.png"), optimize=True)
        layout["tab_size"] = frames(out, TAB_ICON)[0].size
        for i, im in enumerate(frames(out, PILL), 1):
            part, _ = trim(im)
            part.save(os.path.join(OUT, f"pill_{i}.png"), optimize=True)
        arrows = frames(out, ARROWS)[0]
        ox, oy = origin(ARROWS, arrows)
        for name, box in (("arrow_left", (0, 0, arrows.width // 2, arrows.height)), ("arrow_right", (arrows.width // 2, 0, arrows.width, arrows.height))):
            part, tb = trim(arrows.crop(box))
            part.save(os.path.join(OUT, name + ".png"), optimize=True)
            layout[name] = {"left": round(WINDOW[0] + ox + box[0] + tb[0], 2), "top": round(WINDOW[1] + oy + tb[1], 2), "size": part.size}
        for name, sid in (("tab_on", TABSEL), ("badge_new", NEW), ("badge_limited", LIMITED), ("unlock_box", UNLOCK)):
            part, _ = trim(frames(out, sid)[0])
            part.save(os.path.join(OUT, name + ".png"), optimize=True)
            layout[name] = {"size": part.size}
    with open(os.path.join(OUT, "layout.json"), "w", encoding="utf-8") as f:
        json.dump(layout, f, indent=1)
        f.write("\n")
    print("wrote", len(os.listdir(OUT)), "files to", os.path.relpath(OUT, os.path.dirname(UI_OUT)))


if __name__ == "__main__":
    main()
