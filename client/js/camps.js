import { footX, footY } from "./iso.js";
// Enemy camps on the village map, following SocialEmpires 0.9.26b (MapInitializer.spawnQuestInMap,
// QuestsInMap, Config.TIMER_OGRES_VILLAGE). The server checks the timer and pays the prize (camps.py).
// Camps 7, 9, 11 and 13+ are scripted quests in the original and are not ported: the cycle skips them.
export const CAMP_COOLDOWN = 4 * 60 * 60;
const CYCLE = [0, 1, 2, 3, 4, 5, 6, 8, 10, 12];
const SIZE = 100;
const WALL = 305, TOWER = 291, HUT = 134, CAVE = 135, CHEST = 82, PRINCESS = 83, VILLAGERS = 84;
const PEASANTS = 71, REWARD_UNITS = { 83: [533], 86: [535], 90: [510, 517, 513], 85: [534], 87: [536], 237: [502, 502], 238: [576] };
const FREED_MESSAGE = { 83: "The princess is free.", 84: "The villagers are free.", 86: "The prisoner is free." };

const rnd = n => Math.floor(Math.random() * n);
const pick = list => list[rnd(list.length)];

// MapInitializer.getEnemyIds for a human player.
export function enemyIds(level) {
    const ids = [525];
    for (const [from, add] of [[4, [526]], [8, [527]], [12, [530]], [16, [531]], [20, [528, 529]], [26, [547]], [28, [601]], [30, [590]]])
        if (level >= from) ids.push(...add);
    return ids;
}
const tier = (level, low, mid, high) => (level > 16 ? high : level > 10 ? mid : low);

// Lays pieces on a grid, skipping what does not fit, like Base.Main.addElement.
function builder(itemDefs, taken, ox = 0, oy = 0) {
    const pieces = [];
    const sizeOf = id => {
        const d = itemDefs.get(id);
        return d.type === "u" ? [1, 1] : [Number(d.width) || 1, Number(d.height) || 1];
    };
    const fits = (x, y, w, h) => {
        if (x - w + 1 < 0 || y - h + 1 < 0 || x >= SIZE || y >= SIZE) return false;
        for (let i = x - w + 1; i <= x; i++) for (let j = y - h + 1; j <= y; j++) if (taken.has(i + "," + j)) return false;
        return true;
    };
    const add = (id, x, y) => {
        const [w, h] = sizeOf(id);
        if (!fits(x, y, w, h)) return false;
        for (let i = x - w + 1; i <= x; i++) for (let j = y - h + 1; j <= y; j++) taken.add(i + "," + j);
        pieces.push([id, x, y]);
        return true;
    };
    // encontrarTileProximaLibreRandom: the tile itself, else a free one close by.
    const addNear = (id, x, y) => {
        const [w, h] = sizeOf(id);
        for (let r = 0; r <= 5; r++) {
            const ring = [];
            for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++)
                if (Math.max(Math.abs(dx), Math.abs(dy)) === r && fits(x + dx, y + dy, w, h)) ring.push([x + dx, y + dy]);
            if (ring.length) return add(id, ...pick(ring));
        }
        return false;
    };
    return { pieces, add, addNear };
}

// The three random villages (princess, treasure, prisoners): a 14 x 14 walled square near an edge.
function villageOrigin() {
    const half = 7, along = rnd(SIZE);
    let [cx, cy] = [[10, along], [SIZE - 10, along], [along, 10], [along, SIZE - 10]][rnd(4)];
    if (cx - half < 1) cx += half + 1;
    if (cy - half < 1) cy += half + 1;
    if (cx + half > SIZE - 2) cx -= half + 1;
    if (cy + half > SIZE - 2) cy -= half + 1;
    return [cx - half, cy - half];
}

