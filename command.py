import os
import json

from sessions import session, save_session, state_lock
from get_game_config import game_config, get_game_config, get_level_from_xp, get_name_from_item_id, get_attribute_from_mission_id, get_xp_from_level, get_attribute_from_item_id, get_item_from_subcat_functional
from constants import Constant
from camps import camp_command, COMMANDS as CAMP_COMMANDS
from engine import apply_cost, apply_collect, apply_collect_xp, timestamp_now

def get_strategy_type(id):
    if id == 8:
        return "Defensive"
    if id == 9:
        return "Mid Defensive"
    if id == 7:
        return "Mid Aggressive"
    if id == 10:
        return "Aggressive"
    return "Unknown Strategy"

def end_quest(save, town_id, quest_id, win, difficulty, gold, xp, units):
    """Rewards, unlocking of the next island, stars and (HTML5 client) the units that did not come back."""
    town = save["maps"][town_id]
    town["coins"] += max(0, int(gold))
    town["xp"] += max(0, int(xp))
    town["level"] = max(int(town["level"]), get_level_from_xp(town["xp"]))
    state = save["privateState"]
    order = game_config()["globals"]["ISLE_ORDER"]
    if win and quest_id in order:
        state["unlockedQuestIndex"] = max(order.index(quest_id) + 1, state.get("unlockedQuestIndex", 0))
        ranks = state["questsRank"] if isinstance(state.get("questsRank"), dict) else {}
        ranks[quest_id] = max(int(difficulty), ranks.get(quest_id, 0))
        state["questsRank"] = ranks
    remove_lost_units(state, town, units)

def end_attack(save, town_id, gold, xp, honor, units, win=0):
    """HTML5 client: loot, XP, honor points and lost units. The attacked empire is left as it was."""
    town = save["maps"][town_id]
    town["coins"] += max(0, min(int(gold), game_config()["globals"]["MAX_GOLD_ASSAULT"]))
    town["xp"] += max(0, int(xp))
    town["level"] = max(int(town["level"]), get_level_from_xp(town["xp"]))
    state = save["privateState"]
    state["honorPoints"] = int(state.get("honorPoints", 0)) + max(0, min(int(honor), 10))
    if win:
        state["attacksWon"] = int(state.get("attacksWon", 0)) + 1
    remove_lost_units(state, town, units)

def bury(state, unit_id):
    """Dead units wait in privateState.deadHeroes until revived at a graveyard. Villagers are gone."""
    if int(unit_id) in (500, 501):
        return
    heroes = game_config()["globals"].get("RESURRECTABLE_UNITS", {})
    key = str(heroes.get(str(int(unit_id)), int(unit_id)))
    dead = state["deadHeroes"] if isinstance(state.get("deadHeroes"), dict) else {}
    dead[key] = int(dead.get(key, 0)) + 1
    state["deadHeroes"] = dead

def resurrect(save, town, unit_id, with_potion):
    """Pay for a revival the way the original popups do, and take the unit off the dead list."""
    state = save["privateState"]
    dead = state["deadHeroes"] if isinstance(state.get("deadHeroes"), dict) else {}
    key = str(int(unit_id))
    if int(dead.get(key, 0)) <= 0:
        return False
    heroes = game_config()["globals"].get("RESURRECTABLE_UNITS", {})
    hero = key in [str(v) for v in heroes.values()]
    if with_potion:
        state["potion"] = max(int(state.get("potion", 0)) - int(get_attribute_from_item_id(unit_id, "potion") or 1), 0)
    else:
        if hero:
            prices = [("coins", int(get_attribute_from_item_id(unit_id, "cost_unit_cash")) * 500)]
        else:
            cost = int(get_attribute_from_item_id(unit_id, "cost"))
            half = int(cost / 2 + 0.5)
            if get_attribute_from_item_id(unit_id, "cost_type") == "c":
                prices = [("cash", half)]
            else:
                prices = [("food", cost), ("coins", half)]
        for resource, amount in prices:
            wallet = save["playerInfo"] if resource == "cash" else town
            wallet[resource] = max(int(wallet[resource]) - amount, 0)
    dead[key] = int(dead[key]) - 1
    if not dead[key]:
        del dead[key]
    return True

def remove_lost_units(state, town, units):
    for unit_id, killed, recovered in units:
        lost = int(killed) - int(recovered)
        for item in list(town["items"]):
            if lost <= 0:
                break
            if int(item[0]) == int(unit_id):
                town["items"].remove(item)
                bury(state, unit_id)
                lost -= 1

def map_ids(ids):
    return [int(i) for i in ids if int(i) > 0]

def command(USERID, data):
    timestamp = data["ts"]
    first_number = data["first_number"]
    accessToken = data["accessToken"]
    tries = data["tries"]
    publishActions = data["publishActions"]
    commands = data["commands"]
    
    with state_lock:
        for i, comm in enumerate(commands):
            cmd = comm["cmd"]
            args = comm["args"]
            do_command(USERID, cmd, args)
    save_session(USERID) # Save session (written in the background)

