#!/usr/bin/env python3
"""Turn the exported land sprites into compact terrain textures for the HTML5 client.

The original game draws the ground as 25 "Expandable Land" items (a 5x5 grid
of 20x20-tile blocks, items 1000-1006, sprites terreno*.swf). Frame 0 is a
block that is not owned yet; frame 3 is what the client uses for a purchased
block (Base.addExpandedTileBuilding). Each block is a 2160x1080 diamond.

    python tools/export_sprites.py --ffdec ffdec.jar --names terreno,terrenodesierto,...
    python tools/build_terrain.py

Writes client/assets/terrain/<skin>_locked.webp and <skin>_owned.webp and
removes the heavy per-frame PNGs and manifest entries (the client draws land
from these textures, not as items).
"""
import json
import os
import shutil

from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SPRITES = os.path.join(ROOT, "client", "assets", "sprites")
OUT = os.path.join(ROOT, "client", "assets", "terrain")
# skin index (map.skin) -> sprite name; item id 1000 + skin
SKINS = ["terreno", "terrenodesierto", "terrenohielo", "terrenomar2", "terrenomineral", "terrenoselva", "terrenonubes"]
LOCKED_FRAME, OWNED_FRAME = 1, 4   # 1-based file names: frame 0 and frame 3


def main():
    os.makedirs(OUT, exist_ok=True)
    manifest_path = os.path.join(SPRITES, "manifest.json")
    manifest = json.load(open(manifest_path))
    for skin, name in enumerate(SKINS):
        folder = os.path.join(SPRITES, name)
        if not os.path.isdir(folder):
            print("skip (not exported):", name)
            continue
        for label, frame in (("locked", LOCKED_FRAME), ("owned", OWNED_FRAME)):
            path = os.path.join(folder, f"{frame}.png")
            if not os.path.exists(path):
                print(f"missing frame {frame} for {name}")
                continue
            Image.open(path).convert("RGBA").save(os.path.join(OUT, f"{skin}_{label}.webp"), quality=88, method=6)
        shutil.rmtree(folder)
        manifest.pop(name, None)
    json.dump(manifest, open(manifest_path, "w"), indent=1, sort_keys=True)
    open(manifest_path, "a").write("\n")
    for f in sorted(os.listdir(OUT)):
        print(f, os.path.getsize(os.path.join(OUT, f)) // 1024, "KB")


if __name__ == "__main__":
    main()
