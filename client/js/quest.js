// Island quests (original quest/*.as). /client/?quest=<id> loads the saved quest map with its original
// placement, lands the player's army on the island's start tile and runs the island's goal.
// Data: assets/quests.json (tools/build_quests.py). Nothing but the final result is saved.
import { TILE_H, tileTop, MAP_SIZE } from "./iso.js";
import { BIG_TILE } from "./terrain.js";
import { loot } from "./collections.js";
import { bossLife, createBosses } from "./bosses.js";
import { showQuestResult } from "./quest-result.js";
import { createDragons } from "./dragons.js";
import { showQuestIntro } from "./quest-intro.js";

// Constants.SUBCATFUNC_*
const DECO = 411, TREASURE = 811, ACTIVATOR = 812, ATREZZO = 1011, TOWNHALL = 135, GATE = 813, BOSS = 84;
const NEUTRAL = new Set([DECO, TREASURE, ACTIVATOR, ATREZZO, GATE]);
const STAY_HOME = new Set([71, 73, 74, 75, 76, 88, 90]);   // IsoEngine.getCurrentArmy leaves these behind
const RECOVERED = 0.6;   // PERCENT_UNITS_RECOVERED_ISLE
const num = v => Number(v) || 0;

// QuestBossYeti / QuestBossGolem / QuestBossWorm: the map is split in four groups of enemies. Wiping one
// out makes its key, gem or brazier collectable; the fourth opens the gate or brings out the boss.
const nearest = points => (x, y) => points.map(([px, py]) => Math.hypot(x - px, y - py))
    .reduce((best, d, i, all) => d < all[best] ? i : best, 0);
const PUZZLES = {
    QuestBossYeti: { noun: "Keys", group: nearest([[18, 38], [18, 59], [29, 79], [58, 78]]), penguin: 546 },
    QuestBossGolem: { noun: "Gems", group: (x, y) => (x <= 50 ? 0 : 1) + (y <= 54 ? 0 : 2), boss: 538, life: [1, 2, 2], at: "gate" },
    QuestBossWorm: { noun: "Braziers", group: (x, y) => (x < 50 ? 0 : 1) + (y < 50 ? 0 : 2), boss: 566, life: [0.8, 2, 2], at: [49, 49], buildings: true },
};

// IsoEngine.getCurrentArmy: the unit ids that march out from the home village.
export function armyOf(home, itemDefs) {
    const camp = new Set((home.h5Camp || []).map(String));
    return home.items.filter(item => {
        if (camp.has(String(item.slice(0, 3)))) return false;            // the village's enemy camp
        const d = itemDefs.get(Number(item[0]));
        if (d?.race && d.race !== home.race) return false;               // enemy camp soldiers standing in the village
        return d?.type === "u" && num(d.attack) > 0 && !STAY_HOME.has(Number(d.subcat_functional));
    }).map(item => Number(item[0]));
}

export const questIdFromUrl = () => new URLSearchParams(location.search).get("quest");

