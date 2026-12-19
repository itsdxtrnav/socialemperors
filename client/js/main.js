import * as api from "./api.js";
import { TILE_W, TILE_H, MAP_SIZE, tileTop, tileCenter, worldToTile, footprintAnchor, footprintPolygon } from "./iso.js";

const SPRITES = "assets/sprites/";
const statusEl = document.getElementById("status");

function setStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.className = isError ? "error" : "";
    statusEl.hidden = !text;
}

async function main() {
    setStatus("Loading…");
    const session = await api.loadSession();
    const [config, info, manifest] = await Promise.all([
        api.getGameConfig(),
        api.getPlayerInfo(),
        fetch(SPRITES + "manifest.json").then(r => (r.ok ? r.json() : {})).catch(() => ({})),
    ]);

    const itemDefs = new Map(config.items.map(i => [Number(i.id), i]));
    const map = info.map;

    // ---- Pixi app -------------------------------------------------------
    const app = new PIXI.Application();
    await app.init({
        resizeTo: window,
        background: 0x5f9640,
        antialias: false,
        resolution: Math.min(window.devicePixelRatio || 1, 2),
        autoDensity: true,
        powerPreference: "high-performance",
    });
    document.body.prepend(app.canvas);

    const world = new PIXI.Container();
    app.stage.addChild(world);

    const ground = new PIXI.Graphics();
    const footprints = new PIXI.Graphics();
    footprints.visible = false;
    const objects = new PIXI.Container();
    objects.sortableChildren = true;
    world.addChild(ground, footprints, objects);

    drawGround(ground);

    // ---- Items ----------------------------------------------------------
    const textures = new Map(); // "img/frame" -> Texture | null
    async function frameTexture(img, frame) {
        const key = `${img}/${frame}`;
        if (!textures.has(key)) {
            textures.set(key, PIXI.Assets.load(`${SPRITES}${img}/${frame}.png`).catch(() => null));
        }
        return textures.get(key);
    }

    const placed = []; // { item, def, node }
    let missing = 0;

    async function addItem(item) {
        const def = itemDefs.get(Number(item[0]));
        if (!def) return;
        const [, x, y, orientation] = item;
        const isUnit = def.type === "u";
        const w = isUnit ? 1 : Number(def.width) || 1;
        const h = isUnit ? 1 : Number(def.height) || 1;
        const entry = manifest[def.img_name];
        let node;

        if (entry) {
            const frames = entry.frames;
            // Buildings use frame 2 as the mirrored version; units start on their first frame.
            const frame = isUnit ? 1 : (Number(orientation) % 2 === 1 && frames > 1 ? 2 : 1);
            const tex = await frameTexture(def.img_name, frame);
            if (tex) {
                node = new PIXI.Sprite(tex);
                if (isUnit) {
                    const c = tileCenter(x, y);
                    node.position.set(c.x - (entry.ax ?? entry.w / 2), c.y - (entry.ay ?? entry.h - 8));
                } else {
                    const a = footprintAnchor(x, y, w, h);
                    node.position.set(a.left, a.bottom - entry.h);
                }
            }
        }
        if (!node) {
            node = placeholder(def, x, y, w, h, isUnit);
            missing++;
        }
        node.zIndex = (x + y) * 10 + (isUnit ? w + h + 5 : w + h);
        objects.addChild(node);
        placed.push({ item, def, node, x, y, w, h });

        const poly = footprintPolygon(x, y, w, h);
        footprints.poly(poly).stroke({ width: 2, color: 0xffffff, alpha: 0.55 });
    }

    setStatus("Drawing village…");
    await Promise.all(map.items.map(addItem));
    setStatus("");

    // ---- HUD ------------------------------------------------------------
    const hud = document.getElementById("hud");
    hud.hidden = false;
    document.getElementById("toolbar").hidden = false;
    document.getElementById("hud-name").textContent =
        `${info.playerInfo.map_names?.[info.playerInfo.default_map] ?? session.name} · Lv ${map.level}`;
    for (const r of ["coins", "wood", "stone", "food"]) {
        document.getElementById("res-" + r).textContent = Number(map[r]).toLocaleString();
    }

    // ---- Camera: drag to pan, wheel / pinch to zoom -----------------------
    const view = { x: 0, y: 0, scale: 0.5 };
    const MIN_SCALE = 0.12, MAX_SCALE = 1.6;

    function applyView() {
        world.position.set(view.x, view.y);
        world.scale.set(view.scale);
    }

    function centerOn(wx, wy, scale = view.scale) {
        view.scale = scale;
        view.x = app.screen.width / 2 - wx * scale;
        view.y = app.screen.height / 2 - wy * scale;
        applyView();
    }

    function zoomAt(sx, sy, factor) {
        const next = Math.min(MAX_SCALE, Math.max(MIN_SCALE, view.scale * factor));
        const k = next / view.scale;
        view.x = sx - (sx - view.x) * k;
        view.y = sy - (sy - view.y) * k;
        view.scale = next;
        applyView();
    }

    function townHallCenter() {
        const hall = placed.find(p => p.def.name === "Town Hall") ?? placed[0];
        if (!hall) return tileCenter(MAP_SIZE / 2, MAP_SIZE / 2);
        const t = tileTop(hall.x + hall.w / 2, hall.y + hall.h / 2);
        return { x: t.x, y: t.y };
    }

    const start = townHallCenter();
    centerOn(start.x, start.y, Math.min(0.5, Math.max(0.2, app.screen.width / 2400)));

    const canvas = app.canvas;
    const pointers = new Map();
    let dragMoved = false, pinchDist = 0;

    canvas.addEventListener("pointerdown", e => {
        canvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        dragMoved = false;
        if (pointers.size === 2) pinchDist = pointerDistance();
    });
    canvas.addEventListener("pointermove", e => {
        const p = pointers.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        p.x = e.clientX; p.y = e.clientY;
        if (pointers.size === 1) {
            if (Math.abs(dx) + Math.abs(dy) > 0) dragMoved = true;
            view.x += dx; view.y += dy;
            applyView();
        } else if (pointers.size === 2) {
            const d = pointerDistance();
            const [a, b] = [...pointers.values()];
            if (pinchDist > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinchDist);
            pinchDist = d;
            dragMoved = true;
        }
    });
    const release = e => { pointers.delete(e.pointerId); pinchDist = 0; };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);
    canvas.addEventListener("wheel", e => {
        e.preventDefault();
        zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0015));
    }, { passive: false });

    function pointerDistance() {
        const [a, b] = [...pointers.values()];
        return Math.hypot(a.x - b.x, a.y - b.y);
    }

    // ---- Tap an item to see what it is ------------------------------------
    const tip = document.createElement("div");
    tip.id = "tooltip";
    document.body.appendChild(tip);
    canvas.addEventListener("click", e => {
        if (dragMoved) return;
        const wx = (e.clientX - view.x) / view.scale, wy = (e.clientY - view.y) / view.scale;
        const hit = pickItem(wx, wy);
        if (!hit) { tip.style.display = "none"; return; }
        tip.textContent = hit.def.name + (hit.w > 1 || hit.h > 1 ? ` (${hit.w}×${hit.h})` : "") + ` — tile ${hit.x},${hit.y}`;
        tip.style.display = "block";
        tip.style.left = Math.min(e.clientX + 12, window.innerWidth - 230) + "px";
        tip.style.top = e.clientY + 12 + "px";
    });

    function pickItem(wx, wy) {
        const t = worldToTile(wx, wy);
        let best = null;
        for (const p of placed) {
            // Hit-test against the footprint plus the sprite's own pixels for tall buildings.
            const inFootprint = t.x + 0.5 >= p.x && t.x + 0.5 < p.x + p.w && t.y + 0.5 >= p.y && t.y + 0.5 < p.y + p.h;
            const inSprite = p.node instanceof PIXI.Sprite &&
                wx >= p.node.x && wx <= p.node.x + p.node.width && wy >= p.node.y && wy <= p.node.y + p.node.height;
            if ((inFootprint || inSprite) && (!best || p.node.zIndex > best.node.zIndex)) best = p;
        }
        return best;
    }

    // ---- Toolbar ----------------------------------------------------------
    document.getElementById("btn-center").onclick = () => centerOn(start.x, start.y);
    const gridBtn = document.getElementById("btn-grid");
    gridBtn.onclick = () => {
        footprints.visible = !footprints.visible;
        ground.alpha = 1;
        gridBtn.classList.toggle("on", footprints.visible);
    };

    app.renderer.on("resize", applyView);
    window.__se = { app, world, view, placed, centerOn, missing }; // handy for debugging in the console

    if (missing) console.info(`${missing} item(s) drawn as placeholders (sprite not exported yet — see tools/export_sprites.py)`);
}

