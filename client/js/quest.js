// Island quests (original quest/*.as). /client/?quest=<id> loads the saved quest map with its original
// placement, lands the player's army on the island's start tile and runs the island's goal.
// Data: assets/quests.json (tools/build_quests.py). Nothing but the final result is saved.
import { TILE_H, tileTop, MAP_SIZE } from "./iso.js";
import { BIG_TILE } from "./terrain.js";

// Constants.SUBCATFUNC_*
const DECO = 411, TREASURE = 811, ACTIVATOR = 812, ATREZZO = 1011, TOWNHALL = 135;
const NEUTRAL = new Set([DECO, TREASURE, ACTIVATOR, ATREZZO]);
const STAY_HOME = new Set([71, 73, 74, 75, 76, 88, 90]);   // IsoEngine.getCurrentArmy leaves these behind
const RECOVERED = 0.6;   // PERCENT_UNITS_RECOVERED_ISLE
const num = v => Number(v) || 0;

export const questIdFromUrl = () => new URLSearchParams(location.search).get("quest");

// Which star is being played: one above the best already earned, at most 3.
export const difficultyOf = (privateState, id) => Math.min(3, num(privateState?.questsRank?.[id]) + 1);

export async function loadQuest(id, { api, info, itemDefs }) {
    const [list, data] = await Promise.all([
        fetch("assets/quests.json").then(r => r.json()),
        api.getNeighborInfo(id),
    ]);
    const def = list.find(q => q.id === id);
    if (!def || !data?.map?.items) throw new Error("Unknown quest " + id);
    const difficulty = difficultyOf(info.privateState, id);
    const home = info.map;
    const foes = new Set(), neutral = new Set(), mine = new Set(), gifts = new Set();
    const items = data.map.items.map(i => [...i]);
    const free = new Map(def.free);

    for (const item of items) {
        const d = itemDefs.get(Number(item[0]));
        if (!d) continue;
        if (Number(item[0]) === def.boss?.egg) { foes.add(item); continue; }   // the egg to break
        if (d.type !== "u" && NEUTRAL.has(Number(d.subcat_functional))) { neutral.add(item); continue; }
        const gift = free.get(Number(item[0]));
        if (d.type === "u" && gift > 0) { free.set(Number(item[0]), gift - 1); mine.add(item); gifts.add(item); }
        else foes.add(item);
    }

    // Free tiles around a spot, nearest first.
    const taken = new Set();
    for (const item of items) {
        const d = itemDefs.get(Number(item[0]));
        if (!d) continue;
        const w = d.type === "u" ? 1 : num(d.width) || 1, h = d.type === "u" ? 1 : num(d.height) || 1;
        for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) taken.add(`${item[1] - x},${item[2] - y}`);
    }
    const spot = (tx, ty) => {
        for (let r = 0; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
            const x = tx + dx, y = ty + dy, key = `${x},${y}`;
            if (x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || taken.has(key)) continue;
            if (def.shape[Math.floor(x / BIG_TILE) + 5 * Math.floor(y / BIG_TILE)] === 5) continue;   // water
            taken.add(key);
            return [x, y];
        }
        return [tx, ty];
    };
    const add = (unit, at, set) => {
        const [x, y] = spot(...at);
        const item = [unit, x, y, 0, 0, 0];
        items.push(item); set.add(item);
        return item;
    };

    // The army: everything that fights in the home village, plus the island's free units still owed.
    const camp = new Set((home.h5Camp || []).map(String));
    for (const item of home.items) {
        if (camp.has(String(item.slice(0, 3)))) continue;                  // the village's enemy camp
        const d = itemDefs.get(Number(item[0]));
        if (d?.race && d.race !== home.race) continue;   // enemy camp soldiers standing in the village
        if (d?.type === "u" && num(d.attack) > 0 && !STAY_HOME.has(Number(d.subcat_functional))) add(Number(item[0]), def.start, mine);
    }
    for (const [unit, count] of free) for (let n = 0; n < count; n++) gifts.add(add(unit, def.start, mine));
    // Scripted enemies (QuestBossDragon2).
    for (const [unit, x, y] of def.spawn || []) add(unit, [x, y], foes);
    // Stars 2 and 3 on the troll islands bring extra copies of every enemy unit.
    if (def.scaling === "copies") {
        for (const item of [...foes]) {
            if (itemDefs.get(Number(item[0]))?.type !== "u") continue;
            for (let n = 1; n < difficulty; n++) add(Number(item[0]), [item[1], item[2]], foes);
        }
    }

    const map = {
        ...home, items, expansions: Array.from({ length: 25 }, (_, i) => i + 1),
        skin: data.map.skin, race: home.race, h5Camp: [],
    };
    return { id, def, difficulty, map, foes, neutral, mine, gifts, items };
}

// Island ground: one 20x20 block per table entry; frame 5 is open water.
export async function buildQuestTerrain(def) {
    const land = new PIXI.Container();
    const frames = new Map(await Promise.all([...new Set(def.shape)].filter(f => f !== 5).map(async f =>
        [f, await PIXI.Assets.load(`assets/terrain/quest/${def.land}_${f}.webp`).catch(() => null)])));
    def.shape.forEach((frame, i) => {
        const texture = frames.get(frame);
        if (!texture) return;
        const bx = i % 5, by = Math.floor(i / 5), top = tileTop(bx * BIG_TILE, by * BIG_TILE);
        const sprite = new PIXI.Sprite(texture);
        // The land art is 2204x1094 around a 2160x1080 diamond.
        sprite.position.set(top.x - sprite.width / 2, top.y - (sprite.height - BIG_TILE * TILE_H) / 2);
        land.addChild(sprite);
    });
    return land;
}

