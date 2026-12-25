// Original construction site (IsoElement.setGraphicConstruction + FauxBar3): a newly placed
// building shows stakes, materials and builders with a percentage bar, then appears.
// The item config has no build_time, so the original uses 10 seconds and saves nothing.
import { footprintAnchor, footX, footY, TILE_W } from "./iso.js";

const SECONDS = 10, FPS = 30, BASE = "assets/construction/";
const FARM = 122, RANCH = 123, HATCHERY = 226, TROLL = "t";

export async function createConstructionManager(PIXI, objects, overlay, world, sfx) {
    const sites = await fetch(BASE + "construction.json").then(r => r.json());
    const active = new Map();   // "id,x,y" -> record; survives map redraws
    const textures = new Map();
    const keyOf = e => `${e.item[0]},${e.x},${e.y}`;

    function siteName(def) {
        const sub = Number(def.subcat_functional);
        if (sub === RANCH && Number(def.id) !== HATCHERY) return "Rancho";
        if (sub === FARM) return "Granja";
        const width = Math.min(4, Math.max(1, Number(def.width) || 1));
        return `${width}x${width}` + (def.race === TROLL && width > 1 ? "Trol" : "");
    }
    function load(name) {
        if (!textures.has(name)) {
            const { seq, fw, fh, cols } = sites[name];
            textures.set(name, PIXI.Assets.load(`${BASE}${name}.webp`).then(sheet =>
                Array.from({ length: Math.max(...seq) + 1 }, (_, i) => new PIXI.Texture({ source: sheet.source,
                    frame: new PIXI.Rectangle(i % cols * fw, Math.floor(i / cols) * fh, fw, fh) }))));
        }
        return textures.get(name);
    }
    const barArt = Promise.all([PIXI.Assets.load(BASE + "bar_back.png"), PIXI.Assets.load(BASE + "bar_fill.png")]);

    // FauxBarMC, at its own size whatever the zoom. One-tile buildings show the number only.
    async function makeBar(withBar) {
        const [back, fill] = await barArt;
        const bar = new PIXI.Container();
        const under = new PIXI.Sprite(back), over = new PIXI.Sprite(fill), mask = new PIXI.Graphics();
        under.position.set(-67, -10); under.scale.set(0.5);
        over.position.set(-70, -14.75); over.scale.set(0.5);
        const text = new PIXI.Text({ text: "0%", style: { fontFamily: "Arial", fontSize: 14, fontWeight: "bold",
            fill: 0x252525, ...(withBar ? {} : { stroke: { color: 0xffffff, width: 3 } }) } });
        text.anchor.set(0.5); text.position.set(0, -0.5);
        if (withBar) { over.mask = mask; bar.addChild(under, over, mask); }
        bar.addChild(text);
        return { bar, mask, text };
    }

    function drop(r) {
        r.sprite?.destroy(); r.ui?.bar.destroy({ children: true });
        r.sprite = r.ui = null;
    }

    async function show(r) {
        const entry = r.entry, name = siteName(entry.def), site = sites[name];
        const [frames, ui] = await Promise.all([load(name), makeBar(entry.w > 1)]);
        if (r.entry !== entry || active.get(r.key) !== r || entry.node.destroyed) return ui.bar.destroy({ children: true });
        const a = footprintAnchor(footX(entry), footY(entry), entry.w, entry.h);
        const originX = a.left + (entry.w + entry.h) * TILE_W / 4, originY = a.bottom;
        r.sprite = new PIXI.Sprite(frames[0]);
        r.sprite.position.set(originX - Math.trunc(site.w / 2) + site.x, originY - site.h + site.y);
        r.sprite.zIndex = entry.node.zIndex;
        ui.bar.position.set(originX, originY - 10);
        objects.addChild(r.sprite);
        overlay.addChild(ui.bar);
        Object.assign(r, { ui, frames, seq: site.seq });
    }

    function attach(entry) {
        const r = active.get(keyOf(entry));
        if (!r) return;
        drop(r);
        r.entry = entry;
        entry.constructing = true;
        entry.node.visible = false;
        void show(r);
    }
    function start(entry) {
        const key = keyOf(entry);
        active.set(key, { key, began: performance.now() });
        sfx("construction");
        attach(entry);
    }
    function update() {
        for (const [key, r] of active) {
            const elapsed = (performance.now() - r.began) / 1000;
            if (elapsed >= SECONDS) {
                drop(r);
                active.delete(key);
                if (r.entry) {
                    r.entry.constructing = false;
                    if (!r.entry.node.destroyed) r.entry.node.visible = true;
                }
                sfx("construction");   // the original plays the same sound at both ends
                continue;
            }
            if (!r.sprite) continue;
            r.sprite.texture = r.frames[r.seq[Math.floor(elapsed * FPS) % r.seq.length]];
            const done = elapsed / SECONDS;
            r.ui.bar.scale.set(1 / world.scale.x);
            r.ui.text.text = Math.floor(done * 100) + "%";
            r.ui.mask.clear().rect(-65.5, -9, 132 * done, 16).fill(0xffffff);
        }
    }
    // Seconds left, and finishing at once (the paid speed-up).
    function remaining(entry) {
        const r = active.get(keyOf(entry));
        return r ? Math.max(0, SECONDS - (performance.now() - r.began) / 1000) : 0;
    }
    function finish(entry) {
        const r = active.get(keyOf(entry));
        if (r) r.began = -Infinity;
        update();
    }
    // Call before the map sprites are destroyed.
    function detach() {
        for (const r of active.values()) { drop(r); r.entry = null; }
    }
    return { start, attach, detach, update, remaining, finish };
}
