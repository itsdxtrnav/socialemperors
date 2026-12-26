// Boss behaviour from the original: YetiDelegate / GolemBigDelegate (three special attacks in turn),
// IARockdriller (burrowing phases, sand drillers, enrage) and BossIA (health by player level).
import { tileCenter } from "./iso.js";

const SPECIAL_EVERY = 6000, SPECIAL_DAMAGE = 50;   // 360/2 frames at 30 fps (tick rate unverified)
const PHASE = 15000, ENRAGE = 300000;
const KINDS = {
    545: { life: [[20, 12000], [15, 9500], [10, 8000], [9, 6500], [8, 4500], [0, 3000]], minion: 544, minionLife: 120 },
    // 1900 at levels 15-19 is what the original does, odd as it looks.
    538: { life: [[20, 24000], [15, 1900], [10, 16000], [9, 13000], [8, 9000], [0, 6000]], minion: 537, minionLife: 100 },
    566: { life: [[0, 25000]], worm: true, attack: 22, interval: 20, driller: 567 },
};

export const bossLife = (id, level) => KINDS[id]?.life.find(([min]) => level >= min)[1];

export function createBosses({ placed, combat, spawn, remove, layer }) {
    const bosses = [], rocks = [];
    let clock = 0;
    const gfx = new PIXI.Graphics();
    gfx.zIndex = 9e5;
    layer.addChild(gfx);

    function add(p) {
        const kind = KINDS[Number(p.item[0])];
        if (!kind) return;
        if (kind.worm) p.def = { ...p.def, attack: kind.attack, attack_interval: kind.interval };
        bosses.push({ p, kind, turn: 0, next: null, drillers: [] });
    }
    const victims = boss => placed.filter(q => q.c && !q.c.dead && q.def.type === "u" && combat.isEnemy(q) !== combat.isEnemy(boss));
    const tile = q => [Math.round(q.c.fx), Math.round(q.c.fy)];

    // 1: everything around the boss (the original leaves out its own row and column).
    function slam(p) {
        const [x, y] = tile(p);
        for (const q of victims(p)) {
            const [qx, qy] = tile(q), dx = Math.abs(qx - x), dy = Math.abs(qy - y);
            if (dx && dy && dx <= 2 && dy <= 2) combat.damage(q, p, SPECIAL_DAMAGE);
        }
    }
    // 2: falling rocks on half the tiles of a 6x6 square four tiles ahead.
    function storm(p) {
        const [x, y] = tile(p), [tx, ty] = tile(p.c.target || p);
        const ahead = Math.abs(tx - x) >= Math.abs(ty - y) ? [Math.sign(tx - x) || 1, 0] : [0, Math.sign(ty - y)];
        const cx = x + ahead[0] * 4, cy = y + ahead[1] * 4;
        for (let i = cx - 3; i < cx + 3; i++) for (let j = cy - 3; j < cy + 3; j++) {
            const r = Math.random();
            if (r < 0.5) rocks.push({ x: i, y: j, from: p, at: clock + (60 + r * 120) * 1000 / 30 });
        }
    }
    // 3: four helpers at the corners.
    async function summon(boss) {
        const [x, y] = tile(boss.p);
        for (const dx of [-3, 3]) for (const dy of [-3, 3]) {
            await spawn(boss.kind.minion, x + dx, y + dy, { life: boss.kind.minionLife });
        }
    }

    function worm(b) {
        const s = b.p.c;
        if (b.next === null) {
            if (!s.attacking) return;
            b.next = clock + PHASE; b.enrageAt = clock + ENRAGE; s.rooted = true;
        }
        if (!b.enraged && clock >= b.enrageAt) {
            b.enraged = true;
            combat.setBurrowed(b.p, false);
            s.rooted = true;
            b.p.def = { ...b.p.def, attack: 100, attack_interval: 5 };
            b.p.node.tint = 0xff8866;
        }
        if (b.enraged || clock < b.next) return;
        b.next = clock + PHASE;
        const under = !s.burrowed;
        combat.setBurrowed(b.p, under);
        s.rooted = !under;
        if (under) spawn(b.kind.driller, ...tile(b.p), {}).then(d => d && b.drillers.push(d));
    }

    function update(dt) {
        clock += dt;
        for (let i = bosses.length - 1; i >= 0; i--) {
            const b = bosses[i], s = b.p.c;
            if (!s) continue;
            if (s.dead) {
                for (const d of b.drillers) if (placed.includes(d) && !d.c?.dead) remove(d);
                bosses.splice(i, 1);
                continue;
            }
            if (b.kind.worm) { worm(b); continue; }
            const fighting = s.attacking || (s.target && s.settled);
            if (!fighting) continue;
            b.next ??= clock + SPECIAL_EVERY;
            if (clock < b.next) continue;
            b.next = clock + SPECIAL_EVERY;
            const turn = b.turn++ % 3;
            if (turn === 0) slam(b.p); else if (turn === 1) storm(b.p); else summon(b);
        }
        gfx.clear();
        for (let i = rocks.length - 1; i >= 0; i--) {
            const r = rocks[i], c = tileCenter(r.x, r.y), left = r.at - clock;
            if (left <= 0) {
                for (const q of victims(r.from)) {
                    const [qx, qy] = tile(q);
                    if (qx === r.x && qy === r.y) combat.damage(q, r.from, SPECIAL_DAMAGE);
                }
                rocks.splice(i, 1);
            } else if (left < 500) {   // stand-in for the original's stone particle art
                gfx.ellipse(c.x, c.y, 14, 7).fill({ color: 0x000000, alpha: 0.25 });
                gfx.circle(c.x, c.y - left * 0.7, 11).fill(0x8d8578).stroke({ width: 2, color: 0x4a443b });
            }
        }
    }
    return { add, update };
}
