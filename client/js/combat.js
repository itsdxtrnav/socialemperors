// Unit combat for the HTML5 client: aggro, chasing, melee and ranged attacks, damage, death.
//
// Rules are taken from the decompiled original (battle/IA.as, IsoFightingElement.as):
//   - damage: attack +- 4 random spread, 10 % crits (x1.5), minus the target's defense, at least 1;
//   - units are AGGRESSIVE: they pick the nearest enemy within 10 tiles (Config.AGGRO_RANGE), answer
//     when attacked, and look for a new target when theirs dies;
//   - a unit that is told to walk (STATE_FORCE_MOVE) ignores enemies until it arrives;
//   - arrows only hurt if the target is still within 100 px of where the arrow lands.
// UNVERIFIED against the original: the hit frame inside the attack animation (60 %), the arrow flight
// speed, whether attack_range counts Euclidean tiles, and the 30 fps conversion of attack_interval.
//
// Combat state is local to the page: positions, health and deaths are NOT saved to the server.
import { tileCenter, TILE_W, TILE_H, footX, footY } from "./iso.js";
import { screenSpan } from "./path.js";

const FPS = 30;                 // original client frame rate
const AGGRO_RANGE = 10;         // Config.AGGRO_RANGE (tiles)
const CHASE_RANGE = 50;         // IA.iChaseRange
const PERCENT_CRIT = 10, CRIT_MULTIPLIER = 1.5, VARIANCE_DAMAGE = 8;
const ARROW_DAMAGE_PX = 100;    // Config.DIST_PIXELS_ARROW_DAMAGE
const HIT_AT = 0.6;             // fraction of the attack animation where the blow lands (unverified)
const ARROW_PX_PER_S = 900;     // unverified
const SEARCHES_PER_FRAME = 4;
const REACH_SLACK = 0.3;        // sub-tile offsets allowed on top of attack_range
const DEAD_HOLD_MS = 1500, DEAD_FADE_MS = 700;
const LOADING = Symbol("loading"), NONE = Symbol("none");

const num = v => Number(v) || 0;

export function calculateDamage(attack, defense, rnd = Math.random) {
    const crit = rnd() * 100 < PERCENT_CRIT;
    const spread = rnd() * VARIANCE_DAMAGE - VARIANCE_DAMAGE / 2;
    const raw = crit ? (attack + Math.abs(spread)) * CRIT_MULTIPLIER : attack + spread;
    return { damage: Math.max(1, Math.round(raw - defense)), crit };
}