function randomVillage(number, level, b, [x0, y0]) {
    const x1 = x0 + 14, y1 = y0 + 14, inside = (edge) => [x0 + 1 + rnd(14 - edge), y0 + 1 + rnd(14 - edge)];
    for (let x = x0; x <= x1; x++) {
        b.add(WALL, x, y0);
        if (number === 3) b.add(WALL, x, y1);
        else if (x === x0 + 7) b.add(TOWER, x, y1);          // the other two have an open side with one tower
    }
    for (let y = y0 + 1; y < y1; y++) {
        b.add(WALL, x0, y);
        if (number !== 3 || y < y0 + 4 || y > y0 + 6) b.add(WALL, x1, y);
    }
    const prize = number === 0 ? PRINCESS : number === 3 ? CHEST : VILLAGERS;
    for (let n = 0; n < 50 && !b.addNear(prize, ...inside(4)); n++) { /* find room for the prize */ }
    const huts = number === 3 ? 4 : 2;
    for (let n = 0; n < huts; n++) b.addNear(number === 0 ? CAVE : HUT, ...inside(4));
    if (number === 3) for (let n = 0; n < Math.max(Math.ceil(level / 3), 2); n++) b.addNear(TOWER, ...inside(4));
    if (number === 4) {
        const corners = [[1, 1], [1, 13], [13, 1], [13, 13], [2, 1], [1, 12], [13, 2], [12, 13]];
        for (const [dx, dy] of corners) b.addNear(TOWER, x0 + dx, y0 + dy);
    }
    const ids = enemyIds(level);
    const soldiers = number === 0 ? (level === 1 ? 3 : Math.max(Math.ceil(level / 4) + 1, 8))
        : Math.max(Math.ceil(level / 4) + 4, 4);
    for (let n = 0; n < soldiers; n++) b.addNear(pick(ids), x0 + rnd(12), y0 + rnd(12));
    return prize;
}

// The fixed layouts (QuestsInMap.spawnSavedQuest): a 20 x 20 block against one side of the map.
function savedOrigin() {
    const along = rnd(SIZE - 20);
    return [[0, along], [SIZE - 20, along], [along, 0], [along, SIZE - 20]][rnd(4)];
}

function savedCamp(layout, level, b, [x0, y0], itemDefs) {
    const ids = enemyIds(level);
    for (const [x, y, original] of layout.pieces) {
        const def = itemDefs.get(original);
        if (!def) continue;
        const kind = Number(def.subcat_functional);
        let id = original;
        if (kind === 811) id = layout.prize;
        else if (kind === 221) id = tier(level, 292, 305, 306);
        else if (kind === 211) id = tier(level, 291, 303, 304);
        else if (kind === 111) id = pick([307, 308, 309]);
        else if (kind === 78 || kind === 79 || kind === 80) id = pick(ids);
        b.add(id, x0 + x, y0 + y);
    }
    return layout.prize;
}

// Units here cannot break walls, so every soldier must be reachable on foot from outside the camp.
function reachable(pieces, itemDefs, [x0, y0], span) {
    const solid = new Set(), soldiers = [];
    for (const [id, x, y] of pieces) {
        const d = itemDefs.get(id);
        if (d.type === "u") { if (d.race === "t") soldiers.push(x + "," + y); continue; }
        for (let i = 0; i < (Number(d.width) || 1); i++)
            for (let j = 0; j < (Number(d.height) || 1); j++) solid.add((x - i) + "," + (y - j));
    }
    const start = [x0 - 2, y0 - 2], seen = new Set([start.join()]), queue = [start];
    while (queue.length) {
        const [x, y] = queue.pop();
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            const key = a + "," + b;
            if (a < x0 - 2 || b < y0 - 2 || a > x0 + span + 2 || b > y0 + span + 2 || seen.has(key) || solid.has(key)) continue;
            seen.add(key);
            queue.push([a, b]);
        }
    }
    return soldiers.every(key => seen.has(key));
}

