// The two dragon islands: quest/QuestBossDragon.as with battle/IADragon.as (Crimson Scale), and
// quest/QuestBossDragon2.as with DeadlyDragonBossDelegate.as (golden dragons, huge eggs, Deadly Dragon).
import { tileCenter } from "./iso.js";

const CRIMSON = 657, GOLDEN = 739, DEADLY = 1532, DRAGGY = 638, BLACK_DRAGGY = 725;
const HUGE_EGG = 434, ROCK_SKULL = 945, ROCK_WALL = 946;
const CHASE_MS = 20000, EGG_EVERY = 500, MINION_EVERY = 5000, MAX_MINIONS = 3;   // MINION_EVERY is unverified
const EGG_SPOTS = [[69, 52], [67, 55], [64, 53], [67, 49], [94, 54], [93, 50], [92, 7], [94, 10]];
const pick = list => list[Math.floor(Math.random() * list.length)];
const between = (a, b) => a + Math.floor(Math.random() * (b - a));

export function createDragons({ def, difficulty, placed, combat, spawn, prop, remove, focus, layer }) {
    const finale = def.class === "QuestBossDragon2";
    const eggs = [], goldens = [], flames = [], shots = [];
    let clock = 0, crimson = null, deadly = null, roost = [], broken = 0, held = 0, minionAt = 0, minions = [];
    const gfx = new PIXI.Graphics();
    gfx.zIndex = 9e5;
    layer.addChild(gfx);
    const alive = p => p && p.c && !p.c.dead && placed.includes(p);
    const at = p => [Math.round(p.c.fx), Math.round(p.c.fy)];
    const later = [];                                  // [time, fn]: pauses with the page, like the game
    const after = (ms, fn) => later.push([clock + ms, fn]);

    function stats(p, values) {
        p.def = { ...p.def, ...values };
        p.health = values.life ?? p.health;
    }

    async function start() {
        if (!finale) return;
        for (const p of placed) {
            const id = Number(p.item[0]);
            if (id === GOLDEN) {
                const [attack, velocity, life] = [[40, 4, 8000], [45, 5, 10000], [50, 6, 12000]][difficulty - 1];
                stats(p, { attack, velocity, life, shot: "fire" });
                p.c.aggro = 20;
                goldens.push(p);
            } else if (id === DEADLY) {
                const [attack, velocity] = [[100, 7], [120, 8], [140, 9]][difficulty - 1];
                stats(p, { attack, velocity, life: 30000, shot: "beam" });
                Object.assign(p.c, { aggro: 25, size: 2, invulnerable: true });
                deadly = p;
            }
        }
        for (const x of [29, 31]) roost.push(await prop(ROCK_SKULL, x, 43));
        const life = [5000, 7000, 9000][difficulty - 1];
        for (const [x, y] of EGG_SPOTS) {
            const egg = await spawn(HUGE_EGG, x, y, { life });
            if (!egg) continue;
            eggs.push(egg);
            // The mother turns on whoever touches an egg, and stays on them for 20 s.
            egg.c.onHit = attacker => {
                if (!alive(deadly) || clock < held || !alive(attacker)) return;
                held = clock + 20000;
                Object.assign(deadly.c, { target: attacker, forced: true, slotFor: null });
            };
        }
    }

    // The giant egg broke: the entrance closes behind the army and Crimson Scale arrives.
    async function hatch(boss) {
        let y = 29;
        const close = async () => {
            if (y < 20) return;
            await prop(ROCK_WALL, 61, y);
            y -= 2;
            after(500, close);
        };
        close();
        if (!boss) return;
        boss.def = { ...boss.def, shot: "fire" };
        crimson = { p: boss, phase: 1, until: null, passes: 0, eggs: 0 };
        focus(boss);
    }

    function lay(from, unit, x, y, target) {
        const [fx, fy] = at(from);
        shots.push({ from: tileCenter(fx, fy), to: tileCenter(x, y), t0: clock });
        after(600, async () => {
            const d = await spawn(unit, x, y, {});
            if (!d) return;
            if (alive(target)) Object.assign(d.c, { target });
            if (unit === BLACK_DRAGGY) minions.push(d);
        });
    }

    function flyToStart(b) {
        const [x, y] = at(b.p);
        let spot;
        do spot = { x: pick([42, 47, 52, 57]), y: pick([20, 59]) }; while (spot.x === x && spot.y === y);
        combat.fly(b.p, spot);
    }
    // Phase 1: fight for 20 s. Phase 2: one bombing run per star, burning a five-tile strip.
    // Phase 3: stand still and lay two draggy eggs per star.
    function runCrimson(b) {
        const p = b.p, s = p.c;
        if (!alive(p)) return;
        if (b.phase === 1) {
            if (b.until === null) { if (s.attacking) b.until = clock + CHASE_MS; return; }
            if (clock < b.until) return;
            b.phase = 2; b.passes = difficulty; b.run = false;
            flyToStart(b);
        } else if (b.phase === 2) {
            if (b.run) burn(p);
            if (s.route.length) return;
            if (b.run) { b.run = false; b.passes--; if (b.passes > 0) return flyToStart(b); }
            if (b.passes > 0) {                         // at the start of a run: cross to the other side
                b.run = true;
                const [x, y] = at(p);
                combat.fly(p, { x, y: y < 50 ? 59 : 20 });
                burn(p);
            } else if (!b.landing) {
                b.landing = true;
                combat.fly(p, { x: between(40, 59), y: between(20, 59) });
            } else {
                b.landing = false; b.phase = 3; b.eggs = difficulty * 2; b.until = clock + EGG_EVERY; b.turn = 0;
                combat.fly(p, null);
            }
        } else if (clock >= b.until) {
            if (b.eggs-- > 0) {
                const [dx, dy] = [[1, -1], [1, 1], [-1, -1], [-1, 1]][b.turn++ % 4];
                const [x, y] = at(p);
                lay(p, DRAGGY, x + dx * between(2, 4), y + dy * between(2, 4), null);
                b.until = clock + EGG_EVERY;
            } else {
                b.phase = 1; b.until = null;
                combat.release(p);
            }
        }
    }
    function burn(p) {
        const [x, y] = at(p);
        for (let i = x - 2; i <= x + 2; i++) {
            if (!flames.some(f => f.x === i && f.y === y)) flames.push({ x: i, y, until: clock + 1500 });
        }
        for (const q of placed.slice()) {
            if (!q.mine || !q.c || q.c.dead || q.def.type !== "u") continue;
            const [qx, qy] = at(q);
            if (qy === y && Math.abs(qx - x) <= 2) combat.slay(q);
        }
    }
    // The Deadly Dragon keeps up to three black draggies about while it fights.
    function runDeadly() {
        if (!alive(deadly) || !deadly.c.attacking) return;
        minions = minions.filter(alive);
        if (clock < minionAt || minions.length >= MAX_MINIONS) return;
        minionAt = clock + MINION_EVERY;
        const [x, y] = at(deadly), t = deadly.c.target;
        const toward = t?.c ? [Math.sign(t.c.fx - x), Math.sign(t.c.fy - y)] : [1, 1];
        lay(deadly, BLACK_DRAGGY, x + toward[0] * between(4, 8), y + toward[1] * between(4, 8), t);
    }

    function onDeath(p) {
        if (!finale) return;
        if (goldens.includes(p) && goldens.every(d => d.c.dead)) {
            after(1500, () => { if (roost[0]) focus(roost[0]); });
            after(3500, () => { for (const r of roost) if (r) remove(r); roost = []; });
        }
        if (eggs.includes(p)) {
            broken++;
            if (!alive(deadly)) return;
            if (broken < eggs.length) combat.wound(deadly, 30000 / eggs.length - 100);
            else { focus(deadly); after(1500, () => combat.slay(deadly)); }
        }
    }

    function update(dt) {
        clock += dt;
        for (let i = later.length - 1; i >= 0; i--) if (clock >= later[i][0]) later.splice(i, 1)[0][1]();
        if (crimson) runCrimson(crimson);
        runDeadly();
        // Stand-ins for the original's fire and egg particles.
        gfx.clear();
        for (let i = flames.length - 1; i >= 0; i--) {
            const f = flames[i], c = tileCenter(f.x, f.y), left = (f.until - clock) / 1500;
            if (left <= 0) { flames.splice(i, 1); continue; }
            const flick = 1 + Math.sin((clock + f.x * 90) / 60) * 0.2;
            gfx.ellipse(c.x, c.y, 34, 17).fill({ color: 0xff5a0a, alpha: 0.6 * left });
            gfx.ellipse(c.x, c.y - 14 * flick, 13, 22 * flick).fill({ color: 0xffb020, alpha: 0.85 * left });
        }
        for (let i = shots.length - 1; i >= 0; i--) {
            const e = shots[i], k = (clock - e.t0) / 600;
            if (k >= 1) { shots.splice(i, 1); continue; }
            const x = e.from.x + (e.to.x - e.from.x) * k, y = e.from.y + (e.to.y - e.from.y) * k - 90 - Math.sin(Math.PI * k) * 60 + 90 * k * k;
            gfx.ellipse(x, y, 10, 13).fill(0xf1e4c3).stroke({ width: 2, color: 0x6d4a22 });
        }
    }

    return {
        start, hatch, onDeath, update,
        won: () => finale ? eggs.length > 0 && broken >= eggs.length && !alive(deadly) : Boolean(crimson && !alive(crimson.p)),
        status: () => finale ? `Dragon eggs: ${broken}/${EGG_SPOTS.length}` : crimson ? "Defeat Crimson Scale!" : "Destroy the giant egg",
        state: () => ({ crimson, deadly, eggs, goldens, roost }),
    };
}