def do_command(USERID, cmd, args):
    save = session(USERID)
    print (" [+] COMMAND: ", cmd, "(", args, ") -> ", sep='', end='')

    if cmd == Constant.CMD_GAME_STATUS:
        print(" ".join(args))

    elif cmd == Constant.CMD_BUY:
        id = args[0]
        x = args[1]
        y = args[2]
        frame = args[3] # TODO ??
        town_id = args[4]
        bool_dont_modify_resources = bool(args[5]) # 1 if the game "buys" for you, so does not substract whatever the item cost is.
        price_multiplier = args[6]
        type = args[7]
        print("Add", str(get_name_from_item_id(id)), "at", f"({x},{y})")
        collected_at_timestamp = timestamp_now()
        level = 0 # TODO 
        orientation = 0
        map = save["maps"][town_id]
        if not bool_dont_modify_resources:
            apply_cost(save["playerInfo"], map, id, price_multiplier)
            xp = int(get_attribute_from_item_id(id, "xp"))
            map["xp"] = map["xp"] + xp
            # HTML5 client only: training soldiers also costs food (the Flash client sends 8 args).
            if len(args) > 8:
                map["food"] = max(map["food"] - max(int(args[8]), 0), 0)
        map["items"] += [[id, x, y, orientation, collected_at_timestamp, level]]
    
    elif cmd == Constant.CMD_COMPLETE_TUTORIAL:
        tutorial_step = args[0]
        print("Tutorial step", tutorial_step, "reached.")
        if tutorial_step >= 31: # 31 is Dragon choosing. After that, you have some freedom. There's at least until step 45.
            print("Tutorial COMPLETED!")
            save["playerInfo"]["completed_tutorial"] = 1
            save["privateState"]["dragonNestActive"] = 1 
    
    elif cmd == Constant.CMD_MOVE:
        ix = args[0]
        iy = args[1]
        id = args[2]
        newx = args[3]
        newy = args[4]
        frame = args[5]
        town_id = args[6]
        reason = args[7] # "Unitat", "moveTo", "colisio", "MouseUsed"
        print("Move", str(get_name_from_item_id(id)), "from", f"({ix},{iy})", "to", f"({newx},{newy})")
        map = save["maps"][town_id]
        for item in map["items"]:
            if item[0] == id and item[1] == ix and item[2] == iy:
                item[1] = newx
                item[2] = newy
                break
    
    elif cmd in (Constant.CMD_BAHAMUT_SUPREME_INVOCATION_TEMPLE_NEXT_STEP,
                 Constant.CMD_BAHAMUT_SUPREME_INVOCATION_TEMPLE_BUY_TIME,
                 Constant.CMD_BAHAMUT_SUPREME_INVOCATION_TEMPLE_RESET):
        apply_temple(save, cmd, args)

    elif cmd in (Constant.CMD_BUY_MANA, Constant.CMD_BUY_MAGIC, Constant.CMD_USE_MAGIC):
        apply_magic(save, cmd, args)

    elif cmd == Constant.CMD_COLLECT:
        x = args[0]
        y = args[1]
        town_id = args[2]
        id = args[3]
        num_units_contained_when_harvested = args[4]#TODO does this affect multiplier?
        resource_multiplier = args[5]
        cash_to_substract = args[6]
        print("Collect", str(get_name_from_item_id(id)))
        map = save["maps"][town_id]
        apply_collect(save["playerInfo"], map, id, resource_multiplier)
        save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - cash_to_substract, 0)
    
    elif cmd in CAMP_COMMANDS:
        camp_command(save, cmd, args)

    elif cmd == CMD_H5_SPEED_BUILD:
        # RecuadroInfo "Hurry Up?": finishing a building at once costs 10 cash.
        if save["playerInfo"]["cash"] < 10:
            print("Speed up rejected: not enough cash.")
            return
        save["playerInfo"]["cash"] -= 10

    elif cmd in (CMD_H5_ACTIVATE, CMD_H5_COLLECT):
        x, y, town_id, item_id = [int(a) for a in args[:4]]
        town = save["maps"][town_id]
        building = next((entry for entry in town["items"]
                         if int(entry[0]) == item_id and int(entry[1]) == x and int(entry[2]) == y), None)
        if building is None:
            print(cmd, "rejected: building not found.")
            return
        if cmd == CMD_H5_ACTIVATE:
            activate_production(building, int(args[4]))
        else:
            if item_id == 266:
                # Allies Market: 125 of the chosen resource (Config.RESOURCES_MARKET_PER_ALLY) once a day.
                resource = RESOURCE_KEYS.get(str(args[4]) if len(args) > 4 else "")
                if resource and timestamp_now() - building[4] >= int(get_attribute_from_item_id(item_id, "activation")):
                    town[resource] += 125
                    building[4] = timestamp_now()
                return
            collect_production(save["playerInfo"], town, building)

    elif cmd == Constant.CMD_SELL:
        x = args[0]
        y = args[1]
        id = args[2]
        town_id = args[3]
        bool_dont_modify_resources = args[4]
        reason = args[5]
        print("Remove", str(get_name_from_item_id(id)), "from", f"({x},{y}). Reason: {reason}")
        map = save["maps"][town_id]
        for item in map["items"]:
            if item[0] == id and item[1] == x and item[2] == y:
                map["items"].remove(item)
                break
        if not bool_dont_modify_resources:
            price_multiplier = -0.05
            if get_attribute_from_item_id(id, "cost_type") != "c":
                apply_cost(save["playerInfo"], save["maps"][town_id], id, price_multiplier)
        if reason == 'KILL':
            pass # TODO : add to graveyard
    
    elif cmd == Constant.CMD_KILL:
        x = args[0]
        y = args[1]
        id = args[2]
        town_id = args[3]
        type = args[4]
        print("Kill", str(get_name_from_item_id(id)), "from", f"({x},{y}).")
        map = save["maps"][town_id]
        own = len(args) > 5 and args[5] == "own"   # HTML5 client: the player's own unit died
        for item in map["items"]:
            if item[0] == id and item[1] == x and item[2] == y:
                if own:
                    bury(save["privateState"], id)
                else:
                    apply_collect_xp(map, id)
                map["items"].remove(item)
                break
    
    elif cmd == Constant.CMD_COMPLETE_MISSION:
        mission_id = args[0]
        skipped_with_cash = bool(args[1])
        print("Complete mission", mission_id, ":", str(get_attribute_from_mission_id(mission_id, "title")))
        if skipped_with_cash:
            cash_to_substract = int(game_config()["globals"]["PRICE_COMPLETE_GOAL"])
            save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - cash_to_substract, 0)
        if mission_id not in save["privateState"]["completedMissions"]:
            save["privateState"]["completedMissions"] += [mission_id]
    
    elif cmd == Constant.CMD_REWARD_MISSION:
        town_id = args[0]
        mission_id = args[1]
        print("Reward mission", mission_id, ":", str(get_attribute_from_mission_id(mission_id, "title")))
        reward = int(get_attribute_from_mission_id(mission_id, "reward")) # gold
        if mission_id not in save["privateState"]["rewardedMissions"]: # pay once
            save["maps"][town_id]["coins"] += reward
            save["privateState"]["rewardedMissions"] += [mission_id]
    
    elif cmd == Constant.CMD_ADD_UNIT_WAREHOUSE:
        unit_x, unit_y, town_id, unit_id = [int(a) for a in args[:4]]
        map = save["maps"][town_id]
        unit = next((entry for entry in map["items"]
                     if int(entry[0]) == unit_id and int(entry[1]) == unit_x and int(entry[2]) == unit_y), None)
        if unit is None:
            return
        map["items"].remove(unit)
        stored = map.get("warehousedUnits") or {}
        stored[str(unit_id)] = int(stored.get(str(unit_id), 0)) + 1
        map["warehousedUnits"] = stored
        print("Warehouse", str(get_name_from_item_id(unit_id)))

    elif cmd == Constant.CMD_PLACE_WAREHOUSED_ITEM:
        unit_id, x, y = int(args[0]), int(args[1]), int(args[2])
        map = save["maps"][int(args[4])]
        stored = map.get("warehousedUnits") or {}
        if int(stored.get(str(unit_id), 0)) <= 0:
            return
        stored[str(unit_id)] = int(stored[str(unit_id)]) - 1
        if not stored[str(unit_id)]:
            del stored[str(unit_id)]
        map["items"] += [[unit_id, x, y, 0, timestamp_now(), 0, [], {}]]

    elif cmd == Constant.CMD_BUY_WAREHOUSE_CAPACITY_NEW:
        map = save["maps"][int(args[0])]
        price = int(game_config()["globals"]["WAREHOUSE_CAPACITY_INCREASE_PRICE_SINGLE"])
        if int(save["playerInfo"]["cash"]) >= price:
            save["playerInfo"]["cash"] = int(save["playerInfo"]["cash"]) - price
            map["warehouseAditionalCapacitySingle"] = int(map.get("warehouseAditionalCapacitySingle", 0)) + 1

    elif cmd == Constant.CMD_PUSH_UNIT:
        unit_x, unit_y, unit_id, b_x, b_y, town_id = args[:6]
        unit_x, unit_y, unit_id = int(unit_x), int(unit_y), int(unit_id)
        b_x, b_y, town_id = int(b_x), int(b_y), int(town_id)
        print("Push", str(get_name_from_item_id(unit_id)), "to", f"({b_x},{b_y}).")
        map = save["maps"][town_id]

        # Resolve both sides before mutating anything. Older saves can contain
        # numeric IDs/coordinates represented as strings, so compare numerically.
        worker = next((entry for entry in map["items"]
                       if len(entry) >= 3 and int(entry[0]) == unit_id
                       and int(entry[1]) == unit_x and int(entry[2]) == unit_y), None)
        workplace = next((entry for entry in map["items"]
                          if len(entry) >= 3 and int(entry[1]) == b_x
                          and int(entry[2]) == b_y), None)
        if worker is None or workplace is None:
            print("Push rejected: worker or workplace was not found.")
            return
        worker_def = get_attribute_from_item_id(unit_id, "groups")
        capacity = int(get_attribute_from_item_id(workplace[0], "unit_capacity") or 0)
        refuge = str(get_attribute_from_item_id(workplace[0], "subcat_functional")) == "1311"   # takes any unit
        mount = False   # Dragon Riding takes a rider or a dragon
        if int(workplace[0]) == Constant.ID_BUILDING_DRAGON_TAMING:
            mount = unit_id in (822, 823, 824) or str(unit_id) in game_config()["globals"]["DRAGONS"]
        if int(workplace[0]) == Constant.ID_BUILDING_FORTRESS_1:   # ranged units, no siege machines
            mount = (int(get_attribute_from_item_id(unit_id, "attack_range") or 0) > 1
                     and str(get_attribute_from_item_id(unit_id, "subcat_functional")) != "81")
        if (not refuge and not mount and "worker" not in str(worker_def or "").split()) or capacity <= 0:
            print("Push rejected: item is not a worker or valid workplace.")
            return
        while len(workplace) < 7:
            workplace.append([])
        if not isinstance(workplace[6], list):
            workplace[6] = []
        if len(workplace[6]) >= capacity:
            print("Push rejected: workplace is at capacity.")
            return

        if not workplace[6]:
            workplace[4] = timestamp_now()  # work starts with the first villager
        workplace[6].append(unit_id)
        map["items"].remove(worker)

    elif cmd == Constant.CMD_POP_UNIT:
        b_x, b_y, town_id, unit_id = [int(a) for a in args[:4]]
        place_popped_unit = len(args) > 4
        if place_popped_unit:
            unit_x, unit_y = int(args[4]), int(args[5])
            unit_frame = args[6] # unknown use
        print("Pop", str(get_name_from_item_id(unit_id)), "from", f"({b_x},{b_y}).")
        map = save["maps"][town_id]
        workplace = next((entry for entry in map["items"]
                          if len(entry) >= 3 and int(entry[1]) == b_x
                          and int(entry[2]) == b_y), None)
        if workplace is None or len(workplace) < 7 or not isinstance(workplace[6], list):
            print("Pop rejected: workplace or assigned-worker list was not found.")
            return
        worker_index = next((i for i, stored_id in enumerate(workplace[6])
                             if int(stored_id) == unit_id), None)
        if worker_index is None:
            print("Pop rejected: requested worker is not assigned here.")
            return

        # Remove only after confirming the requested worker is assigned.
        workplace[6].pop(worker_index)
        if not workplace[6]:
            stop_work(workplace)
        if place_popped_unit:
            collected_at_timestamp = timestamp_now()
            level = 0 # TODO
            orientation = 0
            map["items"] += [[unit_id, unit_x, unit_y, orientation, collected_at_timestamp, level]]
    
    elif cmd == Constant.CMD_RT_LEVEL_UP:
        new_level = args[0]
        print("Level Up!:", new_level)
        map = save["maps"][0] # TODO : xp must be general, since theres no given town_id
        # MagicManager.onLevelUp: mana for each level gained from START_LEVEL_MANA_REWARD on.
        rules = game_config()["globals"]
        gained = int(new_level) - max(int(map["level"]), int(rules["START_LEVEL_MANA_REWARD"]) - 1)
        if gained > 0:
            state = save["privateState"]
            state["mana"] = int(state.get("mana") or 0) + gained * int(rules["MANA_REWARD_PER_LEVEL"])
        map["level"] = args[0]
        current_xp = map["xp"]
        min_expected_xp = get_xp_from_level(max(0, new_level - 1))
        map["xp"] = max(min_expected_xp, current_xp) # try to fix problems with not counting XP... by keeping up with client-side level counting

    elif cmd == "h5_level_reward":
        # HTML5: pay each newly reached level's reward once (PopupLevel).
        town = save["maps"][args[1]]
        state = save["privateState"]
        # Collecting only adds xp, so bring the level up to what the xp has earned.
        town["level"] = max(int(town["level"]), get_level_from_xp(town["xp"]))
        level = min(int(args[0]), int(town["level"]))
        last = int(state.get("h5RewardedLevel", 0))
        levels = game_config()["levels"]
        for number in range(last + 1, level + 1) if last else []:
            entry = levels[number - 1]
            amount = int(entry.get("reward_amount") or 0)
            kind = entry.get("reward_type")
            if kind == "c":
                save["playerInfo"]["cash"] += amount
            elif kind in ("g", "w", "s", "f"):
                town[{"g": "coins", "w": "wood", "s": "stone", "f": "food"}[kind]] += amount
        state["h5RewardedLevel"] = max(last, level)

    elif cmd == Constant.CMD_RT_PUBLISH_SCORE:
        new_xp = args[0]
        print("xp set to", new_xp)
        map = save["maps"][0] # TODO : xp must be general, since theres no given town_id
        map["xp"] = new_xp
        map["level"] = get_level_from_xp(new_xp)

    elif cmd == Constant.CMD_EXPAND:
        land_id = args[0]
        resource = args[1]
        town_id = int(args[2])
        print("Expansion", land_id, "purchased")
        map = save["maps"][town_id]
        if land_id in map["expansions"]:
            return
        # Substract resources
        expansion_prices = get_game_config()["expansion_prices"]
        exp = expansion_prices[len(map["expansions"]) - 1]
        if resource == "gold":
            to_substract = exp["coins"]
            save["maps"][town_id]["coins"] = max(save["maps"][town_id]["coins"] - to_substract, 0)
        elif resource == "cash":
            to_substract = exp["cash"]
            save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - to_substract, 0)
        # Add expansion
        map["expansions"].append(land_id)

    elif cmd == Constant.CMD_NAME_MAP:
        town_id =int(args[0])
        new_name = args[1]
        print(f"Map name changed to '{new_name}'.")
        save["playerInfo"]["map_names"][town_id] = new_name

    elif cmd == Constant.CMD_TRADE_RESOURCE:
        # Market (PopupMarket): args = [town_id, "w"|"s"|"f", sell, amount]
        town = save["maps"][int(args[0])]
        kind, sell, amount = args[1], int(args[2]) == 1, int(args[3])
        state = save["privateState"]
        traded = state.get("resourcesTraded")
        if not isinstance(traded, dict):
            traded = state["resourcesTraded"] = {}
        rules = game_config()["globals"]
        if timestamp_now() - int(town.get("timestampLastTrade", 0)) > rules["MARKET_PERIOD_HOURS"] * 3600:
            town["numTradesDone"] = 0
        resource = {"w": "wood", "s": "stone", "f": "food"}.get(kind)
        if not resource or amount not in (100, 200, 300) or town.get("numTradesDone", 0) >= 20:
            return
        base = rules["MARKET_BASE_COSTS"][kind] * amount / 100
        cost = int(base + base * traded.get(kind, 0) * rules["MARKET_INCREMENT"] + 0.5)
        if sell:
            cost = int(cost * rules["MARKET_SELL_PERCENTAGE"] + 0.5)
        if (sell and town[resource] < amount) or (not sell and town["coins"] < cost):
            return
        way = 1 if sell else -1
        town["coins"] += way * cost
        town[resource] -= way * amount
        town["numTradesDone"] = town.get("numTradesDone", 0) + 1
        town["timestampLastTrade"] = timestamp_now()
        traded[kind] = min(max(-rules["MARKET_MAX_DECREMENTS"], traded.get(kind, 0) - way), rules["MARKET_MAX_INCREMENTS"])

    elif cmd == Constant.CMD_EXCHANGE_CASH:
        town_id = args[0]
        print("Exchange cash -> coins.")
        save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - 5, 0)#maybe make function for editing resources
        save["maps"][town_id]["coins"] += 2500

    elif cmd == Constant.CMD_STORE_ITEM:
        x = args[0]
        y = args[1]
        town_id = int(args[2])
        item_id = args[3]
        print("Store", str(get_name_from_item_id(item_id)), "from", f"({x},{y})")
        map = save["maps"][town_id]
        for item in map["items"]:
            if item[0] == item_id and item[1] == x and item[2] == y:
                map["items"].remove(item)
                break
        length = len(save["privateState"]["gifts"])
        if length <= item_id:
            for i in range(item_id - length + 1):
                save["privateState"]["gifts"].append(0)
        save["privateState"]["gifts"][item_id] += 1

    elif cmd == Constant.CMD_STORE_ADD_ITEMS:
        item_ids = json.loads(args[0]) if isinstance(args[0], str) else args[0]
        gifts = save["privateState"]["gifts"]
        for item_id in map_ids(item_ids):
            print("Store gift", str(get_name_from_item_id(item_id)))
            gifts += [0] * (item_id + 1 - len(gifts))
            gifts[item_id] += 1

    elif cmd == Constant.CMD_DARTS_RESET:
        state = save["privateState"]
        now = timestamp_now()
        state.update(timeStampDartsReset=now, timeStampDartsNewFree=now, dartsBalloonsShot=[],
                     dartsRandomSeed=int(args[0]), dartsHasFree=True, dartsGotExtra=False)

    elif cmd == Constant.CMD_DARTS_NEW_FREE:
        save["privateState"].update(timeStampDartsNewFree=timestamp_now(), dartsHasFree=True)

    elif cmd == Constant.CMD_DARTS_SHOOT_BALLOON:
        index, paid = int(args[0]), bool(args[1])
        got_extra = len(args) > 2 and bool(args[2])
        state = save["privateState"]
        if 0 <= index < 25 and index not in state["dartsBalloonsShot"]:
            state["dartsBalloonsShot"].append(index)
            if paid:
                cost = int(game_config()["globals"]["DART_COST_CASH"])
                save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - cost, 0)
        state["dartsHasFree"] = False
        if got_extra:
            state["dartsGotExtra"] = True

    elif cmd == Constant.CMD_PLACE_GIFT:
        item_id = args[0]
        x = args[1]
        y = args[2]
        town_id = args[3]#unsure, both 3 and 4 seem to stay 0
        args[4]#unknown yet
        print("Add", str(get_name_from_item_id(item_id)), "at", f"({x},{y})")
        items = save["maps"][town_id]["items"]
        orientation = 0#TODO
        collected_at_timestamp = timestamp_now()
        level = 0
        items += [[item_id, x, y, orientation, collected_at_timestamp, level]]#maybe make function for adding items
        save["privateState"]["gifts"][item_id] -= 1
        if save["privateState"]["gifts"][item_id] == 0: #removes excess zeros at end if necessary
            while(save["privateState"]["gifts"][-1] == 0):
                save["privateState"]["gifts"].pop()  

    elif cmd == Constant.CMD_SELL_GIFT:
        item_id = args[0]
        town_id = args[1]
        print("Gift", str(get_name_from_item_id(item_id)), "sold on town:",town_id)
        gifts = save["privateState"]["gifts"]
        gifts[item_id] -= 1
        if gifts[item_id] == 0: #removes excess zeros at end if necessary
            while(len(gifts) != 0 and gifts[-1] == 0):
                gifts.pop()
        price_multiplier = -0.05
        if get_attribute_from_item_id(item_id, "cost_type") != "c":
            apply_cost(save["playerInfo"], save["maps"][town_id], item_id, price_multiplier)
    
    elif cmd == Constant.CMD_ACTIVATE_DRAGON:
        currency = args[0]
        print("Dragon nest activated.")
        if currency == 'c':
            save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - 50), 0)
        elif currency == 'g':
            map = save["maps"]
            map[0]["coins"] = max(int(map[0]["coins"] - 100000), 0)
        save["privateState"]["dragonNestActive"] = 1
        save["privateState"]["timeStampTakeCare"] = -1 # remove timer if any
    
    elif cmd == Constant.CMD_DESACTIVATE_DRAGON:
        print("Dragon nest deactivated.")
        pState = save["privateState"]
        pState["dragonNestActive"] = 0
        # reset step and dragon numbers
        pState["stepNumber"] = 0
        pState["dragonNumber"] = 0
        pState["timeStampTakeCare"] = -1 # remove timer if any

    elif cmd == Constant.CMD_NEXT_DRAGON_STEP:
        unknown = args[0]
        print("Dragon step increased.")
        pState = save["privateState"]
        pState["stepNumber"] += 1
        pState["timeStampTakeCare"] = timestamp_now()

    elif cmd == Constant.CMD_NEXT_DRAGON:
        print("Dragon step reset and dragonNumber increased.")
        pState = save["privateState"]
        pState["stepNumber"] = 0
        pState["dragonNumber"] += 1
        pState["timeStampTakeCare"] = -1 # remove timer

    elif cmd == Constant.CMD_DRAGON_BUY_STEP_CASH:
        price = args[0]
        print("Buy dragon step with cash.")
        save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - price), 0)
        save["privateState"]["timeStampTakeCare"] = -1 # remove timer

    elif cmd == Constant.CMD_RIDER_BUY_STEP_CASH:
        price = args[0]
        print("Buy rider step with cash.")
        save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - price), 0)
        save["privateState"]["riderTimeStamp"] = -1 # remove timer

    elif cmd == Constant.CMD_NEXT_RIDER_STEP:
        print("Rider step increased.")
        pState = save["privateState"]
        pState["riderStepNumber"] = pState.get("riderStepNumber", 0) + 1
        pState["riderTimeStamp"] = timestamp_now()
    
    elif cmd == Constant.CMD_SELECT_RIDER:
        number = int(args[0])
        pState = save["privateState"]
        if number == 1 or number == 2 or number == 3:
            pState["riderNumber"] = number
            print("Rider", number, "Selected.")
        else:
            pState["riderNumber"] = 0
            pState["riderStepNumber"] = 0
            pState["riderTimeStamp"] = -1 # remove timer
            print("Rider reset.")
    
    elif cmd == Constant.CMD_ORIENT:
        x = args[0]
        y = args[1]
        new_orientation = args[2]
        town_id = args[3]
        print("Item at", f"({x},{y})", "changed to orientation", new_orientation)
        map = save["maps"][town_id]
        for item in map["items"]:
            if item[1] == x and item[2] == y:
                item[3] = new_orientation
                break
    
    elif cmd == Constant.CMD_MONSTER_BUY_STEP_CASH:
        price = args[0]
        print("Buy monster step with cash.")
        save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - price), 0)
        save["privateState"]["timeStampTakeCareMonster"] = -1 # remove timer
    
    elif cmd == Constant.CMD_ACTIVATE_MONSTER:
        currency = args[0]
        print("Monster nest activated.")
        if currency == 'c':
            save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - 50), 0)
        elif currency == 'g':
            map = save["maps"]
            map[0]["coins"] = max(int(map[0]["coins"] - 100000), 0)
        save["privateState"]["monsterNestActive"] = 1
        save["privateState"]["timeStampTakeCareMonster"] = -1 # remove timer if any
    
    elif cmd == Constant.CMD_DESACTIVATE_MONSTER: # cmd called too late
        print("Monster nest deactivated.")
        pState = save["privateState"]
        pState["monsterNestActive"] = 0
        pState["stepMonsterNumber"] = 0
        pState["MonsterNumber"] = 0
        pState["timeStampTakeCareMonster"] = -1 # remove timer if any


    elif cmd == Constant.CMD_NEXT_MONSTER_STEP:
        print("Monster Step increased.")
        pState = save["privateState"]
        pState["stepMonsterNumber"] += 1
        pState["timeStampTakeCareMonster"] = timestamp_now()

    elif cmd == Constant.CMD_NEXT_MONSTER:
        print("Monster Step reset and Monster Number increased.")
        pState = save["privateState"]
        pState["stepMonsterNumber"] = 0
        pState["monsterNumber"] += 1
        pState["timeStampTakeCareMonster"] = -1 # remove timer

    elif cmd == Constant.CMD_COLLECT_MONDAY_BONUS:
        kind, value = str(args[0]), int(args[1])
        pState = save["privateState"]
        # Mondays are a week apart, so anything under two days is the same Monday in any time zone.
        if timestamp_now() - pState.get("timeStampMondayBonus", 0) < 2 * 86400:
            print("Monday bonus already collected")
            return
        pState["timeStampMondayBonus"] = timestamp_now()
        if kind == "g":
            save["maps"][0]["coins"] += value
        elif kind == "c":
            save["playerInfo"]["cash"] += value
        elif kind == "u":
            gifts = pState["gifts"]
            gifts += [0] * (value + 1 - len(gifts))
            gifts[value] += 1
        print("Monday bonus", kind, value)

    elif cmd == Constant.CMD_SURVIVAL_START:
        pState = save["privateState"]
        now = timestamp_now()
        hours = 3600 * 3          # SURVIVAL_HOURS_LIVE_REGENERATE
        used = [t for t in pState.get("survivalVidaTimeStamp", []) if now - t < hours]
        if len(used) < 3:
            used.append(now)
        elif pState.get("survivalVidasExtra", 0) > 0:
            pState["survivalVidasExtra"] -= 1
        pState["survivalVidaTimeStamp"] = used
        print("Survival started")

    elif cmd == Constant.CMD_SURVIVAL_BUY_LIFE:
        if save["playerInfo"]["cash"] >= 3:        # SURVIVAL_BUY_LIVE_CASH
            save["playerInfo"]["cash"] -= 3
            save["privateState"]["survivalVidasExtra"] = save["privateState"].get("survivalVidasExtra", 0) + 1
        print("Survival life bought")

    elif cmd == Constant.CMD_SURVIVAL_END:
        map_id, seconds = str(args[0]), int(args[1])
        prizes = json.loads(args[2]) if isinstance(args[2], str) else args[2]
        pState = save["privateState"]
        maps = pState.setdefault("survivalMaps", {})
        entry = maps.get(map_id) or {}
        maps[map_id] = {"ts": timestamp_now(), "tp": max(int(entry.get("tp", 0)), seconds)}
        gifts = pState["gifts"]
        for item_id, count in (prizes or {}).items():
            item_id = int(item_id)
            gifts += [0] * (item_id + 1 - len(gifts))
            gifts[item_id] += int(count)
        print("Survival ended after", seconds, "s, prizes", prizes)

    elif cmd == Constant.CMD_WIN_BONUS:
        coins = args[0]
        town_id = args[1]
        hero = args[2]
        claimId = args[3]
        cash = args[4]

        print("Claiming Win Bonus")
        map = save["maps"][town_id]

        if cash != 0:
            save["playerInfo"]["cash"] = save["playerInfo"]["cash"] + cash
            print("Added " + str(cash) + " Cash to players balance")

        if coins != 0:
            map["coins"] = map["coins"] + coins
            print("Added " + str(coins) + " Gold to players balance")

        if hero != 0:
            length = len(save["privateState"]["gifts"])
            if length <= hero:
                for i in range(hero - length + 1):
                    save["privateState"]["gifts"].append(0)
            save["privateState"]["gifts"][hero] += 1
            print("Added Hero ID=" + str(hero))

        pState = save["privateState"]
        pState["bonusNextId"] = claimId + 1
        pState["timestampLastBonus"] = timestamp_now()

    elif cmd == Constant.CMD_ADMIN_ADD_ANIMAL:
        subcatFunc = str(args[0])
        toBeAdded = int(args[1])
        print("Added", toBeAdded, get_item_from_subcat_functional(subcatFunc)["name"])

        # TODO
        # The daily limit (ANIMALS_PER_DAY) starts over each day.
        today = timestamp_now() // 86400
        if save["privateState"].get("h5AnimalDay") != today:
            save["privateState"]["h5AnimalDay"] = today
            save["privateState"]["arrayAnimals"] = {}
        oAnimals: dict = save["privateState"]["arrayAnimals"]
        oAnimals[subcatFunc] = toBeAdded + (oAnimals[subcatFunc] if subcatFunc in oAnimals else 0)
    
    elif cmd == Constant.CMD_GRAVEYARD_BUY_POTIONS:
        # no args
        print("Graveyard buy potion")
        # info from config
        graveyard_potions = get_game_config()["globals"]["GRAVEYARD_POTIONS"]
        amount = graveyard_potions["amount"]
        price_cash = graveyard_potions["price"]["c"]
        # pay
        save["playerInfo"]["cash"] = max(int(save["playerInfo"]["cash"] - price_cash), 0)
        # add potion
        save["privateState"]["potion"] += amount

    elif cmd == Constant.CMD_BUY_UNIT_WITH_CASH:
        # Altar of Heroes: one of the heroes for its cash price.
        unit_id, x, y, town_id = int(args[0]), args[1], args[2], args[4]
        price = int(get_attribute_from_item_id(unit_id, "cost_unit_cash") or 0)
        heroes = [int(h) for h in game_config()["globals"].get("HEROES", [])]
        if unit_id in heroes and 0 < price <= save["playerInfo"]["cash"]:
            map = save["maps"][town_id]
            save["playerInfo"]["cash"] -= price
            map["xp"] = map["xp"] + int(get_attribute_from_item_id(unit_id, "xp") or 0)
            map["items"] += [[unit_id, x, y, 0, timestamp_now(), 0, [], {}]]
            print("Hero bought:", str(get_name_from_item_id(unit_id)))

    elif cmd == Constant.CMD_UNLOCK_SKIN:
        # Weather Machine: a landscape is paid for once.
        skins = save["privateState"].get("unlockedSkins")
        if not isinstance(skins, dict):
            skins = save["privateState"]["unlockedSkins"] = {}
        price = int(game_config()["globals"].get("COST_UNLOCK_SKIN", 20))
        skin = str(int(args[0]))
        if skin not in skins and save["playerInfo"]["cash"] >= price:
            save["playerInfo"]["cash"] -= price
            skins[skin] = True

    elif cmd == Constant.CMD_SET_SKIN:
        skin = int(args[1])
        if skin == 0 or str(skin) in (save["privateState"].get("unlockedSkins") or {}):
            save["maps"][args[0]]["skin"] = skin

    elif cmd == Constant.CMD_RESURRECT_HERO:
        unit_id = int(args[0])
        x = args[1]
        y = args[2]
        town_id = args[3]
        map = save["maps"][town_id]
        if resurrect(save, map, unit_id, len(args) > 4 and str(args[4]) == '1'):
            print("Resurrect", str(get_name_from_item_id(unit_id)), "from graveyard")
            map["items"] += [[unit_id, x, y, 0, timestamp_now(), 0, [], {}]]

    elif cmd == Constant.CMD_BUY_SUPER_OFFER_PACK:
        town_id = args[0]
        unknown2 = args[1] # this is probably the super offer pack ID?
        items = args[2]
        cash_used = args[3]
        
        map = save["maps"][town_id]

        item_array = items.split(',')
        for item in item_array:
            item_id = int(item)
            length = len(save["privateState"]["gifts"])
            if length <= item_id:
                for i in range(item_id - length + 1):
                    save["privateState"]["gifts"].append(0)
            save["privateState"]["gifts"][item_id] += 1

        save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - cash_used, 0)#maybe make function for editing resources
        print(f"Used {cash_used} cash to buy super offer pack!")

    elif cmd == Constant.CMD_SET_STRATEGY:
        strategy_type = args[0]
        type_name = get_strategy_type(strategy_type)
        save["privateState"]["strategy"] = strategy_type
        print(f"Set defense strategy type to {type_name}")

    elif cmd == Constant.CMD_START_QUEST:
        quest_id = args[0]
        town_id = args[1]
        print(f"Start quest {quest_id}")

    elif cmd == Constant.CMD_END_QUEST:
        data = json.loads(args[0])
        town_id = data["map"]
        gold_gained = data["resources"]["g"]
        xp_gained = data["resources"]["x"]
        units = data["units"]
        win = data["win"] == 1
        duration_sec = data["duration"]
        voluntary_end = data["voluntary_end"] == 1
        quest_id = int(data["quest_id"])
        item_rewards = data["item_rewards"] if "item_rewards" in data else None
        activators_left = data["activators_left"] if "activators_left" in data else None
        difficulty = data["difficulty"]

        end_quest(save, town_id, str(quest_id), win, difficulty, gold_gained, xp_gained,
                  units if data.get("client") == "html5" else [])

        print(f"Ended quest {quest_id}.")

    elif cmd == Constant.CMD_END_ATTACK:
        data = json.loads(args[0])
        if data.get("client") != "html5":
            print("Ignored end of attack (Flash client).")
            return
        end_attack(save, data["map"], data["resources"]["g"], data["resources"]["x"], data["honor"], data["units"], data.get("win", 0))
        print(f"Ended attack on {data['victim']}.")

    elif cmd == Constant.CMD_ADD_COLLECTABLE:
        collection_id = int(args[0])
        collectible_id = int(args[1])
        if get_collection(collection_id) and 1 <= collectible_id <= 5:
            collection_row(save, collection_id)[collectible_id] += 1

    elif cmd == Constant.CMD_FINISH_COLLECTION:
        finish_collection(save, int(args[0]), len(args) > 2 and int(args[1]) == 1, int(args[2]) if len(args) > 2 else 0)

    else:
        print(f"Unhandled command '{cmd}' -> args", args)
        return
    


