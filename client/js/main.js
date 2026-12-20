import * as api from "./api.js";
import { TILE_W, TILE_H, MAP_SIZE, tileTop, tileCenter, worldToTile, footprintAnchor, footprintPolygon } from "./iso.js";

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
    let busy = false;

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
    const terrainLoaded = await addTerrainTexture(world, map.skin);
    // drawGround is only a fallback; leaving it visible would cover the exported terrain.
    ground.visible = !terrainLoaded;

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

    setStatus("Drawing village…");
    await Promise.all(map.items.map(addItem));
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

        for (const resource of ["coins", "wood", "stone", "food"]) {
            const el = document.getElementById("res-" + resource);
            if (el) el.textContent = Number(map[resource] || 0).toLocaleString();
        }
        const name = document.getElementById("hud-name");
        if (name) {
            name.textContent =
                `${info.playerInfo.map_names?.[info.playerInfo.default_map] ?? session.name} · Lv ${map.level}`;
        }
        window.__se = { app, world, view, placed, centerOn, missing, animateUnitMove };
    }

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
        pointers.set(e.pointerId, {
            x: e.clientX, y: e.clientY,
            startX: e.clientX, startY: e.clientY,
            dragging: false,
        });
        dragMoved = false;
        if (pointers.size === 2) pinchDist = pointerDistance();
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
            if (p.dragging) {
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

        if (!hit) return;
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

    const toolbar = document.getElementById("toolbar");
    const buildBtn = makeButton("Build", "btn-build");
    const moveBtn = makeButton("Move", "btn-move");
    const workersBtn = makeButton("Workers", "btn-workers");
    const collectBtn = makeButton("Collect", "btn-collect");
    toolbar.insertBefore(buildBtn, document.getElementById("btn-flash"));
    toolbar.insertBefore(moveBtn, document.getElementById("btn-flash"));
    toolbar.insertBefore(workersBtn, document.getElementById("btn-flash"));
    toolbar.insertBefore(collectBtn, document.getElementById("btn-flash"));

    const store = document.createElement("section");
    store.id = "store-panel";
    store.hidden = true;
    store.innerHTML = '<header><strong>Build</strong><button type="button" id="store-close" aria-label="Close">×</button></header><label for="store-category">Category</label><select id="store-category"></select><div id="store-items"></div><p id="store-hint">Choose a building, then tap an empty tile to place it.</p>';
    document.body.appendChild(store);
    const categorySelect = store.querySelector("#store-category");
    const storeItems = store.querySelector("#store-items");
    const categories = Object.values(config.categories || {}).filter(c => c && c.id && Array.isArray(c.sub));
    for (const category of categories) {
        const option = document.createElement("option");
        option.value = String(category.id);
        option.textContent = category.name;
        categorySelect.appendChild(option);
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
            row.textContent = `${def.name} · ${Number(def.cost || 0).toLocaleString()} ${resource} · Lv ${Number(def.min_level || 1)}`;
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
        if (!available.length) storeItems.textContent = "No buildings available in this category at your level.";
    }
    function setModeButtons() {
        moveBtn.classList.toggle("on", interactionMode === "move");
        workersBtn.classList.toggle("on", interactionMode === "workers");
        collectBtn.classList.toggle("on", interactionMode === "collect");
        buildBtn.classList.toggle("on", store.hidden === false || !!buildChoice);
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
    window.__se = { app, world, view, placed, centerOn, missing, animateUnitMove }; // handy for debugging in the console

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
function makeButton(label, id) {
    const button = document.createElement("button");
    button.type = "button";
    button.id = id;
    button.textContent = label;
    return button;
}

function drawGround(g) {
    const n = MAP_SIZE;
    const corners = [tileTop(0, 0), tileTop(n, 0), tileTop(n, n), tileTop(0, n)];
    // Keep a plain fallback underneath the textured terrain in case the image cannot load.
    g.poly(corners.flatMap(c => [c.x, c.y])).fill(0x77b24a);
    g.poly(corners.flatMap(c => [c.x, c.y])).stroke({ width: 6, color: 0x3d6b25 });
}

async function addTerrainTexture(world, skin = 0) {
    // The all-sprite export includes the original isometric terrain textures.
    // Each is a repeatable 20x20-tile patch, so tile it across the 100x100 map.
    const terrainSprites = ["terreno", "terrenodesierto", "terrenomineral", "terrenohielo", "terrenoselva"];
    const terrainFiles = ["CESPED.jpg", "DESIERTO.jpg", "MINERAL.jpg", "NIEVE.jpg", "SELVA.jpg"];
    const index = Number(skin);
    const spriteName = terrainSprites[index] || terrainSprites[0];
    const fallbackFile = terrainFiles[index] || terrainFiles[0];
    let texture = null;

    try {
        texture = await PIXI.Assets.load(SPRITES + spriteName + "/1.png");
    } catch (error) {
        console.warn("Exported terrain unavailable; trying original terrain texture.", spriteName, error);
        try {
            texture = await PIXI.Assets.load("/default01.static.socialpointgames.com/static/socialempires/assets/images_new/" + fallbackFile);
        } catch (fallbackError) {
            console.warn("Could not load terrain texture; using flat fallback.", fallbackError);
            return false;
        }
    }

    const width = MAP_SIZE * TILE_W;
    const height = MAP_SIZE * TILE_H;
    const tiling = new PIXI.TilingSprite({ texture, width, height });
    tiling.position.set(-width / 2, 0);
    const corners = [tileTop(0, 0), tileTop(MAP_SIZE, 0), tileTop(MAP_SIZE, MAP_SIZE), tileTop(0, MAP_SIZE)];
    const mask = new PIXI.Graphics();
    mask.poly(corners.flatMap(c => [c.x, c.y])).fill(0xffffff);
    world.addChildAt(tiling, 0);
    world.addChild(mask);
    tiling.mask = mask;
    mask.renderable = false;
    return true;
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
