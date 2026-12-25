import json
import os
import copy
import uuid
import random
import threading
import atexit
import time
from flask import session
# from flask_session import SqlAlchemySessionInterface, current_app

from version import version_code
from engine import timestamp_now
from version import migrate_loaded_save
from constants import Constant

from bundle import VILLAGES_DIR, SAVES_DIR

__villages = {}  # ALL static neighbors
'''__villages = {
    "USERID_1": {
        "playerInfo": {...},
        "maps": [{...},{...}]
        "privateState": {...}
    },
    "USERID_2": {...}
}'''

__saves = {}  # ALL saved villages
'''__saves = {
    "USERID_1": {
        "playerInfo": {...},
        "maps": [{...},{...}]
        "privateState": {...}
    },
    "USERID_2": {...}
}'''

__initial_village = json.load(open(os.path.join(VILLAGES_DIR, "initial.json")))

# Load saved villages

def load_saved_villages():
    global __villages
    global __saves
    # Write any pending background saves first, or reloading would discard them
    flush_saves()
    # Empty in memory
    __villages = {}
    __saves = {}
    # Saves dir check
    if not os.path.exists(SAVES_DIR):
        try:
            print(f"Creating '{SAVES_DIR}' folder...")
            os.mkdir(SAVES_DIR)
        except:
            print(f"Could not create '{SAVES_DIR}' folder.")
            exit(1)
    if not os.path.isdir(SAVES_DIR):
        print(f"'{SAVES_DIR}' is not a folder... Move the file somewhere else.")
        exit(1)
    # Static neighbors in /villages
    for file in os.listdir(VILLAGES_DIR):
        if file == "initial.json" or not file.endswith(".json"):
            continue
        print(f" * Loading static neighbour {file}... ", end='')
        village = json.load(open(os.path.join(VILLAGES_DIR, file)))
        if not is_valid_village(village):
            print("Invalid neighbour")
            continue
        USERID = village["playerInfo"]["pid"]
        if str(USERID) in __villages:
            print(f"Ignored: duplicated PID '{USERID}'.")
        else:
            __villages[str(USERID)] = village
            print("Ok.")
    # Saves in /saves
    for file in os.listdir(SAVES_DIR):
        if not file.endswith(".save.json"):
            continue
        print(f" * Loading save at {file}... ", end='')
        try:
            save = json.load(open(os.path.join(SAVES_DIR, file)))
        except json.decoder.JSONDecodeError as e:
            print("Corrupted JSON.")
            continue
        if not is_valid_village(save):
            print("Invalid Save.")
            continue
        USERID = save["playerInfo"]["pid"]
        try:
            map_name = save["playerInfo"]["map_names"][ save["playerInfo"]["default_map"] ]
        except:
            map_name = '?'
        print(f"({map_name}) Ok.")
        __saves[str(USERID)] = save
        modified = migrate_loaded_save(save) # check save version for migration
        modified = repair_tree_overlaps(save) or modified
        if modified:
            save_session(USERID, immediate=True)
    


def repair_tree_overlaps(save: dict) -> bool:
    """The starter village had trees standing inside the two houses. Move any tree that overlaps another
    building to the nearest free tile. Returns True when something moved."""
    try:
        from get_game_config import game_config
        defs = {int(i["id"]): i for i in game_config()["items"]}
        items = save["maps"][0]["items"]
    except Exception:
        return False
    def size(item):
        d = defs.get(int(item[0]))
        if not d or d.get("type") == "u":
            return 0, 0
        return int(d.get("width") or 1), int(d.get("height") or 1)
    def hit(x, y, w, h, other):
        ow, oh = size(other)
        return ow and x < other[1] + ow and other[1] < x + w and y < other[2] + oh and other[2] < y + h
    TREE = 19
    moved = False
    for item in items:
        if int(item[0]) != TREE:
            continue
        w, h = size(item)
        if not any(o is not item and int(o[0]) != TREE and hit(item[1], item[2], w, h, o) for o in items):
            continue
        done = False
        for r in range(1, 12):
            for dx in range(-r, r + 1):
                for dy in range(-r, r + 1):
                    if max(abs(dx), abs(dy)) != r or done:
                        continue
                    x, y = item[1] + dx, item[2] + dy
                    if x < 0 or y < 0 or x >= 100 or y >= 100:
                        continue
                    if not any(o is not item and hit(x, y, w, h, o) for o in items):
                        item[1], item[2] = x, y
                        done = moved = True
    return moved