# ---- Collections -------------------------------------------------------------
# privateState.collections[id] = [claimed, x1..x5] (original CollectableManager).
with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "client", "assets", "collections.json"), encoding="utf-8") as f:
    COLLECTIONS = {c["id"]: c for c in json.load(f)}

def get_collection(collection_id):
    return COLLECTIONS.get(collection_id)

def collection_row(save, collection_id):
    rows = save["privateState"].setdefault("collections", [])
    while len(rows) <= collection_id:
        rows.append([])
    row = rows[collection_id]
    row += [0] * (6 - len(row))
    return row

def finish_collection(save, collection_id, with_cash, price):
    collection = get_collection(collection_id)
    if not collection:
        return
    row = collection_row(save, collection_id)
    if with_cash:
        save["playerInfo"]["cash"] = max(save["playerInfo"]["cash"] - price, 0)
    elif not all(n > 0 for n in row[1:]):
        print("Collection not complete.")
        return
    row[0] = 1
    row[1:] = [max(n - 1, 0) for n in row[1:]]
    gifts = save["privateState"]["gifts"]
    gifts += [0] * (collection["reward"] + 1 - len(gifts))
    gifts[collection["reward"]] += 1
    done = save["privateState"].get("collectionsCompleted")
    if not isinstance(done, list):
        done = save["privateState"]["collectionsCompleted"] = []
    if collection_id not in done:
        done.append(collection_id)