export function createCamps(ctx) {
    const { map, itemDefs, placed, townId } = ctx;
    let layouts = null, clock = 0, busy = false;
    fetch("assets/camps.json").then(r => r.json()).then(data => { layouts = data; });

    const prizeEntry = () => placed.find(p => p.camp && Number(p.def.subcat_functional) === 811);
    const soldiers = () => placed.filter(p => p.camp && p.def.type === "u" && p.def.race === "t" && !p.c?.dead);
    const secondsLeft = () => Math.max(0, CAMP_COOLDOWN - (Math.floor(Date.now() / 1000) - (Number(map.timestampLastTreasure) || 0)));
    const number = () => CYCLE.find(n => n >= (Number(map.idCurrentTreasure) || 0)) ?? 0;

    // Picks a spot that covers nothing of the player's. Trees and rocks under the camp are cleared,
    // as the original does; unlike it, the player's buildings and units are never removed.
    function plan() {
        const level = Number(map.level) || 1, n = number();
        const resources = placed.filter(p => ctx.isResource(p.def));
        const mine = placed.filter(p => !ctx.isResource(p.def));
        const layout = layouts[n];
        for (let attempt = 0; attempt < 60; attempt++) {
            const origin = layout ? savedOrigin() : villageOrigin();
            const span = layout ? 20 : 15;
            if (mine.some(p => footX(p) < origin[0] + span && p.x + 1 > origin[0] && footY(p) < origin[1] + span && p.y + 1 > origin[1])) continue;
            const b = builder(itemDefs, new Set(), ...origin);
            const prize = layout ? savedCamp(layout, level, b, origin, itemDefs) : randomVillage(n, level, b, origin);
            if (!b.pieces.some(p => p[0] === prize) || !reachable(b.pieces, itemDefs, origin, span)) continue;
            const under = resources.filter(r => b.pieces.some(([id, x, y]) => {
                const d = itemDefs.get(id), w = d.type === "u" ? 1 : Number(d.width) || 1, h = d.type === "u" ? 1 : Number(d.height) || 1;
                return x - w + 1 < r.x + 1 && x + 1 > footX(r) && y - h + 1 < r.y + 1 && y + 1 > footY(r);
            }));
            return { pieces: b.pieces, cleared: under.map(r => [Number(r.item[0]), r.x, r.y]) };
        }
        return null;
    }

    async function spawnIfDue() {
        if (busy || !layouts || map.race !== "h" || secondsLeft() > 0 || prizeEntry() || ctx.isBusy()) return;
        const camp = plan();
        if (!camp) return;
        busy = true;
        try {
            await ctx.run("", [["h5_camp_spawn", townId, JSON.stringify(camp.pieces), JSON.stringify(camp.cleared)]]);
            const prize = prizeEntry();
            if (prize) ctx.announce(prize);
        } finally {
            busy = false;
        }
    }

    function freedUnits(prize) {
        const id = Number(prize.def.id);
        let ids = REWARD_UNITS[id] || [];
        if (id === VILLAGERS) {
            const peasants = [...itemDefs.values()].filter(d => Number(d.subcat_functional) === PEASANTS && d.race === "h" && ctx.hasSprite(d));
            ids = [0, 1, 2].map(() => Number(pick(peasants.slice(0, 2)).id));
        }
        const spots = ids.map(() => ctx.freeTile(prize));
        return [ids, spots];
    }

    // Tap on one of the camp's buildings. Returns true when the tap was handled.
    function tap(entry) {
        const prize = prizeEntry();
        if (entry === prize) {
            const left = soldiers().length;
            if (left) ctx.setStatus(`Defeat the ${left} remaining ${left > 1 ? "enemies" : "enemy"} first.`, true);
            else {
                const [ids, spots] = freedUnits(prize);
                ctx.trollsDefeated?.();
                ctx.captured?.(ids);
                const note = FREED_MESSAGE[Number(prize.def.id)] || "Camp cleared!";
                ctx.sfx("collect");
                ctx.run("Collecting " + prize.def.name + "…", [["h5_camp_claim", townId, prize.x, prize.y, Number(prize.item[0]),
                    JSON.stringify(ids), JSON.stringify(spots)]]).then(() => ctx.setStatus(note));
            }
        } else if (prize) {
            ctx.setStatus("Enemy " + entry.def.name + ". Defeat the soldiers to claim the " + prize.def.name + ".");
        } else {
            // Ruins of a beaten camp. The original has soldiers knock them down; here they are cleared by hand.
            ctx.confirm(`Clear the ruined ${entry.def.name}?`, () =>
                ctx.run("Clearing…", [["h5_camp_clear", townId, entry.x, entry.y, Number(entry.item[0])]]));
        }
        return true;
    }

    function update(ms) {
        clock += ms;
        if (clock < 1000) return;
        clock = 0;
        const prize = prizeEntry();
        if (prize) {
            const left = soldiers().length;
            ctx.hud(left ? `Enemies alive: ${left}` : "Camp defeated: tap the prize!", prize);
        } else {
            const s = secondsLeft(), two = n => String(n).padStart(2, "0");
            ctx.hud(s ? `Enemy camp in ${two(Math.floor(s / 3600))}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}` : "", null);
            spawnIfDue();
        }
    }
    return { update, tap, spawnIfDue };
}
