"""Export the original settings panel buttons, the pause button and the sound effects.

    python tools/export_settings.py --ffdec /path/to/ffdec-cli.jar
"""
import argparse, glob, os, shutil, subprocess, tempfile

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
GUI_SWF = os.path.join(ROOT, "assets", "flash", "SocialEmpires1.4.07sec.swf")
SOUND_SWF = os.path.join(ROOT, "assets", "swf", "120608_dynamic.swf")
OUT = os.path.join(ROOT, "client", "assets", "ui", "settings")
SFX = os.path.join(ROOT, "client", "assets", "sfx")
# options_panel children (GuiMC) and GamePausedMC.bpo
BUTTONS = {260: "gear", 263: "music", 266: "sound", 269: "full", 272: "pause",
           275: "music_off", 278: "sound_off", 281: "full_off", 549: "resume"}
SOUNDS = {"ButtonClickSound": "click", "BuildingMenuSound": "menu", "BuildSound": "build", "FinalConstruc1Sound": "built",
          "Lumber3Sound": "lumber", "Rock6Sound": "stone", "FarmSound": "collect", "LevelUpSound": "levelup",
          "Sword2Sound": "sword", "Archer3Sound": "archer", "DieManSound": "die_man", "DieWomanSound": "die_woman"}

ap = argparse.ArgumentParser()
ap.add_argument("--ffdec", required=True)
jar = ap.parse_args().ffdec
os.makedirs(OUT, exist_ok=True)
os.makedirs(SFX, exist_ok=True)
with tempfile.TemporaryDirectory() as tmp:
    run = lambda *a: subprocess.run(["java", "-jar", jar, *a], check=True, stdout=subprocess.DEVNULL)
    b, s = os.path.join(tmp, "b"), os.path.join(tmp, "s")
    run("-selectid", ",".join(map(str, BUTTONS)), "-format", "button:png", "-zoom", "3", "-export", "button", b, GUI_SWF)
    run("-export", "sound", s, SOUND_SWF)
    for cid, name in BUTTONS.items():
        shutil.copy(glob.glob(os.path.join(b, f"DefineButton2_{cid}*", "1.png"))[0], os.path.join(OUT, name + ".png"))
    for symbol, name in SOUNDS.items():
        shutil.copy(glob.glob(os.path.join(s, f"*_{symbol}.mp3"))[0], os.path.join(SFX, name + ".mp3"))
print("ok")
