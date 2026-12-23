"""Export the original HUD art (XP bar, Add Cash, cash pill) and HUD fonts from the 1.4.07 SWF.

    python tools/export_hud.py --ffdec /path/to/ffdec-cli.jar
"""
import argparse, glob, os, shutil, subprocess, tempfile
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SWF = os.path.join(ROOT, "assets", "flash", "SocialEmpires1.4.07sec.swf")
OUT = os.path.join(ROOT, "client", "assets", "ui", "hud")
FONTS = os.path.join(ROOT, "client", "assets", "fonts")
ZOOM = 3
SHAPES = {303: "xp_track", 306: "xp_fill", 309: "xp_star", 313: "add_cash", 315: "cash_pill", 23: "cash_icon", 297: "shield_banner"}
# GuiMC fonts: 7 = Arial Rounded MT Bold (numbers), 36 = Eras Bold ITC (town name, population).
FONT_FILES = {7: "arial-rounded.ttf", 36: "eras-bold.ttf"}

ap = argparse.ArgumentParser()
ap.add_argument("--ffdec", required=True)
jar = ap.parse_args().ffdec
os.makedirs(OUT, exist_ok=True)
os.makedirs(FONTS, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    run = lambda *a: subprocess.run(["java", "-jar", jar, *a], check=True, stdout=subprocess.DEVNULL)
    shapes, fonts = os.path.join(tmp, "s"), os.path.join(tmp, "f")
    run("-selectid", ",".join(map(str, SHAPES)), "-format", "shape:png", "-zoom", str(ZOOM), "-export", "shape", shapes, SWF)
    run("-export", "font", fonts, SWF)
    for cid, name in SHAPES.items():
        Image.open(os.path.join(shapes, f"{cid}.png")).save(os.path.join(OUT, name + ".png"), optimize=True)
    # "No shield" medallion (GUI/ShieldDisplay.setShieldDisabled loads this separate SWF).
    medal = os.path.join(tmp, "m")
    run("-format", "sprite:png", "-zoom", str(ZOOM), "-export", "sprite", medal, os.path.join(ROOT, "assets", "swf", "shieldDisabled.swf"))
    Image.open(glob.glob(os.path.join(medal, "*shieldDisabled", "1.png"))[0]).save(os.path.join(OUT, "shield_off.png"), optimize=True)
    for cid, name in FONT_FILES.items():
        shutil.copy(glob.glob(os.path.join(fonts, f"{cid}_*.ttf"))[0], os.path.join(FONTS, name))
print("ok")
