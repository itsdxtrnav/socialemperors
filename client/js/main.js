import * as api from "./api.js";
import { TILE_W, TILE_H, MAP_SIZE, tileTop, tileCenter, worldToTile, footprintAnchor, footprintPolygon } from "./iso.js";
import { SKIN_COLORS, buildTerrain, planDecor } from "./terrain.js";

const SPRITES = "assets/sprites/";
const UNIT_IDLE_FRAME = 5;
const WALK_FPS = 30;                // the original client ran at 30 fps
const PX_PER_VELOCITY_SECOND = 30;  // UNVERIFIED: px/s per point of the `velocity` stat
const MIN_WALK_MS = 400;
const MAX_WALK_MS = 5000;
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
    const townId = Number(info.playerInfo.default_map) || 0;
    let buildChoice = null;
    let interactionMode = "inspect";
    let movingItem = null;
    let selectedWorker = null;
    let selectedPanelItem = null;
    let bottomPanelState = "friends"; // friends | building
    let busy = false;

    // ---- Pixi app -------------------------------------------------------
    const app = new PIXI.Application();
    await app.init({
        resizeTo: window,
        background: SKIN_COLORS[Number(map.skin) || 0] ?? SKIN_COLORS[0],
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
    const ambient = new PIXI.Container();   // flowers and stones, hidden under anything built on top
    ambient.sortableChildren = true;
    const selectRings = new PIXI.Graphics();
    world.addChild(ground, ambient, footprints, selectRings, objects);

    drawGround(ground);
    // The original land blocks plus soft ground variation. Falls back to the flat diamond.
    const terrain = await buildTerrain(Number(map.skin) || 0, map.expansions);
    if (terrain) {
        world.addChildAt(terrain.land, 0);
        world.addChildAt(terrain.patches, 1);
        ground.visible = false;
    }

    // ---- Items ----------------------------------------------------------
    const textures = new Map(); // "img/frame" -> Texture | null
    async function frameTexture(img, frame) {
        const key = `${img}/${frame}`;
        if (!textures.has(key)) {
            textures.set(key, PIXI.Assets.load(`${SPRITES}${img}/${frame}.png`).catch(() => null));
        }
        return textures.get(key);
    }

    function walkTexture(img, facing, frame) {
        const key = `${img}/walk/${facing}/${frame}`;
        if (!textures.has(key)) {
            textures.set(key, PIXI.Assets.load(`${SPRITES}${img}/walk/${facing}/${frame}.png`).catch(() => null));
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
            // Buildings use frame 2 as the mirrored version. Unit sheets are laid out as
            // animation * 5 + facing (facing 1 = back ... 5 = front), so frame 5 is the
            // idle animation facing the camera.
            const frame = isUnit ? Math.min(UNIT_IDLE_FRAME, frames) : (Number(orientation) % 2 === 1 && frames > 1 ? 2 : 1);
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

    // ---- Ambient decoration (original flower and stone sprites) -------------
    const decor = [];
    async function addAmbient() {
        if (!terrain) return;
        for (const spot of planDecor(terrain.blocks)) {
            const entry = manifest[spot.img];
            const tex = entry && await frameTexture(spot.img, 1);
            if (!tex) continue;
            const node = new PIXI.Sprite(tex);
            const a = footprintAnchor(spot.x, spot.y, 1, 1);
            node.position.set(a.left, a.bottom - entry.h);
            node.zIndex = spot.x + spot.y;
            ambient.addChild(node);
            decor.push({ ...spot, node });
        }
    }
    function updateAmbient() {
        const taken = new Set();
        for (const p of placed) {
            if (p.def.type === "u") continue;
            for (let dx = 0; dx < p.w; dx++) for (let dy = 0; dy < p.h; dy++) taken.add((p.x + dx) + "," + (p.y + dy));
        }
        for (const d of decor) d.node.visible = !taken.has(d.x + "," + d.y);
    }

    setStatus("Drawing village…");
    await Promise.all(map.items.map(addItem));
    await addAmbient();
    updateAmbient();
    setStatus("");

    async function refreshVillage() {
        // Pull the authoritative saved map after a command, then redraw only
        // the village layer. Keep the Pixi app, camera, toolbar and page alive.
        const fresh = await api.getPlayerInfo();
        if (!fresh?.map || !Array.isArray(fresh.map.items)) {
            throw new Error("The server returned an invalid village state.");
        }
        Object.assign(map, fresh.map);
        if (fresh.playerInfo) info.playerInfo = fresh.playerInfo;

        for (const child of objects.removeChildren()) child.destroy({ children: true });
        footprints.clear();
        placed.length = 0;
        missing = 0;
        await Promise.all(map.items.map(addItem));
        updateAmbient();

        updateHud();
        window.__se = { app, world, view, placed, centerOn, missing, animateUnitMove, openFriendsPanel, closeBottomPanel };
    }

    // ---- HUD ------------------------------------------------------------
    function updateHud() {
        const levels = config.levels || [];
        const level = Number(map.level) || 1;
        const rank = levels[level - 1]?.name;
        const town = info.playerInfo.map_names?.[info.playerInfo.default_map] ?? session.name;
        document.getElementById("hud-name").textContent = String(town);
        document.getElementById("hud-level").title = rank ? `Level ${level} · ${rank}` : `Level ${level}`;
        document.getElementById("hud-level-num").textContent = level;
        // Experience bar: progress between this level's requirement and the next one.
        const xp = Number(map.xp) || 0;
        const from = Number(levels[level - 1]?.exp_required) || 0;
        const to = levels[level] ? Number(levels[level].exp_required) : null;
        const pct = to ? Math.max(0, Math.min(1, (xp - from) / (to - from))) : 1;
        document.getElementById("hud-xp-fill").style.width = (pct * 100).toFixed(1) + "%";
        document.getElementById("hud-xp-text").textContent = to ? `${xp.toLocaleString()} / ${to.toLocaleString()}` : xp.toLocaleString();
        const amounts = { coins: map.coins, wood: map.wood, stone: map.stone, food: map.food, cash: info.playerInfo.cash };
        for (const [name, value] of Object.entries(amounts)) {
            const el = document.getElementById("res-" + name);
            if (el) el.textContent = (Number(value) || 0).toLocaleString();
        }
        // Population: what the units take up against the housing the buildings give (def.population).
        // Unverified against the original rules (construction state and unit_capacity are ignored).
        let used = 0, room = 0;
        for (const p of placed) {
            const n = Number(p.def.population) || 0;
            if (p.def.type === "u") used += n; else room += n;
        }
        const pop = document.getElementById("hud-pop");
        pop.textContent = `${used}/${room}`;
        pop.classList.toggle("over", used > room);
    }
    for (const id of ["hud", "zoombar", "settings"]) document.getElementById(id).hidden = false;
    updateHud();

    // ---- Camera: drag to pan, wheel / pinch to zoom -----------------------
    const view = { x: 0, y: 0, scale: 0.5 };
    const MIN_SCALE = 0.12, MAX_SCALE = 1.6;

    function applyView() {
        world.position.set(view.x, view.y);
        world.scale.set(view.scale);
        syncZoomThumb();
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

    // ---- Zoom slider (original art): top = closest, bottom = farthest, logarithmic like the wheel -------
    const zoomTrack = document.getElementById("zoom-track");
    const zoomThumb = document.getElementById("zoom-thumb");
    const zoomFraction = () => (Math.log(view.scale) - Math.log(MIN_SCALE)) / (Math.log(MAX_SCALE) - Math.log(MIN_SCALE));
    function syncZoomThumb() {
        zoomThumb.style.top = ((1 - Math.max(0, Math.min(1, zoomFraction()))) * 100).toFixed(1) + "%";
    }
    function zoomToFraction(f) {
        const scale = Math.exp(Math.log(MIN_SCALE) + Math.max(0, Math.min(1, f)) * (Math.log(MAX_SCALE) - Math.log(MIN_SCALE)));
        zoomAt(app.screen.width / 2, app.screen.height / 2, scale / view.scale);
    }
    let zoomDrag = false;
    const zoomFromEvent = e => {
        const r = zoomTrack.getBoundingClientRect();
        zoomToFraction(1 - (e.clientY - r.top) / r.height);
    };
    zoomTrack.addEventListener("pointerdown", e => { zoomDrag = true; zoomTrack.setPointerCapture(e.pointerId); zoomFromEvent(e); });
    zoomTrack.addEventListener("pointermove", e => { if (zoomDrag) zoomFromEvent(e); });
    for (const type of ["pointerup", "pointercancel"]) zoomTrack.addEventListener(type, () => { zoomDrag = false; });
    document.getElementById("zoom-in").onclick = () => zoomAt(app.screen.width / 2, app.screen.height / 2, 1.25);
    document.getElementById("zoom-out").onclick = () => zoomAt(app.screen.width / 2, app.screen.height / 2, 0.8);

    const start = townHallCenter();
    centerOn(start.x, start.y, Math.min(0.5, Math.max(0.2, app.screen.width / 2400)));
    syncZoomThumb();

    const canvas = app.canvas;
    const pointers = new Map();
    let dragMoved = false, pinchDist = 0, selectDrag = false;

    canvas.addEventListener("pointerdown", e => {
        canvas.setPointerCapture(e.pointerId);
        pointers.set(e.pointerId, {
            x: e.clientX, y: e.clientY,
            startX: e.clientX, startY: e.clientY,
            dragging: false,
        });
        dragMoved = false;
        selectDrag = false;
        if (pointers.size === 2) { pinchDist = pointerDistance(); hideSelectRect(); }
        else if (!busy && !buildChoice && interactionMode === "inspect" && e.button !== 2) {
            // Like the original: pressing a unit (or using the Square tool / Space)
            // draws a selection rectangle instead of panning the map.
            const wx = (e.clientX - view.x) / view.scale, wy = (e.clientY - view.y) / view.scale;
            const under = pickItem(wx, wy);
            if (squareMode || under?.def?.type === "u") pointers.get(e.pointerId).select = true;
        }
    });
    canvas.addEventListener("pointermove", e => {
        const p = pointers.get(e.pointerId);
        if (!p) return;
        const dx = e.clientX - p.x, dy = e.clientY - p.y;
        p.x = e.clientX; p.y = e.clientY;
        if (pointers.size === 1) {
            // Ignore tiny finger jitter so a tap still selects small units.
            const totalMove = Math.hypot(e.clientX - p.startX, e.clientY - p.startY);
            if (!p.dragging && totalMove >= 7) {
                p.dragging = true;
                dragMoved = true;
            }
            if (p.select) {
                if (p.dragging) { selectDrag = true; drawSelectRect(p.startX, p.startY, e.clientX, e.clientY); }
            } else if (p.dragging) {
                view.x += dx; view.y += dy;
                applyView();
            }
        } else if (pointers.size === 2) {
            const d = pointerDistance();
            const [a, b] = [...pointers.values()];
            if (pinchDist > 0) zoomAt((a.x + b.x) / 2, (a.y + b.y) / 2, d / pinchDist);
            pinchDist = d;
            dragMoved = true;
        }
    });
    const release = e => {
        const p = pointers.get(e.pointerId);
        if (p?.select && selectDrag && e.type === "pointerup") {
            const w = Math.abs(e.clientX - p.startX), h = Math.abs(e.clientY - p.startY);
            // The original ignores rectangles 3 px or smaller.
            if (w > 3 && h > 3) selectInRect(p.startX, p.startY, e.clientX, e.clientY);
            squareMode = false;
            syncSquare();
        }
        hideSelectRect();
        selectDrag = false;
        pointers.delete(e.pointerId); pinchDist = 0;
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    // ---- Unit selection (original behaviour) ----------------------------------
    const MAX_SELECTED = 20; // Config.MAX_SELECTED_OBJECTS in the original client
    let selection = [];
    const rectEl = document.createElement("div");
    rectEl.id = "select-rect";
    document.body.appendChild(rectEl);
    function drawSelectRect(x1, y1, x2, y2) {
        Object.assign(rectEl.style, {
            display: "block", left: Math.min(x1, x2) + "px", top: Math.min(y1, y2) + "px",
            width: Math.abs(x2 - x1) + "px", height: Math.abs(y2 - y1) + "px",
        });
    }
    function hideSelectRect() { rectEl.style.display = "none"; }
    function drawRings() {
        selectRings.clear();
        for (const u of selection) {
            const c = tileCenter(u.x, u.y);
            selectRings.ellipse(c.x, c.y, TILE_W * 0.3, TILE_H * 0.3).fill({ color: 0xffffff, alpha: 0.18 }).stroke({ width: 2, color: 0xffffff, alpha: 0.95 });
        }
    }
    function setSelection(list) {
        selection = list.slice(0, MAX_SELECTED);
        drawRings();
        if (selection.length > 1) {
            closeBottomPanel();
            setStatus(selection.length + " units selected. Tap an empty tile to move them.");
        } else if (selection.length === 1) {
            setStatus("");
        }
    }
    function selectInRect(x1, y1, x2, y2) {
        const l = Math.min(x1, x2), r = Math.max(x1, x2), t = Math.min(y1, y2), b = Math.max(y1, y2);
        const found = placed.filter(p => {
            if (p.def.type !== "u") return false;
            const c = tileCenter(p.x, p.y);
            const sx = view.x + c.x * view.scale, sy = view.y + c.y * view.scale;
            const k = view.scale;
            // Unit body box: about a tile wide and 1.5 tiles tall above its feet.
            return sx + TILE_W * 0.3 * k >= l && sx - TILE_W * 0.3 * k <= r &&
                   sy + TILE_H * 0.3 * k >= t && sy - TILE_H * 1.5 * k <= b;
        });
        setSelection(found);
        if (found.length === 1) showBottomPanel(found[0]);
        else if (!found.length) closeBottomPanel();
    }
    // Square tool (dock) and Space key switch rectangle selection on for one drag.
    let squareMode = false;
    const squareBtn = document.getElementById("btn-square");
    squareBtn.disabled = false;
    squareBtn.title = "Select several units (Space)";
    function syncSquare() {
        squareBtn.classList.toggle("on", squareMode);
        canvas.style.cursor = squareMode ? "crosshair" : "";
    }
    squareBtn.onclick = () => {
        squareMode = !squareMode;
        syncSquare();
        setStatus(squareMode ? "Drag a rectangle over your units." : "");
    };
    window.addEventListener("keydown", e => {
        if (e.target.matches?.("input, textarea")) return;
        if (e.code === "Space" && interactionMode === "inspect" && !buildChoice) { e.preventDefault(); if (!e.repeat) squareBtn.onclick(); }
        else if (e.code === "Escape" && (selection.length || squareMode)) { squareMode = false; syncSquare(); setSelection([]); setStatus(""); }
    });

    // Send every selected unit to the clicked tile, spread over nearby free tiles.
    async function moveSelection(tx, ty) {
        const units = selection.slice();
        const taken = new Set();
        const isFree = (x, y) => x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE && !taken.has(x + "," + y) &&
            !placed.some(p => x < p.x + p.w && x + 1 > p.x && y < p.y + p.h && y + 1 > p.y);
        if (!isFree(tx, ty)) { setStatus("That space is occupied. Choose an empty tile.", true); return; }
        const cands = [];
        for (let r = 0; r <= 6 && cands.length < units.length * 3; r++)
            for (let x = tx - r; x <= tx + r; x++) for (let y = ty - r; y <= ty + r; y++)
                if (Math.max(Math.abs(x - tx), Math.abs(y - ty)) === r && isFree(x, y)) cands.push({ x, y });
        const jobs = [];
        for (const u of units.sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty))) {
            const i = cands.findIndex(c => !taken.has(c.x + "," + c.y));
            if (i < 0) break;
            const c = cands.splice(i, 1)[0];
            taken.add(c.x + "," + c.y);
            jobs.push({ u, x: c.x, y: c.y });
        }
        if (!jobs.length) { setStatus("No free tile for these units.", true); return; }
        selection = [];
        drawRings();
        closeBottomPanel();
        const ids = jobs.map(j => ({ id: Number(j.u.item[0]), x: j.x, y: j.y }));
        await runCommand(jobs.length > 1 ? "Moving " + jobs.length + " units…" : "Moving " + jobs[0].u.def.name + "…",
            jobs.map(j => ["move", j.u.x, j.u.y, Number(j.u.item[0]), j.x, j.y, 0, townId, "MouseUsed"]),
            () => Promise.all(jobs.map(j => animateUnitMove(j.u, j.x, j.y))));
        // Units stay selected after moving, as in the original.
        setSelection(ids.map(d => placed.find(p => p.def.type === "u" && p.x === d.x && p.y === d.y && Number(p.item[0]) === d.id)).filter(Boolean));
    }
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
    canvas.addEventListener("click", async e => {
        if (dragMoved || busy) return;
        const wx = (e.clientX - view.x) / view.scale, wy = (e.clientY - view.y) / view.scale;
        const hit = pickItem(wx, wy);
        tip.style.display = "none";

        if (buildChoice) {
            const tile = worldToTile(wx, wy);
            const x = Math.floor(tile.x), y = Math.floor(tile.y);
            const w = Math.max(1, Number(buildChoice.width) || 1);
            const h = Math.max(1, Number(buildChoice.height) || 1);
            if (x < 0 || y < 0 || x + w > MAP_SIZE || y + h > MAP_SIZE) {
                setStatus("That building would be outside the village.", true);
                return;
            }
            if (placed.some(p => x < p.x + p.w && x + w > p.x && y < p.y + p.h && y + h > p.y)) {
                setStatus("That space is occupied. Choose an empty area.", true);
                return;
            }
            await runCommand("Buying " + buildChoice.name + "…", [["buy", Number(buildChoice.id), x, y, 0, townId, 0, 1, buildChoice.type]]);
            return;
        }

        if (interactionMode === "move") {
            if (hit) {
                // Tapping another object switches the selection; tapping the
                // selected object again cancels it. This is especially useful
                // for small unit sprites on touch screens.
                if (movingItem) movingItem.node.alpha = 1;
                if (movingItem === hit) {
                    movingItem = null;
                    setStatus("Move selection cleared. Tap a unit or building to select it.");
                    return;
                }
                movingItem = hit;
                movingItem.node.alpha = 0.55;
                const kind = hit.def.type === "u" ? "unit" : "building";
                setStatus("Selected " + hit.def.name + " (" + kind + "). Tap an empty tile to move it.");
                return;
            }
            if (movingItem) {
                const tile = worldToTile(wx, wy);
                const x = Math.floor(tile.x), y = Math.floor(tile.y);
                if (x < 0 || y < 0 || x + movingItem.w > MAP_SIZE || y + movingItem.h > MAP_SIZE) {
                    setStatus("That destination is outside the village.", true);
                    return;
                }
                if (placed.some(p => p !== movingItem && x < p.x + p.w && x + movingItem.w > p.x && y < p.y + p.h && y + movingItem.h > p.y)) {
                    setStatus("That space is occupied. Choose an empty area.", true);
                    return;
                }
                const item = movingItem;
                item.node.alpha = 1;
                movingItem = null;
                const walkAnimation = item.def.type === "u"
                    ? () => animateUnitMove(item, x, y)
                    : null;
                await runCommand("Moving " + item.def.name + "…", [["move", item.x, item.y, Number(item.item[0]), x, y, 0, townId, "MouseUsed"]], walkAnimation);
                return;
            }
            setStatus("Choose a unit or building, then tap an empty destination tile.");
            return;
        }

        if (interactionMode === "workers") {
            const isWorker = item => item?.def?.type === "u" &&
                String(item.def.groups || "").split(/\s+/).includes("worker");
            const isWorkplace = item => item?.def?.type === "b" &&
                Number(item.def.unit_capacity || 0) > 0 &&
                [121, 122, 123, 124, 125, 126, 127, 128].includes(Number(item.def.subcat_functional));
            const storedWorkers = item => Array.isArray(item?.item?.[6]) ? item.item[6] : [];

            if (selectedWorker) {
                if (!isWorkplace(hit)) {
                    setStatus("Select a farm, ranch, mine, mill, or resource node.", true);
                    return;
                }
                const assigned = storedWorkers(hit);
                const capacity = Number(hit.def.unit_capacity || 0);
                if (assigned.length >= capacity) {
                    setStatus(hit.def.name + " is full (" + assigned.length + "/" + capacity + ").", true);
                    return;
                }
                const worker = selectedWorker;
                selectedWorker = null;
                await runCommand("Assigning villager to " + hit.def.name + "…", [["push_unit", worker.x, worker.y, Number(worker.item[0]), hit.x, hit.y, townId]]);
                return;
            }

            if (isWorker(hit)) {
                selectedWorker = hit;
                setStatus("Selected Villager. Tap a farm, ranch, mine, or mill to assign it.");
                return;
            }

            // Town Hall's config explicitly lists unit 500 in its "trains" field.
            // The existing buy command creates the trained unit and charges its food cost.
            if (hit?.def?.type === "b" && Number(hit.def.subcat_functional) === 135) {
                const trainIds = String(hit.def.trains || "").split(/[;,\s]+/).map(Number).filter(Boolean);
                const villagerId = trainIds.find(id => itemDefs.get(id)?.groups?.split(/\s+/).includes("worker"));
                if (!villagerId) {
                    setStatus(hit.def.name + " has no configured worker training option.", true);
                    return;
                }
                const villagerDef = itemDefs.get(villagerId);
                const foodCost = Number(villagerDef.cost || 0);
                if (Number(map.food) < foodCost) {
                    setStatus("Training a villager costs " + foodCost + " food; you have " + Number(map.food) + ".", true);
                    return;
                }
                const freeTile = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
                if (!freeTile) {
                    setStatus("No free tile near the Town Hall to place a villager.", true);
                    return;
                }
                await runCommand("Training Villager I…", [["buy", villagerId, freeTile.x, freeTile.y, 0, townId, 0, 1, villagerDef.type]]);
                return;
            }

            if (isWorkplace(hit)) {
                const assigned = storedWorkers(hit);
                const workerId = assigned.find(id => {
                    const def = itemDefs.get(Number(id));
                    return def?.type === "u" && String(def.groups || "").split(/\s+/).includes("worker");
                });
                if (workerId === undefined) {
                    setStatus(hit.def.name + " has no assigned villagers.");
                    return;
                }
                const freeTile = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
                if (!freeTile) {
                    setStatus("No free tile nearby to place the villager.", true);
                    return;
                }
                await runCommand("Removing villager from " + hit.def.name + "…", [["pop_unit", hit.x, hit.y, townId, Number(workerId), freeTile.x, freeTile.y, 0]]);
                return;
            }
            setStatus("Tap a Villager to assign it, or tap a staffed resource building to remove a villager.");
            return;
        }

        if (interactionMode === "collect") {
            if (!hit) return;
            if (Number(hit.def.collect) <= 0) {
                setStatus(hit.def.name + " has no direct resource collection.", true);
                return;
            }
            await runCommand("Collecting from " + hit.def.name + "…", [["collect_new", hit.x, hit.y, townId, Number(hit.item[0]), 0, 1, 0]]);
            return;
        }

        if (squareMode) return;
        if (hit?.def?.type === "u") { setSelection([hit]); showBottomPanel(hit); return; }
        if (!hit && selection.length) {
            const tile = worldToTile(wx, wy);
            await moveSelection(Math.floor(tile.x), Math.floor(tile.y));
            return;
        }
        setSelection([]);
        if (!hit) { closeBottomPanel(); return; }
        showBottomPanel(hit);
    });

    // Parchment info plaque, like the original unit and building tooltips.
    function showInfo(hit) {
        const def = hit.def;
        const isUnit = def.type === "u";
        const main = document.createElement("div");
        main.className = "info-main";
        const thumb = document.createElement("img");
        thumb.className = "info-thumb";
        thumb.alt = "";
        thumb.src = thumbUrl(def);
        thumb.onerror = () => thumb.remove();
        const text = document.createElement("div");
        const title = document.createElement("div");
        title.className = "info-title";
        title.textContent = def.name;
        const sub = document.createElement("div");
        sub.className = "info-sub";
        sub.textContent = isUnit ? `Unit · tile ${hit.x},${hit.y}` : `Building · ${hit.w}×${hit.h} · tile ${hit.x},${hit.y}`;
        text.append(title, sub);
        main.append(thumb, text);
        const stats = document.createElement("div");
        stats.className = "info-stats";
        for (const [label, key] of [["HP", "life"], ["ATTACK", "attack"], ["DEFENSE", "defense"]]) {
            const value = Number(def[key]);
            if (!value) continue;
            const box = document.createElement("span");
            const b = document.createElement("b");
            b.textContent = value.toLocaleString();
            const small = document.createElement("small");
            small.textContent = label;
            box.append(b, small);
            stats.appendChild(box);
        }
        tip.replaceChildren(main);
        if (stats.childElementCount) tip.appendChild(stats);
    }

    function thumbUrl(def) {
        // Use the PNG exported from the original SWF, never a CDN thumbnail or CSS substitute.
        return SPRITES + encodeURIComponent(def.img_name) + "/1.png";
    }

    const friendsPanel = document.getElementById("friends-panel");
    const bottomPanel = document.getElementById("bottom-panel");
    const bottomPanelContent = document.getElementById("bottom-panel-content");
    const bottomPanelArt = document.getElementById("bottom-panel-art");
    function syncBottomUiScale() {
        const scale = Math.min(1, window.innerWidth / 760);
        document.documentElement.style.setProperty("--ui-scale", String(scale));
        document.getElementById("bottom-ui-lane").style.setProperty("--ui-scale", String(scale));
    }
    syncBottomUiScale();
    window.addEventListener("resize", syncBottomUiScale);
    function closeBottomPanel() {
        selectedPanelItem = null;
        bottomPanelState = "friends";
        bottomPanel.classList.remove("is-active");
        bottomPanelArt.removeAttribute("src");
        bottomPanelContent.replaceChildren();
    }
    function openFriendsPanel() { closeBottomPanel(); }

    function panelAction(label, onClick, icon = null) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "bottom-action";
        if (icon) {
            const image = document.createElement("img");
            image.src = "assets/ui/" + icon + ".png";
            image.alt = "";
            button.appendChild(image);
        }
        const text = document.createElement("span");
        text.textContent = label;
        button.appendChild(text);
        if (onClick) button.onclick = onClick;
        return button;
    }

    function contextualPanelAsset(hit) {
        const id = Number(hit.def.id), fn = Number(hit.def.subcat_functional);
        if ([1233,1255,1394].includes(id)) return "panel_dragon_nest";
        if (fn === 135) return "panel_townhall";
        if ([121,122,123,124,138].includes(fn)) return "panel_farm";
        if ([231,311,321,331,341,133].includes(fn)) return "panel_barracks";
        return "panel_house";
    }
    // ---- Selection panel -------------------------------------------------------------------------------
    // Built from clean pieces of the original EP_*_MC panels (tools/export_panels.py): frame, buttons and stat
    // icons are original art; the thumbnail, name, stats and HP are drawn here. Positions come from the SWF
    // (client/assets/ui/panels/layout.json), in the panel's own coordinates.
    const PANELS = "assets/ui/panels/";
    const THUMBS = "/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/";
    let panelLayout = null;
    fetch(PANELS + "layout.json").then(r => r.json()).then(j => { panelLayout = j; }).catch(() => {});
    const RESOURCE_ICON = { w: "ico_wood", f: "ico_food", s: "ico_stone", g: "ico_gold", c: "ico_cash" };
    const panelKind = asset => ({ panel_townhall: "townhall", panel_farm: "farm", panel_barracks: "barracks", panel_dragon_nest: "nest" }[asset] || "house");

    function pEl(tag, cls, x, y, parent = bottomPanelContent) {
        const el = document.createElement(tag);
        el.className = cls;
        el.style.left = x + "px";
        el.style.top = y + "px";
        parent.appendChild(el);
        return el;
    }
    function pImg(src, cls, x, y, w, h) {
        const img = pEl("img", cls, x, y);
        img.alt = "";
        if (w) img.style.width = w + "px";
        if (h) img.style.height = h + "px";
        img.src = src;
        return img;
    }
    function thumbImage(def, cls, x, y, size) {
        const img = pImg(THUMBS + encodeURIComponent(def.img_name) + ".jpg", cls, x, y, size, size);
        img.alt = def.name;
        // Fall back to the exported sprite if a thumbnail is missing.
        img.onerror = () => {
            img.onerror = () => img.remove();
            img.src = SPRITES + encodeURIComponent(def.img_name) + "/" + Math.min(UNIT_IDLE_FRAME, manifest[def.img_name]?.frames || 1) + ".png";
            img.style.objectFit = "contain";
        };
        return img;
    }
    function panelButton(key, layout, label, onClick) {
        const b = layout.buttons[key];
        const btn = pEl("button", "bp-btn", b.left, b.top);
        btn.type = "button";
        btn.style.width = b.width + "px";
        btn.style.height = b.height + "px";
        btn.style.backgroundImage = `url("${PANELS}btn_${key}.png")`;
        btn.setAttribute("aria-label", label);
        btn.title = onClick ? label : label + " (not available yet)";
        if (onClick) btn.onclick = onClick; else btn.disabled = true;
        return btn;
    }

    function showBottomPanel(hit) {
        if (!panelLayout) return;
        selectedPanelItem = hit; bottomPanelState = "building"; bottomPanel.classList.add("is-active");
        bottomPanel.dataset.state = bottomPanelState; bottomPanelContent.replaceChildren();
        const def = hit.def, isUnit = def.type === "u";
        const kind = isUnit ? "house" : panelKind(contextualPanelAsset(hit));
        const L = panelLayout.panels[kind], P = L.parts;
        const num = v => Number(v) || 0;

        // Portrait: original 90x90 thumbnail under the frame, then the frame art.
        const [px, py] = P.mcImageSelected;
        thumbImage(def, "bp-thumb", px, py, 90);
        pImg(PANELS + L.art, "bp-art", L.left, L.top);

        // Name, one line, upper case like the original.
        const name = pEl("div", "bp-name", P.txNombre[0], P.txNombre[1]);
        name.textContent = def.name;

        // HP under the portrait.
        if (num(def.life) > 0) {
            const [hx, hy] = P.mcVida;
            pImg(PANELS + "hp_bar.png", "bp-hp-bar", hx, hy);
            const hp = pEl("div", "bp-hp", hx, hy + 13);
            hp.textContent = `${num(def.life)}/${num(def.life)}`;
        }

        // Stats: only values the item really has. Sword = attack, hourglass = attack interval,
        // target = range, villager = population it houses.
        const stats = [
            ["attack", num(def.attack), "Attack"],
            ["interval", num(def.attack_interval), "Attack interval"],
            ["range", num(def.attack_range), "Range"],
            ["pop", num(def.population), isUnit ? "Population used" : "Housing"],
        ].filter(st => st[1] > 0);
        const row1 = P.mcAttack[1], row2 = (P.mcRange || P.mcPop || [0, row1 + 26])[1];
        const slots = [[100, row1], [168, row1], [100, row2], [168, row2]];
        stats.slice(0, 4).forEach(([key, value, title], i) => {
            const [sx, sy] = slots[i];
            const icon = pImg(PANELS + "icon_" + key + ".png", "bp-icon", sx, sy);
            icon.title = title;
            const t = pEl("div", "bp-stat", sx + 23, sy + 3);
            t.textContent = value;
            t.title = title;
        });
        const extra = [`Defense ${num(def.defense)}`];
        if (isUnit && num(def.velocity) > 0) extra.push(`Speed ${num(def.velocity)}`);
        const note = pEl("div", "bp-note", 100, row2 + 28);
        note.textContent = extra.join("  ·  ");

        // Buttons from the original panel. Move works; the others wait for their game systems.
        const moveThis = () => {
            if (movingItem) movingItem.node.alpha = 1;
            buildChoice = null; store.hidden = true; selectedWorker = null;
            interactionMode = "move"; movingItem = hit; hit.node.alpha = 0.55;
            setModeButtons(); closeBottomPanel();
            setStatus("Selected " + def.name + ". Tap an empty tile to move it.");
        };
        panelButton("move", panelLayout, "Move", moveThis);
        panelButton("flip", panelLayout, "Flip", null);
        if (kind !== "townhall") panelButton("store", panelLayout, "Store", null);
        if (num(def.upgrades_to) > 0) panelButton("upgrade", panelLayout, "Upgrade", null);

        // Training (Town Hall, barracks): the first unit this building trains.
        const trainIds = String(def.trains || "").split(/[;,\s]+/).map(Number).filter(Boolean);
        const trainDefs = trainIds.map(id => itemDefs.get(id)).filter(Boolean);
        if ((kind === "townhall" || kind === "barracks") && trainDefs.length) {
            const unitDef = trainDefs[0], [tx, ty] = P.mcImageTrainable;
            thumbImage(unitDef, "bp-train-thumb", tx + 1, ty + 2, 52);
            const un = pEl("div", "bp-train-name", P.txNombreUnidad[0], P.txNombreUnidad[1]);
            un.textContent = unitDef.name;
            const ct = unitDef.cost_type || "f";
            const available = ct === "w" ? map.wood : ct === "s" ? map.stone : ct === "g" ? map.coins : ct === "c" ? info.playerInfo.cash : map.food;
            const costRow = pEl("div", "bp-cost", tx, ty + 62);
            costRow.append(Object.assign(document.createElement("span"), { textContent: "COST:" }),
                Object.assign(document.createElement("b"), { textContent: String(num(unitDef.cost)) }));
            const costIcon = document.createElement("img");
            costIcon.src = "assets/ui/" + (RESOURCE_ICON[ct] || "ico_food") + ".png";
            costIcon.alt = "";
            costRow.appendChild(costIcon);
            const train = pEl("button", "bp-train", tx + 55, ty - 1);
            train.type = "button";
            train.setAttribute("aria-label", "Train " + unitDef.name);
            train.disabled = num(available) < num(unitDef.cost);
            train.onclick = async () => {
                const free = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
                if (!free) { setStatus("No free tile near this building.", true); return; }
                await runCommand("Training " + unitDef.name + "…", [["buy", Number(unitDef.id), free.x, free.y, 0, townId, 0, 1, unitDef.type]]);
            };
        }

        // Resource buildings: what they earn and who works there.
        if (num(def.collect) > 0 && !isUnit) {
            const [ex, ey] = kind === "farm" ? (P.earns || [109, 45.5]) : slots[Math.min(stats.length, 3)];
            const earns = pEl("div", "bp-earns", kind === "farm" ? ex : ex + 1, kind === "farm" ? ey : ey + 1);
            earns.title = "Produces";
            if (kind === "farm") earns.append(Object.assign(document.createElement("span"), { textContent: "Earns:" }));
            const icon = document.createElement("img");
            icon.src = "assets/ui/" + (RESOURCE_ICON[def.collect_type] || "ico_gold") + ".png";
            icon.alt = "";
            earns.append(icon, Object.assign(document.createElement("b"), { textContent: String(num(def.collect)) }));
        }
        if (kind === "farm") {
            const assigned = storedWorkers(hit), capacity = num(def.unit_capacity);
            const cap = pEl("div", "bp-capacity", P.txCapacity[0], P.txCapacity[1]);
            cap.textContent = `WORKERS ${assigned.length}/${capacity}`;
            const actions = pEl("div", "bp-actions", 108, 92);
            const assign = panelAction("Assign", () => { interactionMode = "workers"; selectedWorker = null; setModeButtons(); setStatus("Select a Villager, then tap this workplace to assign it."); }, "ico_food");
            actions.appendChild(assign);
            const workerId = assigned.find(id => itemDefs.get(Number(id))?.type === "u");
            if (workerId !== undefined) {
                actions.appendChild(panelAction("Remove", async () => {
                    const free = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
                    if (!free) { setStatus("No free tile nearby.", true); return; }
                    await runCommand("Removing villager…", [["pop_unit", hit.x, hit.y, townId, Number(workerId), free.x, free.y, 0]]);
                }));
            }
            const collect = panelAction("Collect", async () => runCommand("Collecting from " + def.name + "…", [["collect_new", hit.x, hit.y, townId, Number(hit.item[0]), 0, 1, 0]]), "icon_collect");
            actions.appendChild(collect);
        }
    }
    function pickItem(wx, wy) {
        const t = worldToTile(wx, wy);
        let best = null;
        for (const p of placed) {
            // Hit-test against the footprint plus the sprite's own pixels for tall buildings.
            const inFootprint = t.x + 0.5 >= p.x && t.x + 0.5 < p.x + p.w && t.y + 0.5 >= p.y && t.y + 0.5 < p.y + p.h;
            const inSprite = p.node instanceof PIXI.Sprite &&
                wx >= p.node.x && wx <= p.node.x + p.node.width && wy >= p.node.y && wy <= p.node.y + p.node.height;
            const unitCenter = p.def.type === "u" ? tileCenter(p.x, p.y) : null;
            // Give tiny unit sprites a forgiving touch target, including when
            // the exported art is missing and a placeholder is drawn instead.
            const inUnitTarget = unitCenter &&
                Math.abs(wx - unitCenter.x) <= TILE_W * 0.45 &&
                wy >= unitCenter.y - TILE_H * 1.5 && wy <= unitCenter.y + TILE_H * 0.55;
            if ((inFootprint || inSprite || inUnitTarget) && (!best || p.node.zIndex > best.node.zIndex)) best = p;
        }
        return best;
    }

    // ---- Toolbar and Stage 2 interactions -------------------------------
    document.getElementById("btn-center").onclick = () => centerOn(start.x, start.y);
    const gridBtn = document.getElementById("btn-grid");
    gridBtn.onclick = () => {
        footprints.visible = !footprints.visible;
        gridBtn.classList.toggle("on", footprints.visible);
    };

    const settingsBtn = document.getElementById("btn-settings");
    const settingsPanel = document.getElementById("settings-panel");
    settingsBtn.onclick = () => {
        settingsPanel.hidden = !settingsPanel.hidden;
        settingsBtn.setAttribute("aria-expanded", String(!settingsPanel.hidden));
    };

    // The bottom dock holds the original tool tiles (index.html). The pointer tile opens a small menu with
    // Fast Collect and Move, like the original multi-tool menu; Workers mode is reached from the building panel.
    const toolbar = document.getElementById("toolbar");
    const buildBtn = document.getElementById("btn-build");
    const moveBtn = makeButton("Move", "btn-move", "tool");
    const workersBtn = makeButton("Workers", "btn-workers");
    const collectBtn = makeButton("Fast collect", "btn-collect", "tool");
    toolbar.append(workersBtn);
    const pointerBtn = document.getElementById("btn-pointer");
    const pointerMenu = document.getElementById("pointer-menu");
    pointerMenu.append(collectBtn, moveBtn);
    function setPointerMenu(open) {
        pointerMenu.hidden = !open;
        pointerBtn.setAttribute("aria-expanded", String(open));
    }
    pointerBtn.onclick = () => setPointerMenu(pointerMenu.hidden);
    pointerMenu.addEventListener("click", () => setPointerMenu(false));

    const store = document.createElement("section");
    store.id = "store-panel";
    store.hidden = true;
    store.innerHTML = '<div class="store-sign" aria-hidden="true"></div><button type="button" id="store-close" aria-label="Close"></button><nav id="store-tabs"></nav><select id="store-category" aria-label="Category"></select><div id="store-items"></div><p id="store-hint">Choose a building, then tap an empty tile to place it.</p>';
    document.body.appendChild(store);
    const categorySelect = store.querySelector("#store-category");
    const storeItems = store.querySelector("#store-items");
    const categories = Object.values(config.categories || {}).filter(c => c && c.id && Array.isArray(c.sub));
    const tabs = store.querySelector("#store-tabs");
    for (const category of categories) {
        const option = document.createElement("option");
        option.value = String(category.id);
        option.textContent = category.name;
        categorySelect.appendChild(option);
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "store-tab";
        tab.dataset.category = String(category.id);
        tab.textContent = category.name;
        tab.onclick = () => { categorySelect.value = tab.dataset.category; renderStore(); };
        tabs.appendChild(tab);
    }
    function renderStore() {
        const categoryId = Number(categorySelect.value || 1);
        const available = config.items.filter(def =>
            def.type === "b" && def.in_store === "1" &&
            Number(def.min_level || 1) <= Number(map.level || 1) &&
            Number(def.category_id) === categoryId &&
            Number(def.expiration || 0) === 0
        ).sort((a, b) => Number(a.display_order || a.id) - Number(b.display_order || b.id));
        storeItems.replaceChildren();
        for (const def of available) {
            const row = document.createElement("button");
            row.type = "button";
            row.className = "store-item";
            const resource = ({ w: "Wood", s: "Stone", g: "Coins", f: "Food", c: "Cash" })[def.cost_type] || "Resources";
            const icon = ({ w: "ico_wood", s: "ico_stone", g: "ico_gold", f: "ico_food", c: "ico_cash" })[def.cost_type];
            const thumb = document.createElement("img");
            thumb.className = "thumb";
            thumb.alt = "";
            thumb.loading = "lazy";
            thumb.src = thumbUrl(def);
            thumb.onerror = () => { thumb.style.visibility = "hidden"; };
            const name = document.createElement("span");
            name.className = "name";
            name.textContent = def.name;
            const cost = document.createElement("span");
            cost.className = "cost";
            if (icon) {
                const img = document.createElement("img");
                img.src = `assets/ui/${icon}.png`;
                img.alt = resource;
                cost.appendChild(img);
            }
            const amount = document.createElement("b");
            amount.textContent = Number(def.cost || 0).toLocaleString();
            cost.appendChild(amount);
            const lvl = document.createElement("span");
            lvl.className = "lvl";
            lvl.textContent = `Level ${Number(def.min_level || 1)}`;
            row.title = `${def.name} · ${amount.textContent} ${resource}`;
            row.append(thumb, name, cost, lvl);
            row.disabled = Number(def.cost || 0) > (def.cost_type === "w" ? Number(map.wood) : def.cost_type === "s" ? Number(map.stone) : def.cost_type === "g" ? Number(map.coins) : def.cost_type === "f" ? Number(map.food) : Number(info.playerInfo.cash));
            row.onclick = () => {
                buildChoice = def;
                interactionMode = "inspect";
                movingItem = null;
                store.hidden = true;
                setModeButtons();
                setStatus(`Placing ${def.name}: tap an empty tile.`);
            };
            storeItems.appendChild(row);
        }
        if (!available.length) {
            const empty = document.createElement("p");
            empty.className = "store-empty";
            empty.textContent = "No buildings available in this category at your level.";
            storeItems.appendChild(empty);
        }
        for (const tab of tabs.children) tab.classList.toggle("on", tab.dataset.category === categorySelect.value);
    }
    function setModeButtons() {
        moveBtn.classList.toggle("on", interactionMode === "move");
        workersBtn.classList.toggle("on", interactionMode === "workers");
        collectBtn.classList.toggle("on", interactionMode === "collect");
        buildBtn.classList.toggle("on", store.hidden === false || !!buildChoice);
        pointerBtn.classList.toggle("on", interactionMode === "move" || interactionMode === "collect");
    }
    buildBtn.onclick = () => {
        buildChoice = null;
        movingItem = null;
        interactionMode = "inspect";
        store.hidden = !store.hidden;
        if (!store.hidden) {
            if (!categorySelect.value && categorySelect.options.length) categorySelect.value = categorySelect.options[0].value;
            renderStore();
        }
        setModeButtons();
    };
    moveBtn.onclick = () => {
        buildChoice = null;
        store.hidden = true;
        if (movingItem) movingItem.node.alpha = 1;
        movingItem = null;
        selectedWorker = null;
        interactionMode = interactionMode === "move" ? "inspect" : "move";
        setModeButtons();
        setStatus(interactionMode === "move" ? "Tap a unit or building, then tap an empty destination tile." : "");
    };
    workersBtn.onclick = () => {
        buildChoice = null;
        store.hidden = true;
        movingItem = null;
        selectedWorker = null;
        interactionMode = interactionMode === "workers" ? "inspect" : "workers";
        setModeButtons();
        setStatus(interactionMode === "workers" ? "Tap the Town Hall to train a Villager, or select a Villager to assign it." : "");
    };
    collectBtn.onclick = () => {
        buildChoice = null;
        movingItem = null;
        selectedWorker = null;
        store.hidden = true;
        interactionMode = interactionMode === "collect" ? "inspect" : "collect";
        setModeButtons();
        setStatus(interactionMode === "collect" ? "Tap a resource building to collect." : "");
    };
    categorySelect.onchange = renderStore;
    store.querySelector("#store-close").onclick = () => { store.hidden = true; buildChoice = null; setModeButtons(); };

    // Screen direction -> [sprite facing, mirrored]. Unit sheets only draw facings
    // 1 (up), 2 (up-right), 3 (right), 4 (down-right) and 5 (down); the left-hand
    // directions are the right-hand ones flipped horizontally.
    const FACING_BY_SECTOR = {
        0: [3, false], 1: [4, false], 2: [5, false], 3: [4, true],
        4: [3, true], "-4": [3, true], "-3": [2, true], "-2": [1, false], "-1": [2, false],
    };
    function facingFor(dx, dy) {
        const sector = Math.round(Math.atan2(dy, dx) / (Math.PI / 4));
        return FACING_BY_SECTOR[sector] || [5, false];
    }

    async function animateUnitMove(item, targetX, targetY) {
        const from = tileCenter(item.x, item.y);
        const to = tileCenter(targetX, targetY);
        const dx = to.x - from.x;
        const dy = to.y - from.y;
        const dist = Math.hypot(dx, dy);
        const node = item.node;
        const startZ = node.zIndex;
        const endZ = (targetX + targetY) * 10 + 7;
        const entry = manifest[item.def.img_name];
        const [facing, mirrored] = dist > 0 ? facingFor(dx, dy) : [UNIT_IDLE_FRAME, false];

        // Units with exported walk cycles play them; others slide in their idle pose.
        const walk = entry?.walk?.[String(facing)];
        let frames = null;
        if (walk && node instanceof PIXI.Sprite) {
            const loaded = await Promise.all(Array.from({ length: walk.frames }, (_, n) => walkTexture(item.def.img_name, facing, n + 1)));
            if (loaded.every(Boolean)) frames = loaded;
        }
        let ax = 0, ay = 0;
        if (frames) {
            ax = walk.ax; ay = walk.ay;
        } else if (entry && node instanceof PIXI.Sprite) {
            const idle = await frameTexture(item.def.img_name, facing);
            if (idle) {
                node.texture = idle;
                ax = entry.ax ?? entry.w / 2; ay = entry.ay ?? entry.h - 8;
            }
        }
        const sprite = node instanceof PIXI.Sprite && (frames || ax || ay);
        const place = (cx, cy) => {
            if (sprite) {
                node.scale.x = mirrored ? -1 : 1;
                node.x = mirrored ? cx + ax : cx - ax;
                node.y = cy - ay;
            } else {
                // Placeholder containers draw around the tile centre, so move them by the offset.
                node.x = cx - from.x;
                node.y = cy - from.y;
            }
        };

        // Duration comes from the unit's speed stat. UNVERIFIED conversion: the
        // client moves `velocity` * 30 px per second (30 fps client); clamped so a
        // wrong guess is never unusable.
        const velocity = Number(item.def.velocity) || 3;
        const duration = frames || sprite
            ? Math.min(MAX_WALK_MS, Math.max(MIN_WALK_MS, (dist / (velocity * PX_PER_VELOCITY_SECOND)) * 1000))
            : 420;
        const started = performance.now();
        await new Promise(resolve => {
            const tick = now => {
                const progress = Math.min(1, (now - started) / duration);
                const t = frames ? progress : 1 - Math.pow(1 - progress, 3);
                place(from.x + dx * t, from.y + dy * t);
                if (frames) node.texture = frames[Math.floor((now - started) / (1000 / WALK_FPS)) % frames.length];
                node.zIndex = startZ + (endZ - startZ) * t;
                if (progress < 1) requestAnimationFrame(tick);
                else resolve();
            };
            requestAnimationFrame(tick);
        });
        place(to.x, to.y);
        node.zIndex = endZ;
    }

    async function runCommand(message, commands, afterSave = null) {
        busy = true;
        setStatus(message);
        try {
            await api.sendCommands(commands);
            if (afterSave) {
                setStatus("Walking…");
                await afterSave();
            }
            setStatus("Saving changes…");
            await refreshVillage();
            buildChoice = null;
            if (movingItem) movingItem.node.alpha = 1;
            movingItem = null;
            selectedWorker = null;
            setStatus("Saved.");
            // Keep the confirmation brief; do not navigate or reset the camera.
            window.setTimeout(() => {
                if (!busy) setStatus("");
            }, 1400);
        } catch (error) {
            setStatus("Action may have been saved, but the village could not refresh: " + error.message, true);
        } finally {
            busy = false;
        }
    }

    app.renderer.on("resize", applyView);
    window.__se = { app, world, view, placed, centerOn, missing, animateUnitMove, openFriendsPanel, closeBottomPanel }; // handy for debugging in the console

    if (missing) console.info(`${missing} item(s) drawn as placeholders (sprite not exported yet — see tools/export_sprites.py)`);
}

function findFreeTile(x, y, w, h, placed) {
    const occupied = (tx, ty) => placed.some(p =>
        tx < p.x + p.w && tx + 1 > p.x && ty < p.y + p.h && ty + 1 > p.y
    );
    // Search rings around the complete building footprint, not around only
    // its top-left tile. The previous loop could skip the nearest front edge
    // and made the chosen tile depend on the building's dimensions.
    for (let radius = 1; radius <= 8; radius++) {
        const candidates = [];
        for (let tx = x - radius; tx < x + w + radius; tx++) {
            for (let ty = y - radius; ty < y + h + radius; ty++) {
                const dx = tx < x ? x - tx : tx >= x + w ? tx - (x + w - 1) : 0;
                const dy = ty < y ? y - ty : ty >= y + h ? ty - (y + h - 1) : 0;
                if (Math.max(dx, dy) !== radius) continue;
                if (tx < 0 || ty < 0 || tx >= MAP_SIZE || ty >= MAP_SIZE || occupied(tx, ty)) continue;
                const screen = tileTop(tx, ty);
                const centerX = (x + w / 2 - (y + h / 2)) * TILE_W / 2;
                candidates.push({
                    x: tx,
                    y: ty,
                    screenY: screen.y,
                    centered: -Math.abs(screen.x - centerX),
                });
            }
        }
        // In this projection tileTop.y increases toward the bottom of the
        // screen. Prefer the most visible front edge, centered on the hall.
        candidates.sort((a, b) => b.screenY - a.screenY || b.centered - a.centered);
        if (candidates.length) return { x: candidates[0].x, y: candidates[0].y };
    }
    return null;
}
function makeButton(label, id, kind = "pill") {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.className = kind;
    if (kind === "tool") {
        // Icon button with a small caption, like the original tool column.
        const icon = document.createElement("i");
        const caption = document.createElement("span");
        caption.textContent = label;
        button.append(icon, caption);
    } else {
        button.textContent = label;
    }
    button.setAttribute("aria-label", label);
    return button;
}

function drawGround(g) {
    const n = MAP_SIZE;
    const corners = [tileTop(0, 0), tileTop(n, 0), tileTop(n, n), tileTop(0, n)];
    // Keep a plain fallback underneath the textured terrain in case the image cannot load.
    g.poly(corners.flatMap(c => [c.x, c.y])).fill(0x77b24a);
    g.poly(corners.flatMap(c => [c.x, c.y])).stroke({ width: 6, color: 0x3d6b25 });
}

function unitPlaceholder(def, x, y) {
    // Small marker for a unit whose sprite has not been exported (or has no
    // source SWF), instead of a building-sized box.
    const c = new PIXI.Container();
    const t = tileCenter(x, y);
    const g = new PIXI.Graphics();
    g.ellipse(t.x, t.y, 26, 13).fill({ color: 0x000000, alpha: 0.25 });
    g.roundRect(t.x - 14, t.y - 62, 28, 56, 12).fill({ color: 0xc0392b }).stroke({ width: 3, color: 0x2c1c0c });
    g.circle(t.x, t.y - 74, 14).fill({ color: 0xe8b88a }).stroke({ width: 3, color: 0x2c1c0c });
    c.addChild(g);
    const label = new PIXI.Text({ text: def.name, style: { fontSize: 18, fill: 0xffffff, stroke: { color: 0x000000, width: 4 }, fontFamily: "sans-serif" } });
    label.anchor.set(0.5, 1);
    label.position.set(t.x, t.y - 92);
    c.addChild(label);
    return c;
}

function placeholder(def, x, y, w, h, isUnit) {
    if (isUnit) return unitPlaceholder(def, x, y);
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
