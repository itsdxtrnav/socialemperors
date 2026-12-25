#!/usr/bin/env python3
"""Exports the original construction sites (IsoElement.setGraphicConstruction) and FauxBar3 art.

Usage: python tools/export_construction.py --ffdec /path/to/ffdec.jar
"""
import argparse, glob, json, os, shutil, subprocess, tempfile
import xml.etree.ElementTree as ET
from PIL import Image
from export_sprites import _matrix, sprite_bounds

ROOT = os.path.join(os.path.dirname(__file__), "..")
LIB = os.path.join(ROOT, "assets/swf/120608_dynamic.swf")
GAME = os.path.join(ROOT, "assets/flash/SocialEmpires0926bsec.swf")
OUT = os.path.join(ROOT, "client/assets/construction")
NAMES = ["1x1", "2x2", "3x3", "4x4", "2x2Trol", "3x3Trol", "4x4Trol", "Granja", "Rancho"]


def main():
    ffdec = argparse.ArgumentParser()
    ffdec.add_argument("--ffdec", required=True)
    jar = ffdec.parse_args().ffdec
    run = lambda *a: subprocess.run(["java", "-jar", jar, "-cli", *a], check=True, stdout=subprocess.DEVNULL)
    tmp = tempfile.mkdtemp()
    xml = os.path.join(tmp, "lib.xml")
    run("-swf2xml", LIB, xml)
    root = ET.parse(xml).getroot()
    sprites, symbols = {}, {}
    for t in root.find("tags"):
        if t.get("type") == "DefineSpriteTag":
            sprites[t.get("spriteId")] = t
        elif t.get("type") == "SymbolClassTag":
            symbols.update(zip([n.text for n in t.find("names")], [i.text for i in t.find("tags")]))
    # Each site is a one-frame wrapper around an animated clip (the ranch is animated itself).
    parts = {}
    for name in NAMES:
        outer = symbols["Construction" + name]
        place = [p for p in sprites[outer].find("subTags") if p.get("type", "").startswith("PlaceObject")]
        inner, offset = outer, (1, 0, 0, 1, 0, 0)
        if int(sprites[outer].get("frameCount")) == 1:
            inner, offset = place[0].get("characterId"), _matrix(place[0])
        parts[name] = (outer, inner, offset)
    run("-selectid", ",".join(p[1] for p in parts.values()), "-export", "sprite", tmp + "/s", LIB)

    shutil.rmtree(OUT, ignore_errors=True)
    os.makedirs(OUT)
    data = {}
    for name, (outer, inner, (sx, _, _, sy, ox, oy)) in parts.items():
        folder = glob.glob(f"{tmp}/s/DefineSprite_{inner}*")[0]
        frames = [Image.open(f"{folder}/{n + 1}.png").convert("RGBA")
                  for n in range(int(sprites[inner].get("frameCount")))]
        boxes = [f.getbbox() for f in frames if f.getbbox()]
        crop = (min(b[0] for b in boxes), min(b[1] for b in boxes), max(b[2] for b in boxes), max(b[3] for b in boxes))
        unique, seq, images = [], [], []
        step = 2 if len(frames) > 150 else 1   # the ranch is large: half rate keeps its sheet under 4096 px
        for n, frame in enumerate(frames):
            raw = frames[n - n % step].crop(crop).tobytes()
            if raw not in unique:
                unique.append(raw)
                images.append(frames[n - n % step].crop(crop))
            seq.append(unique.index(raw))
        # FFDec's canvas starts at the top-left of everything the clip ever draws.
        bounds = [b for b in (sprite_bounds(root, "#" + inner, n + 1) for n in range(len(frames))) if b]
        left = min(b[0] for b in bounds) + crop[0]
        top = min(b[1] for b in bounds) + crop[1]
        width, height = crop[2] - crop[0], crop[3] - crop[1]
        # The farm site is placed turned by 180 degrees.
        xmin = ox + (left if sx > 0 else -(left + width))
        ymin = oy + (top if sy > 0 else -(top + height))
        x0, y0, x1, y1 = sprite_bounds(root, "#" + outer)
        data[name] = {"w": round(x1 - x0, 2), "h": round(y1 - y0, 2), "x": round(xmin, 2), "y": round(ymin, 2), "seq": seq}
        # One sheet per site.
        if sx < 0 and sy < 0:
            images = [image.rotate(180) for image in images]
        fw, fh = images[0].size
        cols = min(len(images), 4096 // fw)
        sheet = Image.new("RGBA", (cols * fw, fh * -(-len(images) // cols)))
        for n, image in enumerate(images):
            sheet.paste(image, (n % cols * fw, n // cols * fh))
        sheet.save(f"{OUT}/{name}.webp", quality=90, method=6)
        data[name].update(fw=fw, fh=fh, cols=cols)
    with open(f"{OUT}/construction.json", "w") as handle:
        json.dump(data, handle, separators=(",", ":"))
    # FauxBarMC: barBack (shape 431) and the fill (shape 434) that percentMask uncovers.
    run("-zoom", "2", "-selectid", "431,434", "-format", "shape:png", "-export", "shape", tmp + "/bar", GAME)
    shutil.copy(tmp + "/bar/431.png", OUT + "/bar_back.png")
    shutil.copy(tmp + "/bar/434.png", OUT + "/bar_fill.png")
    # EP_Build_MC portrait frame (sprite 266).
    run("-zoom", "2", "-selectid", "266", "-format", "sprite:png", "-export", "sprite", tmp + "/frame", GAME)
    shutil.copy(glob.glob(tmp + "/frame/*/1.png")[0], OUT + "/portrait_frame.png")
    run("-selectid", symbols["FinalConstruc1Sound"], "-export", "sound", tmp + "/snd", LIB)
    shutil.copy(glob.glob(tmp + "/snd/*.mp3")[0], os.path.join(ROOT, "client/assets/sfx/construction.mp3"))
    shutil.rmtree(tmp)


if __name__ == "__main__":
    main()
