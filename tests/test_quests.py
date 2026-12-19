"""Tests for the mission and quest rules. Run from the repo root:  python -m unittest discover tests"""
import copy
import json
import os
import sys
import unittest

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, ROOT)

import quests
from get_game_config import get_game_config

with open(os.path.join(ROOT, "villages", "initial.json"), encoding="utf-8") as f:
    INITIAL = json.load(f)

GLOBALS = get_game_config()["globals"]
ISLE_ORDER = [str(i) for i in GLOBALS["ISLE_ORDER"]]


def new_save():
    save = copy.deepcopy(INITIAL)
    save["privateState"]["completedMissions"] = []
    save["privateState"]["rewardedMissions"] = []
    return save


class MissionTests(unittest.TestCase):
    def test_complete_then_reward_gives_gold_once(self):
        save = new_save()
        coins = save["maps"][0]["coins"]
        reward = quests.get_mission_from_id(2)["reward"]

        self.assertTrue(quests.complete_mission(save, 2))
        self.assertTrue(quests.reward_mission(save, 0, 2))
        self.assertEqual(save["maps"][0]["coins"], coins + reward)

        # Replaying the same commands must not pay again
        self.assertFalse(quests.complete_mission(save, 2))
        self.assertFalse(quests.reward_mission(save, 0, 2))
        self.assertEqual(save["maps"][0]["coins"], coins + reward)
        self.assertEqual(save["privateState"]["completedMissions"], [2])
        self.assertEqual(save["privateState"]["rewardedMissions"], [2])

    def test_no_reward_before_completion(self):
        save = new_save()
        coins = save["maps"][0]["coins"]
        self.assertFalse(quests.reward_mission(save, 0, 2))
        self.assertEqual(save["maps"][0]["coins"], coins)

    def test_skipping_costs_cash_once(self):
        save = new_save()
        save["playerInfo"]["cash"] = 10
        price = int(GLOBALS["PRICE_COMPLETE_GOAL"])
        self.assertTrue(quests.complete_mission(save, 5, skipped_with_cash=True))
        self.assertEqual(save["playerInfo"]["cash"], 10 - price)
        self.assertFalse(quests.complete_mission(save, 5, skipped_with_cash=True))
        self.assertEqual(save["playerInfo"]["cash"], 10 - price)

    def test_skipping_without_cash_is_refused(self):
        save = new_save()
        save["playerInfo"]["cash"] = 0
        self.assertFalse(quests.complete_mission(save, 5, skipped_with_cash=True))
        self.assertNotIn(5, save["privateState"]["completedMissions"])

    def test_unknown_mission_and_town_are_ignored(self):
        save = new_save()
        self.assertFalse(quests.complete_mission(save, 99999))
        self.assertTrue(quests.complete_mission(save, 2))
        self.assertFalse(quests.reward_mission(save, 7, 2))
        self.assertFalse(quests.reward_mission(save, 0, 99999))


class QuestTests(unittest.TestCase):
    def result(self, quest_id, win=True, difficulty=1, gold=100, xp=50):
        return {"map": 0, "resources": {"g": gold, "x": xp}, "units": [], "win": 1 if win else 0,
                "duration": 60, "voluntary_end": 0, "quest_id": quest_id, "difficulty": difficulty}

    def test_win_unlocks_next_island_in_order(self):
        save = new_save()
        save["privateState"]["unlockedQuestIndex"] = 0
        quests.end_quest(save, self.result(int(ISLE_ORDER[0])))
        self.assertEqual(save["privateState"]["unlockedQuestIndex"], 1)
        # Replaying an earlier island never locks anything again
        quests.end_quest(save, self.result(int(ISLE_ORDER[0])))
        self.assertEqual(save["privateState"]["unlockedQuestIndex"], 1)

    def test_loss_unlocks_nothing_and_sets_no_stars(self):
        save = new_save()
        save["privateState"]["unlockedQuestIndex"] = 0
        quests.end_quest(save, self.result(int(ISLE_ORDER[0]), win=False))
        self.assertEqual(save["privateState"]["unlockedQuestIndex"], 0)
        self.assertEqual(save["privateState"]["questsRank"], {})

    def test_stars_keep_the_best_difficulty(self):
        save = new_save()
        quests.end_quest(save, self.result(int(ISLE_ORDER[0]), difficulty=3))
        quests.end_quest(save, self.result(int(ISLE_ORDER[0]), difficulty=1))
        self.assertEqual(save["privateState"]["questsRank"][ISLE_ORDER[0]], 3)

    def test_rewards_are_added_and_capped(self):
        save = new_save()
        coins, xp = save["maps"][0]["coins"], save["maps"][0]["xp"]
        quests.end_quest(save, self.result(int(ISLE_ORDER[0]), gold=250, xp=40))
        self.assertEqual(save["maps"][0]["coins"], coins + 250)
        self.assertEqual(save["maps"][0]["xp"], xp + 40)

        save = new_save()
        coins, xp = save["maps"][0]["coins"], save["maps"][0]["xp"]
        out = quests.end_quest(save, self.result(int(ISLE_ORDER[0]), gold=10**9, xp=10**9))
        self.assertEqual(out["gold"], GLOBALS["MAX_GOLD_GOD_QUEST"])
        self.assertEqual(out["xp"], GLOBALS["MAX_XP_GOD_QUEST"])
        self.assertEqual(save["maps"][0]["coins"], coins + GLOBALS["MAX_GOLD_GOD_QUEST"])

    def test_negative_rewards_are_ignored(self):
        save = new_save()
        coins = save["maps"][0]["coins"]
        quests.end_quest(save, self.result(int(ISLE_ORDER[0]), gold=-500, xp=-5))
        self.assertEqual(save["maps"][0]["coins"], coins)

    def test_quest_times_only_recorded_when_cooldown_enabled(self):
        save = new_save()
        quests.end_quest(save, self.result(int(ISLE_ORDER[0])))
        self.assertEqual(save["maps"][0]["questTimes"], [])

        quests.QUEST_COOLDOWN_ENABLED = True
        try:
            quests.end_quest(save, self.result(int(ISLE_ORDER[0])))
        finally:
            quests.QUEST_COOLDOWN_ENABLED = False
        self.assertIn(ISLE_ORDER[0], save["maps"][0]["questTimes"])


if __name__ == "__main__":
    unittest.main()
