// Villager harvesting: chopping trees, mining stone and gold.
//
// Rules are from the decompiled original (IsoElement.tick, IsoUnit.CanHarvest / setMove,
// IsoInteractiveElement.onClick, MapInitializer):
//   - only peasants harvest; a tapped resource is queued (queue size by Town Hall level) and marked;
//   - trees use the ATAQUE swing, stone and gold the PICAR swing; up to unit_capacity (4) villagers;
//   - one tick per second per RESOURCE (more villagers are not faster) until `activation` is reached;
//   - the resource then vanishes; stone and gold leave a "Regenerating" node for `activation` seconds;
//   - with nothing queued, villagers carry on through the touching cluster (Config.AUTO_COLLECT);
//   - gold yield is multiplied by player level; Forestry / Minery make the matching resource instant;
//   - on load, missing gold / stone / tree clusters are respawned outside the player's land, and a
//     village without a villager is given one.
// Differences: villagers walk in a straight line (no original pathfinding), and the reward tokens
// collect themselves. Villagers are kept in the save while working (the original moved them inside
// the resource with push_unit / pop_unit).
import { recordCollect } from "./missions.js";
import { lootCollect } from "./collections.js";
import { tileCenter, TILE_W, TILE_H, MAP_SIZE, footX, footY } from "./iso.js";

const PEASANT = 71, TREE = 125, STONE = 126, GOLD = 127;
const FORESTRY = 223, MINERY = 222;
const REGEN = { [GOLD]: 80, [STONE]: 81 };
const KINDS = { [GOLD]: [73, 74, 75, 76], [STONE]: [69, 70, 71, 72], [TREE]: [19, 20, 21] };
const QUEUE_BY_HALL = [3, 5, 7, 9, 10];     // Config.VILLAGER_QUEUE
const SPEED_BY_HALL = [3, 5, 5, 6, 6];      // Config.VILLAGER_SPEED
const HALL_LEVEL = { 26: 1, 139: 2, 140: 3, 141: 4, 289: 1, 321: 2, 322: 3 };
const FPS = 30;
const ICONS = { w: "ico_wood", s: "ico_stone", g: "ico_gold" };
const MAP_KEY = { w: "wood", s: "stone", g: "coins" };

const num = v => Number(v) || 0;
const fnOf = p => num(p?.def?.subcat_functional);
export const isResource = def => [TREE, STONE, GOLD].includes(num(def?.subcat_functional));
export const isVillager = p => p?.def?.type === "u" && fnOf(p) === PEASANT;

export function goldMultiplier(level) {
    return level <= 10 ? 1 : level <= 15 ? 2 : level <= 20 ? 3 : level <= 25 ? 4 : 5;
}

