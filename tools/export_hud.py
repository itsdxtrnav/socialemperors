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

MARKER_OUT = os.path.join(ROOT, "client", "assets", "ui", "markers")
# unit_<owner> and b<width>_<owner>
MARKERS = {"unit_self": 1492, "unit_enemy": 1482, "unit_neutral": 1449,
           **{f"b{w}_{o}": cid for o, ids in {"self": (1465, 1484, 1473, 1455, 1469, 1471),
              "enemy": (1475, 1453, 1457, 1461, 1463, 1446), "neutral": (1489, 1451, 1477, 1459, 1444, 1479)}.items()
              for w, cid in enumerate(ids, 1)}}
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
    # Selection markers under objects (IsoInteractiveElement.addIconoSeleccionado: Peana*MC).
    marks = os.path.join(tmp, "p")
    run("-selectid", ",".join(map(str, MARKERS.values())), "-format", "sprite:png", "-zoom", "2", "-export", "sprite", marks, SWF)
    os.makedirs(MARKER_OUT, exist_ok=True)
    for name, cid in MARKERS.items():
        Image.open(glob.glob(os.path.join(marks, f"DefineSprite_{cid}_*", "1.png"))[0]).save(os.path.join(MARKER_OUT, name + ".png"), optimize=True)
    for cid, name in FONT_FILES.items():
        shutil.copy(glob.glob(os.path.join(fonts, f"{cid}_*.ttf"))[0], os.path.join(FONTS, name))
print("ok")