export async function loadQuest(id, { api, info, itemDefs }) {
    const [list, data] = await Promise.all([
        fetch("assets/quests.json").then(r => r.json()),
        api.getNeighborInfo(id),
    ]);
    const def = list.find(q => q.id === id);
    if (!def || !data?.map?.items) throw new Error("Unknown quest " + id);
    const best = Math.min(3, num(info.privateState?.questsRank?.[id]));
    const home = info.map;
    const foes = new Set(), neutral = new Set(), mine = new Set(), gifts = new Set();
    const items = data.map.items.map(i => [...i]);
    const free = new Map(def.free);

    for (const item of items) {
        const d = itemDefs.get(Number(item[0]));
        if (!d) continue;
        if (Number(item[0]) === def.boss?.egg) { foes.add(item); continue; }   // the egg to break
        // QuestBossDragon2: every building that was already there is scenery.
        if (d.type !== "u" && def.class === "QuestBossDragon2") { neutral.add(item); continue; }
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
    for (const unit of armyOf(home, itemDefs)) add(unit, def.start, mine);
    for (const [unit, count] of free) for (let n = 0; n < count; n++) gifts.add(add(unit, def.start, mine));
    // Scripted enemies (QuestBossDragon2).
    for (const [unit, x, y] of def.spawn || []) add(unit, [x, y], foes);
    const map = {
        ...home, items, expansions: Array.from({ length: 25 }, (_, i) => i + 1),
        skin: data.map.skin, race: home.race, h5Camp: [],
    };
    return { id, def, best, map, foes, neutral, mine, gifts, items };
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
    const { def, foes, mine } = quest;
    let difficulty = 1, started = 0, waiting = true;   // stars are picked in the opening window
    const { itemDefs, placed, api } = ctx;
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
    const givesGold = def.class === "QuestBossDragon2" ? p => [434, 739].includes(Number(p.item[0]))   // eggs and golden dragons
        : p => p.foe && num(p.def.attack) > 0 && !num(p.def.collect);

    const puzzle = PUZZLES[def.class];
    const groups = [[], [], [], []], keys = [], markers = new Map();   // key item -> its collect icon
    let gates = [], bosses = [], found = 0, needed = 0;
    const level = num(quest.map.level) || 1;
    const fights = puzzle && createBosses({
        placed, combat: ctx.combat, remove: ctx.remove, layer: ctx.layer,
        spawn: async (unit, x, y, stats) => {
            if (over) return null;
            const p = await ctx.spawnFoe(unit, x, y, stats);
            if (p) p.summoned = true;           // no gold or XP for a boss's helpers
            return p;
        },
    });
    let dragons = null;
    // BossIA health for the player's level, times the quest's multiplier for the star being played.
    function arm(p) {
        const life = Math.round(bossLife(Number(p.item[0]), level) * (puzzle.life || [1, 2, 2])[difficulty - 1]);
        p.def = { ...p.def, life }; p.health = life;
        fights.add(p);
        bosses.push(p);
    }
    async function setUpPuzzle() {
        const all = placed.filter(p => Number(p.def.subcat_functional) === ACTIVATOR);
        // The worm map also has a skeleton statue of the same kind: the keys are the repeated item.
        const count = p => all.filter(q => q.item[0] === p.item[0]).length;
        keys.push(...all.filter(p => count(p) === Math.max(...all.map(count))));
        needed = keys.length;
        gates = placed.filter(p => Number(p.def.subcat_functional) === GATE);
        for (const p of placed) {
            if (!p.foe) continue;
            if (Number(p.def.subcat_functional) === BOSS) { arm(p); continue; }
            const counts = p.def.type === "u" || (puzzle.buildings && p.def.race && p.def.race !== quest.map.race);
            if (counts) groups[puzzle.group(p.x, p.y)].push(p);
        }
        // Third star: a second Yeti beside the first.
        if (difficulty === 3 && bosses.length === 1) {
            const extra = await ctx.spawnFoe(Number(bosses[0].item[0]), bosses[0].x, bosses[0].y + 3, {});
            if (extra) arm(extra);
        }
        checkGroups();
    }
    function checkGroups() {
        for (const key of keys) {
            if (markers.has(key) || !placed.includes(key)) continue;
            if (groups[puzzle.group(key.x, key.y)].every(p => p.c?.dead || !placed.includes(p))) markers.set(key, ctx.mark(key));
        }
    }
    async function collect(key) {
        const marker = markers.get(key);
        if (!marker) return;
        markers.delete(key);
        marker.then(icon => icon.destroy());
        keys.splice(keys.indexOf(key), 1);
        const { x, y } = key;
        ctx.remove(key);
        found++;
        if (puzzle.penguin) {
            for (const [dx, dy] of [[1, 1], [-2, 1], [1, -2]]) {
                const lent = await ctx.spawnOwn(puzzle.penguin, x + dx, y + dy);
                if (lent) quest.gifts.add(lent.item);
            }
        }
        if (found === needed) await openBoss();
        report();
    }
    async function openBoss() {
        const gate = gates[0];
        for (const g of gates) ctx.remove(g);
        gates = [];
        if (!puzzle.boss) { if (bosses[0]) ctx.focus(bosses[0]); return; }   // the Yeti waits behind its gate
        const at = puzzle.at === "gate" ? [gate.x, gate.y] : puzzle.at;
        for (let n = 0; n < (difficulty === 3 ? 2 : 1); n++) {
            const boss = await ctx.spawnFoe(puzzle.boss, at[0] + n * 3, at[1], {});
            if (boss) arm(boss);
        }
        if (bosses[0]) ctx.focus(bosses[0]);
    }
    const bossesDead = () => bosses.length && bosses.every(p => p.c?.dead || !placed.includes(p));
    // The collect icon can be tapped as well as the key under it.
    const markerAt = (x, y) => [...markers.keys()].find(key => Math.hypot(key.node.x + key.node.width / 2 - x, key.node.y - 20 - y) < 30) || null;

    async function start() {
        report();
        difficulty = await showQuestIntro({ questClass: def.class, best: quest.best });
        if (def.class.startsWith("QuestBossDragon")) dragons = createDragons({
            def, difficulty, placed, combat: ctx.combat, remove: ctx.remove, focus: ctx.focus, layer: ctx.layer, prop: ctx.spawnProp,
        spawn: async (unit, x, y, stats) => {
            if (over) return null;
            const p = await ctx.spawnFoe(unit, x, y, stats);
            if (p && p.def.type === "u") p.summoned = true;     // eggs still pay gold and XP
            return p;
        },
    });
        // Stars 2 and 3 on the troll islands bring extra copies of every enemy unit.
        if (def.scaling === "copies" && difficulty > 1) {
            const originals = placed.filter(p => p.foe && p.def.type === "u");
            for (const p of originals) for (let n = 1; n < difficulty; n++) await ctx.spawnFoe(Number(p.item[0]), p.x, p.y, {});
        }
        started = Date.now();
        const total = num(def.gold[difficulty - 1]);
        const count = placed.filter(givesGold).length || 1;
        goldPerKill = Math.floor(total / 2 / count);
        pot = Math.floor(total / 2);
        if (def.class === "QuestBossDragon2") goldPerKill = Math.floor(total / 2 / 10);   // 8 eggs + 2 dragons
        for (const p of placed) if (p.foe && !dragons) strengthen(p);
        else if (p.foe && def.goal === "egg") strengthen(p);
        report();
        if (puzzle) setUpPuzzle().then(report);
        if (dragons) await dragons.start();
        report();
        waiting = false;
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
        const left = dragons ? dragons.status() :
            def.goal === "townhalls" ? `Town halls left: ${townhalls().length}` :
            chestOpen ? "Tap the treasure chest!" :
            puzzle && found < needed ? `${puzzle.noun}: ${found}/${needed}` : puzzle ? "Defeat the boss!" : `Enemies alive: ${enemyUnits().length}`;
        text.textContent = `${stars}  ${left}`;
    }

    async function onDeath(p) {
        if (over) return;
        if (p.mine) {
            if (quest.gifts.has(p.item) || p.converted) return;              // lent for the quest, never lost from home
            const id = Number(p.item[0]);
            losses.set(id, (losses.get(id) || 0) + 1);
        } else if (p.foe && !p.summoned) {
            xp += num(p.def.collect_xp) || num(p.def.xp);
            if (givesGold(p)) gold += goldPerKill;
        }
        if (def.boss && !bossOut && Number(p.item[0]) === def.boss.egg) {
            bossOut = true;
            const stats = def.boss.stats[difficulty - 1];
            const boss = await ctx.spawnFoe(def.boss.unit, def.boss.at[0], def.boss.at[1], stats);
            if (boss) goldPerKill = 0;
            await dragons.hatch(boss);
            pot *= 2;   // QuestBossDragon.summonBoss doubles the completion reward
        }
        if (puzzle) checkGroups();
        if (dragons) dragons.onDeath(p);
        report();
        if (!ownUnits().length) return finish(false);
        if (chestOpen) return;
        const won = puzzle ? bossesDead() : dragons ? dragons.won() :
            def.goal === "townhalls" ? !townhalls().length : !enemyUnits().length;
        if (!won) return;
        const chest = def.goal === "chest" && placed.find(q => Number(q.def.subcat_functional) === TREASURE);
        if (!chest) return finish(true);
        chestOpen = true;   // the original makes the chest collectable and moves the camera to it
        ctx.focus(chest);
        report();
    }

    function tap(p) {
        if (!over && markers.has(p)) { collect(p); return true; }
        if (over || !chestOpen || Number(p.def.subcat_functional) !== TREASURE) return false;
        loot("chest", p);
        finish(true);
        return true;
    }

    async function finish(won, retreat = false) {
        if (over) return;
        over = true;
        if (won) gold += pot;
        const units = [...losses].map(([id, killed]) => [id, killed, Math.round(killed * RECOVERED)]);
        await showQuestResult({
            won, retreat, questClass: def.class, gold, xp,
            lost: units.map(([id, killed, back]) => [id, killed - back]).filter(u => u[1] > 0),
        }, itemDefs, () => api.sendQuestResult({
            client: "html5", map: ctx.townId, quest_id: quest.id, difficulty, win: won ? 1 : 0,
            voluntary_end: retreat ? 1 : 0, duration: Math.round((Date.now() - started) / 1000),
            resources: { g: gold, x: xp }, units,
        }));
    }

    return { update: dt => { if (!over) { fights?.update(dt); dragons?.update(dt); } }, paused: () => waiting, dragons: () => dragons.state(), start, onDeath, tap, report, markerAt, puzzle: () => ({ groups, keys, markers, bosses, found }) };
}