export function createGathering(ctx) {
    const { PIXI, placed, manifest, layer, objects, map, townId, itemDefs } = ctx;
    const jobs = new Map();       // villager -> { queue, current, auto, seq, working, t0 }
    const progress = new Map();   // resource -> seconds worked
    const marks = new Map();      // resource -> glow container
    const tokens = [];
    const bars = new PIXI.Graphics();
    bars.zIndex = 1e6;
    layer.addChild(bars);
    let clock = 0, regenCheck = 0, paused = false;

    // ---- town bonuses -------------------------------------------------------
    function hallLevel() {
        let level = 0;
        for (const p of placed) level = Math.max(level, HALL_LEVEL[num(p.def.id)] || (fnOf(p) === 135 ? 1 : 0));
        return level;
    }
    const has = id => placed.some(p => num(p.def.id) === id);
    const villagerSpeed = () => SPEED_BY_HALL[hallLevel()];

    // ---- tiles ----------------------------------------------------------------
    const covers = (p, x, y) => x >= footX(p) && x <= p.x && y >= footY(p) && y <= p.y;
    const occupied = (x, y, self) => placed.some(p => p !== self && covers(p, x, y));
    const inMap = (x, y) => x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE;

    // The free tile next to the resource that is closest to the villager.
    function standTile(v, r) {
        if (Math.max(Math.abs(v.x - r.x), Math.abs(v.y - r.y)) === 1) return { x: v.x, y: v.y };
        let best = null, bestD = Infinity;
        for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
            const x = r.x + dx, y = r.y + dy;
            if ((!dx && !dy) || !inMap(x, y) || occupied(x, y, v) || !ctx.canWalk(v, x, y)) continue;
            const d = Math.hypot(x - v.x, y - v.y);
            if (d < bestD) { best = { x, y }; bestD = d; }
        }
        return best;
    }

    // ---- marks (the original puts a pale yellow glow on queued resources) ------
    function mark(r) {
        if (marks.has(r) || !(r.node instanceof PIXI.Sprite)) return;
        const glow = new PIXI.Container();
        const solid = new PIXI.ColorMatrixFilter();
        solid.matrix = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0.69, 0, 0, 0, 1, 0];
        for (const [dx, dy] of [[-3, 0], [3, 0], [0, -3], [0, 3]]) {
            const s = new PIXI.Sprite(r.node.texture);
            s.position.set(r.node.x + dx, r.node.y + dy);
            s.scale.copyFrom(r.node.scale);
            glow.addChild(s);
        }
        glow.filters = [solid];
        glow.zIndex = r.node.zIndex - 0.5;
        objects.addChild(glow);
        marks.set(r, glow);
    }
    function refreshMarks() {
        const wanted = new Set();
        for (const j of jobs.values()) if (!j.auto) for (const r of j.queue) wanted.add(r);
        for (const [r, glow] of marks) {
            if (wanted.has(r)) continue;
            if (!glow.destroyed) glow.destroy({ children: true });
            marks.delete(r);
        }
        for (const r of wanted) mark(r);
    }

    // ---- orders ---------------------------------------------------------------
    function order(villagers, resource) {
        const limit = QUEUE_BY_HALL[hallLevel()];
        let n = 0;
        for (const v of villagers) {
            if (!isVillager(v)) continue;
            const j = jobs.get(v) || { queue: [], current: null, auto: false, seq: 0, working: false, t0: 0 };
            if (j.auto) { j.queue = []; j.auto = false; }
            // Repeated taps on the same resource are not a toggle/restart.
            // In particular, do not create overlapping start() calls while a
            // villager is still walking toward the resource.
            if (j.current === resource || j.queue.includes(resource)) continue;
            if (j.queue.length >= limit) continue;
            j.queue.push(resource);
            jobs.set(v, j);
            v.gathering = true;
            n++;
            if (!j.current && !j.working) start(v);
        }
        refreshMarks();
        return n;
    }

    function stopWork(v, j) {
        j.seq++;
        if (j.working) { j.working = false; ctx.showRest(v); }
        j.current = null;
    }

    function cancel(units) {
        for (const v of units) {
            const j = jobs.get(v);
            if (!j) continue;
            stopWork(v, j);
            jobs.delete(v);
            v.gathering = false;
        }
        refreshMarks();
    }

    const workersOn = r => [...jobs].filter(([, j]) => j.working && j.current === r).map(([v]) => v);

    async function start(v) {
        const j = jobs.get(v);
        if (!j) return;
        stopWork(v, j);
        const seq = j.seq;
        let r, tile;
        while ((r = j.queue[0])) {
            if (placed.includes(r) && (tile = standTile(v, r))) break;
            j.queue.shift();
        }
        if (!r) { cancel([v]); return; }
        j.current = r;
        if (tile.x !== v.x || tile.y !== v.y) {
            ctx.send([["move", v.x, v.y, num(v.item[0]), tile.x, tile.y, 0, townId, "moveTo"]]);
            await ctx.walk(v, tile.x, tile.y);
        }
        if (jobs.get(v) !== j || j.seq !== seq) return;   // given another order on the way
        if (!placed.includes(r) || workersOn(r).length >= (num(r.def.unit_capacity) || 4)) {
            j.queue.shift();
            j.current = null;
            start(v);
            return;
        }
        // A walk can be superseded by another movement command. Never begin
        // chopping/mining based only on the requested destination: verify the
        // villager's actual logical tile is touching the resource first.
        const touching = () => Math.max(Math.abs(v.x - r.x), Math.abs(v.y - r.y)) <= 1;
        if (!touching()) {
            j.current = null;
            start(v);
            return;
        }
        ctx.face(v, r);
        j.working = true;
        j.t0 = clock;
    }

    // ---- completion -------------------------------------------------------------
    // Every resource of the same kind connected to this one (8 neighbours), nearest first.
    function cluster(origin) {
        const kind = fnOf(origin);
        const at = new Map(placed.filter(p => fnOf(p) === kind).map(p => [p.x + "," + p.y, p]));
        const seen = new Set([origin]), stack = [origin], out = [];
        while (stack.length) {
            const c = stack.pop();
            for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
                const n = at.get((c.x + dx) + "," + (c.y + dy));
                if (n && !seen.has(n)) { seen.add(n); stack.push(n); out.push(n); }
            }
        }
        const d = p => Math.hypot(p.x - origin.x, p.y - origin.y);
        return out.sort((a, b) => d(a) - d(b));
    }

    function finish(r) {
        const workers = workersOn(r);
        const def = r.def, kind = fnOf(r), id = num(def.id);
        const mult = kind === GOLD ? goldMultiplier(num(map.level) || 1) : 1;
        const amount = Math.floor(num(def.collect)) * mult;
        const xp = num(def.collect_xp);
        const near = cluster(r);
        recordCollect(def);
        lootCollect(def, r);
        const { x, y } = r;

        const commands = [
            ["collect_new", x, y, townId, id, workers.length, mult, 0],
            ["sell", x, y, id, townId, 0, "HARVEST"],
        ];
        progress.delete(r);
        ctx.removeEntry(r);
        const key = MAP_KEY[def.collect_type];
        if (key) map[key] = num(map[key]) + amount;
        map.xp = num(map.xp) + xp;
        ctx.updateHud();
        token(x, y, ICONS[def.collect_type], "+" + amount, 80);
        token(x, y, null, "+" + xp + " XP", -80);

        if (REGEN[kind]) {
            const regen = itemDefs.get(REGEN[kind]);
            commands.push(["buy", REGEN[kind], x, y, 1, townId, 0, 1, regen.type]);
            ctx.addEntry([REGEN[kind], x, y, 0, Math.floor(Date.now() / 1000), 0]);
        }
        ctx.send(commands);

        // Everyone who was heading here moves on.
        for (const [v, j] of [...jobs]) {
            const wasCurrent = j.current === r;
            j.queue = j.queue.filter(q => q !== r);
            if (!wasCurrent) continue;
            stopWork(v, j);
            while (j.queue.length > 1 && workersOn(j.queue[0]).length) j.queue.shift();
            if (!j.queue.length) {
                j.queue = near.filter(p => placed.includes(p));
                j.auto = true;
            }
            start(v);
        }
        refreshMarks();
    }

    // ---- reward tokens: drop with a bounce, then fade ------------------------------
    function token(x, y, icon, text, dx) {
        const c = new PIXI.Container();
        const label = new PIXI.Text({ text, style: { fontFamily: "Arial", fontWeight: "bold", fontSize: 26, fill: 0xffffff, stroke: { color: 0x000000, width: 5 } } });
        label.anchor.set(0, 0.5);
        c.addChild(label);
        if (icon) PIXI.Assets.load("assets/ui/" + icon + ".png").then(tex => {
            if (c.destroyed) return;
            const s = new PIXI.Sprite(tex);
            s.anchor.set(1, 0.5);
            s.scale.set(40 / Math.max(tex.width, tex.height));
            s.x = -4;
            c.addChild(s);
        }).catch(() => {});
        const at = tileCenter(x, y);
        c.position.set(at.x, at.y - 40);
        c.zIndex = 2e6;
        layer.addChild(c);
        tokens.push({ c, t0: clock, x0: at.x, y0: at.y - 40, dx });
    }
    const bounce = k => {
        if (k < 1 / 2.75) return 7.5625 * k * k;
        if (k < 2 / 2.75) return 7.5625 * (k -= 1.5 / 2.75) * k + 0.75;
        if (k < 2.5 / 2.75) return 7.5625 * (k -= 2.25 / 2.75) * k + 0.9375;
        return 7.5625 * (k -= 2.625 / 2.75) * k + 0.984375;
    };

    // ---- per frame --------------------------------------------------------------
    function update(dtMs) {
        if (paused) return;
        const dt = Math.min(dtMs, 1000);
        clock += dt;

        const active = new Set();
        for (const [v, j] of jobs) {
            if (!j.working) continue;
            // Keep the work animation and resource timer strictly proximity-gated.
            if (!j.current || !placed.includes(j.current) ||
                Math.max(Math.abs(v.x - j.current.x), Math.abs(v.y - j.current.y)) > 1) {
                stopWork(v, j);
                if (j.queue.length) start(v);
                continue;
            }
            active.add(j.current);
            const label = fnOf(j.current) === TREE ? "ATAQUE" : "PICAR";
            ctx.swing(v, label, Math.floor((clock - j.t0) * FPS / 1000));
        }
        // Like the original, an unfinished resource starts over once everyone leaves.
        const claimed = new Set([...jobs.values()].map(j => j.current));
        for (const r of [...progress.keys()]) if (!claimed.has(r)) progress.delete(r);
        bars.clear();
        for (const r of active) {
            const t = (progress.get(r) || 0) + dt / 1000;
            progress.set(r, t);
            const kind = fnOf(r);
            const instant = (kind === TREE && has(FORESTRY)) || (kind !== TREE && has(MINERY));
            const need = instant ? 0 : num(r.def.activation);
            if (Math.floor(t) >= 1 && Math.floor(t) >= need) { finish(r); continue; }
            const c = tileCenter(r.x, r.y), w = 44, k = Math.min(1, t / Math.max(1, Math.ceil(need)));
            bars.rect(c.x - w / 2 - 1, c.y - TILE_H - 41, w + 2, 8).fill(0x000000);
            bars.rect(c.x - w / 2, c.y - TILE_H - 40, w * k, 6).fill(0xffd23f);
        }

        for (let i = tokens.length - 1; i >= 0; i--) {
            const f = tokens[i], age = clock - f.t0;
            if (age > 1800) { f.c.destroy({ children: true }); tokens.splice(i, 1); continue; }
            const k = Math.min(1, age / 1000);
            f.c.position.set(f.x0 + f.dx * k, f.y0 + 100 * bounce(k));
            f.c.alpha = age < 1300 ? 1 : 1 - (age - 1300) / 500;
        }

        regenCheck -= dt;
        if (regenCheck <= 0) { regenCheck = 5000; regrow(); }
    }

    // ---- regrowth and map filling --------------------------------------------------
    const pick = list => list[Math.floor(Math.random() * list.length)];

    function regrow() {
        const now = Date.now() / 1000;
        for (const r of placed.slice()) {
            const id = num(r.def.id);
            const kind = id === REGEN[GOLD] ? GOLD : id === REGEN[STONE] ? STONE : 0;
            if (!kind || now - num(r.item[4]) < num(r.def.activation)) continue;
            const next = pick(KINDS[kind]), { x, y } = r;
            ctx.send([["sell", x, y, id, townId, 0, "REGEN"], ["buy", next, x, y, 1, townId, 0, 1, itemDefs.get(next).type]]);
            ctx.removeEntry(r);
            ctx.addEntry([next, x, y, 0, Math.floor(now), 0]);
        }
    }

    // MapInitializer: the outer ring of the 5x5 land grid plus the not-yet-bought inner blocks.
    function spawnBlocks() {
        const owned = new Set((map.expansions || []).map(Number));
        return Array.from({ length: 25 }, (_, i) => i + 1).filter(b => !owned.has(b));
    }

    async function populate() {
        const blocks = spawnBlocks();
        const taken = new Set();
        for (const p of placed) for (let x = footX(p); x <= p.x; x++) for (let y = footY(p); y <= p.y; y++) taken.add(x + "," + y);
        const owned = new Set((map.expansions || []).map(Number));
        const allowed = (x, y) => inMap(x, y) && !taken.has(x + "," + y) && !owned.has(Math.floor(x / 20) + 5 * Math.floor(y / 20) + 1);
        const commands = [], items = [];
        const place = (id, x, y) => {
            taken.add(x + "," + y);
            const def = itemDefs.get(id);
            commands.push(["buy", id, x, y, 0, townId, 0, 1, def.type]);
            items.push([id, x, y, 0, Math.floor(Date.now() / 1000), 0]);
        };
        const randomTile = () => {
            const b = pick(blocks) - 1;
            return { x: (b % 5) * 20 + Math.floor(Math.random() * 20), y: Math.floor(b / 5) * 20 + Math.floor(Math.random() * 20) };
        };
        const nearestFree = (x, y) => {
            for (let r = 0; r < 30; r++)
                for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++)
                    if (Math.max(Math.abs(dx), Math.abs(dy)) === r && allowed(x + dx, y + dy)) return { x: x + dx, y: y + dy };
            return null;
        };
        const count = ids => placed.filter(p => ids.includes(num(p.def.id))).length;
        const clusters = (ids, total, existing, min, max) => {
            const n = Math.max(total - Math.floor(existing / ((min + max) / 2)), 0);
            const size = min + Math.floor(Math.random() * (max - min));
            for (let c = 0; c < n; c++) {
                const origin = randomTile();
                for (let i = 0; i < size; i++) {
                    const t = nearestFree(origin.x, origin.y);
                    if (t) place(pick(ids), t.x, t.y);
                }
            }
        };
        if (blocks.length) {
            clusters(KINDS[GOLD], 3, count([...KINDS[GOLD], REGEN[GOLD]]), 5, 7);
            clusters(KINDS[STONE], 3, count([...KINDS[STONE], REGEN[STONE]]), 5, 7);
            const trees = count(KINDS[TREE]);
            clusters(KINDS[TREE], 10, trees, 16, 20);
            for (let i = 0; i < Math.max(100 - trees, 0); i++) {
                const o = randomTile();
                if (allowed(o.x, o.y)) place(pick(KINDS[TREE]), o.x, o.y);
            }
        }
        // checkOneVillager: a village with none gets one near the middle.
        if (!placed.some(isVillager)) {
            const ids = (map.race || "h") === "h" ? [500, 501] : [580, 581];
            let t = null;
            for (let r = 0; r < 10 && !t; r++)
                for (let dx = -r; dx <= r && !t; dx++) for (let dy = -r; dy <= r && !t; dy++) {
                    const x = MAP_SIZE / 2 + 4 + dx, y = MAP_SIZE / 2 + 4 + dy;
                    if (!taken.has(x + "," + y)) t = { x, y };
                }
            if (t) {
                const id = pick(ids);
                commands.push(["buy", id, t.x, t.y, 0, townId, 1, 1, itemDefs.get(id).type]);
                items.push([id, t.x, t.y, 0, Math.floor(Date.now() / 1000), 0]);
            }
        }
        if (!commands.length) return;
        ctx.send(commands);
        await Promise.all(items.map(item => ctx.addEntry(item)));
    }

    // After the village is redrawn every entry is new: find the same villagers and resources again.
    function rebind() {
        const key = p => `${num(p.item[0])}:${p.x},${p.y}`;
        const now = new Map(placed.map(p => [key(p), p]));
        const old = [...jobs];
        jobs.clear();
        const worked = [...progress].map(([r, t]) => [key(r), t]);
        progress.clear();
        for (const [k, t] of worked) if (now.has(k)) progress.set(now.get(k), t);
        for (const glow of marks.values()) if (!glow.destroyed) glow.destroy({ children: true });
        marks.clear();
        for (const [v, j] of old) {
            const nv = now.get(key(v));
            j.seq++;
            if (!nv) continue;
            j.queue = j.queue.map(r => now.get(key(r))).filter(Boolean);
            j.current = null;
            j.working = false;
            if (!j.queue.length) continue;
            nv.gathering = true;
            jobs.set(nv, j);
            start(nv);
        }
        refreshMarks();
    }

    const setPaused = value => { paused = value; };

    return { setPaused, order, cancel, update, populate, regrow, rebind, villagerSpeed, jobs, progress };
}
