// Unit pathfinding as in the original client (com/socialpoint/astar/AStar.as).
import { footX, footY, tileCenter } from "./iso.js";

const covers = (p, x, y) => x >= footX(p) && x <= p.x && y >= footY(p) && y <= p.y;
// Base.setOccupiedGrid: everything but units, terrain pieces and farms is solid.
const solid = p => p.def.type !== "u" && Number(p.def.subcat_functional) !== 122 && Number(p.def.category_id) !== 6;

// Returns the tiles to walk, start first, or null when the original would not move.
export function findPath(placed, size, unit, sx, sy, ex, ey) {
    [sx, sy, ex, ey] = [sx, sy, ex, ey].map(Math.round);
    const inMap = (x, y) => x >= 0 && y >= 0 && x < size && y < size;
    if (!inMap(sx, sy) || !inMap(ex, ey)) return null;
    const path = [{ x: sx, y: sy }];
    if (String(unit.def.flying) === "1") {   // IsoEngine.getLinePath
        for (let x = sx, y = sy; x !== ex || y !== ey;) path.push({ x: x += Math.sign(ex - x), y: y += Math.sign(ey - y) });
        return path;
    }
    const grid = new Uint8Array(size * size);
    for (const p of placed) {
        // Not in the original: a unit already inside a building (older saves) can walk out of it.
        if (p === unit || p.c?.dead || !solid(p) || covers(p, sx, sy)) continue;
        for (let y = footY(p); y <= p.y; y++) for (let x = footX(p); x <= p.x; x++) if (inMap(x, y)) grid[y * size + x] = 1;
    }
    const open = (x, y) => inMap(x, y) && !grid[y * size + x];
    const start = sy * size + sx, goal = ey * size + ex;
    if (grid[goal]) return null;
    if (Math.abs(sx - ex) + Math.abs(sy - ey) <= 1) { path.push({ x: ex, y: ey }); return path; }

    // pintarMapa: no search at all when start and goal are not 4-connected.
    const seen = new Uint8Array(size * size), stack = [start];
    seen[start] = 1;
    while (stack.length && !seen[goal]) {
        const k = stack.pop(), x = k % size, y = (k - x) / size;
        for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (open(a, b) && !seen[b * size + a]) { seen[b * size + a] = 1; stack.push(b * size + a); }
        }
    }
    if (!seen[goal]) return null;

    // look/searchNode. The original's g is always 14 (an operator precedence slip; 10 or 14 only next
    // to the start), so this is a greedy search on the Manhattan distance, not a shortest-path A*.
    const heap = [], parent = new Int32Array(size * size).fill(-1), g = new Uint8Array(size * size);
    let order = 0;
    const less = (a, b) => a.f < b.f || (a.f === b.f && a.n < b.n);
    const push = node => {
        let i = heap.push(node) - 1;
        for (let up; i && less(node, heap[up = (i - 1) >> 1]); i = up) heap[i] = heap[up];
        heap[i] = node;
    };
    const pop = () => {
        const top = heap[0], last = heap.pop();
        if (heap.length) {
            let i = 0;
            for (let c; (c = 2 * i + 1) < heap.length; i = c) {
                if (c + 1 < heap.length && less(heap[c + 1], heap[c])) c++;
                if (!less(heap[c], last)) break;
                heap[i] = heap[c];
            }
            heap[i] = last;
        }
        return top;
    };
    const closed = new Uint8Array(size * size);
    for (let k = start; k !== goal;) {
        closed[k] = 1;
        const x = k % size, y = (k - x) / size;
        for (let ny = y - 1; ny <= y + 1; ny++) for (let nx = x - 1; nx <= x + 1; nx++) {
            const diagonal = nx !== x && ny !== y, n = ny * size + nx;
            if (!open(nx, ny) || closed[n] || (diagonal && (!open(nx, y) || !open(x, ny)))) continue;
            const cost = k !== start || diagonal ? 14 : 10;
            if (!g[n]) {
                g[n] = cost; parent[n] = k;
                push({ n: order++, k: n, f: cost + (Math.abs(ex - nx) + Math.abs(ey - ny)) * 10 });
            } else if (k === start && cost < g[n]) { g[n] = cost; parent[n] = k; }
        }
        if (!heap.length) return null;
        k = pop().k;
    }
    const tail = [];
    for (let k = goal; k !== start; k = parent[k]) tail.push({ x: k % size, y: Math.floor(k / size) });
    return path.concat(tail.reverse());
}

// IsoUnit.updateMove: each frame the longer screen axis advances `speed` px, the other in proportion.
export function screenSpan(a, b) {
    const p = tileCenter(a.x, a.y), q = tileCenter(b.x, b.y);
    return Math.max(Math.abs(q.x - p.x), Math.abs(q.y - p.y));
}

// getSquareTiles: where a group goes when sent to (tx, ty) — a square growing towards +x/+y.
export function squareTiles(size, tx, ty, count, isFree) {
    const out = [];
    const take = (x, y) => { if (out.length < count && x >= 0 && y >= 0 && x < size && y < size && isFree(x, y)) out.push({ x, y }); };
    for (let k = 0; k <= size && out.length < count; k++) {
        for (let y = ty; y <= ty + k; y++) take(tx + k, y);
        if (k) for (let x = tx + k - 1; x >= tx; x--) take(x, ty + k);
    }
    return out;
}