function drawGround(g) {
    const n = MAP_SIZE;
    const corners = [tileTop(0, 0), tileTop(n, 0), tileTop(n, n), tileTop(0, n)];
    g.poly(corners.flatMap(c => [c.x, c.y])).fill(0x77b24a);
    // Subtle checker so movement and zoom are readable even without sprites.
    for (let x = 0; x < n; x++) {
        for (let y = (x % 2); y < n; y += 2) {
            const t = tileTop(x, y);
            g.poly([t.x, t.y, t.x + TILE_W / 2, t.y + TILE_H / 2, t.x, t.y + TILE_H, t.x - TILE_W / 2, t.y + TILE_H / 2]).fill({ color: 0x6fa844 });
        }
    }
    g.poly(corners.flatMap(c => [c.x, c.y])).stroke({ width: 6, color: 0x3d6b25 });
}

function placeholder(def, x, y, w, h, isUnit) {
    const c = new PIXI.Container();
    const g = new PIXI.Graphics();
    const color = isUnit ? 0xc0392b : 0x8e6b3e;
    const poly = footprintPolygon(x, y, w, h);
    const height = isUnit ? 50 : 40 + 20 * Math.min(w, h);
    g.poly(poly).fill({ color, alpha: 0.9 }).stroke({ width: 2, color: 0x2c1c0c });
    // little extruded box so it reads as an object, not a tile
    const [tx, ty, rx, ry, bx, by, lx, ly] = poly;
    g.poly([lx, ly, bx, by, bx, by - height, lx, ly - height]).fill({ color: 0x6d522e });
    g.poly([bx, by, rx, ry, rx, ry - height, bx, by - height]).fill({ color: 0x5a4325 });
    g.poly([lx, ly - height, bx, by - height, rx, ry - height, tx, ty - height]).fill({ color: 0xa9824a }).stroke({ width: 2, color: 0x2c1c0c });
    c.addChild(g);
    const label = new PIXI.Text({ text: def.name, style: { fontSize: 22, fill: 0xffffff, stroke: { color: 0x000000, width: 4 }, fontFamily: "sans-serif" } });
    label.anchor.set(0.5, 1);
    label.position.set((lx + rx) / 2, Math.min(ty, ry) - height - 4);
    c.addChild(label);
    return c;
}

main().catch(err => {
    console.error(err);
    setStatus("Could not load the game: " + err.message, true);
});
