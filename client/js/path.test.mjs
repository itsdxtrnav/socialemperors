// node client/js/path.test.mjs — path.js against a line-by-line port of AStar.as.
import { findPath, squareTiles } from "./path.js";

function original(walk, sx, sy, ex, ey) {   // findPath, look, searchNode, ResolvePath, pintarMapa
    const W = 100, nodes = walk.map((row, y) => row.map((w, x) => ({ x, y, walkable: w, g: 0, f: 0, parent: null })));
    const painted = [];
    for (let n = 1, i = 0; i < W * W; i++) {
        if (painted[i] || !walk[Math.floor(i / W)][i % W]) continue;
        const stack = [i]; painted[i] = n;
        while (stack.length) {
            const k = stack.pop(), x = k % W, y = (k - x) / W;
            for (const [a, b] of [[x, y - 1], [x - 1, y], [x + 1, y], [x, y + 1]])
                if (a >= 0 && b >= 0 && a < W && b < W && !painted[b * W + a] && walk[b][a]) { painted[b * W + a] = n; stack.push(b * W + a); }
        }
        n++;
    }
    if (painted[sy * W + sx] !== painted[ey * W + ex]) return [];
    const start = nodes[sy][sx], dest = nodes[ey][ex];
    if (!start.walkable || !dest.walkable) return [];
    if ((sx === ex && Math.abs(sy - ey) === 1) || (sy === ey && Math.abs(sx - ex) === 1) || (sx === ex && sy === ey)) return [dest];
    const open = new Set(), closed = new Set(), list = [];
    const search = (p1, p2) => {
        const diag = p1.x !== p2.x && p1.y !== p2.y;
        let blocked = false;
        if (diag) blocked = !nodes[p2.y][p2.x + (p1.x - p2.x)].walkable || !nodes[p2.y + (p1.y - p2.y)][p2.x].walkable;
        if (p1.walkable && !open.has(p1) && !closed.has(p1) && !blocked) {
            p1.parent = p2;
            p1.g = (p2.g + diag) ? 14 : 10;
            p1.f = p1.g + (Math.abs(dest.x - p1.x) + Math.abs(dest.y - p1.y)) * 10;
            list.push(p1); open.add(p1);
        } else if (p1.walkable && !closed.has(p1) && !blocked) {
            const g = (p2.g + diag) ? 14 : 10;
            if (g < p1.g) { p1.g = g; p1.parent = p2; }
        }
    };
    for (let node = start; node;) {
        closed.add(node);
        if (node === dest) {
            const path = [];
            if (dest.parent !== start) { for (let n = dest; n !== start; n = n.parent) if (n !== dest) path.unshift(n); }
            else path.unshift(dest);
            path.push(dest);               // IsoUnit.setMove appends the destination
            return path;
        }
        for (let y = Math.max(node.y - 1, 0); y <= Math.min(node.y + 1, W - 1); y++)
            for (let x = Math.max(node.x - 1, 0); x <= Math.min(node.x + 1, W - 1); x++)
                if (x !== node.x || y !== node.y) search(nodes[y][x], node);
        list.sort((a, b) => a.f - b.f);
        open.delete(node);
        node = list.shift();
    }
    return [];
}

let seed = 1;
const rand = n => (seed = (seed * 48271) % 2147483647) % n;
const text = path => path.map(p => p.x + "," + p.y).filter((v, i, a) => v !== a[i - 1]).join(" ");
let same = 0, moved = 0, refused = 0;
for (let map = 0; map < 40; map++) {
    const placed = [];
    for (let i = rand(900) + 50; i--;) {
        const wall = !rand(8), w = wall ? (rand(2) ? 1 + rand(20) : 1) : 1 + rand(4), h = wall ? (w > 1 ? 1 : 1 + rand(20)) : 1 + rand(4);
        placed.push({ def: { type: "b", subcat_functional: rand(10) ? 0 : 122, category_id: 1 }, x: rand(100), y: rand(100), w, h });
    }
    const walk = Array.from({ length: 100 }, (_, y) => Array.from({ length: 100 }, (_, x) =>
        !placed.some(p => p.def.subcat_functional !== 122 && x <= p.x && x > p.x - p.w && y <= p.y && y > p.y - p.h)));
    for (let i = 0; i < 100;) {
        const sx = rand(100), sy = rand(100), ex = rand(100), ey = rand(100);
        if (!walk[sy][sx]) continue;
        i++;
        const a = text(original(walk, sx, sy, ex, ey).map(n => ({ x: n.x, y: n.y })));
        const got = findPath(placed, 100, { def: {} }, sx, sy, ex, ey);
        const b = got ? text(got.slice(1)) : "";
        if (a !== b) { console.error("DIFF map", map, [sx, sy, ex, ey], "\n orig", a, "\n ours", b); process.exit(1); }
        same++; got ? moved++ : refused++;
    }
}
console.log(`${same} routes identical (${moved} walked, ${refused} refused)`);
const sq = squareTiles(100, 10, 10, 5, () => true).map(p => p.x + "," + p.y).join(" ");
console.log("group of 5 at 10,10:", sq);
if (sq !== "10,10 11,10 11,11 10,11 12,10") process.exit(1);
