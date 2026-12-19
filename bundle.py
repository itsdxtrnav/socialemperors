import sys
import os

# Bundled data (extracted to a temp dir)

TMP_BUNDLED_DIR = sys._MEIPASS if getattr(sys, 'frozen', None) else "."

ASSETS_DIR = os.path.join(TMP_BUNDLED_DIR, "assets")
STUB_DIR = os.path.join(TMP_BUNDLED_DIR, "stub")
TEMPLATES_DIR = os.path.join(TMP_BUNDLED_DIR, "templates")
CLIENT_DIR = os.path.join(TMP_BUNDLED_DIR, "client")
VILLAGES_DIR = os.path.join(TMP_BUNDLED_DIR, "villages")
QUESTS_DIR = os.path.join(VILLAGES_DIR, "quests")
CONFIG_DIR = os.path.join(TMP_BUNDLED_DIR, "config")
CONFIG_PATCH_DIR = os.path.join(CONFIG_DIR, "patch")

# Not bundled data (next to server EXE)

BASE_DIR = "."

MODS_DIR = os.path.join(BASE_DIR, "mods")
# Override this on hosted deployments to use a mounted persistent volume.
# Example for a Render disk mounted at /var/data: SAVES_DIR=/var/data/saves
SAVES_DIR = os.environ.get("SAVES_DIR", os.path.join(BASE_DIR, "saves"))