# New village

def new_village() -> str:
    # Generate USERID
    USERID: str = str(uuid.uuid4())
    assert USERID not in all_userid()
    # Copy init
    village = copy.deepcopy(__initial_village)
    repair_tree_overlaps(village)
    # Custom values
    village["version"] = version_code
    village["playerInfo"]["pid"] = USERID
    village["maps"][0]["timestamp"] = timestamp_now()
    village["privateState"]["dartsRandomSeed"] = abs(int((2**16 - 1) * random.random()))
    # Memory saves
    __saves[USERID] = village
    # Generate save file
    save_session(USERID, immediate=True)
    print("Done.")
    return USERID

def new_test_village() -> str:
    """A fresh village at level 98 with plenty of cash and resources, for testing locked features."""
    from get_game_config import get_xp_from_level, get_level_from_xp
    USERID = new_village()
    village = __saves[USERID]
    village["playerInfo"]["map_names"][0] = "Test Empire"
    village["playerInfo"]["cash"] = 999999
    m = village["maps"][0]
    m["xp"] = get_xp_from_level(97)
    m["level"] = get_level_from_xp(m["xp"])
    for key in ("coins", "wood", "food", "stone"):
        m[key] = 9999999
    # Every island open, and an army to take there.
    village["privateState"]["unlockedQuestIndex"] = 27
    ax, ay = m["items"][0][1], m["items"][0][2]
    army = [2020] * 10 + [2052] * 8 + [2010] * 6 + [792] * 4   # paladins, wizards, elves, cyclopes
    from get_game_config import game_config
    defs = {int(i["id"]): i for i in game_config()["items"]}
    used = set()
    for item in m["items"]:
        d = defs[int(item[0])]
        w, h = (1, 1) if d["type"] == "u" else (int(d["width"]), int(d["height"]))
        used.update((item[1] - x, item[2] - y) for x in range(w) for y in range(h))
    free = sorted(((x, y) for x in range(ax - 15, ax + 16) for y in range(ay - 15, ay + 16) if (x, y) not in used),
                  key=lambda t: (max(abs(t[0] - ax), abs(t[1] - ay)), t))
    for unit, (x, y) in zip(army, free):
        m["items"].append([unit, x, y, 0, 0, 0])
    save_session(USERID, immediate=True)
    return USERID

# Access functions

def all_saves_userid() -> list:
    "Returns a list of the USERID of every saved village."
    return list(__saves.keys())

def all_userid() -> list:
    "Returns a list of the USERID of every village."
    return list(__villages.keys()) + list(__saves.keys())

def save_info(USERID: str) -> dict:
    save = __saves[USERID]
    default_map = save["playerInfo"]["default_map"]
    empire_name = str(save["playerInfo"]["map_names"][default_map])
    xp = save["maps"][default_map]["xp"]
    level = save["maps"][default_map]["level"]
    return{"userid": USERID, "name": empire_name, "xp": xp, "level": level}

def all_saves_info() -> list:
    saves_info = []
    for userid in __saves:
        saves_info.append(save_info(userid))
    return list(saves_info)

def session(USERID: str) -> dict:
    assert(isinstance(USERID, str))
    return __saves[USERID] if USERID in __saves else None

def neighbor_session(USERID: str) -> dict:
    assert(isinstance(USERID, str))
    if USERID in __saves:
        return __saves[USERID]
    if USERID in __villages:
        return __villages[USERID]

def fb_friends_str(USERID: str) -> list:
    DELETE_ME = [{"uid": "1111", "pic_square":"http://127.0.0.1:5050/img/profile/Paladin_Justiciero.jpg"},
        {"uid": "aa_002", "pic_square":"/1025.png"}]
    friends = []
    # static villages
    for key in __villages:
        vill = __villages[key]
        # Avoid Arthur being loaded as friend.
        if vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_1 \
        or vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_2 \
        or vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_3:
            continue
        frie = {}
        frie["uid"] = vill["playerInfo"]["pid"]
        frie["pic_square"] = vill["playerInfo"]["pic"]
        if not frie["pic_square"]: frie["pic_square"] = "/img/profile/1025.png"
        friends += [frie]
    # other players
    for key in __saves:
        vill = __saves[key]
        if vill["playerInfo"]["pid"] == USERID:
            continue
        frie = {}
        frie["uid"] = vill["playerInfo"]["pid"]
        frie["pic_square"] = vill["playerInfo"]["pic"]
        if not frie["pic_square"]: frie["pic_square"] = "/img/profile/1025.png"
        friends += [frie]
    return friends