# ---- Farms, mills and mines (HTML5 client) ---------------------------------
# Rules from the original client (Config.as, IsoElement.collect, PopupCollect):
# villagers work inside the building, each extra one adds 20%; buildings listed in
# COLLECT_VARIABLE_IDS wait for the player to pick a work time; a farm costs a third
# of its harvest in wood to replant and is lost if the wood is not there.
CMD_H5_ACTIVATE = "h5_activate"
CMD_H5_COLLECT = "h5_collect"
CMD_H5_SPEED_BUILD = "h5_speed_build"
COLLECT_SECONDS = [5 * 60, 60 * 60, 240 * 60, 480 * 60]
COLLECT_MULTIPLIER = [0.5, 1, 2, 3]
RESOURCE_KEYS = {"w": "wood", "g": "coins", "s": "stone", "f": "food"}
SUBCAT_FARM = "122"

def is_variable(item_id):
    return int(item_id) in get_game_config()["globals"]["COLLECT_VARIABLE_IDS"]

def building_state(building):
    while len(building) < 8:
        building.append([] if len(building) == 6 else {})
    if not isinstance(building[6], list):
        building[6] = []
    if not isinstance(building[7], dict):
        building[7] = {}
    return building[6], building[7]

def stop_work(building):
    _, attrs = building_state(building)
    attrs["cp"] = 0
    building[4] = timestamp_now()

