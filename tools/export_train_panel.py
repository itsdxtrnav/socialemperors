#!/usr/bin/env python3
"""Export the pieces of the original training panel (EP_NewBarracksMC, SocialEmpires1.4.07sec.swf).

This is the panel the original shows for the Town Hall and barracks: portrait, unit card, cost box,
speed-up bar, five queue slots, tools button and upgrade arrow. Positions live in client/style.css
(.tp-* rules) and are the symbol's own coordinates from the SWF.

    python3 tools/export_train_panel.py --ffdec /path/to/ffdec.jar
"""
import argparse
import os
import shutil
import subprocess
import tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SWF = os.path.join(ROOT, "assets", "flash", "SocialEmpires1.4.07sec.swf")
OUT = os.path.join(ROOT, "client", "assets", "ui", "train")

# name -> (FFDec export kind, symbol id)
PIECES = {
    "portrait_frame": ("shape", 3694), "unit_back": ("shape", 3789), "unit_frame": ("shape", 3791),
    "cost_box": ("shape", 3794), "cost_food": ("shape", 3796), "speedup": ("shape", 3804),
    "cash": ("sprite", 2281), "queue_slot": ("shape", 3786), "upgrade": ("shape", 3687),
    "tools": ("button", 3685), "menu": ("shape", 170), "menu_move": ("button", 3734),
    "menu_rotate": ("button", 3741), "menu_store": ("button", 3738),
}


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--ffdec", required=True)
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="se_train_") as tmp:
        for name, (kind, sid) in PIECES.items():
            out = os.path.join(tmp, name)
            subprocess.run(["java", "-Djava.awt.headless=true", "-jar", args.ffdec, "-selectid", str(sid),
                            "-format", f"{kind}:png", "-export", kind, out, SWF],
                           check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=600)
            found = [os.path.join(d, f) for d, _, files in os.walk(out) for f in files if f in (f"{sid}.png", "1.png")]
            shutil.copy(found[0], os.path.join(OUT, name + ".png"))
    shutil.copy(os.path.join(ROOT, "assets", "externalized", "RecuadroInfo", "clock.png"), os.path.join(OUT, "clock.png"))
    print("wrote", len(os.listdir(OUT)), "files to client/assets/ui/train")


if __name__ == "__main__":
    main()
