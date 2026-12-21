#!/usr/bin/env python3
"""Align the idle frames of units that have walk cycles with their walk cycles.

The idle PNGs of a unit sheet are cropped to a wider area than the unit (other animations such as the
attack swing are wider), and the per-frame origins recorded by export_sprites.py end up ~15 px to the
left of the body centre. Walk frames are cropped around the body, so the unit visibly jumped sideways
when a walk cycle ended and the idle pose took over. This moves each idle frame's "ax" so the visible
body centre of the idle frame sits where the body centre of the walk cycle sits.

    python tools/align_idle_origins.py [--names aldeanohombre,aldeanamujer]
"""
import argparse
import json
import os

import numpy as np
from PIL import Image

SPRITES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "client", "assets", "sprites")


def body_center(im, ax):
    a = np.array(im.convert("RGBA").getchannel("A")) > 40
    xs = np.nonzero(a.any(0))[0]
    return (xs.min() + xs.max()) / 2 - ax


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--names")
    args = ap.parse_args()
    path = os.path.join(SPRITES, "manifest.json")
    manifest = json.load(open(path))
    names = args.names.split(",") if args.names else [n for n, v in manifest.items() if v.get("walk") and v.get("frameOrigins")]
    for name in names:
        entry = manifest[name]
        for f, w in entry["walk"].items():
            d = os.path.join(SPRITES, name, "walk", f)
            walk_c = np.mean([body_center(Image.open(os.path.join(d, f"{n}.png")), w["ax"]) for n in range(1, w["frames"] + 1)])
            fo = entry["frameOrigins"][f]
            if fo.get("aligned"):
                continue
            idle_c = body_center(Image.open(os.path.join(SPRITES, name, f"{f}.png")), fo["ax"])
            shift = round(idle_c - walk_c, 2)
            fo["ax"] = round(fo["ax"] + shift, 2)
            fo["aligned"] = True
            print(f"{name} facing {f}: idle ax moved by {shift:+.1f}px")
    with open(path, "w", encoding="utf-8") as h:
        json.dump(manifest, h, indent=1, sort_keys=True)
        h.write("\n")


if __name__ == "__main__":
    main()
