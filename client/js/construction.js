// Persistent construction presentation. Server metadata is stored at item[8]. The
// original Flash config has no build-time field, so duration is the documented HTML5
// revival rule calculated by the server. This manager survives page refresh because it
// rebuilds its timer from the saved start timestamp.
import { footprintPolygon, footX, footY } from "./iso.js";

const remainingText = seconds => {
    const s = Math.max(0, Math.ceil(seconds));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    if (h) return `${h}h ${m}m`;
    if (m) return `${m}m ${r}s`;
    return `${r}s`;
};

export function createConstructionManager(PIXI, layer) {
    const active = new Map();
    function destroy(record) {
        layer.removeChild(record.graphics, record.label);
        if (record.entry?.node && !record.entry.node.destroyed) record.entry.node.alpha = record.originalAlpha;
        record.graphics.destroy();
        record.label.destroy();
    }
    function track(entry) {
        const meta = entry?.item?.[8]?.construction || entry?.item?.[6]?.construction;
        if (entry?.def?.type !== "b" || !meta) return;
        const started = Number(meta.started_at), duration = Number(meta.duration);
        if (!Number.isFinite(started) || !Number.isFinite(duration) || duration <= 0) return;
        if (Date.now() / 1000 >= started + duration) return;
        const points = footprintPolygon(footX(entry), footY(entry), entry.w, entry.h);
        const corners = [];
        for (let i = 0; i < points.length; i += 2) corners.push({ x: points[i], y: points[i + 1] });
        const center = {
            x: corners.reduce((sum, p) => sum + p.x, 0) / corners.length,
            y: corners.reduce((sum, p) => sum + p.y, 0) / corners.length,
        };
        const originalAlpha = entry.node?.alpha ?? 1;
        if (entry.node && !entry.node.destroyed) entry.node.alpha = 0.72;
        const graphics = new PIXI.Graphics();
        graphics.zIndex = (footX(entry) + footY(entry)) * 10 + entry.w + entry.h + 20;
        const label = new PIXI.Text({ text: "", style: {
            fontFamily: "Arial", fontSize: 13, fontWeight: "bold", fill: 0xffffff,
            stroke: { color: 0x352313, width: 4 }, align: "center",
        }});
        label.anchor.set(0.5);
        label.zIndex = graphics.zIndex + 1;
        layer.addChild(graphics, label);
        active.set(entry, { entry, started, duration, points, corners, center, graphics, label, lastSecond: -1, originalAlpha });
    }
    function update() {
        const now = Date.now() / 1000;
        for (const [entry, r] of active) {
            const elapsed = Math.max(0, now - r.started);
            const progress = Math.max(0, Math.min(1, elapsed / r.duration));
            const left = Math.max(0, r.started + r.duration - now);
            const second = Math.ceil(left);
            if (second !== r.lastSecond) {
                r.lastSecond = second;
                r.label.text = "Building " + remainingText(left);
            }
            r.label.position.set(r.center.x, Math.min(...r.corners.map(p => p.y)) - 76);
            const pulse = 0.62 + Math.sin(now * 5) * 0.12;
            r.graphics.clear();
            r.graphics.poly(r.points).stroke({ color: 0xe9c47b, width: 3, alpha: pulse });
            const top = r.corners[0], right = r.corners[1], bottom = r.corners[2], leftCorner = r.corners[3];
            const height = 62;
            for (const p of r.corners) {
                r.graphics.moveTo(p.x, p.y).lineTo(p.x, p.y - height)
                    .stroke({ color: 0x80502b, width: 5, alpha: 0.85 });
                r.graphics.moveTo(p.x - 5, p.y - height).lineTo(p.x + 5, p.y - height)
                    .stroke({ color: 0xd1a064, width: 3, alpha: 0.9 });
            }
            for (let n = 0; n < 3; n++) {
                const fraction = (n + 1) / 4;
                const yLift = height * (1 - progress * 0.45);
                const a = { x: top.x + (leftCorner.x - top.x) * fraction, y: top.y + (leftCorner.y - top.y) * fraction - yLift };
                const b = { x: top.x + (right.x - top.x) * fraction, y: top.y + (right.y - top.y) * fraction - yLift };
                r.graphics.moveTo(a.x, a.y).lineTo(b.x, b.y)
                    .stroke({ color: 0xb77b3e, width: 3, alpha: 0.75 });
            }
            const barWidth = Math.max(46, entry.w * 20);
            const bx = r.center.x - barWidth / 2, by = r.label.y + 11;
            r.graphics.roundRect(bx, by, barWidth, 5, 2).fill({ color: 0x2c2118, alpha: 0.85 });
            r.graphics.roundRect(bx, by, barWidth * progress, 5, 2).fill({ color: 0xe8c16e, alpha: 0.95 });
            // Small animated dust puffs at the active scaffold corners.
            for (let i = 0; i < 4; i++) {
                const phase = (now * 1.4 + i * 0.25) % 1;
                const p = r.corners[i];
                r.graphics.circle(p.x + Math.sin(now * 3 + i) * 8, p.y - phase * 30, 2 + phase * 3)
                    .fill({ color: 0xd6b17c, alpha: (1 - phase) * 0.5 });
            }
            if (left <= 0) {
                destroy(r);
                active.delete(entry);
            }
        }
    }
    function clear() {
        for (const record of active.values()) destroy(record);
        active.clear();
    }
    return { track, update, clear };
}
