import json
import os

from bundle import QUESTS_DIR
from get_game_config import get_game_config, get_mission_from_id
from engine import timestamp_now

# The two quest-like systems of the game
#
#   * MISSIONS ("goals"): the checklist of objectives (Build 5 decorations, Train villager...).
#     The Flash client detects the objective itself and sends `complete_mission`, then
#     `reward_mission` to claim the gold. A mission can also be skipped for cash.
#   * QUESTS ("islands"): the adventure maps in villages/quests/. The client plays the
#     level and reports the result with `end_quest`.
#
# Rules below were taken from the original client's ActionScript (MissionsManager,
# PopupQuestsManager, Quest, PlayerStatus) and the values in the game config "globals".

# Set SE_QUEST_COOLDOWN=1 to record quest play times, which makes the client enforce
# the original 4 hour wait before replaying a quest. Off by default (quests replayable).
QUEST_COOLDOWN_ENABLED = os.environ.get("SE_QUEST_COOLDOWN") == "1"

# Set SE_UNLOCK_ALL_QUESTS=1 to keep every island unlocked instead of unlocking them in order.
UNLOCK_ALL_QUESTS = os.environ.get("SE_UNLOCK_ALL_QUESTS") == "1"

DEFAULT_PRICE_COMPLETE_GOAL = 2 # cash, used if the config has no PRICE_COMPLETE_GOAL


def get_quest_map(questid):
    file = os.path.join(QUESTS_DIR, str(questid) + ".json")
    if not os.path.exists(file):
        return("", 404)
    d = json.load(open(file, 'r'))
    return(d, 200)


def _globals() -> dict:
    return get_game_config().get("globals", {})


def _to_int(value, default=0) -> int:
    try:
        return int(float(value))
    except (TypeError, ValueError):
        return default


###########
# MISSIONS #
###########

def complete_mission(save: dict, mission_id, skipped_with_cash: bool = False) -> bool:
    """Marks a mission as completed. Skipping one costs PRICE_COMPLETE_GOAL cash.
    Returns True if the save changed."""
    mission_id = _to_int(mission_id, -1)
    if get_mission_from_id(mission_id) is None:
        print(f" ! Unknown mission {mission_id}, ignored.")
        return False

    private = save["privateState"]
    completed = private.setdefault("completedMissions", [])
    if mission_id in completed:
        return False # already done; never charge twice

    if skipped_with_cash:
        price = _to_int(_globals().get("PRICE_COMPLETE_GOAL"), DEFAULT_PRICE_COMPLETE_GOAL)
        player = save["playerInfo"]
        if player["cash"] < price:
            print(f" ! Not enough cash to skip mission {mission_id} ({player['cash']} < {price}).")
            return False
        player["cash"] -= price

    completed.append(mission_id)
    return True


def reward_mission(save: dict, town_id, mission_id) -> bool:
    """Gives the gold reward of a completed mission, once. Returns True if it was given."""
    mission_id = _to_int(mission_id, -1)
    town_id = _to_int(town_id, 0)
    mission = get_mission_from_id(mission_id)
    if mission is None:
        print(f" ! Unknown mission {mission_id}, ignored.")
        return False
    if not 0 <= town_id < len(save["maps"]):
        print(f" ! Unknown town {town_id}, ignored.")
        return False

    private = save["privateState"]
    rewarded = private.setdefault("rewardedMissions", [])
    if mission_id in rewarded:
        return False # already claimed
    if mission_id not in private.get("completedMissions", []):
        print(f" ! Mission {mission_id} was not completed, no reward.")
        return False

    save["maps"][town_id]["coins"] += _to_int(mission.get("reward"))
    rewarded.append(mission_id)
    return True


##########
# QUESTS #
##########

def end_quest(save: dict, data: dict) -> dict:
    """Applies the result of a finished quest. `data` is the JSON the client sends.
    Returns a small summary (used for logging and tests)."""
    g = _globals()
    private = save["privateState"]

    town_id = _to_int(data.get("map"), 0)
    if not 0 <= town_id < len(save["maps"]):
        town_id = 0
    town = save["maps"][town_id]

    win = _to_int(data.get("win")) == 1
    difficulty = min(max(_to_int(data.get("difficulty"), 1), 1), 3)
    quest_id = str(_to_int(data.get("quest_id")))

    # Rewards come from the client, so keep them inside what a quest can ever give.
    resources = data.get("resources") or {}
    max_gold = max(_to_int(g.get(k)) for k in ("MAX_GOLD_QUEST", "MAX_GOLD_HARDCORE_QUEST", "MAX_GOLD_GOD_QUEST"))
    max_xp = max(_to_int(g.get(k)) for k in ("MAX_XP_QUEST", "MAX_XP_GOD_QUEST"))
    gold = min(max(_to_int(resources.get("g")), 0), max_gold or 0)
    xp = min(max(_to_int(resources.get("x")), 0), max_xp or 0)
    town["coins"] += gold
    town["xp"] += xp

    isle_order = [str(i) for i in g.get("ISLE_ORDER", [])]
    if win:
        # Islands unlock in ISLE_ORDER: island number i is open while i <= unlockedQuestIndex,
        # so beating island i opens island i + 1.
        if UNLOCK_ALL_QUESTS:
            private["unlockedQuestIndex"] = max(len(isle_order), _to_int(private.get("unlockedQuestIndex")))
        elif quest_id in isle_order:
            private["unlockedQuestIndex"] = max(isle_order.index(quest_id) + 1, _to_int(private.get("unlockedQuestIndex")))

        # Stars shown on the island: best difficulty beaten (1 to 3).
        ranks = private.get("questsRank")
        if not isinstance(ranks, dict):
            ranks = {}
            private["questsRank"] = ranks
        ranks[quest_id] = max(_to_int(ranks.get(quest_id)), difficulty)

    if QUEST_COOLDOWN_ENABLED:
        times = town.get("questTimes")
        if not isinstance(times, dict): # saves start with an empty list
            times = {}
            town["questTimes"] = times
        times[quest_id] = timestamp_now()

    return {"quest_id": quest_id, "win": win, "difficulty": difficulty, "gold": gold, "xp": xp,
            "unlockedQuestIndex": private.get("unlockedQuestIndex")}