export function createCombat(ctx) {
    const { PIXI, placed, manifest, layer, playerRace } = ctx;
    const gfx = new PIXI.Graphics();
    layer.addChild(gfx);
    const arrows = [];
    const floaters = [];
    const cache = new Map();
    let obstacles = [];
    let clock = 0, searches = 0;

    // ---- team and stats --------------------------------------------------------
    // Quest maps mark sides explicitly (p.foe, p.mine); their buildings can be attacked too.
    const isCombatant = p => {
        if (!p?.def || num(p.def.life) <= 0) return false;
        if (p.foe || p.relic) return true;      // the survival Relic can be attacked
        return p.def.type === "u" && num(p.def.attack) > 0;
    };
    const isEnemy = p => p?.foe || p?.mine ? Boolean(p.foe) && isCombatant(p)
        : isCombatant(p) && Boolean(p.def.race) && p.def.race !== playerRace;
    // ClericHealer/Isis/AngelicalSuperHealer heal their own side, the Engineer repairs siege machines and
    // the Monk wins up to 4 enemies over (Config.MONK_CONVERSION_LIMIT).
    const HEALERS = new Set([502, 590, 866, 886]), ENGINEER = 570, MONK = 569, CONVERSIONS = 4, CLERIC_RANGE = 10;
    const mends = p => HEALERS.has(Number(p.def.id)) || Number(p.def.id) === ENGINEER;
    const convertible = q => q.def.type === "u" && targetable(q) && ![81, 84, 85].includes(num(q.def.subcat_functional));
    // IsoUnit.checkUnitSpecial: some units break off every few attacks for a wider blow.
    // Whirlwind hits the foes around it, the expansive wave knocks them down for half its attack.
    const WHIRLWIND = new Set([533, 629, 632, 645, 674, 648, 677]), WAVE = new Set([603, 643, 644, 673, 648, 677]);
    // King: shockwaves five tiles each way. Thor: lightning over the 5x5 around him. Valkyrie: heals.
    const KING = 618, THOR = 556, VALKYRIE = 554;
    // Priests: the Celestial Priest strikes all in range for half his attack, the Elf Priest mends the
    // troops by him (LIFE_TO_HEAL 150), the Orc Priest mends himself for four times his attack.
    const ANGEL_PRIEST = 699, ELF_PRIEST = 2007, ORC_PRIEST = 2054;
    // Prince Arthur and the Infernal Knight: a line four tiles ahead. Infernal Archer: ten fire arrows
    // round the target. Red Merlin: Fire Rain at one and a half times his attack. Wallace: allies by him
    // strike faster. Juggernaut: a wave with a whirlwind, then twenty meteors, in turn.
    const ARTHUR = 534, KNIGHTS = [647, 676], HELL_ARCHER = 646, RED_MERLIN = [652, 691], WALLACE = 555, JUGGERNAUT = 650;
    // High Elf (and the two Egyptians that share his trick): two doubles, once, for a while.
    const DOUBLERS = [557, 670, 612], DOUBLE_SECONDS = 20;
    const HERO = new Set([KING, THOR, VALKYRIE, ANGEL_PRIEST, ELF_PRIEST, ORC_PRIEST, ARTHUR, ...KNIGHTS,
        HELL_ARCHER, ...RED_MERLIN, WALLACE, JUGGERNAUT, ...DOUBLERS]);
    const SLOW = { [ELF_PRIEST]: 10000, [ORC_PRIEST]: 7000, [ARTHUR]: 2000, 647: 3500, 676: 3500, 646: 3300,
        652: 4700, 691: 4700, [WALLACE]: 4700, [JUGGERNAUT]: 3500, 557: 7000, 670: 7000, 612: 7000 };
    const SPECIAL_MS = 1750;
    const rings = [];
    const radius = p => p.c?.building ? (Math.max(p.w, p.h) - 1) / 2 : 0;
    const isAlive = p => p && p.c && !p.c.dead;
    const targetable = p => isAlive(p) && !p.c.burrowed;
    const range = p => Math.max(1, num(p.def.attack_range) * (p.c?.spell?.range?.value || 1));
    const pos = p => ({ x: p.c.fx, y: p.c.fy });
    const screenDelta = (a, b) => {
        const ca = tileCenter(a.x, a.y), cb = tileCenter(b.x, b.y);
        return { x: cb.x - ca.x, y: cb.y - ca.y };
    };

    // ---- textures (loaded in the background, used synchronously) -------------------
    function frames(img, kind, label, facing) {
        const key = `${img}|${kind}|${label}|${facing}`;
        const hit = cache.get(key);
        if (hit === LOADING || hit === NONE) return null;
        if (hit) return hit;
        const meta = kind === "walk" ? manifest[img]?.walk?.[facing] : manifest[img]?.anims?.[label]?.[facing];
        if (!meta) { cache.set(key, NONE); return null; }
        cache.set(key, LOADING);
        const load = n => kind === "walk" ? ctx.walkTexture(img, facing, n) : ctx.animTexture(img, label, facing, n);
        Promise.all(Array.from({ length: meta.frames }, (_, i) => load(i + 1))).then(list => {
            cache.set(key, list.every(Boolean) ? list : NONE);
        });
        return null;
    }
    function idleTexture(img, facing) {
        const key = `${img}|idle|${facing}`;
        const hit = cache.get(key);
        if (hit === LOADING || hit === NONE) return null;
        if (hit) return hit;
        cache.set(key, LOADING);
        Promise.resolve(ctx.frameTexture(img, facing)).then(t => cache.set(key, t || NONE));
        return null;
    }
    // Do not preload every animation/facing for every unit at startup. On a quest
    // this fans out into thousands of image requests and starves the idle/walk
    // textures. addItem already loads the initial idle frame; showRest lazily
    // loads only the unit's current facing. Attack/death sheets load on demand.
    // ---- drawing a unit pose ---------------------------------------------------------
    function place(p, tex, ax, ay) {
        const s = p.c, c = tileCenter(s.fx, s.fy), n = p.node;
        if (s.building) return;
        s.drawn = true;
        n.zIndex = (s.fx + s.fy) * 10 + 7;
        if (!(n instanceof PIXI.Sprite)) {
            n.x = c.x - s.home.x; n.y = c.y - s.home.y;
            return;
        }
        if (tex) n.texture = tex;
        const size = s.size || 1;
        n.scale.set(s.mirror ? -size : size, size);
        n.x = s.mirror ? c.x + ax * size : c.x - ax * size;
        n.y = c.y - ay * size;
    }
    function glide(p, from) {
        const s = p.c, to = tileCenter(s.fx, s.fy), n = p.node;
        n.x += to.x - from.x; n.y += to.y - from.y;
        n.zIndex = (s.fx + s.fy) * 10 + 7;
    }
    function showRest(p) {
        const s = p.c, img = p.def.img_name, e = manifest[img];
        if (s.building) { s.redraw = false; return; }
        const w = e?.walk?.[s.facing];
        const list = w && w.rest ? frames(img, "walk", null, s.facing) : null;
        if (list) { s.redraw = false; return place(p, list[w.rest - 1], w.ax, w.ay); }
        if (w && w.rest) { if (p.node instanceof PIXI.Sprite) s.redraw = true; return; }   // rest frame still loading: keep the current pose
        const idle = idleTexture(img, s.facing);
        if (idle && e) {
            const o = e.frameOrigins?.[String(s.facing)] || e;
            s.redraw = false;
            return place(p, idle, o.ax ?? e.ax ?? e.w / 2, o.ay ?? e.ay ?? e.h - 8);
        }
        // Textures are still loading (or this is a placeholder): never move the sprite with a
        // made-up anchor, that left it a whole sprite away from the unit's real position.
        if (!(p.node instanceof PIXI.Sprite)) return place(p, null, 0, 0);
        s.redraw = true;
    }
    function face(p, from, to) {
        const d = screenDelta(from, to);
        if (!d.x && !d.y) return;
        const [facing, mirror] = ctx.facingFor(d.x, d.y);
        p.c.facing = facing; p.c.mirror = mirror;
    }

    // ---- obstacles: buildings are solid ----------------------------------------------
    function blocked(x, y) {
        const tx = Math.round(x), ty = Math.round(y);
        if (tx < 0 || ty < 0 || tx >= ctx.mapSize || ty >= ctx.mapSize) return true;
        for (const b of obstacles) if (!b.c?.dead && tx >= footX(b) && tx <= b.x && ty >= footY(b) && ty <= b.y) return true;
        return false;
    }

    // ---- setup -------------------------------------------------------------------------
    // Call after every (re)build of the village. `saved` is the result of snapshot().
    function attach(saved = []) {
        obstacles = placed.filter(p => p.def.type !== "u");
        const byKey = new Map(saved.map(s => [s.key, s]));
        for (const p of placed.slice()) init(p, byKey);
    }
    // Give one item its combat state. Used alone for a unit that arrives mid-fight, so that everyone
    // else keeps their orders.
    function init(p, byKey = new Map()) {
        if (!isCombatant(p)) return;
        if (p.def.type !== "u") {
            p.c = { building: true, fx: p.x - (p.w - 1) / 2, fy: p.y - (p.h - 1) / 2, facing: 5, mirror: false,
                target: null, attacking: null, nextAttack: 0, dead: false, deadAt: 0 };
            p.health = num(p.def.life);
            if (!obstacles.includes(p)) obstacles.push(p);
            return;
        }
        const off = { x: p.offsetX || 0, y: p.offsetY || 0 };
        const kept = ctx.getFacing(p);
        p.c = {
            key: `${Number(p.item[0])}:${p.x},${p.y}`,
            fx: p.x + off.x, fy: p.y + off.y,
            facing: kept ? kept[0] : 5, mirror: kept ? kept[1] : false,
            home: tileCenter(p.x + off.x, p.y + off.y),
            target: null, forced: false, attacking: null, nextAttack: 0, walkT: 0,
            dead: false, deadAt: 0, ignore: null, ignoreUntil: 0, progress: null,
        };
        p.health = num(p.def.life);
        const s = byKey.get(p.c.key);
        if (s) {
            p.health = s.health; Object.assign(p.c, { fx: s.fx, fy: s.fy, facing: s.facing, mirror: s.mirror });
            if (s.dead) { placed.splice(placed.indexOf(p), 1); p.node.destroy({ children: true }); return; }
        }
        showRest(p);
    }
    function snapshot() {
        // Key by the unit's CURRENT saved tile (it changes when the player moves it), otherwise a stale
        // key could hand one unit another unit's position and health after a refresh.
        return placed.filter(p => p.c && !p.c.building).map(p => ({
            key: `${Number(p.item[0])}:${p.x},${p.y}`, health: p.health, fx: p.c.fx, fy: p.c.fy, facing: p.c.facing, mirror: p.c.mirror, dead: p.c.dead,
        })).concat(deadKeys.map(key => ({ key, dead: true })));
    }
    const deadKeys = [];
    const beams = [];

    // ---- orders and AI -----------------------------------------------------------------
    function orderAttack(units, target) {
        if (!targetable(target)) return 0;
        const attackers = units.filter(u => isAlive(u) && u !== target && isEnemy(u) !== isEnemy(target))
            .sort((a, b) => range(b) - range(a));              // longest range picks first
        for (const u of attackers) Object.assign(u.c, { target, forced: true, ignore: null, progress: null, route: null, slotFor: null });
        for (const u of attackers) assignSlot(u);
        return attackers.length;
    }
    function acquire(p) {
        const s = p.c, me = pos(p);
        let best = null, bestD = s.aggro || AGGRO_RANGE;
        if (num(p.def.attack) <= 0) return;
        for (const q of placed) {
            if (!targetable(q) || !isCombatant(q) || isEnemy(q) === isEnemy(p)) continue;
            if (s.ignore === q && clock < s.ignoreUntil) continue;
            // Units are picked before buildings.
            const d = Math.hypot(q.c.fx - me.x, q.c.fy - me.y) - radius(q) + (q.c.building ? AGGRO_RANGE / 2 : 0);
            if (d <= bestD) { best = q; bestD = d; }
        }
        s.target = best;
        s.route = null;
        s.forced = false;
    }

    function startAttack(p) {
        const s = p.c, img = p.def.img_name;
        face(p, pos(p), pos(s.target));
        const list = frames(img, "anim", "ATAQUE", s.facing);
        const meta = manifest[img]?.anims?.ATAQUE?.[s.facing];
        if (manifest[img]?.anims?.ATAQUE && !list) return;          // still loading: try again next tick
        s.attacking = { t0: clock, list, meta, hit: false, dur: list ? list.length * 1000 / FPS : 450 };
        s.nextAttack = clock + Math.max(num(p.def.attack_interval) - (s.spell?.haste ? 10 : 0), s.spell?.haste ? 10 : 1) * 1000 / FPS;
    }
    function strike(p) {
        const s = p.c, t = s.target;
        if (!targetable(t)) return;
        const d = tileDistance(pos(p), t);
        if (mends(p)) { if (isEnemy(t) === isEnemy(p)) mend(t, num(p.def.attack)); return; }
        ctx.onStrike?.(range(p) > 1);
        if (Number(p.def.id) === MONK && (s.converted || 0) < CONVERSIONS && convertible(t)) return convert(p, t);
        const id = Number(p.def.id);
        if ((WHIRLWIND.has(id) || WAVE.has(id) || HERO.has(id)) && clock >= (s.nextSpecial ??= clock + SPECIAL_MS)) {
            s.nextSpecial = clock + (SLOW[id] || SPECIAL_MS);
            return special(p);
        }
        strikePlain(p);
    }
    function strikePlain(p) {
        const s = p.c, t = s.target;
        if (!targetable(t)) return;
        const d = tileDistance(pos(p), t);
        if (range(p) <= 1) {
            if (d <= range(p) + REACH_SLACK + 0.7) hurt(t, p);
            return;
        }
        // Dragons breathe: a red beam (the Deadly Dragon) lands at once, a fireball flies like an arrow.
        if (p.def.shot === "beam") {
            const a = tileCenter(s.fx, s.fy), b = tileCenter(t.c.fx, t.c.fy);
            beams.push({ x0: a.x, y0: a.y - 110, x1: b.x, y1: b.y - 25, until: clock + 300 });
            hurt(t, p);
            return;
        }
        // Ranged: an arrow that flies to where the target stands now.
        const from = tileCenter(s.fx, s.fy), to = tileCenter(t.c.fx, t.c.fy);
        const len = Math.hypot(to.x - from.x, to.y - from.y);
        arrows.push({
            x0: from.x, y0: from.y - 40, x1: to.x, y1: to.y - 30, t0: clock,
            dur: Math.max(120, len / ARROW_PX_PER_S * 1000), fire: p.def.shot === "fire", shooter: p, target: t, ax: to.x, ay: to.y,
        });
    }
    function special(p) {
        if (HERO.has(Number(p.def.id))) return heroSpecial(p);
        const s = p.c, me = pos(p), wave = WAVE.has(Number(p.def.id)), whirl = WHIRLWIND.has(Number(p.def.id));
        const near = placed.filter(q => targetable(q) && isCombatant(q) && isEnemy(q) !== isEnemy(p))
            .map(q => [q, Math.hypot(q.c.fx - me.x, q.c.fy - me.y) - radius(q)]).sort((a, b) => a[1] - b[1]);
        if (whirl) for (const [q] of near.filter(n => n[1] <= 1.6).slice(0, 4)) hurt(q, p);
        if (wave) {
            for (const [q] of near.filter(n => n[1] <= 2.5 && n[0].def.type === "u" && num(n[0].def.subcat_functional) !== 84).slice(0, 20)) {
                if (num(q.def.population) < 4) affect(q, "freeze", { ms: 1000 });
                hurt(q, p, num(p.def.attack) / 2);
            }
        }
        const c = tileCenter(s.fx, s.fy);
        rings.push({ x: c.x, y: c.y, r: wave ? 220 : 130, t0: clock });
    }
    function heroSpecial(p) {
        if (![VALKYRIE, ELF_PRIEST, ORC_PRIEST, ANGEL_PRIEST, KING, THOR].includes(Number(p.def.id))) return aimedSpecial(p);
        const id = Number(p.def.id), me = pos(p), c = tileCenter(me.x, me.y);
        const units = placed.filter(q => targetable(q) && isCombatant(q));
        const foes = units.filter(q => isEnemy(q) !== isEnemy(p));
        if (id === VALKYRIE) {
            for (const q of units) {
                if (q.def.type === "u" && isEnemy(q) === isEnemy(p) && num(q.def.subcat_functional) !== 81
                    && Math.hypot(q.c.fx - me.x, q.c.fy - me.y) <= 2) mend(q, num(p.def.attack));
            }
        } else if (id === ELF_PRIEST) {
            units.filter(q => q !== p && q.def.type === "u" && isEnemy(q) === isEnemy(p) && !q.summoned)
                .map(q => [q, Math.hypot(q.c.fx - me.x, q.c.fy - me.y)]).filter(n => n[1] <= range(p))
                .sort((a, b) => a[1] - b[1]).slice(0, 5).forEach(([q]) => mend(q, 150));
        } else if (id === ORC_PRIEST) {
            mend(p, num(p.def.attack) * 4);
        } else if (id === ANGEL_PRIEST) {
            for (const q of foes.filter(q => Math.hypot(q.c.fx - me.x, q.c.fy - me.y) <= range(p) + 0.6).slice(0, 10)) {
                if (q.def.type === "u" && num(q.def.subcat_functional) !== 84) affect(q, "freeze", { ms: 500 });
                hurt(q, p, num(p.def.attack) / 2);
            }
        } else if (id === KING) {
            for (const q of foes) {
                const dx = Math.abs(q.c.fx - me.x), dy = Math.abs(q.c.fy - me.y), r = radius(q) + 0.6;
                if ((dx <= r && dy <= 5 + r) || (dy <= r && dx <= 5 + r)) hurt(q, p);
            }
        } else {
            for (const q of foes) {
                if (Math.abs(q.c.fx - me.x) > 2.5 || Math.abs(q.c.fy - me.y) > 2.5) continue;
                const at = tileCenter(q.c.fx, q.c.fy);
                beams.push({ x0: at.x + 30, y0: at.y - 300, x1: at.x, y1: at.y - 20, until: clock + 220, color: 0x4aa8ff });
                hurt(q, p);
            }
        }
        rings.push({ x: c.x, y: c.y, r: id === KING ? 380 : 150, t0: clock });
    }
    const burst = (x, y, r = 60, color = 0xff8830) => { const c = tileCenter(x, y); rings.push({ x: c.x, y: c.y, r, t0: clock, color }); };
    const onTile = (q, x, y) => Math.max(Math.abs(q.c.fx - x), Math.abs(q.c.fy - y)) <= radius(q) + 0.5;
    // The specials that are aimed at tiles rather than at whoever stands round the hero.
    function aimedSpecial(p) {
        const s = p.c, id = Number(p.def.id), me = pos(p), t = s.target, at = pos(t), attack = num(p.def.attack);
        const foes = () => placed.filter(q => targetable(q) && isCombatant(q) && isEnemy(q) !== isEnemy(p));
        const hitTile = (x, y, power = attack) => { for (const q of foes()) if (onTile(q, x, y)) hurt(q, p, power); burst(x, y); };
        const scatter = count => {
            const tiles = [];
            for (let i = -2; i <= 2; i++) for (let j = -2; j <= 2; j++) tiles.push([Math.round(at.x) + i, Math.round(at.y) + j]);
            for (let i = 0; i < count && tiles.length; i++) hitTile(...tiles.splice(Math.floor(Math.random() * tiles.length), 1)[0]);
        };
        if (id === ARTHUR || KNIGHTS.includes(id)) {
            const a = Math.round(Math.atan2(at.y - me.y, at.x - me.x) / (Math.PI / 4)) * Math.PI / 4;
            const dx = Math.round(Math.cos(a)), dy = Math.round(Math.sin(a));
            for (let k = 1; k <= 4; k++) hitTile(Math.round(me.x) + dx * k, Math.round(me.y) + dy * k);
        } else if (id === HELL_ARCHER) {
            scatter(10);
        } else if (RED_MERLIN.includes(id)) {
            const power = attack * 1.5;
            for (const q of foes()) {
                if (q !== t && q.def.type === "u" && Math.hypot(q.c.fx - at.x, q.c.fy - at.y) <= 2) affect(q, "poison", { value: Math.round(power / 10), every: 1000, ticks: 2 });
            }
            burst(at.x, at.y, 190, 0xff5a10);
            hurt(t, p, power);
        } else if (id === WALLACE) {
            placed.filter(q => q !== p && targetable(q) && q.def.type === "u" && isEnemy(q) === isEnemy(p)
                && Math.hypot(q.c.fx - me.x, q.c.fy - me.y) <= 2).slice(0, 10)
                .forEach(q => { affect(q, "haste", { ms: 4700 }); q.node.tint = 0xff9a9a; });
            burst(me.x, me.y, 160, 0xff5a4d);
        } else if (id === JUGGERNAUT) {
            if ((s.volley = !s.volley)) {
                for (const q of foes()) {
                    const d = Math.hypot(q.c.fx - me.x, q.c.fy - me.y) - radius(q);
                    if (d <= 2.5) hurt(q, p, attack / 2);
                    if (d <= 1.6) hurt(q, p);
                }
                burst(me.x, me.y, 220);
            } else scatter(20);
        } else {
            // A double never doubles again, and a hero does it only once.
            if (s.doubled) return strikePlain(p);
            s.doubled = true;
            for (const dx of [-1, 1]) {
                ctx.summon?.(Number(p.def.id), Math.round(me.x) + dx, Math.round(me.y), num(p.def.life), DOUBLE_SECONDS, isEnemy(p))
                    ?.then(q => { if (!q?.c) return; q.c.doubled = true; q.node.tint = 0x88aaff; q.node.alpha = 0.6; });
            }
            burst(me.x, me.y, 150, 0x88aaff);
        }
    }
    // DomeManager: a dome covers the square attack_range - 1 around it, for its own side only.
    // Protection domes (1357, 1358) halve damage; the Tower Enhancer (1359) halves towers' reload.
    function domed(x, y, enemySide, ids) {
        return placed.some(d => ids.includes(Number(d.def.id)) && Boolean(d.foe || d.camp) === enemySide
            && !ctx.building?.(d) && Math.abs(d.x - x) <= num(d.def.attack_range) - 1 && Math.abs(d.y - y) <= num(d.def.attack_range) - 1);
    }
    function hurt(t, attacker, power = num(attacker.def.attack) * (attacker.c?.spell?.power?.value || 1)) {
        if (!targetable(t)) return;
        t.c.onHit?.(attacker);
        if (t.c.invulnerable) return;
        const { damage: full, crit } = calculateDamage(power, num(t.def.defense));
        const dome = domed(Math.round(t.c.fx), Math.round(t.c.fy), isEnemy(t), [1357, 1358]) ? 0.5 : 1;
        const damage = Math.max(1, Math.round(full * (t.c.spell?.shield?.value ?? 1) * dome));
        t.health = Math.max(0, t.health - damage);
        float(t, String(damage), isEnemy(t) ? 0xffe14d : 0xff5a4d, crit ? 1.4 : 1);
        // IA.BeingAttacked: an idle aggressive unit answers whoever hit it.
        if (attacker.c && !t.c.target && !t.moving && !t.c.forced && !t.c.passive) t.c.target = attacker;
        ctx.onHealth(t);
        if (t.health <= 0) kill(t);
    }
    // Magic damage: nobody to answer, and the Ether Shield still counts.
    function spell(t, power) {
        if (!targetable(t) || t.c.invulnerable) return;
        const damage = Math.max(1, Math.round(Math.max(1, power - num(t.def.defense)) * (t.c.spell?.shield?.value ?? 1)));
        t.health = Math.max(0, t.health - damage);
        float(t, String(damage), isEnemy(t) ? 0xffe14d : 0xff5a4d, 1);
        ctx.onHealth(t);
        if (t.health <= 0) kill(t);
    }
    // A timed spell on one fighter: freeze, shield, speed, range, power, size, poison, mending.
    // `every` ms apart, `value` is dealt (poison) or restored (mending) `ticks` times.
    function affect(p, name, { value = 1, ms = 0, every = 0, ticks = 0 } = {}) {
        if (!isAlive(p)) return;
        const effects = p.c.spell || (p.c.spell = {});
        effects[name] = every ? { value, every, ticks, next: clock + every } : { value, until: clock + ms };
        if (name === "size") { p.c.size = value; showRest(p); }
        if (name === "range") p.c.slotFor = null;
    }
    function spellTicks(p) {
        for (const [name, e] of Object.entries(p.c.spell)) {
            if (e.every) {
                if (clock < e.next) continue;
                e.next += e.every;
                if (name === "poison") spell(p, e.value + num(p.def.defense));
                else mend(p, e.value);
                if (--e.ticks <= 0) delete p.c.spell[name];
            } else if (clock >= e.until) {
                delete p.c.spell[name];
                if (name === "haste") p.node.tint = p.converted ? 0xffff90 : 0xffffff;
                if (name === "size") { p.c.size = 1; showRest(p); }
                if (name === "range") p.c.slotFor = null;
            }
            if (p.c.dead) return;
        }
    }
    function mend(p, amount) {
        if (!isAlive(p) || !(p.health < num(p.def.life))) return;
        p.health = Math.min(num(p.def.life), p.health + amount);
        float(p, "+" + amount, 0x7dff5a, 1);
        ctx.onHealth(p);
    }
    // Scripted damage: ignores defense and invulnerability.
    function wound(t, amount) {
        if (!isAlive(t)) return;
        t.health = Math.max(0, t.health - Math.round(amount));
        float(t, String(Math.round(Math.min(amount, 99999))), 0xffe14d, 1.4);
        ctx.onHealth(t);
        if (t.health <= 0) kill(t);
    }
    // PhoenixDelegate: a fallen Phoenix leaves an egg (Phoenix Egg life) and rises again after five
    // seconds (TIME_TO_RESURRECT) unless the egg is destroyed. Once per fight here.
    const PHOENIX_EGG_LIFE = { 744: 200, 775: 250, 856: 200 }, HATCH_MS = 5000;
    function kill(t) {
        const s = t.c, egg = PHOENIX_EGG_LIFE[Number(t.def.id)];
        if (egg && !s.reborn) {
            Object.assign(s, { reborn: true, hatchAt: clock + HATCH_MS, attacking: null, target: null, route: null, forced: false });
            t.health = egg;
            t.node.tint = 0xff8830; t.node.alpha = 0.6;
            ctx.onHealth(t);
            return;
        }
        s.dead = true; s.deadAt = clock; s.attacking = null; s.target = null;
        deadKeys.push(`${Number(t.item[0])}:${t.x},${t.y}`);
        ctx.onDeath(t);
    }
    function float(t, text, color, scale) {
        // One installed font: an inline style made Pixi build a new bitmap font for every number.
        if (!PIXI.Cache.has("damage-bitmap")) PIXI.BitmapFont.install({ name: "damage", style: { fontFamily: "Arial", fontWeight: "bold", fontSize: 24, fill: 0xffffff, stroke: { color: 0x000000, width: 4 } } });
        const label = new PIXI.BitmapText({ text, style: { fontFamily: "damage", fontSize: 24 } });
        label.tint = color;
        label.anchor.set(0.5, 1);
        label.scale.set(scale);
        const c = tileCenter(t.c.fx, t.c.fy);
        label.x = c.x + (Math.random() - 0.5) * 14; label.y = c.y - 70;
        label.zIndex = 1e6;
        layer.addChild(label);
        floaters.push({ label, t0: clock, y0: label.y });
    }

    // ---- per frame -----------------------------------------------------------------------
    function updateUnit(p, dt) {
        const s = p.c;
        if (s.dead) return updateDead(p);
        if (s.spell) { spellTicks(p); if (s.dead) return updateDead(p); }
        if (s.building) return updateTower(p);
        if (s.spell?.freeze) { s.attacking = null; showRest(p); return; }
        if (s.hatchAt) {
            if (clock < s.hatchAt) { p.moving = false; return; }
            s.hatchAt = 0;
            p.health = num(p.def.life);
            p.node.tint = 0xffffff; p.node.alpha = 1;
            const c = tileCenter(s.fx, s.fy);
            rings.push({ x: c.x, y: c.y, r: 150, t0: clock, color: 0xff8830 });
            ctx.onHealth(p);
        }
        if (p.moving || p.gathering) {        // the player's walk or harvest order wins
            s.target = null; s.forced = false; s.attacking = null; s.resync = true;
            return;
        }
        if (s.resync) {
            s.resync = false;
            s.route = null;
            s.fx = p.x + (p.offsetX || 0); s.fy = p.y + (p.offsetY || 0);
            const kept = ctx.getFacing(p);
            if (kept) { s.facing = kept[0]; s.mirror = kept[1]; }
        }
        if (p.animating) return;
        if (s.burrowed) {
            if (!s.route?.length) s.route = ctx.findPath(p, s.fx, s.fy, 40 + Math.floor(Math.random() * 20), 40 + Math.floor(Math.random() * 20))?.slice(1) || [];
            walk(p, dt);
            return;
        }
        if (s.redraw && !s.attacking) showRest(p);
        if (s.passive) {                      // flying a scripted route or laying eggs: no fighting
            if (s.route?.length) walk(p, dt); else showRest(p);
            return;
        }

        // BeingAttacked or an attack order never turns a healer on the enemy.
        if (mends(p)) return support(p, dt);

        if (s.attacking) return swing(p);

        if (s.target && (!targetable(s.target) || !placed.includes(s.target))) {
            const last = s.target.c ? pos(s.target) : pos(p);
            s.target = null; s.forced = false;
            acquire(p);                       // IA.TargetDead: aggressive units look for the next enemy
            if (!s.target) showRest(p);
            void last;
        }
        if (!s.target) acquire(p);
        if (!s.target) { if (!s.drawn) showRest(p); return; }

        const me = pos(p), tp = pos(s.target);
        const dist = tileDistance(me, s.target);
        if (dist > CHASE_RANGE && !s.forced) { s.target = null; s.forced = false; return; }
        if (s.slotFor !== s.target) assignSlot(p);
        const spot = s.slot && { x: tp.x + s.slot.x, y: tp.y + s.slot.y };
        // Once in place a unit holds it until the target leaves its range. Two units going for each other
        // fight as soon as they can reach: each walking to a tile beside the other, they never got there.
        if (dist <= range(p) + REACH_SLACK && (s.settled || !spot || s.target.c.target === p || Math.hypot(spot.x - me.x, spot.y - me.y) < 0.6)) {
            s.settled = true; s.route = null;
            s.progress = null;
            face(p, me, tp);
            if (clock >= s.nextAttack) startAttack(p); else showRest(p);
            return;
        }
        // Walk to the formation tile along the original path (IsoUnit.setMove with objAstar.findPath).
        s.settled = false;
        const dest = spot || tp;
        const goal = `${Math.round(dest.x)},${Math.round(dest.y)}`;
        if (!spot && s.target.c.building && (s.goal !== goal || !s.route)) { s.goal = goal; s.route = routeToBuilding(p, s.target); }
        if ((s.goal !== goal || !s.route) && (!s.route?.length || searches < SEARCHES_PER_FRAME)) {
            if (searches++ >= SEARCHES_PER_FRAME) return;      // its turn comes next frame
            s.goal = goal;
            s.route = ctx.findPath(p, me.x, me.y, dest.x, dest.y)?.slice(1) || [];
            if (!s.route.length) s.slot = null;               // unreachable: head for the target itself
        }
        const moved = walk(p, dt);
        // No path to the target: drop it. (A path may lead away from it first, so distance is no test.)
        if (moved) s.progress = null;
        else if (!s.progress) s.progress = { at: clock };
        else if (clock - s.progress.at > 2000) {
            s.ignore = s.target; s.ignoreUntil = clock + 6000;
            s.target = null; s.forced = false; s.progress = null;
            showRest(p);
        }
    }
    // IA.checkHealerBehaviour: go to the most hurt ally in range and mend it by the unit's attack.
    function support(p, dt) {
        const s = p.c, me = pos(p);
        if (s.attacking) return swing(p);
        const siege = Number(p.def.id) === ENGINEER, reach = siege ? CLERIC_RANGE : range(p);
        const hurtAlly = q => q !== p && q.def.type === "u" && targetable(q) && isEnemy(q) === isEnemy(p)
            && (num(q.def.subcat_functional) === 81) === siege && q.health < num(q.def.life);
        if (!s.target || !placed.includes(s.target) || !hurtAlly(s.target)) {
            s.target = null; s.forced = false;
            for (const q of placed) {
                if (hurtAlly(q) && Math.hypot(q.c.fx - me.x, q.c.fy - me.y) <= reach && (!s.target || q.health < s.target.health)) s.target = q;
            }
            s.route = null; s.goal = null;
        }
        if (!s.target) { if (!s.drawn) showRest(p); return; }
        const tp = pos(s.target);
        if (tileDistance(me, s.target) <= range(p) + REACH_SLACK) {
            s.route = null;
            face(p, me, tp);
            if (clock >= s.nextAttack) startAttack(p); else showRest(p);
            return;
        }
        const goal = `${Math.round(tp.x)},${Math.round(tp.y)}`;
        if (s.goal !== goal || !s.route) { s.goal = goal; s.route = ctx.findPath(p, me.x, me.y, tp.x, tp.y)?.slice(1) || []; }
        if (!walk(p, dt)) showRest(p);
    }
    function swing(p) {
        const s = p.c, a = s.attacking, el = clock - a.t0;
        if (!a.hit && el >= a.dur * HIT_AT) { a.hit = true; strike(p); }
        if (el >= a.dur) { s.attacking = null; showRest(p); }
        else if (a.list) place(p, a.list[Math.min(a.list.length - 1, Math.floor(el * FPS / 1000))], a.meta.ax, a.meta.ay);
    }
    function convert(monk, t) {
        const foe = isEnemy(monk), wasFoe = isEnemy(t);
        Object.assign(t, { foe, mine: !foe, camp: false, summoned: true, converted: true });
        monk.c.converted = (monk.c.converted || 0) + 1;
        t.node.tint = 0xffff90;
        Object.assign(t.c, { target: null, forced: false, attacking: null, route: null, slotFor: null });
        for (const q of placed) if (q.c && q.c.target === t && isEnemy(q) === isEnemy(t)) { q.c.target = null; q.c.forced = false; }
        monk.c.target = null; monk.c.forced = false;
        ctx.onConvert?.(t, wasFoe);
    }
    // Follow s.route for one frame; true if the unit moved.
    function walk(p, dt) {
        const s = p.c;
        let budget = (s.rooted ? 0 : (num(p.def.velocity) || 3) * (s.spell?.speed?.value || 1)) * ctx.pxPerVelocity * dt / 1000;
        let moved = false;
        const from = tileCenter(s.fx, s.fy);
        while (budget > 0 && s.route.length) {
            const next = s.route[0], here = { x: s.fx, y: s.fy }, span = screenSpan(here, next);
            const k = span > budget ? budget / span : 1;
            if (span > 0) {
                face(p, here, next);
                s.fx += (next.x - s.fx) * k; s.fy += (next.y - s.fy) * k; moved = true;
            }
            if (k < 1) break;            // stop here: subtracting could leave a rounding crumb and loop for ever
            s.route.shift();
            budget -= span;
        }
        if (moved) {
            s.walkT += dt;
            const img = p.def.img_name, w = manifest[img]?.walk?.[s.facing];
            const list = w ? frames(img, "walk", null, s.facing) : null;
            if (list) place(p, list[Math.floor(s.walkT * FPS / 1000) % list.length], w.ax, w.ay);
            else if (w) glide(p, from);      // frames still downloading: keep the pose, but keep up with the unit
            else showRest(p);
            ctx.onMoved(p);
        }
        return moved;
    }
    // IARockdriller's second phase: underground, wandering round the middle, out of everyone's reach.
    function setBurrowed(p, under) {
        const s = p.c;
        s.burrowed = under; s.route = null; s.target = null; s.attacking = null; s.settled = false;
        if (under) for (const q of placed) if (q.c?.target === p) { q.c.target = null; q.c.forced = false; }
    }
    // A boss taken over by its script: flies straight to `to`, over anything. No `to` = stay put.
    function fly(p, to) {
        const s = p.c;
        Object.assign(s, { passive: true, rooted: false, target: null, forced: false, attacking: null, settled: false, route: to ? [to] : [] });
    }
    function release(p) { Object.assign(p.c, { passive: false, route: null, slotFor: null }); }
    // Buildings cannot be walked into: head for the closest reachable tile around the footprint.
    function routeToBuilding(p, b) {
        const s = p.c, ring = [];
        for (let x = footX(b) - 1; x <= b.x + 1; x++) for (let y = footY(b) - 1; y <= b.y + 1; y++) {
            if ((x < footX(b) || x > b.x || y < footY(b) || y > b.y) && !blocked(x, y)) ring.push({ x, y });
        }
        ring.sort((a, c) => Math.hypot(a.x - s.fx, a.y - s.fy) - Math.hypot(c.x - s.fx, c.y - s.fy));
        for (const t of ring.slice(0, 6)) {
            const route = ctx.findPath(p, s.fx, s.fy, t.x, t.y);
            if (route) return route.slice(1);
        }
        return [];
    }
    // Enemy towers stay put and shoot whatever comes into range.
    function updateTower(p) {
        const s = p.c;
        if (num(p.def.attack) <= 0) return;
        if (s.attacking) {
            const el = clock - s.attacking.t0;
            if (!s.attacking.hit && el >= s.attacking.dur * HIT_AT) { s.attacking.hit = true; strike(p); }
            if (el >= s.attacking.dur) s.attacking = null;
            return;
        }
        const reach = range(p) + radius(p);
        const inReach = q => isAlive(q) && Math.hypot(q.c.fx - s.fx, q.c.fy - s.fy) <= reach;
        if (!s.target || !inReach(s.target)) s.target = placed.find(q => q.mine && inReach(q)) || null;
        if (s.target && clock >= s.nextAttack) startAttack(p);
    }
    // IsoEngine.getAttackFormationTiles: no unit collision in the original (units walk through each
    // other). Each attacker takes the free tile nearest to it on the square ring around the target at
    // its own attack range, so archers stand back in formation. A full ring is shared.
    function assignSlot(p) {
        const s = p.c, t = s.target, r = range(p), ring = [], taken = new Set();
        const tx = Math.round(t.c.fx), ty = Math.round(t.c.fy);
        const x0 = t.c.building ? footX(t) : tx, x1 = t.c.building ? t.x : tx;
        const y0 = t.c.building ? footY(t) : ty, y1 = t.c.building ? t.y : ty;
        for (const q of placed) if (q !== p && isAlive(q) && q.c.target === t && q.c.slotFor === t && q.c.slot) taken.add(`${q.c.slot.x},${q.c.slot.y}`);
        for (let x = x0 - r; x <= x1 + r; x++) for (let y = y0 - r; y <= y1 + r; y++) {
            if ((x === x0 - r || x === x1 + r || y === y0 - r || y === y1 + r) && !blocked(x, y)) ring.push({ x: x - tx, y: y - ty });
        }
        const free = ring.filter(o => !taken.has(`${o.x},${o.y}`));
        const d = o => Math.hypot(tx + o.x - s.fx, ty + o.y - s.fy);
        s.slot = (free.length ? free : ring).sort((a, b) => d(a) - d(b))[0] || null;
        s.slotFor = t; s.settled = false; s.route = null;
    }
    // IsoEngine.distance: tiles are counted along the longer axis, so corners are in reach.
    function tileDistance(a, t) {
        const b = pos(t);
        return Math.max(Math.abs(a.x - b.x), Math.abs(a.y - b.y)) - radius(t);
    }
    function updateDead(p) {
        const s = p.c, el = clock - s.deadAt, img = p.def.img_name;
        const w = manifest[img]?.anims?.MUERTE?.[s.facing];
        const list = w ? frames(img, "anim", "MUERTE", s.facing) : null;
        if (list) place(p, list[Math.min(list.length - 1, Math.floor(el * FPS / 1000))], w.ax, w.ay);
        if (s.building) p.node.tint = 0x777777;
        const fadeAt = (list ? list.length * 1000 / FPS : 0) + DEAD_HOLD_MS;
        if (el > fadeAt) p.node.alpha = Math.max(0, 1 - (el - fadeAt) / DEAD_FADE_MS);
        if (el > fadeAt + DEAD_FADE_MS) {
            const i = placed.indexOf(p);
            if (i >= 0) placed.splice(i, 1);
            p.node.destroy({ children: true });
        }
    }

    function drawOverlays() {
        gfx.clear();
        for (let i = rings.length - 1; i >= 0; i--) {
            const r = rings[i], k = (clock - r.t0) / 350;
            if (k >= 1) { rings.splice(i, 1); continue; }
            gfx.ellipse(r.x, r.y, r.r * k, r.r * k / 2).stroke({ width: 6, color: r.color ?? 0xfff2b0, alpha: 1 - k });
        }
        for (const p of placed) {
            const s = p.c;
            if (!s || s.dead) continue;
            const c = tileCenter(s.fx, s.fy);
            const max = num(p.def.life);
            if (p.health < max || ctx.isSelected(p)) {
                const top = s.building ? p.node.height * 0.7 : null;
                const w = 42, h = 6, x = c.x - w / 2;
                const ay = manifest[p.def.img_name]?.walk?.[s.facing]?.ay ?? 80;
                const y = c.y - (top ?? ay * (s.size || 1)) - 12;
                const lost = Math.round((w - 2) * (1 - p.health / max));
                gfx.rect(x - 1, y - 1, w + 2, h + 2).fill(0x000000);
                gfx.rect(x, y, w, h).fill(0x009933);
                if (lost > 0) gfx.rect(x + w - 1 - lost, y, lost, h).fill(0xcc0000);
            }
        }
        for (let i = beams.length - 1; i >= 0; i--) {
            const b = beams[i];
            if (clock >= b.until) { beams.splice(i, 1); continue; }
            gfx.moveTo(b.x0, b.y0).lineTo(b.x1, b.y1).stroke({ width: 10, color: b.color ?? 0xd1160c, alpha: 0.6 });
            gfx.moveTo(b.x0, b.y0).lineTo(b.x1, b.y1).stroke({ width: 4, color: 0xffd0a0 });
        }
        for (const a of arrows) {
            const k = Math.min(1, (clock - a.t0) / a.dur);
            const arc = Math.sin(Math.PI * k) * 40;
            const x = a.x0 + (a.x1 - a.x0) * k, y = a.y0 + (a.y1 - a.y0) * k - arc;
            const k2 = Math.max(0, k - 0.05);
            const x2 = a.x0 + (a.x1 - a.x0) * k2, y2 = a.y0 + (a.y1 - a.y0) * k2 - Math.sin(Math.PI * k2) * 40;
            if (a.fire) { gfx.circle(x, y, 9).fill(0xff7a14); gfx.circle(x, y, 4).fill(0xffe58a); continue; }
            gfx.moveTo(x2, y2).lineTo(x, y).stroke({ width: 3, color: 0x4a2d12 });
            gfx.circle(x, y, 2.5).fill(0xdddddd);
        }
    }

    function update(dtMs) {
        const dt = Math.min(dtMs, 100);
        clock += dt;
        searches = 0;
        for (const p of placed.slice()) if (p.c) updateUnit(p, dt);
        for (const p of placed) {
            if (isSpring(p)) healFrom(p);
            else if (isGuard(p)) guard(p);
        }
        for (let i = arrows.length - 1; i >= 0; i--) {
            const a = arrows[i];
            if (clock - a.t0 < a.dur) continue;
            arrows.splice(i, 1);
            if (!isAlive(a.target)) continue;
            const now = tileCenter(a.target.c.fx, a.target.c.fy);
            if (Math.hypot(now.x - a.ax, now.y - a.ay) <= ARROW_DAMAGE_PX) hurt(a.target, a.shooter, a.power);
        }
        for (let i = floaters.length - 1; i >= 0; i--) {
            const f = floaters[i], k = (clock - f.t0) / 900;
            if (k >= 1) { f.label.destroy(); floaters.splice(i, 1); continue; }
            f.label.y = f.y0 - 38 * k;
            f.label.alpha = k < 0.6 ? 1 : 1 - (k - 0.6) / 0.4;
        }
        drawOverlays();
    }

    // Your own towers shoot the enemies in range. A Fortress also looses one arrow for every unit
    // inside it, each at a different enemy (FortressDelegate, DMG_ARROW = 1).
    const isGuard = p => p.def.type === "b" && !p.foe && !p.camp && !p.c && (ctx.canGuard?.(p) ?? true) && num(p.def.attack) > 0
        && num(p.def.attack_range) > 1 && num(p.def.subcat_functional) !== 137;
    function guard(b) {
        if (clock < (b.nextShot || 0)) return;
        const x = b.x - (b.w - 1) / 2, y = b.y - (b.h - 1) / 2, reach = num(b.def.attack_range) + (Math.max(b.w, b.h) - 1) / 2;
        const inReach = placed.filter(q => q.def.type === "u" && targetable(q) && isEnemy(q) && Math.hypot(q.c.fx - x, q.c.fy - y) <= reach)
            .sort((a, c) => Math.hypot(a.c.fx - x, a.c.fy - y) - Math.hypot(c.c.fx - x, c.c.fy - y));
        if (!inReach.length) return;
        b.nextShot = clock + Math.max(num(b.def.attack_interval), 1) * 1000 / FPS
            / (domed(b.x, b.y, false, [1359]) ? 2 : 1);
        const from = tileCenter(x, y), shooter = { def: b.def };
        const shoot = (target, power) => {
            const to = tileCenter(target.c.fx, target.c.fy);
            arrows.push({
                x0: from.x, y0: from.y - 110, x1: to.x, y1: to.y - 30, t0: clock,
                dur: Math.max(120, Math.hypot(to.x - from.x, to.y - from.y) / ARROW_PX_PER_S * 1000),
                fire: b.def.shot === "fire" || num(b.def.id) === 469, shooter, power, target, ax: to.x, ay: to.y,
            });
        };
        const id = Number(b.def.id), first = inReach[0];
        if (id === 369 || id === 429) return areaBlast(id, b, x, y, first);
        shoot(first, num(b.def.attack));
        // CastleDelegate: the castles fire two shots at a time.
        if (id === 27 || id === 28 || id === 198) shoot(inReach[1] || first, num(b.def.attack));
        const inside = ctx.garrison?.(b) || 0;
        for (let i = 0; i < inside; i++) shoot(inReach[(i + 1) % inReach.length], 1 + num(inReach[(i + 1) % inReach.length].def.defense));
        ctx.onStrike?.(true);
    }

    // OilTowerDelegate: a wall of fire seven tiles wide that burns (Config.OIL_TOWER_*: 5 damage, 5 times).
    // WaterTowerDelegate: a surge five wide and seven deep that throws units about.
    function areaBlast(id, b, x, y, target) {
        const alongX = Math.abs(target.c.fx - x) >= Math.abs(target.c.fy - y);
        const along = q => alongX ? q.c.fx : q.c.fy, across = q => alongX ? q.c.fy : q.c.fx;
        const dir = Math.sign(along(target) - (alongX ? x : y)) || 1;
        for (const q of placed) {
            if (q.def.type !== "u" || !targetable(q) || !isEnemy(q)) continue;
            const depth = (along(q) - (alongX ? x : y)) * dir, side = Math.abs(across(q) - across(target));
            if (id === 369) {
                if (side > 3.5 || Math.abs(along(q) - along(target)) > 0.8) continue;
                affect(q, "poison", { value: 5, every: 1000, ticks: 5 });
            } else {
                if (depth < 0 || depth > 7 || Math.abs(across(q) - (alongX ? y : x)) > 2.5) continue;
                if (num(q.def.subcat_functional) !== 84) affect(q, "freeze", { ms: 800 });
                hurt(q, { def: b.def }, num(b.def.attack));
            }
        }
        const at = tileCenter(target.c.fx, target.c.fy);
        rings.push({ x: at.x, y: at.y, r: 190, t0: clock, color: id === 369 ? 0xff6a10 : 0x3fa9ff });
        ctx.onStrike?.(true);
    }

    // IsoBuilding / fCheckToHeal: a Healing Spring mends the nearest hurt unit of its own side
    // within range, every attack_interval. Siege machines are not healed.
    const isSpring = p => p.def.type === "b" && num(p.def.subcat_functional) === 137 && !p.foe && !p.camp;
    function healFrom(spring) {
        if (clock < (spring.nextHeal || 0)) return;
        let best = null, near = range(spring);
        for (const u of placed) {
            if (u.def.type !== "u" || !isAlive(u) || isEnemy(u) || num(u.def.subcat_functional) === 81
                || !(u.health < num(u.def.life))) continue;
            const d = Math.hypot(u.c.fx - spring.x, u.c.fy - spring.y);
            if (d <= near) { near = d; best = u; }
        }
        if (!best) return;
        spring.nextHeal = clock + Math.max(num(spring.def.attack_interval), 1) * 1000 / FPS;
        best.health = Math.min(num(best.def.life), best.health + num(spring.def.attack));
        float(best, "+" + num(spring.def.attack), 0x7dff5a, 1);
        ctx.onHealth(best);
        ctx.onHeal?.(best);
    }

    function refreshObstacles() { obstacles = placed.filter(p => p.def.type !== "u"); }

    return { spell, affect, mend, add: p => init(p), damage: hurt, wound, slay: p => wound(p, p.health), fly, release, setBurrowed, refreshObstacles, attach, snapshot, update, orderAttack, isEnemy, isCombatant, isAlive, calculateDamage };
}
