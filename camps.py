"""Enemy camps on the village map (HTML5 client), following SocialEmpires 0.9.26b.

A camp appears once Config.TIMER_OGRES_VILLAGE (4 hours) has passed since the last prize was claimed.
When every soldier in it is dead the prize can be claimed (QuestsInMap.finalizeQuest).
The camp's pieces are remembered in map["h5Camp"] as [id, x, y].
"""
import json

from get_game_config import get_attribute_from_item_id, get_level_from_xp, get_name_from_item_id
from engine import timestamp_now

SPAWN = "h5_camp_spawn"
CLAIM = "h5_camp_claim"
CLEAR = "h5_camp_clear"
COMMANDS = (SPAWN, CLAIM, CLEAR)

COOLDOWN = 4 * 60 * 60
PRIZE_SUBCAT = "811"
# Prize item -> camp number it completes (IsoElement.collect); the next camp is one higher.
CAMP_OF_PRIZE = {83: 0, 86: 1, 90: 2, 82: 3, 84: 4, 87: 5, 85: 6, 237: 8, 238: 10, 257: 12}
NUM_QUESTS = 30
# Units freed with the prize, for a human player.
REWARD_UNITS = {83: [533], 86: [535], 90: [510, 517, 513], 85: [534], 87: [536], 237: [502, 502], 238: [576], 257: [], 82: []}
VILLAGERS = 84          # frees three villagers
# QuestsInMap.finalizeQuest: (highest level, gold, xp)
REWARDS = [(5, 250, 50), (10, 350, 60), (15, 450, 70), (20, 550, 80), (25, 650, 90), (10 ** 6, 750, 100)]


def is_prize(item_id):
    return str(get_attribute_from_item_id(item_id, "subcat_functional")) == PRIZE_SUBCAT


def find(items, item_id, x, y):
    return next((i for i in items if int(i[0]) == item_id and i[1] == x and i[2] == y), None)


def entry(item_id, x, y):
    return [item_id, x, y, 0, timestamp_now(), 0]


def camp_command(save, cmd, args):
    town = save["maps"][args[0]]
    items = town["items"]
    camp = town.get("h5Camp", [])
    if cmd == SPAWN:
        pieces, cleared = json.loads(args[1]), json.loads(args[2])
        waited = timestamp_now() - int(town.get("timestampLastTreasure") or 0)
        if town.get("race") != "h" or waited < COOLDOWN or any(is_prize(i[0]) for i in items):
            print("Camp refused: not due yet")
            return
        for item_id, x, y in cleared:           # trees and rocks standing where the camp lands
            found = find(items, int(item_id), x, y)
            if found and str(get_attribute_from_item_id(found[0], "race")) == "n":
                items.remove(found)
        items.extend(entry(int(i), x, y) for i, x, y in pieces)
        town["h5Camp"] = [[int(i), x, y] for i, x, y in pieces]
        print(f"Enemy camp spawned ({len(pieces)} pieces)")
    elif cmd == CLAIM:
        x, y, prize = args[1], args[2], int(args[3])
        found = find(items, prize, x, y)
        soldiers = [p for p in camp if get_attribute_from_item_id(p[0], "type") == "u"
                    and get_attribute_from_item_id(p[0], "race") == "t" and find(items, p[0], p[1], p[2])]
        if not found or [prize, x, y] not in camp or soldiers:
            print("Camp claim refused")
            return
        items.remove(found)
        level = int(town.get("level") or get_level_from_xp(town["xp"]) or 1)
        gold, xp = next((g, x_) for top, g, x_ in REWARDS if level <= top)
        town["coins"] += gold
        town["xp"] += xp
        freed = list(REWARD_UNITS.get(prize, []))
        for unit, (ux, uy) in zip(json.loads(args[4]), json.loads(args[5])):
            if prize == VILLAGERS and len(freed) < 3 and str(get_attribute_from_item_id(unit, "subcat_functional")) == "71":
                freed.append(-1)
                items.append(entry(int(unit), ux, uy))
            elif int(unit) in freed:
                freed.remove(int(unit))
                items.append(entry(int(unit), ux, uy))
        town["idCurrentTreasure"] = (CAMP_OF_PRIZE.get(prize, 0) + 1) % NUM_QUESTS
        town["timestampLastTreasure"] = timestamp_now()
        town["h5Camp"] = [p for p in camp if p != [prize, x, y]]
        print(f"Camp prize {get_name_from_item_id(prize)}: +{gold} gold, +{xp} xp")
    elif cmd == CLEAR:
        x, y, item_id = args[1], args[2], int(args[3])
        found = find(items, item_id, x, y)
        if found and [item_id, x, y] in camp and not any(is_prize(i[0]) for i in items):
            items.remove(found)
            camp.remove([item_id, x, y])
