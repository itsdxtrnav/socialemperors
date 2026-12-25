// Short, presentation-only construction animation for a successfully saved building.
// The server currently saves bought buildings as finished items; this is not a persistent queue.
import { footprintPolygon, footX, footY } from "./iso.js";

export function playConstructionAnimation(PIXI, app, layer, entry) {
    if (!entry || entry.def?.type !== "b") return;
    const graphics = new PIXI.Graphics();
    graphics.zIndex = 100000 + (footX(entry) + footY(entry)) * 10;
    layer.addChild(graphics);
    const points = footprintPolygon(footX(entry), footY(entry), entry.w, entry.h);
    const corners = [];
    for (let i = 0; i < points.length; i += 2) corners.push({ x: points[i], y: points[i + 1] });
    const center = {
        x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
        y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length,
    };
    const started = performance.now();
    const duration = 1750;
    let finished = false;
    const tick = () => {
        if (finished) return;
        const elapsed = performance.now() - started;
        const t = Math.min(1, elapsed / duration);
        const pulse = 0.55 + Math.sin(elapsed / 85) * 0.18;
        graphics.clear();
        graphics.poly(points).stroke({ color: 0xf4d28a, width: 4, alpha: pulse });
        for (const p of corners) {
            graphics.moveTo(p.x, p.y - 4).lineTo(p.x, p.y - 68 * (1 - t * 0.25))
                .stroke({ color: 0x8b5427, width: 5, alpha: 0.9 * (1 - t * 0.35) });
        }
        const top = corners[0], right = corners[1], bottom = corners[2], left = corners[3];
        for (const fraction of [0.28, 0.58, 0.86]) {
            const a = { x: top.x + (left.x - top.x) * fraction, y: top.y + (left.y - top.y) * fraction - 34 };
            const b = { x: top.x + (right.x - top.x) * fraction, y: top.y + (right.y - top.y) * fraction - 34 };
            graphics.moveTo(a.x, a.y).lineTo(b.x, b.y).stroke({ color: 0xc18a48, width: 3, alpha: 0.8 * (1 - t * 0.4) });
        }
        for (let i = 0; i < 7; i++) {
            const phase = (elapsed / 210 + i / 7) % 1;
            const angle = i * Math.PI * 2 / 7;
            const radius = 24 + phase * 52;
            const x = center.x + Math.cos(angle) * radius;
            const y = center.y + Math.sin(angle) * radius * 0.48 - phase * 22;
            graphics.circle(x, y, 3 + phase * 5).fill({ color: 0xd9b77b, alpha: (1 - phase) * 0.55 });
        }
        graphics.circle(center.x, center.y - 8, 8 + Math.sin(elapsed / 70) * 2)
            .stroke({ color: 0xffe7ad, width: 2, alpha: (1 - t) * 0.8 });
        if (t >= 1) {
            finished = true;
            app.ticker.remove(tick);
            layer.removeChild(graphics);
            graphics.destroy();
        }
    };
    app.ticker.add(tick);
    tick();
}
