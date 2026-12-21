#!/usr/bin/env python3
"""Pick, for every walk cycle, the frame where the unit stands most upright (feet closest together).

The dedicated idle frames (QUIETO) turn the head and body a little differently from the walk
cycle, so switching from walking to idle looked like the unit changed direction. Units that have a
walk cycle rest on this walk frame instead (manifest: walk[facing].rest = frame number, 1-based).

    python tools/pick_walk_rest_frames.py
"""
import json
import os

import numpy as np
from PIL import Image

SPRITES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "client", "assets", "sprites")


def feet_spread(im):
    a = np.array(im.convert("RGBA").getchannel("A")) > 40
    ys = np.nonzero(a.any(1))[0]
    lo = ys.min() + int((ys.max() - ys.min()) * 0.78)      # bottom ~22 %: legs and feet
    xs = np.nonzero(a[lo:].any(0))[0]
    return xs.max() - xs.min()


def main():
    path = os.path.join(SPRITES, "manifest.json")
    manifest = json.load(open(path))
    for name, entry in manifest.items():
        for f, w in (entry.get("walk") or {}).items():
            d = os.path.join(SPRITES, name, "walk", f)
            spreads = [feet_spread(Image.open(os.path.join(d, f"{n}.png"))) for n in range(1, w["frames"] + 1)]
            w["rest"] = int(np.argmin(spreads)) + 1
            print(name, "facing", f, "rest frame", w["rest"], "of", w["frames"], "spread", spreads[w["rest"] - 1])
    with open(path, "w", encoding="utf-8") as h:
        json.dump(manifest, h, indent=1, sort_keys=True)
        h.write("\n")


if __name__ == "__main__":
    main()