def activate_production(building, choice):
    workers, attrs = building_state(building)
    if not workers or not is_variable(building[0]) or choice not in (1, 2, 3, 4) or int(attrs.get("cp", 0)):
        print("Work time rejected.")
        return
    attrs["cp"] = choice
    building[4] = timestamp_now()

def collect_production(player, town, building):
    item_id = int(building[0])
    workers, attrs = building_state(building)
    kind = get_attribute_from_item_id(item_id, "collect_type")
    resource = RESOURCE_KEYS.get(kind)
    # Temple, Cash Wonder, ranches...: no workers, they just pay again after `activation` seconds.
    if str(get_attribute_from_item_id(item_id, "subcat_functional")) not in ("121", SUBCAT_FARM, "124"):
        wait = float(get_attribute_from_item_id(item_id, "activation") or 0)
        if wait <= 0 or (resource is None and kind != "c") or timestamp_now() - building[4] < int(wait):
            print("Collect rejected: not ready yet.")
            return
        amount = int(get_attribute_from_item_id(item_id, "collect"))
        if kind == "c":
            player["cash"] += amount
        else:
            town[resource] += amount
        apply_collect_xp(town, item_id)
        building[4] = timestamp_now()
        return
    if not workers or resource is None:
        print("Collect rejected: nothing is working here.")
        return
    multiplier = 1
    wait = float(get_attribute_from_item_id(item_id, "activation") or 0)
    if is_variable(item_id):
        choice = int(attrs.get("cp", 0))
        if choice not in (1, 2, 3, 4):
            print("Collect rejected: no work time chosen.")
            return
        multiplier, wait = COLLECT_MULTIPLIER[choice - 1], COLLECT_SECONDS[choice - 1]
    if timestamp_now() - building[4] < int(wait):
        print("Collect rejected: not ready yet.")
        return
    base = int(get_attribute_from_item_id(item_id, "collect"))
    amount = int((base * (5 + len(workers) - 1) // 5) * multiplier)  # +20% per extra villager
    if str(get_attribute_from_item_id(item_id, "subcat_functional")) == SUBCAT_FARM:
        replant = (2 * base + 3) // 6  # round(collect / 3)
        if town["wood"] < replant:
            for unit_id in workers:
                town["items"] += [[unit_id, building[1], building[2], 0, timestamp_now(), 0]]
            town["items"].remove(building)
            print("Farm lost: not enough wood to replant.")
            return
        town["wood"] -= replant
    town[resource] += amount
    apply_collect_xp(town, item_id)
    building[4] = timestamp_now()
    if is_variable(item_id):
        attrs["cp"] = 0


# Wizardry (PopupWizardry, PopupBuyMana, MagicManager). privateState.magics maps a learnt spell id
# to how many times it has been cast; the spell grows a level at 25 and at 50 casts.
def apply_magic(save, cmd, args):
    config = game_config()
    rules = config["globals"]
    player, state = save["playerInfo"], save["privateState"]
    magics = state.get("magics") or {}
    state["magics"] = magics
    mana = int(state.get("mana") or 0)
    spells = {int(m["id"]): m for m in config["magics"]}

    def pay(town, cash, price_cash, price_gold):
        wallet, key, price = (player, "cash", price_cash) if cash else (save["maps"][town], "coins", price_gold)
        if int(wallet[key]) < price:
            return False
        wallet[key] = int(wallet[key]) - price
        return True

    if cmd == Constant.CMD_BUY_MANA:          # [town, with cash]
        if pay(int(args[0]), int(args[1]), int(rules["COST_MANA_CASH"]), int(rules["COST_MANA_GOLD"])):
            state["mana"] = mana + int(rules["MANA_PER_PURCHASE"])
    elif cmd == Constant.CMD_BUY_MAGIC:       # [spell, town, with cash]
        spell = spells.get(int(args[0]))
        if spell and str(spell["id"]) not in magics and pay(int(args[1]), int(args[2]), int(spell["cash"]), int(spell["gold"])):
            magics[str(spell["id"])] = 0
    else:                                     # use_magic [spell]
        spell = spells.get(int(args[0]))
        if spell and str(spell["id"]) in magics and mana >= int(spell["mana"]):
            state["mana"] = mana - int(spell["mana"])
            magics[str(spell["id"])] += 1


# Supreme Dragon Temple (PopupBahamutSupremeInvocationTemple): twelve offerings, 48 hours apart.
TEMPLE_RESOURCES = {0: ("coins", 100000), 1: ("stone", 100000), 2: ("wood", 100000), 3: ("food", 100000)}

def apply_temple(save, cmd, args):
    state, player, town = save["privateState"], save["playerInfo"], save["maps"][0]
    if cmd == Constant.CMD_BAHAMUT_SUPREME_INVOCATION_TEMPLE_RESET:
        state["templeStep"], state["timeStampTemple"] = [], 0
    elif cmd == Constant.CMD_BAHAMUT_SUPREME_INVOCATION_TEMPLE_BUY_TIME:
        if int(player["cash"]) >= 5:
            player["cash"] = int(player["cash"]) - 5
            state["timeStampTemple"] = -1
    else:   # [step]; a sacrificed dragon arrives as its own "kill"
        step = int(args[0])
        done = state.get("templeStep") if isinstance(state.get("templeStep"), list) else []
        if not 0 <= step < 12 or step in done:
            return
        if step in TEMPLE_RESOURCES:
            key, amount = TEMPLE_RESOURCES[step]
            town[key] = max(int(town[key]) - amount, 0)
        elif step == 4:
            state["mana"] = max(int(state.get("mana") or 0) - 50, 0)
        elif step == 5:
            player["cash"] = max(int(player["cash"]) - 50, 0)
        state["templeStep"] = done + [step]
        state["timeStampTemple"] = timestamp_now()
