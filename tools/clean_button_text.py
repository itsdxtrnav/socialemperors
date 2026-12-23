"""Remove the placeholder "Your text here" that the SWF export bakes into the blue pill buttons."""
import os
from PIL import Image

UI = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "client", "assets", "ui")


def clean(path):
    im = Image.open(path).convert("RGBA")
    w, h = im.size
    px = im.load()
    for y in range(int(h * .22), int(h * .80)):
        base = px[int(w * .08), y]          # plain button colour of this row, left of the text
        for x in range(int(w * .09), int(w * .92)):
            highlight = x < w * .2 and y < h * .33
            if not highlight and sum(px[x, y][:3]) > sum(base[:3]) + 6:
                px[x, y] = base
    im.save(path, optimize=True)


for name in ("btn_blue", "btn_blue_over", "btn_blue_wide", "btn_blue_wide_over"):
    path = os.path.join(UI, name + ".png")
    if os.path.exists(path):
        clean(path)