def neighbors(USERID: str) -> list:
    neighbors = []
    # static villages
    for key in __villages:
        vill = __villages[key]
        # Avoid Arthur being loaded as multiple neigtbors.
        if vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_1 \
        or vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_2 \
        or vill["playerInfo"]["pid"] == Constant.NEIGHBOUR_ARTHUR_GUINEVERE_3:
            continue
        neigh = vill["playerInfo"]
        neigh["coins"] = vill["maps"][0]["coins"]
        neigh["xp"] = vill["maps"][0]["xp"]
        neigh["level"] = vill["maps"][0]["level"]
        neigh["stone"] = vill["maps"][0]["stone"]
        neigh["wood"] = vill["maps"][0]["wood"]
        neigh["food"] = vill["maps"][0]["food"]
        neigh["stone"] = vill["maps"][0]["stone"]
        neighbors += [neigh]
    # other players
    for key in __saves:
        vill = __saves[key]
        if vill["playerInfo"]["pid"] == USERID:
            continue
        neigh = vill["playerInfo"]
        neigh["coins"] = vill["maps"][0]["coins"]
        neigh["xp"] = vill["maps"][0]["xp"]
        neigh["level"] = vill["maps"][0]["level"]
        neigh["stone"] = vill["maps"][0]["stone"]
        neigh["wood"] = vill["maps"][0]["wood"]
        neigh["food"] = vill["maps"][0]["food"]
        neigh["stone"] = vill["maps"][0]["stone"]
        neighbors += [neigh]
    return neighbors

# Check for valid village
# The reason why this was implemented is to warn the user if a save game from Social Wars was used by accident

def is_valid_village(save: dict):
    if "playerInfo" not in save or "maps" not in save or "privateState" not in save:
        # These are obvious
        return False
    for map in save["maps"]:
        if "oil" in map or "steel" in map:
            return False
        if "stone" not in map or "food" not in map:
            return False
        if "items" not in map:
            return False
        if type(map["items"]) != list:
            return False

    return True

# Persistency

def backup_session(USERID: str):
    # TODO 
    return

# Saving is done off the request thread: a command only marks the village as
# "dirty" and a background writer serialises it a moment later. Several commands
# in quick succession (the game sends one every few seconds while you play)
# collapse into a single disk write. The save is written to a temporary file and
# then swapped in, so a crash mid-write can no longer corrupt a save.

# Held while game state is being changed or serialised, so a save never sees a
# half-updated village. Reentrant because command handling calls into sessions.
state_lock = threading.RLock()

SAVE_DELAY = 1.0  # seconds to wait for more changes before writing

__dirty = set()
__dirty_cv = threading.Condition()
__writer_started = False

def __write_save(USERID: str):
    with state_lock:
        village = session(USERID)
        if village is None:
            return
        data = json.dumps(village, separators=(',', ':'))  # compact -> fast C encoder
    path = os.path.join(SAVES_DIR, f"{USERID}.save.json")
    tmp = path + ".tmp"
    with open(tmp, 'w') as f:
        f.write(data)
    os.replace(tmp, path)

def __writer_loop():
    while True:
        with __dirty_cv:
            while not __dirty:
                __dirty_cv.wait()
        time.sleep(SAVE_DELAY)  # let rapid-fire commands pile up
        with __dirty_cv:
            batch = list(__dirty)
            __dirty.clear()
        for USERID in batch:
            try:
                __write_save(USERID)
            except Exception as e:
                print(f" ! Could not save village {USERID}: {e}")
                with __dirty_cv:
                    __dirty.add(USERID)  # try again next round

def flush_saves():
    "Writes every pending save now. Called on shutdown."
    with __dirty_cv:
        batch = list(__dirty)
        __dirty.clear()
    for USERID in batch:
        try:
            __write_save(USERID)
        except Exception as e:
            print(f" ! Could not save village {USERID}: {e}")

atexit.register(flush_saves)

def save_session(USERID: str, immediate: bool = False):
    global __writer_started
    if immediate:
        print(f" * Saving village at {USERID}.save.json... ", end='')
        __write_save(USERID)
        return
    with __dirty_cv:
        if not __writer_started:
            threading.Thread(target=__writer_loop, name="save-writer", daemon=True).start()
            __writer_started = True
        __dirty.add(USERID)
        __dirty_cv.notify()
