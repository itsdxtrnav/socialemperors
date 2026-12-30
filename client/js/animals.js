// Wild animals (MapInitializer.spawnRemainingResources, IA.captureMe): sheep, cows, horses (level 11) and
// boars turn up outside the player's land, at most ANIMALS_PER_DAY of each kind a day. A unit of yours
// within Config.CAPTURE_RANGE captures one, and it walks to its ranch or stable (else the Town Hall).
import { MAP_SIZE, footX, footY } from "./iso.js";

const SHEEP = 75, COW = 74, HORSE = 88, BOAR = 90, KINDS = [SHEEP, COW, HORSE, BOAR];
const PEN = { [SHEEP]: [11, 190, 191], [COW]: [12, 192, 193], [BOAR]: [340, 341, 342] };
const HALLS = [26, 139, 140, 141, 289, 321, 322];
const CAPTURE_RANGE = 4, HORSE_LEVEL = 11, PER_DAY = 20;

export function createAnimals(ctx) {
    const { placed, map, itemDefs, townId, pState } = ctx;
    const num = Number;
    const kind = p => p?.def?.type === "u" ? num(p.def.subcat_functional) : 0;
    const inMap = (x, y) => x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE;
    const owned = () => new Set((map.expansions || []).map(Number));
    const block = (x, y) => Math.floor(x / 20) + 5 * Math.floor(y / 20) + 1;
    // Wild = an animal still outside your land.
    const wild = p => KINDS.includes(kind(p)) && !p.foe && !p.camp && !owned().has(block(p.x, p.y));

    async function populate() {
        const mine = owned();
        const blocks = Array.from({ length: 25 }, (_, i) => i + 1).filter(b => !mine.has(b));
        if (!blocks.length) return;
        const troll = (map.race || "h") === "t";
        const want = troll ? [[BOAR, 584, 7]] : [[SHEEP, 505, 7], [COW, 504, 7]];
        if (!troll && num(map.level) >= HORSE_LEVEL) want.push([HORSE, 571, 6]);
        const today = Math.floor(Date.now() / 86400000);
        const taken = new Set();
        for (const p of placed) for (let x = footX(p); x <= p.x; x++) for (let y = footY(p); y <= p.y; y++) taken.add(x + "," + y);
        const commands = [], items = [];
        for (const [sub, id, max] of want) {
            const def = itemDefs.get(id);
            if (!def) continue;
            const used = num(pState.h5AnimalDay) === today ? num(pState.arrayAnimals?.[sub]) || 0 : 0;
            const n = Math.min(max - placed.filter(p => num(p.def.id) === id).length, PER_DAY - used);
            let added = 0;
            for (let tries = 0; added < n && tries < 200; tries++) {
                const b = blocks[Math.floor(Math.random() * blocks.length)] - 1;
                const x = (b % 5) * 20 + Math.floor(Math.random() * 20), y = Math.floor(b / 5) * 20 + Math.floor(Math.random() * 20);
                if (!inMap(x, y) || taken.has(x + "," + y)) continue;
                taken.add(x + "," + y);
                commands.push(["buy", id, x, y, 0, townId, 1, 1, def.type]);
                items.push([id, x, y, 0, Math.floor(Date.now() / 1000), 0]);
                added++;
            }
            if (added) commands.push(["admin_add_animal", sub, added]);
        }
        if (!commands.length) return;
        ctx.send(commands);
        await Promise.all(items.map(item => ctx.addEntry(item)));
    }

    function pen(animal) {
        const near = list => list.sort((a, b) => Math.hypot(a.x - animal.x, a.y - animal.y) - Math.hypot(b.x - animal.x, b.y - animal.y));
        const wanted = kind(animal) === HORSE
            ? near(placed.filter(p => p.def.type === "b" && /stable/i.test(p.def.name) && !p.camp && !p.foe))
            : near(placed.filter(p => PEN[kind(animal)].includes(num(p.def.id)) && !p.camp));
        return wanted[0] || near(placed.filter(p => HALLS.includes(num(p.def.id)) && !p.camp))[0];
    }

    let clock = 0;
    const going = new Set();
    function update(ms) {
        clock += ms;
        if (clock < 1000) return;
        clock = 0;
        const hunters = placed.filter(p => p.def.type === "u" && !p.foe && !p.camp && !p.c?.dead && !KINDS.includes(kind(p)) && !ctx.isEnemy(p));
        for (const animal of placed.filter(wild)) {
            if (going.has(animal) || animal.moving) continue;
            if (!hunters.some(u => Math.hypot(u.x - animal.x, u.y - animal.y) <= CAPTURE_RANGE)) continue;
            const home = pen(animal);
            const spot = home && ctx.freeTileNear(home);
            if (!spot) continue;
            going.add(animal);
            ctx.capture(animal, spot, kind(animal)).finally(() => going.delete(animal));
        }
    }
    return { populate, update, wild };
}