export function createQuest(quest, ctx) {
    const { def, difficulty, foes, mine } = quest;
    const { itemDefs, placed, api } = ctx;
    const started = Date.now();
    const losses = new Map();   // unit id -> killed
    let gold = 0, xp = 0, over = false, bossOut = false, chestOpen = false, goldPerKill = 0, pot = 0;

    const bar = document.getElementById("quest-bar");
    const text = bar.querySelector("span");
    bar.hidden = false;
    bar.querySelector("#quest-army").onclick = () => ctx.selectArmy();
    bar.querySelector("#quest-retreat").onclick = () => ctx.confirm("Retreat from this island?", () => finish(false, true));

    const alive = p => !p.c?.dead;
    const enemyUnits = () => placed.filter(p => p.foe && p.def.type === "u" && alive(p));
    const townhalls = () => placed.filter(p => p.foe && Number(p.def.subcat_functional) === TOWNHALL && alive(p));
    const ownUnits = () => placed.filter(p => p.mine && alive(p));
    const givesGold = p => p.foe && num(p.def.attack) > 0 && !num(p.def.collect);

    function start() {
        const total = num(def.gold[difficulty - 1]);
        const count = placed.filter(givesGold).length || 1;
        goldPerKill = Math.floor(total / 2 / count);
        pot = Math.floor(total / 2);
        for (const p of placed) if (p.foe) strengthen(p);
        report();
    }
    // Stars 2 and 3: stronger enemies (the islands' difficulty setters).
    function strengthen(p) {
        if (difficulty === 1 || !p.c || def.scaling === "copies") return;
        const factor = def.scaling === "double" ? [1, 2, 2][difficulty - 1] : [1, 1.1, 1.2][difficulty - 1];
        p.def = { ...p.def, life: Math.round(num(p.def.life) * factor), attack: def.scaling === "double" ? p.def.attack : Math.round(num(p.def.attack) * factor) };
        p.health = p.def.life;
    }

    function report() {
        const stars = "★".repeat(difficulty) + "☆".repeat(3 - difficulty);
        const left = def.goal === "townhalls" ? `Town halls left: ${townhalls().length}` :
            def.goal === "egg" && !bossOut ? "Destroy the giant egg" :
            chestOpen ? "Tap the treasure chest!" : `Enemies alive: ${enemyUnits().length}`;
        text.textContent = `${stars}  ${left}`;
    }

    async function onDeath(p) {
        if (over) return;
        if (p.mine) {
            if (quest.gifts.has(p.item)) return;              // lent for the quest, never lost from home
            const id = Number(p.item[0]);
            losses.set(id, (losses.get(id) || 0) + 1);
        } else if (p.foe) {
            xp += num(p.def.collect_xp) || num(p.def.xp);
            if (givesGold(p)) gold += goldPerKill;
        }
        if (def.boss && !bossOut && Number(p.item[0]) === def.boss.egg) {
            bossOut = true;
            const stats = def.boss.stats[difficulty - 1];
            const boss = await ctx.spawnFoe(def.boss.unit, def.boss.at[0], def.boss.at[1], stats);
            if (boss) goldPerKill = 0;
            pot *= 2;   // QuestBossDragon.summonBoss doubles the completion reward
        }
        report();
        if (!ownUnits().length) return finish(false);
        if (chestOpen) return;
        const won = def.goal === "townhalls" ? !townhalls().length :
            def.goal === "egg" ? bossOut && !enemyUnits().length : !enemyUnits().length;
        if (!won) return;
        const chest = def.goal === "chest" && placed.find(q => Number(q.def.subcat_functional) === TREASURE);
        if (!chest) return finish(true);
        chestOpen = true;   // the original makes the chest collectable and moves the camera to it
        ctx.focus(chest);
        report();
    }

    function tap(p) {
        if (over || !chestOpen || Number(p.def.subcat_functional) !== TREASURE) return false;
        finish(true);
        return true;
    }

    async function finish(won, retreat = false) {
        if (over) return;
        over = true;
        if (won) gold += pot;
        const units = [...losses].map(([id, killed]) => [id, killed, Math.round(killed * RECOVERED)]);
        const lost = units.reduce((n, u) => n + u[1] - u[2], 0);
        const box = document.getElementById("quest-result");
        box.querySelector("h2").textContent = won ? "Victory!" : retreat ? "Retreat" : "Defeat";
        box.querySelector("p").textContent =
            `Gold gained: ${gold.toLocaleString("en-US")}\nXP gained: ${xp.toLocaleString("en-US")}\nUnits lost: ${lost}`;
        const button = box.querySelector("button");
        button.textContent = "Saving…";
        button.disabled = true;
        box.hidden = false;
        const send = async () => {
            try {
                await api.sendQuestResult({
                    client: "html5", map: ctx.townId, quest_id: quest.id, difficulty, win: won ? 1 : 0,
                    voluntary_end: retreat ? 1 : 0, duration: Math.round((Date.now() - started) / 1000),
                    resources: { g: gold, x: xp }, units,
                });
                button.textContent = "Back to my empire";
                button.onclick = () => { location.href = "/client/"; };
            } catch (error) {
                button.textContent = "Could not save. Try again";
                button.onclick = send;
            }
            button.disabled = false;
        };
        await send();
    }

    return { start, onDeath, tap, report };
}
