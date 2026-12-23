"""Copy the fixed enemy-camp layouts out of the decompiled QuestsInMap.as (0.9.26b) into JSON."""
import json, os, re

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
SRC = os.path.join(ROOT, "analysis", "original-enemy-camps", "scripts", "quest", "QuestsInMap.as")
# camp number -> (function, prize item for a human player)
CAMPS = {1: ("spawnQuestGokuArchers", 86), 2: ("spawnQuestKidnappedUnits", 90), 5: ("spawnQuestRebelTroll", 87),
         6: ("spawnQuestPrinceArthur", 85), 8: ("spawnQuestKaspar2", 237), 10: ("spawnQuestKaspar4", 238),
         12: ("spawnQuestKaspar6", 257)}

source = open(SRC, encoding="utf-8").read()
out = {}
for number, (name, prize) in CAMPS.items():
    body = re.search(rf"function {name}\(\) : void(.*?)spawnSavedQuest", source, re.S).group(1)
    pieces = re.findall(r'"yx":(\d+),\s*"id":(\d+)', body)
    out[number] = {"prize": prize, "pieces": [[int(yx) % 100, int(yx) // 100, int(i)] for yx, i in pieces]}
with open(os.path.join(ROOT, "client", "assets", "camps.json"), "w") as f:
    json.dump(out, f, separators=(",", ":"))
print({n: len(c["pieces"]) for n, c in out.items()})
