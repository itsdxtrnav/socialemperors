#!/usr/bin/env python3
"""Pick, for every walk cycle, the frame that looks most like the unit's own standing (QUIETO) pose.

The dedicated idle frames (QUIETO) turn the head and body a little differently from the walk
cycle, so switching from walking to idle looked like the unit changed direction. Units that have a
walk cycle rest on this walk frame instead (manifest: walk[facing].rest = frame number, 1-based).

    python tools/pick_walk_rest_frames.py
"""
import json
import os
import sys

import numpy as np
from PIL import Image

SPRITES = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "client", "assets", "sprites")


def lower_mask(im, frac=0.5):
    """Lower part of the visible body as a mask, centred on the body and bottom-aligned (64 x 40)."""
    a = np.array(im.convert("RGBA").getchannel("A")) > 40
    ys = np.nonzero(a.any(1))[0]
    top = ys.max() - int((ys.max() - ys.min()) * frac)
    part = a[top:ys.max() + 1]
    xs = np.nonzero(part.any(0))[0]
    cx = int(round((xs.min() + xs.max()) / 2))
    out = np.zeros((40, 64), bool)
    for y in range(part.shape[0]):
        row = part[part.shape[0] - 1 - y]
        for x in np.nonzero(row)[0]:
            ox, oy = x - cx + 32, 39 - y
            if 0 <= ox < 64 and 0 <= oy < 40:
                out[oy, ox] = True
    return out


def stand_score(walk_frame, idle_frame):
    """Lower is closer to the artist's own standing pose (legs and arms, not the head)."""
    a, b = lower_mask(walk_frame), lower_mask(idle_frame)
    return 1 - (a & b).sum() / max(1, (a | b).sum())


def main():
    path = os.path.join(SPRITES, "manifest.json")
    manifest = json.load(open(path))
    for name, entry in manifest.items():
        for f, w in (entry.get("walk") or {}).items():
            if "rest" in w and "--all" not in sys.argv:
                continue
            d = os.path.join(SPRITES, name, "walk", f)
            idle = Image.open(os.path.join(SPRITES, name, f"{f}.png"))
            frames = [Image.open(os.path.join(d, f"{n}.png")).convert("RGBA") for n in range(1, w["frames"] + 1)]
            if "res" in w:
                frames = [im.resize((w["w"], w["h"])) for im in frames]
            spreads = [stand_score(im, idle) for im in frames]
            w["rest"] = int(np.argmin(spreads)) + 1
            print(name, "facing", f, "rest frame", w["rest"], "of", w["frames"], "score", round(float(spreads[w["rest"] - 1]), 1))
    with open(path, "w", encoding="utf-8") as h:
        json.dump(manifest, h, indent=1, sort_keys=True)
        h.write("\n")


if __name__ == "__main__":
    main()
