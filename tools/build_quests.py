#!/usr/bin/env python3
"""Build client/assets/quests.json and the island terrain from the original client.

    python tools/build_quests.py --scripts <decompiled 1.4.07 scripts> --ffdec ffdec.jar

Start tile, terrain, island shape, free units and gold rewards are read from each quest class.
The hardcore and god islands (and a few others) took their gold from a server table (QUEST_GOLD_REWARD)
that is not in this repository; their rewards are marked "goldEstimated".
"""
import argparse, json, os, re, subprocess, tempfile
import xml.etree.ElementTree as ET
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LANDS = {1000: "terreno", 1001: "terrenodesierto", 1002: "terrenohielo", 1003: "terrenomar2",
         1004: "terrenomineral", 1005: "terrenoselva", 1006: "terrenonubes"}


def export_island_button(ffdec):
    """NewQuestIslandButtonMC (0.9.26b) without its lock children; the client draws the lock itself,
    so open islands do not look locked. Cropped like tools/export_ui.py so the position stays."""
    swf = os.path.join(ROOT, "assets", "flash", "SocialEmpires0926bsec.swf")
    run = lambda *args: subprocess.run(["java", "-jar", ffdec, *args], check=True, stdout=subprocess.DEVNULL,
                                       stderr=subprocess.DEVNULL, timeout=900)
    with tempfile.TemporaryDirectory() as tmp:
        xml, stripped = os.path.join(tmp, "a.xml"), os.path.join(tmp, "b.swf")
        run("-swf2xml", swf, xml)
        tree = ET.parse(xml)
        sprite = next(t for t in tree.getroot().find("tags") if t.get("spriteId") == "3415")
        children = sprite.find("subTags")

        def render(source, folder):
            run("-selectid", "3415", "-format", "sprite:png", "-export", "sprite", folder, source)
            return Image.open(os.path.join(folder, os.listdir(folder)[0], "1.png")).convert("RGBA")

        full = render(swf, os.path.join(tmp, "full"))
        for tag in list(children):
            if tag.get("name") in ("lock", "mcLevelLock", "stars"):
                children.remove(tag)
        tree.write(os.path.join(tmp, "b.xml"))
        run("-xml2swf", os.path.join(tmp, "b.xml"), stripped)
        clean = render(stripped, os.path.join(tmp, "clean"))
        # Removing children can shrink the sprite's canvas on the top/left: line both up bottom-right.
        canvas = Image.new("RGBA", full.size)
        canvas.paste(clean, (full.width - clean.width, full.height - clean.height))
        canvas.crop(full.getchannel("A").getbbox()).save(
            os.path.join(ROOT, "client", "assets", "ui", "world_quest_island_button.png"), optimize=True)
        print("island button", full.size, clean.size)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--scripts", required=True)
    ap.add_argument("--ffdec", required=True)
    a = ap.parse_args()
    export_island_button(a.ffdec)
    read = lambda p: open(os.path.join(a.scripts, p), encoding="utf-8").read()
    consts = dict(re.findall(r'const (\w+):\w+ = "?(\w+)"?;', read("core/Constants.as")))
    quest = read("quest/Quest.as")
    classes = {consts[c]: n for c, n in re.findall(r'param1 == Constants\.(\w+)\)\s*\{[^}]*?new (\w+)\(\)', quest)}
    golds = {k: [int(x) for x in v.split(",")] for k, v in
             re.findall(r'GOLD_REWARD_(\w+):Array = \[([\d,]+)\]', quest)}

    def chain(name):
        out = []
        while name and os.path.exists(os.path.join(a.scripts, "quest", name + ".as")):
            src = read(f"quest/{name}.as")
            out.append(src)
            m = re.search(r"class %s extends (\w+)" % name, src)
            name = m.group(1) if m and m.group(1) != "QuestBase" else None
        return out

    def find(sources, pattern):
        for s in sources:
            m = re.search(pattern, s, re.S)
            if m:
                return m
        return None

    config = json.load(open(os.path.join(ROOT, "config", "game_config_20120826.json")))
    order = config["globals"]["ISLE_ORDER"]
    names = {"ISLA_TROLLS_1": "100000006"}
    gold_of = {"100000006": "ISLA_TROLLS_1", "100000007": "ISLA_TROLLS_2", "100000008": "ISLA_TROLLS_3",
               "100000002": "ISLA_YETI", "100000012": "ISLA_TROLLS_4", "100000021": "ISLA_VIKINGO",
               "100000022": "ISLA_EGYPT", "100000003": "ISLA_GOLEM", "100000028": "ISLA_DRAGON",
               "100000033": "ISLA_DRAGON"}
    quests, lands = [], set()
    for index, qid in enumerate(order):
        cls = classes[qid]
        src = chain(cls)
        tile = find(src, r'getInitTile\(\)[^{]*\{\s*return \{\s*"tx":(\d+),\s*"ty":(\d+)')
        land = find(src, r'getTerrainTileId\(\)[^{]*\{\s*return Constants\.(\w+);')
        shape = find(src, r'\b(?:arr|arrayTiles|map)(?::Array)? = \[([\d,]+)\];')
        free = find(src, r'getFreeUnits\(\)[^{]*\{\s*return ([^;]*);')
        free_units = []
        if free:
            for unit, count in re.findall(r"\[([\w.]+),(\d+)\]", free.group(1)):
                unit = int(consts[unit.split(".")[1]]) if "." in unit else int(unit)
                free_units.append([unit, int(count)])
        if qid == "100000006":      # High Elf: listed by 0.9.26b, emptied in the 1.4.07 class
            free_units = [[557, 1]]
        gold_name = find(src, r"return Quest\.GOLD_REWARD_(\w+)\[") 
        gold_name = gold_name.group(1) if gold_name else gold_of.get(qid)
        chain_text = " ".join(src)
        if "QuestIslaCivilizacion" in chain_text:
            goal = "townhalls"
        elif "QuestIslaTrollsGeneric" in chain_text:
            goal = "chest"
        else:
            goal = "units"
        # Enemy strength for the 2nd and 3rd star (difficulty setter of each quest family).
        if goal == "chest":
            scaling = "copies"
        elif "QuestBossYeti" in chain_text or "QuestBossWorm" in chain_text:
            scaling = "double"
        else:
            scaling = "tenpercent"
        land_id = int(consts[land.group(1)]) if land else 1000
        lands.add(land_id)
        q = {"id": qid, "index": index, "class": cls, "goal": goal, "scaling": scaling,
             "start": [int(tile.group(1)), int(tile.group(2))] if tile else [50, 50],
             "land": land_id - 1000, "shape": [int(x) for x in shape.group(1).split(",")] if shape else [1] * 25,   # no table: all land
             "free": free_units}
        # Bosses the original creates by script (not part of the saved map). Stats per star.
        if qid == "100000028":   # QuestBossDragon: break the giant egg, then the dragon appears
            q["goal"] = "egg"
            q["boss"] = {"egg": 437, "unit": 657, "at": [49, 26],
                         "stats": [{"attack": 35, "velocity": 10, "life": 12000},
                                   {"attack": 40, "velocity": 13, "life": 20000},
                                   {"attack": 47, "velocity": 20, "life": 30000}]}
        if qid == "100000033":   # QuestBossDragon2: two golden dragons and the deadly dragon
            q["start"] = [50, 90]
            q["spawn"] = [[739, 12, 90], [739, 16, 79], [1532, 79, 33]]
        if gold_name in golds:
            q["gold"] = golds[gold_name]
        else:
            q["gold"], q["goldEstimated"] = golds["ISLA_WORM"], True
        quests.append(q)

    out_dir = os.path.join(ROOT, "client", "assets", "terrain", "quest")
    os.makedirs(out_dir, exist_ok=True)
    frames = sorted({f for q in quests if q["shape"] for f in q["shape"]} - {5})
    for land in sorted(lands):
        name = LANDS[land]
        with tempfile.TemporaryDirectory() as tmp:
            subprocess.run(["java", "-jar", a.ffdec, "-format", "sprite:png", "-export", "sprite", tmp,
                            os.path.join(ROOT, "assets", "buildingsprites", name + ".swf")],
                           check=True, stdout=subprocess.DEVNULL, timeout=900)
            folder = next(os.path.join(tmp, d) for d in os.listdir(tmp) if d.endswith(name))
            for f in frames:
                path = os.path.join(folder, f"{f}.png")
                if os.path.exists(path):
                    Image.open(path).convert("RGBA").save(os.path.join(out_dir, f"{land - 1000}_{f}.webp"),
                                                          quality=88, method=6)
    json.dump(quests, open(os.path.join(ROOT, "client", "assets", "quests.json"), "w"), indent=1)
    for q in quests:
        print(q["index"], q["id"], q["class"], q["goal"], q["start"], q["land"], q["free"],
              q["gold"][0], "EST" if q.get("goldEstimated") else "", "" if q["shape"] else "NOSHAPE")


if __name__ == "__main__":
    main()
