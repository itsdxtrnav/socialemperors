#!/usr/bin/env python3
"""Export the art for farms, mills and mines from SocialEmpires1.4.07sec.swf: the resource building panel
(EP_Farm_MC), the work-time window (CollectTimeMC) and the ready bubble (IconCollect).

    python3 tools/export_production.py --ffdec /path/to/ffdec.jar
"""
import argparse
import os
import shutil
import subprocess
import tempfile

from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SWF = os.path.join(ROOT, "assets", "flash", "SocialEmpires1.4.07sec.swf")
OUT = os.path.join(ROOT, "client", "assets", "ui", "production")

# name -> (FFDec export kind, symbol id, frame)
PIECES = {
    "bar_back": ("shape", 599, 1), "bar_fill": ("shape", 603, 1), "speedup": ("shape", 3751, 1),
    "worker_back": ("shape", 366, 1), "worker_frame": ("shape", 2704, 1), "card": ("shape", 3284, 1),
    "select": ("shape", 1686, 1), "bubble": ("sprite", 682, 1), "zz": ("sprite", 61, 18),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="se_prod_") as tmp:
        for name, (kind, sid, frame) in PIECES.items():
            out = os.path.join(tmp, name)
            subprocess.run(["java", "-Djava.awt.headless=true", "-jar", args.ffdec, "-selectid", str(sid),
                            "-format", f"{kind}:png", "-export", kind, out, SWF],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)
            found = [os.path.join(d, f) for d, _, files in os.walk(out) for f in files
                     if f in (f"{sid}.png", f"{frame}.png")]
            shutil.copy(found[0], os.path.join(OUT, name + ".png"))
    zz = Image.open(os.path.join(OUT, "zz.png")).convert("RGBA")
    zz.crop(zz.getbbox()).save(os.path.join(OUT, "zz.png"))
    for kind in "gfws":
        for i in range(4):
            shutil.copy(os.path.join(ROOT, "assets", "images_new", f"collect_{kind}{i}.jpg"), OUT)
    print("wrote", len(os.listdir(OUT)), "files to client/assets/ui/production")


if __name__ == "__main__":
    main()
