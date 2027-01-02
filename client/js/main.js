import * as api from "./api.js";
import { sfx, initMusic } from "./audio.js";
import { initSettings } from "./settings.js";
import { buildQuestTerrain, createQuest, loadQuest, questIdFromUrl } from "./quest.js";
import { createSurvival, loadSurvival, survivalIdFromUrl } from "./survival.js";
import { attackIdFromUrl, createAttack, loadAttack } from "./attack.js";
import { createCamps } from "./camps.js";
import { createDarts } from "./darts.js";
import { createMissions, setMissionUser, recordMission, recordMissionMax, recordCollect, recordKill } from "./missions.js";
import { TILE_W, TILE_H, MAP_SIZE, tileTop, tileCenter, worldToTile, footprintAnchor, footprintPolygon, footX, footY } from "./iso.js";
import { createCombat } from "./combat.js";
import { findPath, screenSpan, squareTiles } from "./path.js";
import { groupPortraitPosition } from "./group-selection-layout.mjs";
import { createConstructionManager } from "./construction.js";
import { createExchange } from "./exchange.js";
import { createAnimals } from "./animals.js";
import { createGathering, isResource as isGatherable, isVillager } from "./gather.js";
import { isProducer, isFarm, workersOf, productionState, replantCost, durationText, earnings,
    COLLECT_SECONDS, COLLECT_MULTIPLIER, RESOURCE_NAME } from "./produce.js";
import { SKIN_COLORS, buildTerrain, planDecor } from "./terrain.js";
import { createExpand } from "./expand.js";
import { celebrate } from "./levelup.js";
import { openMarket } from "./market.js";
import { openRename } from "./rename.js";
import { createMondayBonus } from "./monday.js";
import { createDailyBonus } from "./daily.js";
import { buryUnit, openGraveyard } from "./graveyard.js";
import { openAltar } from "./altar.js";
import { openWeather } from "./weather.js";
import { openNest } from "./nest.js";
import { createMagic } from "./magic.js";
import { openTemple } from "./temple.js";
import { openRiderAcademy, openDragonTaming, RIDER_IDS } from "./rider.js";
import { buildLimit } from "./limits.js";
import { openWarehouse, stored, capacity } from "./warehouse.js";
import { createCollections, lootKill, lootCollect } from "./collections.js";

const SPRITES = "assets/sprites/";
const UNIT_IDLE_FRAME = 5;
const WALK_FPS = 30;                // the original client ran at 30 fps
const PX_PER_VELOCITY_SECOND = 30;  // IsoUnit.updateMove: `velocity` px per frame at 30 fps
const statusEl = document.getElementById("status");

let bootScreen, bootProgress, bootDetail;
function createBootScreen() {
    if (bootScreen) return;
    bootScreen = document.createElement("div");
    bootScreen.id = "boot-loading";
    Object.assign(bootScreen.style, {
        position: "fixed", inset: "0", zIndex: "10000", display: "flex",
        alignItems: "center", justifyContent: "center", padding: "24px",
        boxSizing: "border-box", background: "radial-gradient(ellipse at center, #83b94a 0%, #477b28 72%, #31551d 100%)",
        color: "#fff5c7", fontFamily: '"Trebuchet MS", Arial, sans-serif',
        textAlign: "center", opacity: "1", transition: "opacity 220ms ease"
    });
    const panel = document.createElement("div");
    Object.assign(panel.style, {
        width: "min(420px, 88vw)", padding: "28px 24px 24px",
        background: "linear-gradient(#8b5728, #583313)", border: "5px solid #3b2008",
        borderRadius: "18px", boxShadow: "inset 0 0 0 3px #d6a94d, 0 12px 35px #17240f99"
    });
    const title = document.createElement("div");
    title.textContent = "SOCIAL EMPIRES";
    Object.assign(title.style, { fontSize: "clamp(23px, 6vw, 34px)", fontWeight: "900", letterSpacing: "1.5px", textShadow: "2px 3px #321b08", marginBottom: "8px" });
    bootDetail = document.createElement("div");
    bootDetail.textContent = "Preparing your empire…";
    Object.assign(bootDetail.style, { fontSize: "14px", minHeight: "22px", opacity: ".95", marginBottom: "16px" });
    const track = document.createElement("div");
    Object.assign(track.style, { height: "18px", borderRadius: "12px", overflow: "hidden", background: "#2c1b0b", border: "2px solid #e8c46d", boxShadow: "inset 0 2px 5px #0008" });
    bootProgress = document.createElement("div");
    Object.assign(bootProgress.style, { width: "3%", height: "100%", borderRadius: "8px", background: "linear-gradient(#f9e77c, #d99a26)", transition: "width 160ms ease" });
    track.appendChild(bootProgress);
    const hint = document.createElement("div");
    hint.textContent = "Loading essential game assets";
    Object.assign(hint.style, { marginTop: "12px", fontSize: "11px", letterSpacing: ".4px", opacity: ".75" });
    panel.append(title, bootDetail, track, hint);
    bootScreen.appendChild(panel);
    document.body.appendChild(bootScreen);
}
function updateBootScreen(percent, detail) {
    createBootScreen();
    bootProgress.style.width = Math.max(3, Math.min(100, percent)) + "%";
    if (detail) bootDetail.textContent = detail;
}
function finishBootScreen() {
    if (!bootScreen) return;
    bootProgress.style.width = "100%";
    bootDetail.textContent = "Empire ready!";
    const screen = bootScreen;
    setTimeout(() => {
        screen.style.opacity = "0";
        setTimeout(() => { screen.remove(); if (bootScreen === screen) bootScreen = null; }, 240);
    }, 180);
}
function failBootScreen(error) {
    createBootScreen();
    bootDetail.textContent = "Could not finish loading: " + (error?.message || "Unknown error");
    bootProgress.style.width = "100%";
    bootProgress.style.background = "linear-gradient(#f7b08b, #b83b25)";
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "RETRY";
    Object.assign(retry.style, {
        marginTop: "18px", padding: "10px 26px", border: "2px solid #f2d27b",
        borderRadius: "9px", background: "linear-gradient(#f5d45f, #bd7a1c)",
        color: "#3b2008", fontWeight: "900", fontSize: "14px", cursor: "pointer"
    });
    retry.onclick = () => window.location.reload();
    bootScreen.querySelector("div").appendChild(retry);
}

let statusTimer = 0;
function setStatus(text, isError = false) {
    statusEl.textContent = text;
    statusEl.className = isError ? "error" : "";
    statusEl.hidden = !text;
    // Hints and errors fade by themselves; only "Loading…" stays until cleared.
    clearTimeout(statusTimer);
    if (text && text !== "Loading…") statusTimer = setTimeout(() => { statusEl.hidden = true; }, isError ? 3500 : 2200);
}

async function main() {
    createBootScreen();
    updateBootScreen(5, "Connecting to your empire…");
    setStatus("Loading…");
    const session = await api.loadSession();
    updateBootScreen(15, "Loading game data…");
    const [config, info, manifest] = await Promise.all([
        api.getGameConfig(),
        api.getPlayerInfo(),
        fetch(SPRITES + "manifest.json").then(r => (r.ok ? r.json() : {})).catch(() => ({})),
    ]);

    updateBootScreen(25, "Preparing the world…");
    const itemDefs = new Map(config.items.map(i => [Number(i.id), i]));
    const questId = questIdFromUrl();
    const attackId = attackIdFromUrl();
    // A quest island or an attacked empire: the same battle screen, with a different map behind it.
    const island = questId ? await loadQuest(questId, { api, info, itemDefs })
        : attackId ? await loadAttack(attackId, { api, info, itemDefs })
        : survivalIdFromUrl() ? await loadSurvival(survivalIdFromUrl(), { api, info, itemDefs }) : null;
    const questIsland = island && !island.attack;
    if (island) api.setReadOnly(true);
    let quest = null;
    const map = island ? island.map : info.map;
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
        background: questIsland ? 0x2e94e6 : SKIN_COLORS[Number(map.skin) || 0] ?? SKIN_COLORS[0],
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
    const selectRings = new PIXI.Container();   // original ground markers (Peana*MC)
    // Sprite silhouettes sit immediately behind the real objects, so only the
    // expanded alpha edge is visible as the original game's white selection rim.
    const selectionOverlay = new PIXI.Container();   // name label and health bar of the pressed object
    const construction = await createConstructionManager(PIXI, objects, selectionOverlay, world, sfx);
    app.ticker.add(() => construction.update());
    const combatLayer = new PIXI.Container();
    combatLayer.sortableChildren = true;
    world.addChild(ground, ambient, footprints, selectRings, objects, combatLayer, selectionOverlay);

    updateBootScreen(30, questIsland ? "Preparing the quest island…" : "Building the island…");
    if (!questIsland) drawGround(ground);
    else world.addChildAt(await buildQuestTerrain(island.def), 0);
    // The original land blocks plus soft ground variation. Falls back to the flat diamond.
    const terrain = questIsland ? null : await buildTerrain(Number(map.skin) || 0, map.expansions);
    updateBootScreen(40, "Loading buildings and unit sprites…");
    if (terrain) {
        world.addChildAt(terrain.land, 0);
        // The dirt patches and the scattered flowers/stones are no longer drawn (removed on request).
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

    // Big animations are stored scaled down (manifest "res"); loading them at that resolution
    // makes the texture report its full game size.
    function loadFrame(src, res) {
        return PIXI.Assets.load(res ? { src, data: { resolution: res } } : src).catch(() => null);
    }

    function walkTexture(img, facing, frame) {
        const key = `${img}/walk/${facing}/${frame}`;
        if (!textures.has(key)) {
            textures.set(key, loadFrame(`${SPRITES}${img}/walk/${facing}/${frame}.png`, manifest[img]?.walk?.[String(facing)]?.res));
        }
        return textures.get(key);
    }

    function animTexture(img, label, facing, frame) {
        const key = `${img}/anim/${label}/${facing}/${frame}`;
        if (!textures.has(key)) {
            textures.set(key, loadFrame(`${SPRITES}${img}/anim/${label}/${facing}/${frame}.png`, manifest[img]?.anims?.[label]?.[String(facing)]?.res));
        }
        return textures.get(key);
    }

    const placed = []; // { item, def, node }
    // Persist each unit's last facing so a village reload does not reset it to the front pose.
    const UNIT_FACING_KEY = "social-empires-unit-facing-v1";
    let savedUnitFacing = {};
    try { savedUnitFacing = JSON.parse(localStorage.getItem(UNIT_FACING_KEY) || "{}") || {}; } catch { savedUnitFacing = {}; }
    const unitFacingId = (id, x, y) => `${townId}:${Number(id)}:${Number(x)},${Number(y)}`;
    const unitFacing = new Map(Object.entries(savedUnitFacing).filter(([key]) => key.startsWith(townId + ":")));
    function rememberUnitFacing(id, x, y, facing) {
        const key = unitFacingId(id, x, y);
        unitFacing.set(key, facing);
        savedUnitFacing[key] = facing;
        try { localStorage.setItem(UNIT_FACING_KEY, JSON.stringify(savedUnitFacing)); } catch { /* storage may be unavailable */ }
    }
    function forgetUnitFacing(id, x, y) {
        const key = unitFacingId(id, x, y);
        unitFacing.delete(key);
        delete savedUnitFacing[key];
        try { localStorage.setItem(UNIT_FACING_KEY, JSON.stringify(savedUnitFacing)); } catch { /* storage may be unavailable */ }
    }
    // Persist sub-tile unit offsets locally; the server continues storing integer tile anchors.
    const UNIT_OFFSET_KEY = "social-empires-unit-subtile-offsets-v1";
    let unitOffsets = {};
    try { unitOffsets = JSON.parse(localStorage.getItem(UNIT_OFFSET_KEY) || "{}") || {}; } catch { unitOffsets = {}; }
    const unitOffsetId = (id, x, y) => `${townId}:${Number(id)}:${Number(x)},${Number(y)}`;
    const clampSubTile = n => Math.max(-0.49, Math.min(0.49, Number(n) || 0));
    function readUnitOffset(id, x, y) {
        const value = unitOffsets[unitOffsetId(id, x, y)] || {};
        return { x: clampSubTile(value.x), y: clampSubTile(value.y) };
    }
    function writeUnitOffset(id, fromX, fromY, toX, toY, offsetX, offsetY) {
        delete unitOffsets[unitOffsetId(id, fromX, fromY)];
        const x = clampSubTile(offsetX), y = clampSubTile(offsetY);
        const key = unitOffsetId(id, toX, toY);
        if (Math.abs(x) < 0.0001 && Math.abs(y) < 0.0001) delete unitOffsets[key];
        else unitOffsets[key] = { x, y };
        try { localStorage.setItem(UNIT_OFFSET_KEY, JSON.stringify(unitOffsets)); } catch { /* storage may be unavailable */ }
    }
    function tileTargetAt(wx, wy) {
        const point = worldToTile(wx, wy);
        const x = Math.round(point.x), y = Math.round(point.y);
        return { x, y, offsetX: clampSubTile(point.x - x), offsetY: clampSubTile(point.y - y) };
    }
    let missing = 0;

    async function addItem(item) {
        const def = itemDefs.get(Number(item[0]));
        if (!def) return;
        const [, x, y, orientation] = item;
        const isUnit = def.type === "u";
        const w = isUnit ? 1 : Number(def.width) || 1;
        const h = isUnit ? 1 : Number(def.height) || 1;
        const entry = manifest[def.img_name];
        const subTile = isUnit ? readUnitOffset(item[0], x, y) : { x: 0, y: 0 };
        const fx = x - w + 1, fy = y - h + 1;   // first tile of the footprint (see iso.js)
        let node;

        if (entry) {
            const frames = entry.frames;
            // Buildings use frame 2 as the mirrored version. Unit sheets are laid out as
            // animation * 5 + facing (facing 1 = back ... 5 = front), so frame 5 is the
            // idle animation facing the camera.
            const kept = isUnit ? unitFacing.get(unitFacingId(item[0], x, y)) : null;
            const frame = isUnit ? Math.min(kept ? kept[0] : UNIT_IDLE_FRAME, frames) : Math.min((Number(orientation) || 0) % Math.max(Number(def.max_frame) || 2, 1) + 1, frames);
            const restWalk = isUnit ? entry.walk?.[String(kept ? kept[0] : UNIT_IDLE_FRAME)] : null;
            const restTex = restWalk?.rest ? await walkTexture(def.img_name, kept ? kept[0] : UNIT_IDLE_FRAME, restWalk.rest) : null;
            const tex = restTex || await frameTexture(def.img_name, frame);
            if (tex) {
                node = new PIXI.Sprite(tex);
                if (isUnit && restTex) {
                    const c = tileCenter(x + subTile.x, y + subTile.y);
                    node.position.set(c.x - restWalk.ax, c.y - restWalk.ay);
                    if (kept?.[1]) { node.scale.x = -1; node.x = c.x + restWalk.ax; }
                } else if (isUnit) {
                    const c = tileCenter(x + subTile.x, y + subTile.y);
                    // Each directional idle frame can have a different visible-content
                    // origin in the original SWF. Use that frame's exported registration
                    // point instead of reusing frame 1's anchor.
                    const origin = entry.frameOrigins?.[String(frame)] || entry;
                    const ax = origin.ax ?? entry.ax ?? entry.w / 2;
                    const ay = origin.ay ?? entry.ay ?? entry.h - 8;
                    node.position.set(c.x - ax, c.y - ay);
                    if (kept?.[1]) { node.scale.x = -1; node.x = c.x + ax; }   // mirrored facings are drawn flipped
                } else {
                    const a = footprintAnchor(fx, fy, w, h);
                    node.position.set(a.left, a.bottom - entry.h);
                }
            }
        }
        if (!node) {
            node = placeholder(def, fx, fy, w, h, isUnit, subTile.x, subTile.y);
            missing++;
        }
        node.zIndex = (fx + fy) * 10 + (isUnit ? w + h + 5 : w + h);
        objects.addChild(node);
        const camp = (map.h5Camp || []).some(([id, cx, cy]) => id === Number(item[0]) && cx === x && cy === y);
        const shown = { item, def, node, x, y, w, h, offsetX: subTile.x, offsetY: subTile.y, camp,
            foe: island?.foes.has(item), mine: island?.mine.has(item), relic: island?.relic === item };
        placed.push(shown);
        construction.attach(shown);   // still being built when the map was redrawn

        const poly = footprintPolygon(fx, fy, w, h);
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
            for (let dx = 0; dx < p.w; dx++) for (let dy = 0; dy < p.h; dy++) taken.add((footX(p) + dx) + "," + (footY(p) + dy));
        }
        for (const d of decor) d.node.visible = !taken.has(d.x + "," + d.y);
    }

    setStatus("Drawing village…");
    let bootItemsDone = 0;
    const bootItemsTotal = Math.max(1, map.items.length);
    await Promise.all(map.items.map(async item => {
        await addItem(item);
        bootItemsDone++;
        updateBootScreen(40 + (50 * bootItemsDone / bootItemsTotal),
            "Loading empire sprites… " + bootItemsDone + " / " + map.items.length);
    }));
    updateBootScreen(93, "Starting unit systems…");
    updateAmbient();
    setStatus("");
    // Summoned helpers (spells, doubles) fight until their time is up; they are never saved.
    async function summon(unit, x, y, life, seconds, foe = false) {
        const def = itemDefs.get(unit);
        if (!def) return;
        const item = [unit, ...freeTile(x, y), 0, 0, 0];
        island?.mine.add(item);
        map.items.push(item);
        await addItem(item);
        const p = placed.find(q => q.item === item);
        if (!p) return;
        p.def = { ...def, life };
        p.mine = !(p.foe = foe);         // on your side whatever its race, unless an enemy called it
        p.summoned = true;
        combat.add(p);
        const gone = () => {
            const i = map.items.indexOf(item);
            if (i >= 0) map.items.splice(i, 1);
            if (placed.includes(p)) { if (selection.includes(p)) setSelection(selection.filter(u => u !== p)); removeEntry(p); }
        };
        if (seconds) setTimeout(gone, seconds * 1000);
        return p;
    }
    const combat = createCombat({
        PIXI, placed, manifest, layer: combatLayer, mapSize: MAP_SIZE,
        playerRace: map.race || "h", pxPerVelocity: PX_PER_VELOCITY_SECOND, summon,
        findPath: (p, x, y, tx, ty) => findPath(placed, MAP_SIZE, p, x, y, tx, ty),
        walkTexture, animTexture, frameTexture, facingFor,
        getFacing: p => unitFacing.get(unitFacingId(p.item[0], p.x, p.y)) || null,
        isSelected: p => selection.includes(p),
        onMoved: () => {},   // selection markers follow by themselves (syncSelectionOutline)
        onHeal: () => recordMission("healed"),
        // Your finished buildings only: not quest scenery, not a site still being built.
        canGuard: p => (!island || p.mine) && !construction.remaining(p),
        building: p => construction.remaining(p),
        garrison: p => Number(p.def.id) === 469 && Array.isArray(p.item[6]) ? p.item[6].length : 0,
        onHealth: p => {
            if (selectedPanelItem === p) showBottomPanel(p);
            else if (groupShown()) for (const card of bottomPanelContent.children) if (card.unit === p) updateCardHealth(card);
        },
        // Quest.elementKilled: an enemy the Monk wins over counts as beaten.
        onConvert: (p, wasFoe) => { if (wasFoe) quest?.onDeath({ def: p.def, item: p.item, foe: true }); },
        onStrike: ranged => sfx(ranged ? "archer" : "sword"),
        onDeath: p => {
            quest?.onDeath(p);
            if (p.foe || p.camp) {
                recordKill(p.def, p.def.type !== "u");
                lootKill(p.def, p, { assault: !!island?.attack, race: map.race || "h" });
            }
            // Camp soldiers stay dead: the save drops them, like the original's "kill" command.
            if (p.camp) {
                const i = map.items.indexOf(p.item);
                if (i >= 0) map.items.splice(i, 1);
                api.sendCommands([["kill", p.x, p.y, Number(p.item[0]), townId, "u"]])
                    .catch(error => setStatus("Could not save: " + error.message, true));
            } else if (!island && !p.foe && !p.summoned && p.def.type === "u" && !combat.isEnemy(p)) {
                // Your own units die for good: heroes and soldiers go to their graveyards.
                const i = map.items.indexOf(p.item), id = Number(p.item[0]);
                if (i >= 0) map.items.splice(i, 1);
                buryUnit(config, info, id);
                api.sendCommands([["kill", p.x, p.y, id, townId, "u", "own"]])
                    .catch(error => setStatus("Could not save: " + error.message, true));
            }
            sfx(/mujer|woman|female/i.test(p.def.img_name) ? "die_woman" : "die_man");
            gathering.cancel([p]);
            if (selection.includes(p)) setSelection(selection.filter(u => u !== p));
            if (selectedPanelItem === p) closeBottomPanel();
        },
    });
    combat.attach();
    const magic = createMagic({
        PIXI, app, world, layer: combatLayer, config, info, map, townId, placed, combat, updateHud, setStatus, sfx,
        send: commands => island ? api.sendAlways(commands) : api.sendCommands(commands),
        summon,
    });
    app.ticker.add(t => { if (!quest?.paused()) combat.update(t.deltaMS); quest?.update(t.deltaMS); });   // the battle waits for Start Battle

    // ---- Enemy camps (camps.js) -------------------------------------------------
    const campTimer = document.getElementById("camp-timer");
    let campFocus = null;
    campTimer.onclick = () => { if (campFocus) focusOn(campFocus); };
    const focusOn = p => { const c = tileCenter(p.x, p.y); centerOn(c.x, c.y); };
    setMissionUser(session.name);
    if (!island) createMissions({
        config, itemDefs, info, map, townId, placed, sfx,
        setStatus: (text, isError) => setStatus(text, isError),
        updateHud: () => updateHud(),
        population: () => population().used,
    }).catch(error => console.warn("Missions unavailable", error));
    createCollections({
        info, map, itemDefs, sfx, quest: !!questIsland,
        send: commands => island ? api.sendAlways(commands) : api.sendCommands(commands),
        screenPoint: p => { const c = tileCenter(p.x, p.y); return { x: view.x + c.x * view.scale, y: view.y + c.y * view.scale }; },
        thumb: def => def ? THUMBS + encodeURIComponent(def.img_name) + ".jpg" : "",
        hasStored: id => !!darts?.stored().some(d => Number(d.id) === id),
        afterReward: async () => { if (!island) { await refreshVillage(); updateHud(); } },
        setStatus: (text, isError) => setStatus(text, isError),
    }).catch(error => console.warn("Collections unavailable", error));
    // Buying land: FOR SALE signs on the blocks around the village (home only).
    const expand = island || !terrain ? null : createExpand({
        map, info, config, townId, terrain, sfx, layer: world.addChild(new PIXI.Container()),
        runCommand: (message, commands) => runCommand(message, commands),
        updateHud: () => updateHud(),
        setStatus: (text, isError) => setStatus(text, isError),
    });
    // The daily bonus opens by itself on the day's first visit; the sack opens it too.
    if (!island) {
        const daily = createDailyBonus({
            config, info, map, itemDefs, townId, sfx,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            updateHud: () => updateHud(), setStatus: (text, isError) => setStatus(text, isError),
        });
        document.getElementById("daily-reward").onclick = () => daily.open();
        const monday = createMondayBonus({
            config, info, map, itemDefs, sfx,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            updateHud: () => updateHud(), setStatus: (text, isError) => setStatus(text, isError),
        });
        // On Mondays it opens by itself, after the daily bonus window has been closed.
        if (monday.ready()) {
            const wait = setInterval(() => {
                if (document.querySelector("#bonus-box, #camp-alert:not([hidden])")) return;
                clearInterval(wait);
                monday.open();
            }, 2500);
        }
        if (daily.ready()) setTimeout(daily.open, 1500);
    }
    // Tap the empire name to rename it (home village only).
    if (!island) document.getElementById("hud-name").onclick = () => openRename({
        current: document.getElementById("hud-name").textContent,
        save: name => {
            (info.playerInfo.map_names ||= [])[townId] = name;
            document.getElementById("hud-name").textContent = name;
            recordMission("renamed");
            api.sendCommands([["name_map", townId, name]]).catch(error => setStatus("Name not saved: " + error.message, true));
        },
    });
    // Daily darts and the storage its prizes go to (home village only).
    const darts = island ? null : createDarts({
        config, itemDefs, info, townId, sfx,
        setStatus: (text, isError) => setStatus(text, isError),
        updateHud: () => updateHud(),
        place: def => placeFromStorage(def),
    });
    const camps = createCamps({
        captured: ids => ids.forEach(id => recordMission("captured", "s" + Number(itemDefs.get(Number(id))?.subcat_functional))),
        trollsDefeated: () => recordMission("trollsDefeated"),
        map, itemDefs, placed, townId, sfx,
        setStatus: (text, isError) => setStatus(text, isError),
        run: (message, commands) => runCommand(message, commands),
        confirm: (message, yes) => confirmBox(message, yes),
        isBusy: () => busy || !!movingItem || !!buildChoice,
        isResource: isGatherable,
        hasSprite: def => !!manifest[def.img_name],
        freeTile: prize => {   // spots for freed units, one after another
            const taken = prize.freed || (prize.freed = []);
            const t = findFreeTile(prize.x, prize.y, prize.w, prize.h, placed.concat(taken)) || { x: prize.x, y: prize.y };
            taken.push({ x: t.x, y: t.y, w: 1, h: 1 });
            return [t.x, t.y];
        },
        hud: (text, prize) => { campTimer.textContent = text; campTimer.hidden = !text; campFocus = prize; },
        announce: prize => {   // the original's "enemy camp" alert picture
            const box = document.getElementById("camp-alert");
            box.hidden = false;
            box.querySelector("button").onclick = () => { box.hidden = true; focusOn(prize); };
        },
    });
    if (!island) app.ticker.add(t => camps.update(t.deltaMS));
    app.ticker.add(() => syncSelectionOutline());

    // ---- Villager harvesting (gather.js) ---------------------------------------
    function removeEntry(entry) {
        const i = placed.indexOf(entry);
        if (i >= 0) placed.splice(i, 1);
        const m = map.items.indexOf(entry.item);
        if (m >= 0) map.items.splice(m, 1);
        if (selectedPanelItem === entry) closeBottomPanel();
        entry.node.destroy({ children: true });
        footprints.clear();
        for (const p of placed) footprints.poly(footprintPolygon(footX(p), footY(p), p.w, p.h)).stroke({ width: 2, color: 0xffffff, alpha: 0.55 });
        combat.refreshObstacles();
    }
    function addEntry(item) {
        map.items.push(item);
        return addItem(item).then(() => combat.refreshObstacles());
    }
    function poseAt(p, texture, ax, ay, mirrored) {
        if (!(p.node instanceof PIXI.Sprite) || p.node.destroyed || !texture) return;
        const at = unitPos(p), c = tileCenter(at.x, at.y);
        p.node.texture = texture;
        p.node.scale.x = mirrored ? -1 : 1;
        p.node.x = mirrored ? c.x + ax : c.x - ax;
        p.node.y = c.y - ay;
    }
    const facingOf = p => unitFacing.get(unitFacingId(p.item[0], p.x, p.y)) || [UNIT_IDLE_FRAME, false];
    const swingFrames = new Map();   // "img/label/facing" -> textures (null while loading)
    function swing(p, label, frame) {
        const [facing, mirrored] = facingOf(p);
        const meta = manifest[p.def.img_name]?.anims?.[label]?.[String(facing)];
        if (!meta) return;
        const key = `${p.def.img_name}/${label}/${facing}`;
        if (!swingFrames.has(key)) {
            swingFrames.set(key, null);
            Promise.all(Array.from({ length: meta.frames }, (_, n) => animTexture(p.def.img_name, label, facing, n + 1)))
                .then(list => { if (list.every(Boolean)) swingFrames.set(key, list); });
        }
        const list = swingFrames.get(key);
        if (!list) return;
        poseAt(p, list[frame % list.length], meta.ax, meta.ay, mirrored);
        const cycle = Math.floor(frame / list.length);   // one chop or pick blow per swing
        if (p.swingCycle !== cycle) { p.swingCycle = cycle; sfx(label === "ATAQUE" ? "lumber" : "stone"); }
    }
    async function showRest(p) {
        const [facing, mirrored] = facingOf(p);
        const walk = manifest[p.def.img_name]?.walk?.[String(facing)];
        if (!walk?.rest) return;
        const texture = await walkTexture(p.def.img_name, facing, walk.rest);
        if (!p.moving) poseAt(p, texture, walk.ax, walk.ay, mirrored);
    }
    const gathering = createGathering({
        PIXI, placed, manifest, itemDefs, map, townId, objects, layer: combatLayer,
        removeEntry, addEntry, updateHud: () => updateHud(), swing, showRest,
        walk: (p, x, y) => animateUnitMove(p, x, y),
        canWalk: (p, x, y) => !!routeFor(p, x, y),
        face: (p, target) => {
            const a = unitPos(p), from = tileCenter(a.x, a.y), to = tileCenter(target.x, target.y);
            rememberUnitFacing(p.item[0], p.x, p.y, facingFor(to.x - from.x, to.y - from.y));
        },
        send: commands => api.sendCommands(commands).catch(error => setStatus("Could not save: " + error.message, true)),
    });
    app.ticker.add(t => gathering.update(t.deltaMS));
    const bank = createExchange({
        exchange: (cash, gold) => {
            if (Number(info.playerInfo.cash) < cash) return false;
            info.playerInfo.cash = Number(info.playerInfo.cash) - cash;
            map.coins = Number(map.coins) + gold;
            updateHud();
            sfx("collect");
            (island ? api.sendAlways : api.sendCommands).call(api, [["exchange_cash_new", townId]])
                .catch(error => setStatus("Could not save: " + error.message, true));
            return true;
        },
    });
    for (const id of ["hud-addcash", "res-coins"]) document.getElementById(id)?.addEventListener("click", bank.open);
    const animals = island ? null : createAnimals({
        placed, map, itemDefs, townId, pState: info.privateState || {}, addEntry,
        isEnemy: p => combat.isEnemy(p),
        send: commands => api.sendCommands(commands).catch(error => setStatus("Could not save: " + error.message, true)),
        freeTileNear: building => freeTileNear(building),
        capture: async (animal, spot, subcat) => {
            const from = { x: animal.x, y: animal.y };
            recordMission("captured", "s" + subcat);
            sfx("collect");
            api.sendCommands([["move", from.x, from.y, Number(animal.item[0]), spot.x, spot.y, 0, townId, "MouseUsed"]])
                .catch(error => setStatus("Could not save: " + error.message, true));
            await animateUnitMove(animal, spot.x, spot.y);
        },
    });
    if (animals) app.ticker.add(t => animals.update(t.deltaMS));

    async function refreshVillage() {
        // Pull the authoritative saved map after a command, then redraw only
        // the village layer. Keep the Pixi app, camera, toolbar and page alive.
        // Nothing may be harvested while the saved map is in flight, or the older copy would undo it.
        gathering.setPaused(true);
        let fresh;
        try {
            await api.settled();
            fresh = await api.getPlayerInfo();
        } catch (error) {
            gathering.setPaused(false);
            throw error;
        }
        if (!fresh?.map || !Array.isArray(fresh.map.items)) {
            gathering.setPaused(false);
            throw new Error("The server returned an invalid village state.");
        }
        Object.assign(map, fresh.map);
        if (fresh.playerInfo) info.playerInfo = fresh.playerInfo;

        const combatSnapshot = combat.snapshot();
        const kept = selection.map(u => ({ id: Number(u.item[0]), x: u.x, y: u.y }));
        construction.detach();
        for (const child of objects.removeChildren()) child.destroy({ children: true });
        footprints.clear();
        placed.length = 0;
        missing = 0;
        await Promise.all(map.items.map(addItem));
        combat.attach(combatSnapshot);
        gathering.rebind();
        gathering.setPaused(false);
        updateAmbient();

        updateHud();
        if (kept.length) setSelection(kept.map(k => placed.find(p => p.def.type === "u" && p.x === k.x && p.y === k.y && Number(p.item[0]) === k.id)).filter(Boolean));
        window.__se = { ...window.__se, combat, app, world, view, placed, centerOn, missing, animateUnitMove, openFriendsPanel, closeBottomPanel };
    }

    const isRefuge = def => Number(def?.subcat_functional) === 1311;   // SUBCATFUNC_BUILDING_REFUGE

    const isFortress = def => Number(def?.id) === 469;     // ID_BUILDING_FORTRESS_1
    const canGarrison = def => Number(def.attack_range) > 1 && Number(def.subcat_functional) !== 81;
    const isWarehouse = def => Number(def?.id) === 1284;   // ID_BUILDING_UNIT_WAREHOUSE

    // ---- HUD ------------------------------------------------------------
    // Units take up housing, including those inside farms, mills, mines and refuges.
    function population() {
        let used = 0, room = 0;
        for (const p of placed) {
            if (p.camp) continue;
            const n = Number(p.def.population) || 0;
            if (p.def.type === "u") used += n; else room += n;
            if (isProducer(p.def) || isRefuge(p.def) || isFortress(p.def)) for (const id of workersOf(p)) used += Number(itemDefs.get(id)?.population) || 0;
        }
        return { used, room };
    }
    // The original refuses to train past the housing limit.
    function hasHousingFor(unitDef) {
        const { used, room } = population();
        if (used + (Number(unitDef.population) || 0) <= room) return true;
        setStatus("Not enough housing. Build more houses to train " + unitDef.name + ".", true);
        return false;
    }
    function updateHud() {
        const levels = config.levels || [];
        // Collecting only adds xp: the level follows from it, as in the original's checkForLevelUp.
        const earned = levels.filter(l => Number(l.exp_required) <= Number(map.xp)).length;
        const level = Math.max(Number(map.level) || 1, island ? 1 : earned);
        map.level = level;
        // Level-up window and reward (home village only).
        if (!island) celebrate({
            level, state: info.privateState || (info.privateState = {}), townId, config, sfx,
            race: map.race || "h", thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            pay: ({ reward_type: kind, reward_amount: amount }) => {
                const key = { g: "coins", w: "wood", s: "stone", f: "food" }[kind];
                if (key) map[key] = Number(map[key]) + Number(amount);
                else if (kind === "c") info.playerInfo.cash = Number(info.playerInfo.cash) + Number(amount);
                setTimeout(updateHud);
            },
        }).catch(error => console.warn("Level reward not saved", error));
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
        document.getElementById("hud-xp-fill").style.width = (pct * 174).toFixed(1) + "px";   // the original mask is 174px wide
        document.getElementById("hud-xp-text").textContent = to ? `${xp.toLocaleString()} / ${to.toLocaleString()}` : xp.toLocaleString();
        const amounts = { coins: map.coins, wood: map.wood, stone: map.stone, food: map.food, cash: info.playerInfo.cash };
        for (const [name, value] of Object.entries(amounts)) {
            const el = document.getElementById("res-" + name);
            if (el) el.textContent = (Number(value) || 0).toLocaleString();
        }
        // Population: what the units take up against the housing the buildings give (def.population).
        // Unverified against the original rules (construction state and unit_capacity are ignored).
        const { used, room } = population();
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
        recordMission("zoom");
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
        const t = tileTop(footX(hall) + hall.w / 2, footY(hall) + hall.h / 2);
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
            if (under) press(under);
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
                unpress();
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
            if (w > 3 && h > 3) recordMission("selectionTool");
            if (w > 3 && h > 3) selectInRect(p.startX, p.startY, e.clientX, e.clientY);
            squareMode = false;
            syncSquare();
        }
        unpress();
        hideSelectRect();
        selectDrag = false;
        pointers.delete(e.pointerId); pinchDist = 0;
    };
    canvas.addEventListener("pointerup", release);
    canvas.addEventListener("pointercancel", release);

    // ---- Unit selection (original behaviour) ----------------------------------
    const MAX_SELECTED = 30; // the original's Config.MAX_SELECTED_OBJECTS was 20; 30 was asked for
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
    // Where a unit really is: combat moves units continuously, the saved tile is only its home.
    const unitPos = u => u.c ? { x: u.c.fx, y: u.c.fy } : u.vis ? u.vis : { x: u.x + (u.offsetX || 0), y: u.y + (u.offsetY || 0) };
    // Original behaviour (IsoInteractiveElement): a ground marker stays under whatever is selected;
    // the white glow, name and health bar show only while the object is being pressed.
    let highlightedItem = null, pressedItem = null, pressedAt = 0;
    const PRESS_MIN_MS = 250;   // keep a quick tap visible
    const glow = new PIXI.Container();
    // GlowFilter(white, strength 50): the sprite's silhouette in solid white, nudged in 8 directions.
    const toWhite = new PIXI.ColorMatrixFilter();
    toWhite.matrix = [0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 20, -9];   // faint pixels and soft shadows stay clear
    glow.filters = [toWhite];
    const OUTLINE_OFFSETS = [[-2,0],[2,0],[0,-2],[0,2],[-1.5,-1.5],[1.5,-1.5],[-1.5,1.5],[1.5,1.5]];
    const copies = OUTLINE_OFFSETS.map(() => glow.addChild(new PIXI.Sprite()));
    const label = new PIXI.Text({ text: "", style: {
        fontFamily: "SE Rounded, sans-serif", fontSize: 16, fill: 0x252525, stroke: { color: 0xffffff, width: 3, join: "round" } } });
    label.anchor.set(0.5);
    const bar = new PIXI.Graphics();
    selectionOverlay.addChild(bar, label);
    const markerTextures = new Map();
    function markerTexture(name) {
        if (!markerTextures.has(name)) {
            markerTextures.set(name, null);
            PIXI.Assets.load("assets/ui/markers/" + name + ".png").then(tex => { markerTextures.set(name, tex); drawRings(); });
        }
        return markerTextures.get(name);
    }
    const gone = p => !p || p.c?.dead || p.node.destroyed;
    function footCentre(p) {
        if (p.def.type === "u") { const up = unitPos(p); return tileCenter(up.x, up.y); }
        return tileTop(footX(p) + p.w / 2, footY(p) + p.h / 2);
    }
    function drawRings() {
        for (const child of selectRings.removeChildren()) child.destroy();
        for (const p of new Set([...selection, highlightedItem])) {
            if (gone(p)) continue;
            const enemy = p.camp || (p.def.type === "u" && combat.isEnemy(p));
            const owner = enemy ? "enemy" : isGatherable(p.def) ? "neutral" : "self";
            const tex = markerTexture(p.def.type === "u" ? "unit_" + owner : "b" + Math.min(6, p.w) + "_" + owner);
            if (!tex) continue;
            const mark = selectRings.addChild(new PIXI.Sprite(tex));
            const c = footCentre(p);
            mark.anchor.set(0.5); mark.scale.set(0.5); mark.position.set(c.x, c.y);
            mark.item = p;
        }
        syncSelectionOutline();
    }
    // Runs every frame: markers and the glow follow walking units.
    function syncSelectionOutline() {
        for (const mark of selectRings.children) {
            if (gone(mark.item)) { mark.visible = false; continue; }
            const c = footCentre(mark.item);
            mark.position.set(c.x, c.y);
        }
        bar.clear();
        const p = pressedItem;
        if (gone(p) || !(p.node instanceof PIXI.Sprite)) { glow.removeFromParent(); label.visible = false; }
        else {
            const node = p.node;
            if (glow.parent !== objects) objects.addChild(glow);
            glow.zIndex = node.zIndex - 0.01;
            copies.forEach((copy, i) => {
                copy.texture = node.texture;
                copy.scale.copyFrom(node.scale);
                copy.position.set(node.x + OUTLINE_OFFSETS[i][0], node.y + OUTLINE_OFFSETS[i][1]);
            });
            // Name sits 35 px above the feet (units) or the footprint's front corner (buildings).
            const foot = p.def.type === "u" ? footCentre(p) : tileTop(p.x + 1, p.y + 1);
            label.text = p.def.name;
            label.position.set(foot.x, foot.y - 35);
            label.visible = true;
        }
        // Units with a combat state get their bar from combat.js; everything else gets it here.
        for (const q of new Set([...selection, highlightedItem, pressedItem])) {
            if (gone(q) || q.c || !(q.node instanceof PIXI.Sprite)) continue;
            const x = footCentre(q).x - 21, y = q.node.y - 10;
            bar.rect(x - 1, y - 1, 44, 8).fill(0x000000);
            bar.rect(x, y, 42, 6).fill(0x009933);
        }
    }
    function press(p) { pressedItem = p; pressedAt = performance.now(); syncSelectionOutline(); }
    function unpress() {
        const p = pressedItem;
        setTimeout(() => { if (pressedItem === p) { pressedItem = null; syncSelectionOutline(); } },
            Math.max(0, PRESS_MIN_MS - (performance.now() - pressedAt)));
    }
    function setSelection(list) {
        const wasGroup = groupShown();
        selection = list.slice(0, MAX_SELECTED);
        drawRings();
        if (selection.length > 1) {
            showGroupPanel();
            setStatus(selection.length + " units selected. Tap an empty tile to move them.");
        } else if (selection.length === 1) {
            setStatus("");
            if (wasGroup) showBottomPanel(selection[0]);
        } else if (wasGroup) closeBottomPanel();
    }
    // Several units: the original's RecuadroInfo shows their portraits in two rows.
    function groupShown() { return bottomPanel.classList.contains("is-active") && bottomPanel.dataset.state === "group"; }
    function showGroupPanel() {
        selectedPanelItem = null;
        highlightedItem = null;
        panelTick = null;
        bottomPanelState = "group";
        bottomPanel.classList.add("is-active");
        bottomPanel.dataset.state = bottomPanelState;
        bottomPanelArt.removeAttribute("src");
        bottomPanelContent.replaceChildren(...selection.map((unit, i) => {
            const card = document.createElement("button");
            card.type = "button";
            card.className = "gp-card";
            card.title = card.ariaLabel = unit.def.name;
            const portrait = groupPortraitPosition(i);
            card.style.left = portrait.left + "px";
            card.style.top = portrait.top + "px";
            const img = thumbImage(unit.def, "gp-thumb", 0, 0, 38);
            img.style.position = img.style.left = img.style.top = img.style.width = img.style.height = "";
            const bar = document.createElement("span");
            bar.appendChild(document.createElement("i"));
            card.append(img, bar);
            card.unit = unit;
            updateCardHealth(card);
            card.onclick = () => { setSelection([unit]); showBottomPanel(unit); };   // Portrait.clickItem
            return card;
        }));
    }
    function updateCardHealth(card) {
        const max = Number(card.unit.def.life) || 1;
        card.querySelector("i").style.width = Math.max(0, Math.min(1, (card.unit.health ?? max) / max)) * 100 + "%";
    }
    function selectInRect(x1, y1, x2, y2) {
        const l = Math.min(x1, x2), r = Math.max(x1, x2), t = Math.min(y1, y2), b = Math.max(y1, y2);
        const found = placed.filter(p => {
            if (p.def.type !== "u" || combat.isEnemy(p) || !combat.isAlive(p) || animals?.wild(p)) return false;
            const up = unitPos(p), c = tileCenter(up.x, up.y);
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
        const isFree = (x, y) => !placed.some(p => x >= footX(p) && x <= p.x && y >= footY(p) && y <= p.y);
        if (!isFree(tx, ty)) { setStatus("That space is occupied. Choose an empty tile.", true); return; }
        const spots = squareTiles(MAP_SIZE, tx, ty, units.length, isFree);
        const jobs = units.slice(0, spots.length).map((u, i) => ({ u, x: spots[i].x, y: spots[i].y }))
            .filter(j => routeFor(j.u, j.x, j.y));
        if (!jobs.length) { setStatus(NO_PATH, true); return; }
        gathering.cancel(jobs.map(j => j.u));
        if (jobs.length > 1) recordMission("movedUnits");
        await runCommand(jobs.length > 1 ? "Moving " + jobs.length + " units…" : "Moving " + jobs[0].u.def.name + "…",
            jobs.map(j => ["move", j.u.x, j.u.y, Number(j.u.item[0]), j.x, j.y, 0, townId, "MouseUsed"]),
            () => Promise.all(jobs.map(j => animateUnitMove(j.u, j.x, j.y))));
        // Units stay selected (and the panel stays up) until the player deselects them.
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
            const x = Math.round(tile.x), y = Math.round(tile.y);
            const w = Math.max(1, Number(buildChoice.width) || 1);
            const h = Math.max(1, Number(buildChoice.height) || 1);
            if (x - w + 1 < 0 || y - h + 1 < 0 || x >= MAP_SIZE || y >= MAP_SIZE) {
                setStatus("That building would be outside the village.", true);
                return;
            }
            if (expand && ![[x, y], [x - w + 1, y], [x, y - h + 1], [x - w + 1, y - h + 1]].every(([tx, ty]) => expand.owns(tx, ty))) {
                setStatus("You do not own that land yet.", true);
                return;
            }
            if (placed.some(p => x - w + 1 < footX(p) + p.w && x + 1 > footX(p) && y - h + 1 < footY(p) + p.h && y + 1 > footY(p))) {
                setStatus("That space is occupied. Choose an empty area.", true);
                return;
            }
            const built = { id: Number(buildChoice.id), x, y };
            const limit = buildLimit(buildChoice, placed);
            if (limit) { setStatus(limit, true); buildChoice = null; return; }
            if (buildChoice.stored) {
                recordMission("storedPlaced");
                const left = darts.placed(built.id, x, y);
                const name = buildChoice.name;
                if (!left) buildChoice = null;
                await refreshVillage();
                setModeButtons();
                setStatus(left ? `${name} placed. ${left} more in storage.` : `${name} placed.`);
                return;
            }
            await runCommand("Buying " + buildChoice.name + "…", [["buy", built.id, x, y, 0, townId, 0, 1, buildChoice.type]]);
            const entry = placed.find(p => p.def.type === "b" && Number(p.item[0]) === built.id && p.x === x && p.y === y);
            if (entry) construction.start(entry);
            return;
        }

        if (hit?.constructing) {   // nothing to use or move until it is finished
            if (interactionMode === "inspect") showBottomPanel(hit);
            return;
        }

        if (hit?.camp) {   // enemy camp pieces are not yours to move, use or remove
            if (hit.def.type !== "u") { camps.tap(hit); return; }
            if (interactionMode !== "inspect") return;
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
                const target = tileTargetAt(wx, wy);
                const x = target.x, y = target.y;
                const mx = x - movingItem.w + 1, my = y - movingItem.h + 1;
                if (mx < 0 || my < 0 || x >= MAP_SIZE || y >= MAP_SIZE) {
                    setStatus("That destination is outside the village.", true);
                    return;
                }
                if (expand && movingItem.def.type !== "u" && ![[x, y], [mx, y], [x, my], [mx, my]].every(([tx, ty]) => expand.owns(tx, ty))) {
                    setStatus("You do not own that land yet.", true);
                    return;
                }
                if (placed.some(p => p !== movingItem && mx < footX(p) + p.w && x + 1 > footX(p) && my < footY(p) + p.h && y + 1 > footY(p))) {
                    setStatus("That space is occupied. Choose an empty area.", true);
                    return;
                }
                const item = movingItem;
                if (item.def.type === "u" && !routeFor(item, x, y)) { setStatus(NO_PATH, true); return; }
                gathering.cancel([item]);
                item.node.alpha = 1;
                movingItem = null;
                const walkAnimation = item.def.type === "u"
                    ? () => animateUnitMove(item, x, y)
                    : null;
                if (item.def.type !== "u") recordMission("moved", "s" + Number(item.def.subcat_functional));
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
                if (!hasHousingFor(villagerDef)) return;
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
                recordMission("popped", "s" + Number(hit.def.subcat_functional));
                await runCommand("Removing villager from " + hit.def.name + "…", [["pop_unit", hit.x, hit.y, townId, Number(workerId), freeTile.x, freeTile.y, 0]]);
                return;
            }
            setStatus("Tap a Villager to assign it, or tap a staffed resource building to remove a villager.");
            return;
        }

        if (interactionMode === "remove") {
            if (hit) removeItem(hit);
            return;
        }

        if (interactionMode === "collect") {
            if (!hit) return;
            if (Number(hit.def.collect) <= 0) {
                setStatus(hit.def.name + " has no direct resource collection.", true);
                return;
            }
            if (isGatherable(hit.def)) {
                setStatus("Send a Villager to harvest " + hit.def.name + ".", true);
                return;
            }
            if (isProducer(hit.def)) {
                if (stateOf(hit).ready) await collectFrom(hit);
                else setStatus(hit.def.name + " is not ready yet.", true);
                return;
            }
            if (isIncome(hit.def)) {
                if (incomeReady(hit)) await collectIncome(hit);
                else setStatus(hit.def.name + " is ready in " + durationText(incomeLeft(hit)) + ".", true);
                return;
            }
            recordCollect(hit.def);
            if (isGatherable(hit.def) || [82, 218].includes(Number(hit.def.id))) lootCollect(hit.def, hit);
            await runCommand("Collecting from " + hit.def.name + "…", [["collect_new", hit.x, hit.y, townId, Number(hit.item[0]), 0, 1, 0]]);
            return;
        }

        if (squareMode) return;
        if (expand?.tap(wx, wy)) return;
        // Villagers selected + tap a tree, stone or gold = queue it for harvesting.
        if (hit && isGatherable(hit.def) && selection.some(isVillager)) {
            if (!gathering.order(selection, hit)) setStatus("Your villagers' work queue is full.", true);
            return;
        }
        const key = island && quest.markerAt(wx, wy);
        if (key && quest.tap(key)) return;
        if (island && hit && quest.tap(hit)) return;
        // Tapping scenery (tree, stone, gold, decoration) lets go of the selection. Villagers
        // tapping a resource harvest it instead (handled above).
        const scenery = hit && hit.def.type !== "u" && !combat.isEnemy(hit)
            && (isGatherable(hit.def) || Number(hit.def.subcat_functional) === 1011 || island?.neutral.has(hit.item));
        if (scenery && selection.length) {
            setSelection([]); closeBottomPanel(); setStatus("");
            return;
        }
        if (hit && animals?.wild(hit)) { setStatus("Bring one of your units close to capture it."); return; }
        if (hit?.def?.type === "u" || (hit && combat.isEnemy(hit))) {
            // Own units selected + tap an enemy = attack it (original behaviour).
            if (combat.isEnemy(hit)) {
                gathering.cancel(selection);
                const n = selection.length ? combat.orderAttack(selection, hit) : 0;
                if (n) {
                    highlightedItem = hit;
                    drawRings();
                    setStatus(n + (n > 1 ? " units attack " : " unit attacks ") + hit.def.name + ".");
                    return;
                }
                setSelection([]); showBottomPanel(hit); return;
            }
            setSelection([hit]); showBottomPanel(hit); return;
        }
        if (!hit && selection.length) {
            const target = tileTargetAt(wx, wy);
            await moveSelection(target.x, target.y);
            return;
        }
        // Units selected + tap the Sacrifice Altar = they are given up; gold units leave a twentieth of their price.
        if (hit && Number(hit.def.id) === 225 && !hit.camp && !island && selection.length && !construction.remaining(hit)) {
            sacrificeUnits([...selection]); return;
        }
        // Units selected + tap a refuge = they take shelter inside it.
        if (hit && isRefuge(hit.def) && !hit.camp && !island && selection.length) { await sendWorkers([...selection], hit); return; }
        // Units selected + tap the Unit Warehouse = they are stored there.
        if (hit && isWarehouse(hit.def) && !hit.camp && !island && selection.length) { await storeUnits([...selection], hit); return; }
        // Archers and the like selected + tap a Fortress = they man its walls.
        if (hit && isFortress(hit.def) && !hit.camp && !island && selection.length) {
            const archers = selection.filter(p => canGarrison(p.def));
            if (archers.length) { await sendWorkers(archers, hit); return; }
            setStatus("Only ranged units can man the Fortress.", true); return;
        }
        // A rider or a dragon selected + tap Dragon Riding = it goes in.
        if (hit && Number(hit.def.id) === 1346 && !hit.camp && !island && selection.length) {
            const mounts = selection.filter(p => RIDER_IDS.includes(Number(p.def.id)) || config.globals.DRAGONS[p.def.id]);
            if (mounts.length) { await sendWorkers(mounts, hit); return; }
            setStatus("Only Dragon Riders and dragons can go in here.", true); return;
        }
        // Villagers selected + tap a farm, mill or mine = they go in to work.
        if (hit && isProducer(hit.def) && selection.some(isVillager)) { await sendWorkers(selection.filter(isVillager), hit); return; }
        if (!hit) return;   // as in the original, only the mouse-cursor tool menu unselects
        setSelection([]);
        showBottomPanel(hit);
        if (incomeReady(hit)) await collectIncome(hit);
        else if (isProducer(hit.def)) {
            const state = stateOf(hit);
            if (state.ready) await collectFrom(hit);
            else if (state.needsChoice) openWorkTimes(hit);
        }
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
    // Friends strip: the original shows six cards 88 px apart (FriendsWindow.maxFriends / thumbWidth); a slot
    // without a friend is an ADD ALLY card. Hovering scales a card 1.1x and nudges it by (-4, -5.4)
    // (FriendButton.mouseOver); pressing it opens the invite flow, which this client does not have yet.
    // Touch screens have no hover, so a press (or long press) shows the same raised state.
    const allyHost = document.getElementById("friends-panel-content");
    for (let i = 0; i < 6; i++) {
        const card = document.createElement("button");
        card.type = "button";
        card.className = "ally-card";
        card.style.left = (37 + 88 * i) + "px";
        card.setAttribute("aria-label", "Add ally (friends are not available yet)");
        const art = document.createElement("img");
        art.src = "assets/ui/ally_add_card.png";
        art.alt = "";
        art.draggable = false;
        card.appendChild(art);
        const raise = on => card.classList.toggle("hot", on);
        card.addEventListener("pointerenter", () => raise(true));
        card.addEventListener("pointerleave", () => raise(false));
        card.addEventListener("pointerdown", () => raise(true));
        card.addEventListener("pointerup", () => { if (card.matches(":not(:hover)")) raise(false); });
        card.addEventListener("pointercancel", () => raise(false));
        card.addEventListener("contextmenu", e => e.preventDefault());
        card.addEventListener("click", () => setStatus("Inviting allies is not available yet."));
        allyHost.appendChild(card);
    }
    // The selection panel slides over the strip; keep the cards from catching taps underneath it.
    new MutationObserver(() => friendsPanel.classList.toggle("covered", bottomPanel.classList.contains("is-active")))
        .observe(bottomPanel, { attributes: true, attributeFilter: ["class"] });

    function closeBottomPanel() {
        selectedPanelItem = null;
        highlightedItem = null;
        drawRings();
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

    function startMove(hit) {
        if (movingItem) movingItem.node.alpha = 1;
        buildChoice = null; store.hidden = true; selectedWorker = null;
        interactionMode = "move"; movingItem = hit; hit.node.alpha = 0.55;
        setModeButtons(); closeBottomPanel();
        setStatus("Selected " + hit.def.name + ". Tap an empty tile to move it.");
    }

    // ---- Training panel (original EP_SelfBarracksBuilding / EP_NewBarracksMC) ----------------------
    // Art is exported by tools/export_train_panel.py; positions are in style.css (.tp-*).
    const TRAIN = "assets/ui/train/";
    const FOOD_PER_GOLD_INTRAINING = 2;   // original Config
    const clockText = seconds => {
        const two = n => String(n).padStart(2, "0"), h = Math.floor(seconds / 3600);
        return (h > 0 ? h + ":" : "") + two(Math.floor(seconds % 3600 / 60)) + ":" + two(seconds % 60);
    };
    // ---- Rotate, store and upgrade (RecuadroInfo and IsoBuilding.upgrade) ----------------
    // Villagers working or resting inside would be lost with the building.
    function emptyFirst(hit) {
        if (!hit.item[6]?.length) return true;
        setStatus("Remove the villagers from " + hit.def.name + " first.", true);
        return false;
    }
    async function rotateBuilding(hit) {
        const turned = ((Number(hit.item[3]) || 0) + 1) % Math.max(Number(hit.def.max_frame) || 2, 1);
        closeBottomPanel();
        await runCommand("Rotating " + hit.def.name + "…", [["orient", hit.x, hit.y, turned, townId]]);
    }
    async function storeBuilding(hit) {
        if (!emptyFirst(hit)) return;
        const id = Number(hit.item[0]), state = info.privateState || (info.privateState = {});
        const gifts = Array.isArray(state.gifts) ? state.gifts : (state.gifts = []);
        closeBottomPanel();
        while (gifts.length <= id) gifts.push(0);
        gifts[id] += 1;
        await runCommand("Storing " + hit.def.name + "…", [["store_item", hit.x, hit.y, townId, id]]);
        setStatus(hit.def.name + " is in your storage.");
    }
    // The original replaces the building: the old one is sold (5% back) and the next one bought.
    async function upgradeBuilding(hit) {
        const next = itemDefs.get(Number(hit.def.upgrades_to));
        if (!next || !emptyFirst(hit)) return;
        if ((Number(map.level) || 1) < Number(next.min_level)) {
            setStatus(`You need level ${next.min_level} to upgrade to ${next.name}.`, true); return;
        }
        const wallet = { g: map.coins, w: map.wood, s: map.stone, f: map.food, c: info.playerInfo.cash };
        if (Number(wallet[next.cost_type]) < Number(next.cost)) {
            setStatus(`You cannot afford ${next.name}.`, true); return;
        }
        const { x, y } = hit, id = Number(next.id);
        closeBottomPanel();
        await runCommand("Upgrading to " + next.name + "…", [
            ["sell", x, y, Number(hit.item[0]), townId, 0, "UPGR"],
            ["buy", id, x, y, 0, townId, 0, 1, next.type],
        ]);
        const entry = placed.find(p => p.def.type === "b" && Number(p.item[0]) === id && p.x === x && p.y === y);
        if (entry) construction.start(entry);
    }

    // Base.Iso.encontrarTileProximaLibre: the closest free tile around a building.
    function freeTileNear(building) {
        for (let r = 1; r < 8; r++)
            for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
                const x = building.x + dx, y = building.y + dy;
                if (Math.max(Math.abs(dx), Math.abs(dy)) === r && x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE
                    && !placed.some(p => x <= p.x && x > p.x - (p.w || 1) && y <= p.y && y > p.y - (p.h || 1))) return { x, y };
            }
        return null;
    }
    function showAltar(altar) {
        openAltar({
            config, itemDefs, info, map, setStatus,
            buy: (def, price) => {
                const tile = freeTileNear(altar);
                if (!tile) { setStatus("There is no free room next to the altar.", true); return false; }
                info.playerInfo.cash = Number(info.playerInfo.cash) - price;
                updateHud(); sfx("collect");
                runCommand(def.name + " answers your call!", [["buy_cash", Number(def.id), tile.x, tile.y, 0, townId]]);
                return true;
            },
        });
    }
    function showNest(building, kind) {
        openNest(kind, {
            config, itemDefs, info, map, sfx, updateHud, setStatus,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            place: def => {
                const tile = freeTileNear(building);
                if (!tile) { setStatus("There is no free room next to the nest.", true); return false; }
                runCommand(def.name + " has hatched!", [["buy", Number(def.id), tile.x, tile.y, 0, townId, 1, 1, "u"]]);
                return true;
            },
        });
    }

    function showTemple(building) {
        openTemple({
            info, map, townId, itemDefs, sfx, updateHud, setStatus,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            owned: id => placed.find(p => Number(p.item[0]) === id && !p.foe && !p.camp && !p.summoned && !p.c?.dead),
            sacrifice: entry => {
                api.sendCommands([["kill", entry.x, entry.y, Number(entry.item[0]), townId, "u"]])
                    .catch(error => setStatus("Could not save: " + error.message, true));
                if (selection.includes(entry)) setSelection(selection.filter(u => u !== entry));
                removeEntry(entry);
            },
            place: (def, message) => {
                const tile = freeTileNear(building);
                if (!tile) { setStatus("There is no free room next to the temple.", true); return false; }
                runCommand(message, [["buy", Number(def.id), tile.x, tile.y, 0, townId, 1, 1, "u"]]);
                return true;
            },
        });
    }

    function showRiderAcademy(building) {
        openRiderAcademy({
            config, itemDefs, info, map, sfx, updateHud, setStatus,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            place: (def, message) => {
                const tile = freeTileNear(building);
                if (!tile) { setStatus("There is no free room next to the Rider Academy.", true); return false; }
                runCommand(message, [["buy", Number(def.id), tile.x, tile.y, 0, townId, 1, 1, "u"]]);
                return true;
            },
        });
    }

    function showDragonTaming(building) {
        openDragonTaming({
            config, itemDefs, info, map, sfx, updateHud, setStatus,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            inside: () => workersOf(building),
            takeOut: id => removeWorker(building, id),
            // Both go in, the mounted dragon comes out next to the building.
            tame: (rider, dragon, tamed) => {
                const tile = freeTileNear(building);
                if (!tile) { setStatus("There is no free room next to the building.", true); return false; }
                runCommand(tamed.name + " is ready!", [
                    ["pop_unit", building.x, building.y, townId, rider],
                    ["pop_unit", building.x, building.y, townId, dragon],
                    ["buy", Number(tamed.id), tile.x, tile.y, 0, townId, 1, 1, "u"],
                ]);
                return true;
            },
        });
    }

    function showGraveyard(grave, heroes) {
        openGraveyard({
            config, itemDefs, info, map, heroes, townId, sfx, updateHud, setStatus,
            thumb: def => THUMBS + def.img_name + ".jpg",
            canRevive: def => { const limit = buildLimit(def, placed); if (limit) setStatus(limit, true); return !limit && hasHousingFor(def); },
            findTile: () => freeTileNear(grave),
            place: (def, tile, command) => runCommand("Reviving " + def.name + "…", [command]),
            send: commands => api.sendCommands(commands),
        });
    }

    // What the original's building panels share: portrait, name, HP, tools menu and upgrade arrow.
    function panelKit(hit) {
        const def = hit.def, num = v => Number(v) || 0;
        const add = (tag, cls, parent) => {
            const el = document.createElement(tag);
            el.className = cls;
            (parent || bottomPanelContent).appendChild(el);
            return el;
        };
        const art = (name, cls, parent) => {
            const img = add("img", "tp-" + cls, parent);
            img.src = TRAIN + name + ".png"; img.alt = "";
            return img;
        };
        const text = (cls, value, parent) => Object.assign(add("div", "tp-" + cls, parent), { textContent: value });
        const button = (cls, label, onClick, parent) => {
            const b = add("button", "tp-" + cls, parent);
            b.type = "button";
            b.setAttribute("aria-label", label);
            b.title = onClick ? label : label + " (not available yet)";
            if (onClick) b.onclick = onClick; else b.disabled = true;
            return b;
        };

        thumbImage(def, "tp-portrait", 4.5, 31.45, 90);
        art("portrait_frame", "portrait-frame");
        text("name", def.name);
        const maxLife = num(def.life), health = Math.max(0, Math.min(maxLife, num(hit.health ?? maxLife)));
        const hpBar = add("img", "tp-hp-bar"); hpBar.src = PANELS + "hp_bar.png"; hpBar.alt = "";
        const lost = add("div", "tp-hp-lost");
        const lostW = Math.round(82 * (1 - (maxLife ? health / maxLife : 1)));
        lost.style.width = lostW + "px";
        lost.style.left = (93 - lostW) + "px";
        text("hp", `${health}/${maxLife}`);
        const menu = add("div", "tp-menu");
        menu.hidden = true;
        art("menu", "menu-back", menu);
        button("menu-move", "Move", () => startMove(hit), menu);
        const mine = !island && def.type === "b";
        button("menu-rotate", "Rotate", mine ? () => rotateBuilding(hit) : null, menu);
        button("menu-store", "Store", mine && num(def.subcat_functional) !== 135 ? () => storeBuilding(hit) : null, menu);
        text("lbl-move", "MOVE", menu);
        text("lbl-rotate", "ROTATE", menu);
        const tools = button("tools", "Tools", () => {
            menu.hidden = !menu.hidden;
            tools.setAttribute("aria-expanded", String(!menu.hidden));
        });
        tools.setAttribute("aria-expanded", "false");
        if (num(def.upgrades_to) > 0) text("lbl-upgrade", "Upgrade", button("upgrade", "Upgrade", mine ? () => upgradeBuilding(hit) : null));
        return { add, art, text, button };
    }

    function showTrainPanel(hit, unitDef) {
        const def = hit.def, num = v => Number(v) || 0;
        const { add, art, text, button } = panelKit(hit);

        // Cost: the unit's own price, plus twice that in food for soldiers. Villagers only cost their food.
        // Blacksmith (soldiers) and University (siege machines) make training 10% cheaper.
        const kind = num(unitDef.subcat_functional), owns = id => placed.some(p => !p.camp && Number(p.item[0]) === id);
        const discount = ([78, 79, 80].includes(kind) && owns(22)) || (kind === 81 && owns(25)) ? 0.9 : 1;
        const cost = Math.ceil(num(unitDef.cost) * discount - 1e-6), costType = unitDef.cost_type || "f";
        const peasant = String(unitDef.groups || "").includes("worker");
        const food = peasant ? 0 : Math.ceil(cost * FOOD_PER_GOLD_INTRAINING);
        const stock = type => num(type === "w" ? map.wood : type === "s" ? map.stone : type === "g" ? map.coins : type === "c" ? info.playerInfo.cash : map.food);
        const train = async () => {
            if (busy || !hasHousingFor(unitDef)) return;
            const limit = buildLimit(unitDef, placed);
            if (limit) { setStatus(limit, true); return; }
            const short = stock(costType) < cost + (costType === "f" ? food : 0) || stock("f") < food;
            if (short) { setStatus("Not enough resources to train " + unitDef.name + ".", true); return; }
            const free = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
            if (!free) { setStatus("No free tile near this building.", true); return; }
            await runCommand("Training " + unitDef.name + "…", [["buy", Number(unitDef.id), free.x, free.y, 0, townId, 0, discount, unitDef.type, food]]);
        };

        text("unit-name", unitDef.name);
        art("unit_back", "unit-back");
        thumbImage(unitDef, "tp-unit-thumb", 107.5, 33, 64);
        art("unit_frame", "unit-frame");
        button("unit", "Train " + unitDef.name, train);

        const box = button("cost", "Train " + unitDef.name, train);
        if (!peasant) {
            const icon = add("img", "tp-price-icon", box); icon.src = "assets/ui/" + (RESOURCE_ICON[costType] || "ico_gold") + ".png"; icon.alt = "";
            text("price", String(cost), box);
        }
        art("cost_food", "food-icon", box);
        text("food", String(peasant ? cost : food), box);
        art("clock", "clock", box);
        // This game's config has no training times, so units appear at once and the queue stays empty.
        text("time", clockText(num(unitDef.training_time)), box);

        const speedup = button("speedup", "Speed up", null);
        art("cash", "cash", speedup);
        text("speedup-cost", "00", speedup);
        for (let i = 0; i < 5; i++) art("queue_slot", "slot").style.left = (289 + 38.35 * i) + "px";

    }

    // ---- Farms, mills and mines (produce.js; original EP_SelfResourceBuilding / EP_Farm_MC) -----
    const PRODUCTION = "assets/ui/production/";
    const variableIds = new Set([].concat(config.globals?.COLLECT_VARIABLE_IDS || []).map(Number));
    const stateOf = entry => productionState(entry, variableIds);
    // Temple, Restaurant, Bakery, Cash Wonder, ranches: they pay by themselves every `activation` seconds.
    const isIncome = def => def?.type === "b" && !isProducer(def) && !isGatherable(def) && Number(def.collect) > 0
        && Number(def.activation) > 0 && "gfcws".includes(def.collect_type) && String(def.collect_type).length === 1;
    const incomeLeft = p => Number(p.item[4] || 0) + Number(p.def.activation) - Date.now() / 1000;
    const incomeReady = p => !island && !p.camp && isIncome(p.def) && !construction.remaining(p) && incomeLeft(p) <= 0;
    function collectIncome(hit) {
        recordCollect(hit.def);
        sfx("collect");
        return runCommand("Collecting from " + hit.def.name + "…", [["h5_collect", hit.x, hit.y, townId, Number(hit.item[0])]]);
    }
    const resourceIcon = def => "assets/ui/" + (RESOURCE_ICON[def.collect_type] || "ico_gold") + ".png";
    let panelTick = null;   // refreshes the open production panel's progress bar

    function showProductionPanel(hit) {
        const def = hit.def, kit = panelKit(hit);
        const { add, art, text, button } = kit;
        const produced = (name, cls, parent) => { const img = art("bar_back", cls, parent); img.src = PRODUCTION + name + ".png"; return img; };
        const state = stateOf(hit);

        const earns = add("div", "tp-earns");
        earns.textContent = "Earns:";
        const icon = add("img", "tp-earns-icon"); icon.src = resourceIcon(def); icon.alt = RESOURCE_NAME[def.collect_type];
        text("earns-value", String(state.workers ? state.amount : earnings(def, 1)));
        if (isFarm(def)) text("replant", `Replant: ${replantCost(def)} wood`);

        const barBack = produced("bar_back", "bar-back"), fill = produced("bar_fill", "bar-fill");
        const percent = text("percent", ""), left = text("time-left", "");
        const speedup = button("hurry", "Speed up", null);
        speedup.textContent = "Speed Up";
        const main = button("work", "", null);
        const update = () => {
            const now = stateOf(hit);
            const busyBar = now.working;
            for (const el of [barBack, fill, percent, left]) el.hidden = !busyBar;
            fill.style.clipPath = `inset(0 ${(100 * (1 - now.progress)).toFixed(1)}% 0 0)`;
            percent.textContent = Math.floor(100 * now.progress) + "%";
            left.textContent = now.ready ? "Ready!" : durationText(now.duration - now.elapsed);
            speedup.hidden = !busyBar || now.ready;
            main.hidden = !(now.ready || now.needsChoice);
            main.textContent = now.ready ? "Collect" : "Choose time";
            main.disabled = false; main.title = main.textContent;
        };
        main.onclick = () => stateOf(hit).ready ? collectFrom(hit) : openWorkTimes(hit);
        update();
        panelTick = update;

        // Villagers inside: tap one to send them back out.
        const inside = workersOf(hit);
        for (let i = 0; i < state.capacity; i++) {
            const x = 275.9 + (i % 3) * 42.4, y = 33.95 + Math.floor(i / 3) * 42.4;
            const slot = button("worker", inside[i] ? "Take this villager out" : "Free place", inside[i] ? () => removeWorker(hit, inside[i]) : null);
            slot.title = inside[i] ? "Take this villager out" : "Free place";
            slot.style.left = x + "px"; slot.style.top = y + "px";
            if (inside[i] && itemDefs.get(inside[i])) {
                const face = document.createElement("img");
                face.src = THUMBS + encodeURIComponent(itemDefs.get(inside[i]).img_name) + ".jpg"; face.alt = "";
                slot.appendChild(face);
            }
        }
        text("capacity", `Workers ${inside.length}/${state.capacity}`);
        if (!inside.length) text("tip", "Select villagers, then tap this building.");
    }

    function collectFrom(hit) {
        const def = hit.def, state = stateOf(hit);
        if (busy || !state.ready) return;
        const lost = isFarm(def) && Number(map.wood) < replantCost(def);
        closeBottomPanel();
        sfx("collect");
        recordCollect(def);
        return runCommand("Collecting from " + def.name + "…", [["h5_collect", hit.x, hit.y, townId, Number(hit.item[0])]]).then(() => {
            if (lost) setStatus("Not enough wood to replant: the " + def.name + " is gone.", true);
            else setStatus("+" + state.amount + " " + RESOURCE_NAME[def.collect_type]);
            const again = placed.find(p => p.x === hit.x && p.y === hit.y && Number(p.item[0]) === Number(hit.item[0]));
            if (again) showBottomPanel(again);
        });
    }

    async function reopenAt(hit) {
        const again = placed.find(p => p.x === hit.x && p.y === hit.y && Number(p.item[0]) === Number(hit.item[0]));
        if (again) showBottomPanel(again);
    }

    async function removeWorker(hit, workerId) {
        if (busy) return;
        const free = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed);
        if (!free) { setStatus("No free tile near this building.", true); return; }
        recordMission("popped", "s" + Number(hit.def.subcat_functional));
        await runCommand("Removing villager…", [["pop_unit", hit.x, hit.y, townId, workerId, free.x, free.y, 0]]);
        await reopenAt(hit);
    }

    // Selected units walk up to the Unit Warehouse and are stored, as far as there is room.
    async function storeUnits(units, building) {
        const room = capacity(map, building.def) - stored(map).length;
        if (room <= 0) { setStatus("The warehouse is full.", true); setSelection([]); showBottomPanel(building); return; }
        const taken = new Set(), going = [];
        for (const u of units.slice(0, room)) {
            const spot = findFreeTile(building.x, building.y, building.w, building.h, placed.concat([...taken].map(t => ({ x: t.x, y: t.y, w: 1, h: 1 }))));
            if (!spot || !routeFor(u, spot.x, spot.y)) break;
            taken.add(spot);
            going.push({ u, from: { x: u.x, y: u.y }, spot });
        }
        if (!going.length) { setStatus("No free tile near this building.", true); return; }
        gathering.cancel(going.map(g => g.u));
        setSelection([]);
        api.sendCommands(going.map(g => ["move", g.from.x, g.from.y, Number(g.u.item[0]), g.spot.x, g.spot.y, 0, townId, "MouseUsed"]))
            .catch(error => setStatus("Could not save: " + error.message, true));
        await Promise.all(going.map(g => { const walk = animateUnitMove(g.u, g.spot.x, g.spot.y); g.token = g.u.walkToken; return walk; }));
        const arrived = going.filter(g => !g.u.node.destroyed && g.u.walkToken === g.token && g.u.x === g.spot.x && g.u.y === g.spot.y);
        if (!arrived.length) return;
        await runCommand("Storing…", arrived.map(g => ["add_unit_warehouse", g.spot.x, g.spot.y, townId, Number(g.u.item[0])]));
        await reopenAt(building);
    }

    function showWarehouse(building) {
        openWarehouse({
            config, itemDefs, info, map, townId, updateHud, setStatus, def: building.def,
            thumb: def => THUMBS + encodeURIComponent(def.img_name) + ".jpg",
            send: commands => api.sendCommands(commands),
            use: def => {
                const limit = buildLimit(def, placed);
                if (limit) { setStatus(limit, true); return false; }
                if (!hasHousingFor(def)) return false;
                const tile = freeTileNear(building);
                if (!tile) { setStatus("There is no free room next to the warehouse.", true); return false; }
                runCommand(def.name + " is back.", [["place_warehoused_item", Number(def.id), tile.x, tile.y, 0, townId]]);
                return true;
            },
        });
    }

    // Selected villagers walk up to the building and go inside, as far as there is room.
    async function sendWorkers(villagers, hit) {
        const room = Number(hit.def.unit_capacity) - workersOf(hit).length - (hit.incoming || 0);
        if (room <= 0) { setStatus(hit.def.name + " is full.", true); setSelection([]); showBottomPanel(hit); return; }
        const taken = new Set(), going = [];
        for (const u of villagers.slice(0, room)) {
            const spot = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed.concat([...taken].map(t => ({ x: t.x, y: t.y, w: 1, h: 1 }))));
            if (!spot || !routeFor(u, spot.x, spot.y)) break;
            taken.add(spot);
            going.push({ u, from: { x: u.x, y: u.y }, spot });
        }
        if (!going.length) { setStatus("No free tile near this building.", true); return; }
        gathering.cancel(going.map(g => g.u));
        setSelection([]);
        hit.incoming = (hit.incoming || 0) + going.length;
        const moves = going.map(g => ["move", g.from.x, g.from.y, Number(g.u.item[0]), g.spot.x, g.spot.y, 0, townId, "MouseUsed"]);
        api.sendCommands(moves).catch(error => setStatus("Could not save: " + error.message, true));
        const walks = going.map(g => {
            const walk = animateUnitMove(g.u, g.spot.x, g.spot.y);
            g.token = g.u.walkToken;
            return walk;
        });
        await Promise.all(walks);
        hit.incoming -= going.length;
        // Anyone who was given another order on the way stays outside.
        const arrived = going.filter(g => !g.u.node.destroyed && g.u.walkToken === g.token && g.u.x === g.spot.x && g.u.y === g.spot.y);
        if (!arrived.length) return;
        await runCommand("Going to work…", arrived.map(g => ["push_unit", g.spot.x, g.spot.y, Number(g.u.item[0]), hit.x, hit.y, townId]));
        await reopenAt(hit);
    }

    // The original "how long should they work?" window (PopupCollect).
    function openWorkTimes(hit) {
        closeWorkTimes();
        const def = hit.def, workers = workersOf(hit).length;
        const titles = { g: ["Some gold", "Gold", "More gold", "Lots of gold"], f: ["Some food", "Food", "More food", "Lots of food"],
            w: ["Some wood", "Wood", "More wood", "Lots of wood"], s: ["Some stone", "Stone", "More stone", "Lots of stone"] };
        const el = (tag, cls, parent, value) => {
            const node = document.createElement(tag); node.className = cls;
            if (value !== undefined) node.textContent = value;
            parent.appendChild(node); return node;
        };
        const cover = el("div", "wt-cover", document.body); cover.id = "work-times";
        const box = el("div", "wt-box", cover);
        el("h2", "", box, "How long should they work?");
        const close = el("button", "wt-close", box, "✕"); close.type = "button"; close.setAttribute("aria-label", "Close");
        close.onclick = closeWorkTimes;
        const grid = el("div", "wt-grid", box);
        COLLECT_SECONDS.forEach((seconds, i) => {
            const card = el("div", "wt-card", grid);
            el("strong", "", card, titles[def.collect_type][i]);
            const photo = el("img", "wt-photo", card); photo.src = PRODUCTION + `collect_${def.collect_type}${i}.jpg`; photo.alt = "";
            el("span", "wt-time", card, "Time: " + durationText(seconds));
            const gain = el("span", "wt-gain", card, "+" + earnings(def, workers, COLLECT_MULTIPLIER[i]) + " ");
            const icon = el("img", "", gain); icon.src = resourceIcon(def); icon.alt = RESOURCE_NAME[def.collect_type];
            const pick = el("button", "wt-select", card, "Select"); pick.type = "button";
            pick.onclick = async () => {
                if (busy) return;
                closeWorkTimes();
                recordMissionMax("time", "s" + Number(def.subcat_functional), COLLECT_SECONDS[i] / 60);
                recordMissionMax("time", "i" + Number(def.id), COLLECT_SECONDS[i] / 60);
                await runCommand("Starting work…", [["h5_activate", hit.x, hit.y, townId, Number(hit.item[0]), i + 1]]);
                await reopenAt(hit);
            };
        });
        cover.onclick = e => { if (e.target === cover) closeWorkTimes(); };
    }
    function closeWorkTimes() { document.getElementById("work-times")?.remove(); }

    // Bubbles above the roofs: the resource when ready, "zZ" when waiting for a work time.
    const bubbles = new PIXI.Container();
    world.addChild(bubbles);
    let bubbleClock = 0, bubbleKey = "";
    let bubbleArt = null;
    Promise.all(["bubble", "zz"].map(n => PIXI.Assets.load(PRODUCTION + n + ".png"))
        .concat(["ico_gold", "ico_food", "ico_wood", "ico_stone", "ico_cash"].map(n => PIXI.Assets.load("assets/ui/" + n + ".png"))))
        .then(([bubble, zz, g, f, w, st, c]) => { bubbleArt = { bubble, zz, g, f, w, s: st, c }; bubbleKey = ""; });
    app.ticker.add(t => {
        bubbleClock += t.deltaMS;
        if (bubbleClock < 500) return;
        bubbleClock = 0;
        if (panelTick && selectedPanelItem && (isProducer(selectedPanelItem.def) || selectedPanelItem.constructing)) panelTick();
        if (!bubbleArt) return;
        const show = [];
        for (const p of placed) {
            if (incomeReady(p)) show.push([p, p.def.collect_type]);
            if (p.camp || !isProducer(p.def)) continue;
            const state = stateOf(p);
            if (state.ready || state.needsChoice) show.push([p, state.ready ? p.def.collect_type : "zz"]);
        }
        const key = show.map(([p, k]) => p.x + "," + p.y + k).join(";");
        if (key === bubbleKey) return;
        bubbleKey = key;
        for (const child of bubbles.removeChildren()) child.destroy({ children: true });
        for (const [p, kind] of show) {
            const c = tileCenter(footX(p) + (p.w - 1) / 2, footY(p) + (p.h - 1) / 2);
            const node = new PIXI.Container();
            const back = new PIXI.Sprite(bubbleArt.bubble);
            back.anchor.set(0.5, 1); back.scale.set(0.5);
            const icon = new PIXI.Sprite(bubbleArt[kind]);
            icon.anchor.set(0.5); icon.position.set(0, -34);
            icon.scale.set(Math.min(44 / icon.texture.width, 36 / icon.texture.height));
            node.addChild(back, icon);
            node.position.set(c.x, c.y - TILE_H * 2);
            bubbles.addChild(node);
        }
    });

    // Remove tool (original Base.bulldozeBuilding): sells for a twentieth of the price, nothing for
    // cash items. Units and the Town Hall stay; villagers inside step out first.
    const DIVISOR_SELL = 20;
    function removeItem(hit) {
        const def = hit.def;
        if (busy || def.type === "u") return;
        if (Number(def.subcat_functional) === 135) { setStatus("The Town Hall can't be removed.", true); return; }
        const run = async () => {
            if (busy || !placed.includes(hit)) return;
            const commands = [], taken = [];
            for (const id of isProducer(def) ? workersOf(hit) : []) {
                const free = findFreeTile(hit.x, hit.y, hit.w, hit.h, placed.concat(taken));
                if (!free) { setStatus("No free tile for the villagers inside.", true); return; }
                taken.push({ x: free.x, y: free.y, w: 1, h: 1 });
                commands.push(["pop_unit", hit.x, hit.y, townId, id, free.x, free.y, 0]);
            }
            commands.push(["sell", hit.x, hit.y, Number(hit.item[0]), townId, 0, "BULLDOZE"]);
            await runCommand("Removing " + def.name + "…", commands);
        };
        const cost = Number(def.cost) || 0;
        if (cost <= 0) { run(); return; }
        const refund = def.cost_type === "c" ? 0 : Math.floor(cost / DIVISOR_SELL);
        const name = { g: "gold", w: "wood", s: "stone", f: "food", c: "cash" }[def.cost_type] || "resources";
        confirmBox(`Sell ${def.name} for ${refund} ${name}?`, run);
    }
    function sacrificeUnits(units) {
        const offered = units.filter(p => !p.foe && !p.camp && !p.summoned && Number(p.def.subcat_functional) !== 81);
        if (!offered.length) { setStatus("Siege machines can't be sacrificed.", true); return; }
        const gold = offered.reduce((n, p) => n + (p.def.cost_type === "g" ? Math.floor(Number(p.def.cost) / DIVISOR_SELL) : 0), 0);
        const who = offered.length === 1 ? offered[0].def.name : offered.length + " units";
        confirmBox(`Sacrifice ${who}? They are gone for good (you get ${gold} gold).`, async () => {
            const here = offered.filter(p => placed.includes(p) && !p.c?.dead);
            if (busy || !here.length) return;
            here.forEach(() => recordMission("sacrificed"));
            gathering.cancel(here);
            setSelection([]); closeBottomPanel();
            // "sell" refunds a twentieth in the unit's own currency; only gold is paid out here.
            await runCommand("Sacrificing " + who + "…", here.map(p =>
                ["sell", p.x, p.y, Number(p.item[0]), townId, p.def.cost_type === "g" ? 0 : 1, "SACRIFICE"]));
        });
    }
    function confirmBox(message, onYes) {
        document.getElementById("confirm-box")?.remove();
        const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
        const cover = el("div", "wt-cover", document.body); cover.id = "confirm-box";
        const box = el("div", "wt-box confirm", cover);
        el("h2", "", box, message);
        const row = el("div", "wt-grid", box);
        const yes = el("button", "wt-select", row, "Yes"), no = el("button", "wt-select no", row, "No");
        yes.type = no.type = "button";
        yes.onclick = () => { cover.remove(); onYes(); };
        no.onclick = () => cover.remove();
    }

    // EP_Build_MC: portrait, name, "Cost:" 10 cash, the Hurry Up button and the progress bar.
    const SPEED_UP_COST = 10;
    function showBuildPanel(hit) {
        const art = "assets/construction/";
        thumbImage(hit.def, "bp-thumb", 0.9, 20.25, 90);
        pImg(art + "portrait_frame.png", "bp-art", 0, 16, 90.3, 99);
        pEl("div", "bp-name", 102, 20).textContent = hit.def.name;
        pEl("div", "bp-build-text", 102, 49).textContent = "Cost:";
        pImg("assets/ui/ico_cash.png", "bp-icon", 156, 47, 32);
        pEl("div", "bp-build-text", 193, 47).textContent = SPEED_UP_COST;
        const hurry = pEl("button", "bp-btn bp-hurry", 239.5, 44);
        hurry.type = "button";
        hurry.textContent = "Hurry Up?";
        hurry.title = "Speed up the construction of this building";
        hurry.onclick = () => speedUp(hit);
        pImg(art + "bar_back.png", "bp-icon", 112, 74, 110, 16);
        const clip = pEl("div", "bp-build-clip", 113.5, 75);
        const fill = document.createElement("img");
        fill.src = art + "bar_fill.png"; fill.alt = "";
        clip.appendChild(fill);
        const percent = pEl("div", "bp-build-percent", 112, 75), left = pEl("div", "bp-build-percent", 112, 92);
        const seconds = 10;
        panelTick = () => {
            if (!hit.constructing) { showBottomPanel(hit); return; }   // finished: the normal panel
            const rest = construction.remaining(hit), done = 1 - rest / seconds;
            clip.style.width = 107 * done + "px";
            percent.textContent = Math.floor(done * 100) + "%";
            left.textContent = Math.ceil(rest) + "s";
        };
        panelTick();
    }

    async function speedUp(hit) {
        if (busy) return;
        if (Number(info.playerInfo.cash) < SPEED_UP_COST) { setStatus("Not enough cash.", true); return; }
        recordMission("spent", "c");
        const id = Number(hit.item[0]), { x, y } = hit;
        closeBottomPanel();
        await runCommand("Speeding up " + hit.def.name + "…", [["h5_speed_build", townId]]);
        const entry = placed.find(p => Number(p.item[0]) === id && p.x === x && p.y === y);
        if (!entry) return;
        construction.finish(entry);
        showBottomPanel(entry);
    }

    function showBottomPanel(hit) {
        if (!panelLayout) return;
        selectedPanelItem = hit;
        highlightedItem = hit;
        drawRings();
        bottomPanelState = "building"; bottomPanel.classList.add("is-active");
        bottomPanel.dataset.state = bottomPanelState; bottomPanelContent.replaceChildren();
        const def = hit.def, isUnit = def.type === "u";
        panelTick = null;
        if (hit.constructing) { showBuildPanel(hit); return; }
        if (isProducer(def)) { showProductionPanel(hit); return; }
        const isResource = !isUnit && Number(def.collect) > 0;
        const kind = isUnit ? "house" : panelKind(contextualPanelAsset(hit));
        const L = panelLayout.panels[kind], P = L.parts;
        const num = v => Number(v) || 0;

        // Town Hall and barracks use the original training panel instead of the stats panel.
        const trainIds = String(def.trains || "").split(/[;,\s]+/).map(Number).filter(Boolean);
        const trainDef = trainIds.map(id => itemDefs.get(id)).find(Boolean);
        if ((kind === "townhall" || kind === "barracks") && trainDef) { showTrainPanel(hit, trainDef); return; }

        // Portrait: original 90x90 thumbnail under the frame, then the frame art.
        const [px, py] = P.mcImageSelected;
        thumbImage(def, "bp-thumb", px, py, 90);
        pImg(PANELS + L.art, "bp-art", L.left, L.top);

        // Name, one line, upper case like the original.
        const name = pEl("div", "bp-name", P.txNombre[0], P.txNombre[1]);
        name.textContent = def.name;

        // HP under the portrait.
        if (!isResource && num(def.life) > 0) {
            const [hx, hy] = P.mcVida;
            // Original RecuadroInfo: green bar, with a red "lost life" part of (1 - health/maxLife) that
            // grows from the right. There is no damage system yet, so health is always full.
            const maxLife = num(def.life), health = Math.max(0, Math.min(maxLife, num(hit.health ?? maxLife)));
            pImg(PANELS + "hp_bar.png", "bp-hp-bar", hx, hy);
            const lostW = Math.round(80 * (1 - health / maxLife));
            if (lostW > 0) {
                const lost = pEl("div", "bp-hp-lost", hx + 81 - lostW, hy + 1);
                lost.style.width = lostW + "px";
            }
            const hp = pEl("div", "bp-hp", hx, hy + 13);
            hp.textContent = `${health}/${maxLife}`;
        }

        // Stats: only values the item really has. Sword = attack, hourglass = attack interval,
        // target = range, villager = population it houses.
        // Units always show the four combat stats of the original unit panel (attack, attack
        // delay, range, speed) and nothing else: no defense, no population.
        const stats = isUnit ? [
            ["attack", num(def.attack), "Attack"],
            ["interval", num(def.attack_interval), "Attack delay"],
            ["range", num(def.attack_range), "Range"],
            ["speed", num(def.velocity), "Speed"],
        ] : isResource ? [] : [
            ["attack", num(def.attack), "Attack"],
            ["interval", num(def.attack_interval), "Attack interval"],
            ["range", num(def.attack_range), "Range"],
            ["pop", num(def.population), "Housing"],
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

        // Buttons from the original panel. Move works; the others wait for their game systems.
        const moveThis = () => startMove(hit);
        // Units have no Move, Flip or Store buttons (they are moved by clicking, like the original).
        if (!isUnit) {
            panelButton("move", panelLayout, "Move", moveThis);
            const own = !island && def.type === "b" && !isGatherable(def);
            panelButton("flip", panelLayout, "Flip", own ? () => rotateBuilding(hit) : null);
            panelButton("store", panelLayout, "Store", own ? () => storeBuilding(hit) : null);
        }
        if (num(def.upgrades_to) > 0) panelButton("upgrade", panelLayout, "Upgrade", !island && def.type === "b" ? () => upgradeBuilding(hit) : null);

        // Resource buildings: what they earn and who works there.
        if (num(def.collect) > 0 && !isUnit && !isGatherable(def)) {
            const [ex, ey] = kind === "farm" ? (P.earns || [109, 45.5]) : slots[Math.min(stats.length, 3)];
            const earns = pEl("div", "bp-earns", kind === "farm" ? ex : ex + 1, kind === "farm" ? ey : ey + 1);
            earns.title = "Produces";
            if (kind === "farm") earns.append(Object.assign(document.createElement("span"), { textContent: "Earns:" }));
            const icon = document.createElement("img");
            icon.src = "assets/ui/" + (RESOURCE_ICON[def.collect_type] || "ico_gold") + ".png";
            icon.alt = "";
            earns.append(icon, Object.assign(document.createElement("b"), { textContent: String(num(def.collect)) }));
        }
        if (Number(def.id) === 150 && !island) {   // Altar of Heroes
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showAltar(hit)));
        }
        if ((Number(def.id) === 486 || Number(def.id) === 239) && !island) {   // Graveyard, Heroes Grave
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showGraveyard(hit, Number(def.id) === 239)));
        }
        if ((Number(def.id) === 1233 || Number(def.id) === 1255) && !island) {   // Dragon / Monster Breeding Nest
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showNest(hit, Number(def.id) === 1233 ? "dragon" : "monster")));
        }
        if (Number(def.id) === 1394 && !island) {   // Supreme Dragon Temple
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showTemple(hit)));
        }
        if (Number(def.id) === 1283 && !island) {   // Survival arena: the same window as the world menu's
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => document.querySelector('[data-world="Survival"]')?.click()));
        }
        // Allies Market: once a day take 125 of a resource of your choice (more per hired ally, none here yet).
        if (Number(def.id) === 266 && !island && !construction.remaining(hit)) {
            const left = Number(hit.item[4] || 0) + Number(def.activation) - Date.now() / 1000;
            const actions = pEl("div", "bp-actions", 108, 92);
            if (left > 0) actions.textContent = "Ready in " + durationText(left);
            else for (const [kind, name] of Object.entries(RESOURCE_NAME)) actions.appendChild(panelAction("125 " + name, async () => {
                if (busy) return;
                recordCollect(def); sfx("collect");
                await runCommand("Collecting from " + def.name + "…", [["h5_collect", hit.x, hit.y, townId, Number(hit.item[0]), kind]]);
                await reopenAt(hit);
            }));
        }
        if (Number(def.id) === 373 && !island) {   // Weather Machine
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => openWeather({
                config, info, map, townId, updateHud, setStatus, send: commands => api.sendCommands(commands) })));
        }
        if (Number(def.id) === 416 && !island) {   // Wizardry
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => window.__se.magic.openWizardry()));
        }
        if (Number(def.id) === 1345 && !island) {   // Rider Academy
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showRiderAcademy(hit)));
        }
        if (Number(def.id) === 1346 && !island) {   // Dragon Riding
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showDragonTaming(hit)));
        }
        if (isWarehouse(def) && !island) {
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Open", () => showWarehouse(hit)));
        }
        if ((isRefuge(def) || isFortress(def)) && !island) {   // who is sheltering inside: tap a portrait to take them out
            const actions = pEl("div", "bp-actions bp-refuge", 108, isFortress(def) ? 104 : 92), inside = workersOf(hit);
            for (const id of inside) {
                const unit = itemDefs.get(id);
                const face = document.createElement("button");
                face.type = "button"; face.title = "Take " + (unit?.name || "unit") + " out";
                face.setAttribute("aria-label", face.title);
                face.appendChild(Object.assign(document.createElement("img"), { src: unit ? THUMBS + encodeURIComponent(unit.img_name) + ".jpg" : "", alt: "" }));
                face.onclick = () => removeWorker(hit, id);
                actions.appendChild(face);
            }
            const count = document.createElement("span");
            count.textContent = `${inside.length}/${Number(def.unit_capacity)}`;
            actions.appendChild(count);
        }
        if (Number(def.subcat_functional) === 132 && !island) {   // Market I-III
            const actions = pEl("div", "bp-actions", 108, 92);
            actions.appendChild(panelAction("Trade", () => openMarket({
                def, map, info, townId, sfx, updateHud, setStatus,
                send: commands => api.sendCommands(commands),
            }), "ico_gold"));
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
                    recordMission("popped", "s" + Number(hit.def.subcat_functional));
                    await runCommand("Removing villager…", [["pop_unit", hit.x, hit.y, townId, Number(workerId), free.x, free.y, 0]]);
                }));
            }
            const collect = panelAction("Collect", async () => { recordCollect(def); await runCommand("Collecting from " + def.name + "…", [["collect_new", hit.x, hit.y, townId, Number(hit.item[0]), 0, 1, 0]]); }, "icon_collect");
            actions.appendChild(collect);
        }
    }
    // Only drawn pixels of a building count: the empty corners of its picture are open ground.
    const alphaMasks = new WeakMap();
    function opaqueAt(node, wx, wy) {
        const tex = node.texture;
        const x = Math.floor(wx - node.x), y = Math.floor(wy - node.y);
        if (x < 0 || y < 0 || x >= tex.width || y >= tex.height) return false;
        let mask = alphaMasks.get(tex);
        if (!mask) {
            const c = document.createElement("canvas"), f = tex.frame, res = tex.source.resolution;
            c.width = Math.ceil(tex.width); c.height = Math.ceil(tex.height);
            const g = c.getContext("2d", { willReadFrequently: true });
            g.drawImage(tex.source.resource, f.x * res, f.y * res, f.width * res, f.height * res, 0, 0, tex.width, tex.height);
            alphaMasks.set(tex, mask = { g });
        }
        return mask.g.getImageData(x, y, 1, 1).data[3] > 40;
    }

    // Unit hit testing must follow the rendered position, not the server-side
    // destination (item.x/item.y are updated as soon as a move command is sent).
    // For sprite units, test opaque pixels only so transparent sprite margins do
    // not make nearby empty grass selectable. Mirrored sprites need reversed X.
    function opaqueUnitAt(node, wx, wy) {
        const x = Math.floor(node.scale.x < 0 ? node.x - wx : wx - node.x);
        const y = Math.floor(wy - node.y);
        const tex = node.texture;
        if (x < 0 || y < 0 || x >= tex.width || y >= tex.height) return false;
        let mask = alphaMasks.get(tex);
        if (!mask) {
            const c = document.createElement("canvas"), f = tex.frame, res = tex.source.resolution;
            c.width = Math.ceil(tex.width); c.height = Math.ceil(tex.height);
            const g = c.getContext("2d", { willReadFrequently: true });
            g.drawImage(tex.source.resource, f.x * res, f.y * res, f.width * res, f.height * res, 0, 0, tex.width, tex.height);
            alphaMasks.set(tex, mask = { g });
        }
        return mask.g.getImageData(x, y, 1, 1).data[3] > 40;
    }

    function pickItem(wx, wy) {
        const t = worldToTile(wx, wy);
        let best = null;
        for (const p of placed) {
            if (p.c?.dead) continue;
            const isUnit = p.def.type === "u";
            // Buildings remain selectable by footprint; units are selectable only
            // where they are visibly rendered, never at their queued destination.
            const inFootprint = !isUnit &&
                t.x + 0.5 >= footX(p) && t.x + 0.5 < p.x + 1 &&
                t.y + 0.5 >= footY(p) && t.y + 0.5 < p.y + 1;
            const inSprite = p.node instanceof PIXI.Sprite &&
                (isUnit ? opaqueUnitAt(p.node, wx, wy) : opaqueAt(p.node, wx, wy));
            // Placeholder units have no texture, so use a compact box around their
            // current visual position rather than their saved destination tile.
            const up = isUnit ? unitPos(p) : null;
            const c = up ? tileCenter(up.x, up.y) : null;
            const inPlaceholder = isUnit && !(p.node instanceof PIXI.Sprite) && c &&
                Math.abs(wx - c.x) <= TILE_W * 0.3 &&
                wy >= c.y - TILE_H * 0.8 && wy <= c.y + TILE_H * 0.3;
            if ((inFootprint || inSprite || inPlaceholder) &&
                (!best || p.node.zIndex > best.node.zIndex)) best = p;
        }
        return best;
    }

    // ---- Toolbar and Stage 2 interactions -------------------------------
    // The three top panels are 712 px wide at scale 1 with their tails overlapped (style.css).
    const fitHud = () => document.documentElement.style.setProperty("--s", Math.min(1.1, window.innerWidth / 712).toFixed(3));
    addEventListener("resize", fitHud);
    fitHud();
    initMusic(map.race || "h");
    initSettings(app);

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
    // The original tool menu (GuiMC.iconMenu): Fast Collect, Remove, Multi Tool.
    const toolItem = (btn, cls, label) => {
        btn.id = ""; btn.className = "pm-" + cls; btn.title = label;
        btn.replaceChildren(Object.assign(document.createElement("img"), { src: `assets/ui/tools/${cls}.png`, alt: "" }),
            Object.assign(document.createElement("span"), { textContent: label }));
        return btn;
    };
    const removeBtn = toolItem(document.createElement("button"), "remove", "Remove");
    const multiBtn = toolItem(document.createElement("button"), "multi", "Multi Tool");
    removeBtn.type = multiBtn.type = "button";
    toolItem(collectBtn, "collect", "Fast Collect");
    pointerMenu.append(collectBtn, removeBtn, multiBtn);
    function setTool(mode) {
        interactionMode = mode; buildChoice = null; store.hidden = true; selectedWorker = null;
        if (movingItem) { movingItem.node.alpha = 1; movingItem = null; }
        squareMode = false; syncSquare();
        setSelection([]); closeBottomPanel(); setModeButtons();
        setStatus(mode === "collect" ? "Tap a finished building to collect." : mode === "remove" ? "Tap a building, tree or rock to remove it." : "");
    }
    removeBtn.onclick = () => setTool("remove");
    multiBtn.onclick = () => setTool("inspect");
    function setPointerMenu(open) {
        pointerMenu.hidden = !open;
        pointerBtn.setAttribute("aria-expanded", String(open));
    }
    // The mouse-cursor button lets go of the selection; with nothing selected it opens the tool menu.
    pointerBtn.onclick = () => {
        if (selection.length || bottomPanel.classList.contains("is-active")) {
            setPointerMenu(false);
            setTool("inspect");
        } else if (!island) setPointerMenu(pointerMenu.hidden);
    };
    pointerMenu.addEventListener("click", () => setPointerMenu(false));

    // ---- BUILD window, rebuilt from the original StoreMC / BuildingWindow / ItemButtonLarge ----------
    // Coordinates are the original's own (px, relative to StoreMC); card art, tabs, pills and the frame are
    // exported from the SWF by tools/export_store.py. Item window at (73,170), 4 x 2 cards of 144 x 180.
    const STORE_ART = "assets/ui/store/";
    const EXPAND_TAB = -1;   // ExpandTab: three cards instead of items
    const STORAGE_TAB = 6;   // GuiManager.setMenu(6): GiftWindow
    const STORE_TABS = [   // [icon frame, x, category id, name]  (x: GuiManager.createStore; order: GuiManager.setMenu)
        [8, 130, 12, "News"], [1, 200, 1, "Buildings"], [2, 265, 4, "Decorations"], [3, 330, 2, "Defense"],
        [4, 395, 3, "Attack"], [5, 460, EXPAND_TAB, "Expand"], [6, 525, STORAGE_TAB, "Storage"], [7, 590, 5, "Wonders"],
    ];
    const STORE_COST = { c: ["ico_cash", 28], g: ["ico_gold", 19], f: ["ico_food", 17], w: ["ico_wood", 25], s: ["ico_stone", 20] };
    const STORE_PER_PAGE = 8, STORE_COLS = 4, STORE_DX = 144, STORE_DY = 180, STORE_X = 73, STORE_Y = 170;
    let storeLayout = { arrow_left: { left: 67, top: 314 }, arrow_right: { left: 678, top: 314 } };
    fetch(STORE_ART + "layout.json").then(r => r.json()).then(l => { storeLayout = l; }).catch(() => {});
    const store = document.createElement("section");
    store.id = "store-panel";
    store.hidden = true;
    store.setAttribute("aria-label", "Build");
    store.innerHTML = `<div class="st-origin">
        <img class="st-frame" src="${STORE_ART}frame.png" alt="" draggable="false">
        <div class="st-num" data-res="coins" style="left:196.2px;top:11.4px"></div>
        <div class="st-num" data-res="wood" style="left:289.4px;top:11.4px"></div>
        <div class="st-num" data-res="food" style="left:380.7px;top:11.1px"></div>
        <div class="st-num" data-res="stone" style="left:475.9px;top:10.1px"></div>
        <div class="st-num" data-res="cash" style="left:567.4px;top:9px"></div>
        <button type="button" id="store-cash" class="st-hot" style="left:614px;top:6px;width:133px;height:36px" title="Get More Cash" aria-label="Get More Cash"></button>
        <button type="button" id="store-close" class="st-hot" style="left:658px;top:66px;width:42px;height:42px" aria-label="Close"></button>
        <div id="store-tabs"></div><div id="store-subs"></div><div id="store-items"></div>
        <button type="button" id="store-prev" class="st-arrow" aria-label="Previous page"></button>
        <button type="button" id="store-next" class="st-arrow" aria-label="Next page"></button>
    </div>`;
    document.body.appendChild(store);
    const storeItems = store.querySelector("#store-items");
    const storeTabs = store.querySelector("#store-tabs");
    const storeSubs = store.querySelector("#store-subs");
    const prevBtn = store.querySelector("#store-prev"), nextBtn = store.querySelector("#store-next");
    let storeCat = 1, storeSub = 0, storePage = 0;
    store.querySelector("#store-cash").onclick = () => setStatus("Cash purchases are not available in this remake.");

    for (const [frame, x, cat, name] of STORE_TABS) {
        const tab = document.createElement("button");
        tab.type = "button";
        tab.className = "st-tab";
        tab.dataset.cat = String(cat);
        tab.style.left = x + "px";
        tab.style.backgroundImage = `url(${STORE_ART}tab_${frame}.png)`;
        tab.innerHTML = `<span>${name}</span><i></i>`;
        tab.querySelector("i").style.backgroundImage = `url(${STORE_ART}tab_on.png)`;
        if (!cat) { tab.disabled = true; tab.title = name + " is not available yet"; }
        else tab.onclick = () => { storeCat = cat; storeSub = 0; storePage = 0; renderStore(); };
        storeTabs.appendChild(tab);
    }

    // Items of a tab, like BuildingWindow: the New tab also gathers new and cash items from every category.
    function storeItemsFor(cat, sub) {
        const level = Number(map.level || 1);
        let list = config.items.filter(def => (def.type === "b" || def.type === "u") && Number(def.expiration || 0) === 0 &&
            (def.in_store === "1" || def.in_store === "3") && !(Number(def.store_level) > level));
        if (cat === 12) {
            list = list.filter(def => Number(def.category_id) === 12 || def.new_item === "1" || (def.cost_type === "c" && Number(def.category_id) < 12));
            const subOf = def => Number(def.category_id) === 12 ? Number(def.subcategory_id) : def.new_item === "1" ? 122 : 123;
            if (sub) list = list.filter(def => subOf(def) === sub);
        } else {
            list = list.filter(def => Number(def.category_id) === cat);
            if (sub) list = list.filter(def => Number(def.subcategory_id) === sub);
        }
        const locked = def => Number(def.min_level || 1) > level;
        const order = def => Number(def.display_order || 0) + (locked(def) ? 10000 : 0);
        return list.sort((a, b) => order(a) - order(b) || Number(a.id) - Number(b.id));
    }
    const pillCanvas = document.createElement("canvas").getContext("2d");
    function renderSubs() {
        storeSubs.replaceChildren();
        const subs = [{ id: 0, name: "All" }, ...((config.categories?.[storeCat]?.sub || []).filter(s => Number(s.id) > 0))];
        let x = STORE_X + 92;
        pillCanvas.font = '12px "Arial Rounded MT Bold", "Trebuchet MS", Arial, sans-serif';
        for (const s of subs) {
            const w = Math.ceil(pillCanvas.measureText(s.name).width) + 14;   // PastillaSubcategoriaMC: text + 10, pill + 4
            const b = document.createElement("button");
            b.type = "button";
            b.className = "st-pill" + (Number(s.id) === storeSub ? " on" : "");
            b.style.cssText = `left:${x}px;width:${w}px;background-image:url(${STORE_ART}pill_${w < 33 ? 1 : w < 57 ? 2 : w < 78 ? 3 : w < 92 ? 4 : 5}.png)`;
            b.textContent = s.name;
            b.onclick = () => { storeSub = Number(s.id); storePage = 0; renderStore(); };
            storeSubs.appendChild(b);
            x += w + 4;
        }
    }
    const fmt = n => Math.floor(Number(n) || 0).toLocaleString("en-US");
    function ownedOf(type) {
        return type === "w" ? Number(map.wood) : type === "s" ? Number(map.stone) : type === "g" ? Number(map.coins) :
            type === "f" ? Number(map.food) : Number(info.playerInfo.cash);
    }
    function renderStore() {
        for (const el of store.querySelectorAll(".st-num")) {
            const key = el.dataset.res;
            el.textContent = fmt(key === "cash" ? info.playerInfo.cash : map[key]);
        }
        for (const tab of storeTabs.children) tab.classList.toggle("on", Number(tab.dataset.cat) === storeCat);
        const storage = storeCat === STORAGE_TAB;
        const expanding = storeCat === EXPAND_TAB;
        if (storage || expanding) storeSubs.replaceChildren(); else renderSubs();
        const list = expanding ? [] : storage ? darts?.stored() || [] : storeItemsFor(storeCat, storeSub);
        const pages = Math.max(1, Math.ceil(list.length / STORE_PER_PAGE));
        storePage = Math.min(storePage, pages - 1);
        storeItems.replaceChildren();
        if (expanding && expand) storeItems.append(...expand.cards(block => {
            store.hidden = true; setModeButtons();
            if (typeof block === "number") { const c = expand.center(block); centerOn(c.x, c.y); }
            else document.getElementById("btn-world")?.click();
        }));
        const level = Number(map.level || 1);
        list.slice(storePage * STORE_PER_PAGE, (storePage + 1) * STORE_PER_PAGE).forEach((def, i) => {
            if (storage) { storeItems.appendChild(giftCard(def, i)); return; }
            const card = document.createElement("button");
            card.type = "button";
            card.className = "st-card";
            card.style.left = (STORE_X + 30 + STORE_DX * (i % STORE_COLS)) + "px";
            card.style.top = (STORE_Y - 15 + STORE_DY * Math.floor(i / STORE_COLS)) + "px";
            const locked = Number(def.min_level || 1) > level;
            const name = document.createElement("span");
            name.className = "st-name" + (def.name.length > 11 ? " small" : "");
            name.textContent = def.name;
            const thumb = document.createElement("img");
            thumb.className = "st-thumb";
            thumb.alt = "";
            thumb.draggable = false;
            thumb.src = THUMBS + encodeURIComponent(def.img_name) + ".jpg";
            thumb.onerror = () => { thumb.src = thumbUrl(def); thumb.onerror = () => thumb.remove(); thumb.classList.add("sprite"); };
            const xp = document.createElement("span");
            xp.className = "st-xp";
            xp.innerHTML = `<small>XP GAINED:</small><b>${fmt(def.xp)} exp</b>`;
            const cost = document.createElement("span");
            cost.className = "st-cost";
            cost.innerHTML = `<b>${fmt(def.cost)}</b>`;
            const [icon, h] = STORE_COST[def.cost_type] || STORE_COST.g;
            const ico = document.createElement("img");
            ico.className = "st-ico";
            ico.alt = "";
            ico.src = `assets/ui/${icon}.png`;
            ico.style.height = h + "px";
            card.append(name, thumb, xp, cost, ico);
            if (def.new_item === "1") { const n = document.createElement("img"); n.className = "st-new"; n.src = STORE_ART + "badge_new.png"; n.alt = "New"; card.append(n); }
            if (locked) {
                const box = document.createElement("span");
                box.className = "st-locked";
                box.innerHTML = `<span>Requires: Level ${Number(def.min_level)}</span>`;
                card.append(box);
            }
            card.title = def.name;
            card.onclick = () => {
                if (locked) { setStatus(`${def.name} unlocks at level ${Number(def.min_level)}.`, true); return; }
                if (Number(def.cost || 0) > ownedOf(def.cost_type)) {
                    setStatus(`Not enough ${({ w: "wood", s: "stone", g: "coins", f: "food", c: "cash" })[def.cost_type] || "resources"} for ${def.name}.`, true);
                    return;
                }
                const limit = buildLimit(def, placed);
                if (limit) { setStatus(limit, true); return; }
                buildChoice = def;
                interactionMode = "inspect";
                movingItem = null;
                store.hidden = true;
                setModeButtons();
                setStatus(`Placing ${def.name}: tap an empty tile.`);
            };
            storeItems.appendChild(card);
        });
        if (!list.length && storage) {   // NoGifts
            const empty = document.createElement("button");
            empty.type = "button"; empty.className = "st-nogifts";
            empty.innerHTML = `<img src="${STORE_ART}no_gifts.png" alt="You have 0 gifts">`;
            empty.onclick = () => setStatus("Sending gifts needs friends, which this remake does not have yet.");
            storeItems.appendChild(empty);
        } else if (!list.length && !expanding) {
            const empty = document.createElement("p");
            empty.className = "st-empty";
            empty.textContent = "Nothing to build here yet.";
            storeItems.appendChild(empty);
        }
        // Page arrows (shiftLeft / shiftRight in MenuTabMC): dimmed at the ends.
        for (const [btn, key, off] of [[prevBtn, "arrow_left", storePage <= 0], [nextBtn, "arrow_right", storePage >= pages - 1]]) {
            const a = storeLayout[key];
            btn.style.cssText = `left:${a.left}px;top:${a.top}px;width:${a.size?.[0] || 19}px;height:${a.size?.[1] || 31}px;background-image:url(${STORE_ART}${key}.png)`;
            btn.disabled = off;
        }
    }
    // GiftButtonLarge: tap the picture or USE to place it; SELL pays a twentieth of its price.
    function giftCard({ id, count, def }, i) {
        const el = (tag, cls, parent, text) => {
            const node = document.createElement(tag); node.className = cls;
            if (text !== undefined) node.textContent = text;
            parent?.appendChild(node); return node;
        };
        const card = el("div", "st-gift");
        card.style.left = (STORE_X + 30 + STORE_DX * (i % STORE_COLS)) + "px";
        card.style.top = (STORE_Y - 20 + STORE_DY * Math.floor(i / STORE_COLS)) + "px";
        el("span", "st-name" + (def.name.length > 11 ? " small" : ""), card, def.name);
        const thumb = el("img", "st-thumb", card);
        thumb.alt = ""; thumb.src = THUMBS + encodeURIComponent(def.img_name) + ".jpg";
        if (count > 1) el("span", "st-count", card, String(count));
        const button = (cls, label, text, left, action) => {
            const b = el("button", cls, card, text); b.type = "button"; b.setAttribute("aria-label", label);
            if (left !== undefined) b.style.left = left + "px";
            b.onclick = action;
        };
        const use = () => {
            if (![map.race || "h", "n", "a"].includes(def.race || "a")) { setStatus("You can't use gifts of the opposite faction", true); return; }
            placeFromStorage(def);
        };
        button("st-pick", "Use " + def.name, undefined, undefined, use);
        const townHall = Number(def.subcat_functional) === 135;   // cannot be sold
        const sell = () => {
            const cash = def.cost_type === "c", price = Math.floor(Number(def.cost || 0) / 20);
            const really = () => {
                if (!cash) {   // cash items sell for nothing (Config.SELL_FOR_ZERO_CASH)
                    const key = def.cost_type === "w" ? "wood" : def.cost_type === "s" ? "stone" : def.cost_type === "f" ? "food" : "coins";
                    map[key] = Number(map[key]) + price;
                }
                darts.sold(id); sfx("collect"); updateHud(); renderStore();
            };
            if (cash) confirmBox("Do you really want to sell this for 0 cash?", really); else really();
        };
        button("st-act", "Use " + def.name, "Use", 3, use);
        if (!townHall) button("st-act", "Sell " + def.name, "Sell", 63, sell);
        return card;
    }
    prevBtn.onclick = () => { if (storePage > 0) { storePage--; renderStore(); } };
    nextBtn.onclick = () => { storePage++; renderStore(); };
    // The window is drawn at its original 765 x 562 size and scaled down to fit small screens.
    function fitStore() {
        const s = Math.min(1, (window.innerWidth - 8) / 765, (window.innerHeight - 8) / 562);
        store.style.setProperty("--store-scale", s.toFixed(3));
    }
    window.addEventListener("resize", fitStore);
    fitStore();
    function setModeButtons() {
        moveBtn.classList.toggle("on", interactionMode === "move");
        workersBtn.classList.toggle("on", interactionMode === "workers");
        collectBtn.classList.toggle("on", interactionMode === "collect");
        removeBtn.classList.toggle("on", interactionMode === "remove");
        multiBtn.classList.toggle("on", interactionMode === "inspect");
        // The dock button shows the tool in hand.
        pointerBtn.style.backgroundImage = interactionMode === "collect" || interactionMode === "remove"
            ? `url("assets/ui/tools/${interactionMode}.png")` : "";
        pointerBtn.style.backgroundSize = pointerBtn.style.backgroundImage ? "contain" : "";
        buildBtn.classList.toggle("on", store.hidden === false || !!buildChoice);
        pointerBtn.classList.toggle("on", interactionMode !== "inspect" && interactionMode !== "workers");
    }
    buildBtn.onclick = () => {
        sfx("menu");
        buildChoice = null;
        movingItem = null;
        interactionMode = "inspect";
        store.hidden = !store.hidden;
        if (!store.hidden) {
            if (storeCat === STORAGE_TAB) { storeCat = 1; storePage = 0; }
            fitStore();
            renderStore();
        }
        setModeButtons();
    };
    function placeFromStorage(def) {
        store.hidden = true; movingItem = null; selectedWorker = null; interactionMode = "inspect";
        setSelection([]); closeBottomPanel();
        buildChoice = { ...def, stored: true };
        setModeButtons();
        setStatus("Tap an empty tile to place " + def.name + ".");
    }
    if (darts) {
        const dartsBtn = document.getElementById("btn-darts"), giftBtn = document.getElementById("btn-gift");
        for (const [btn, label] of [[dartsBtn, "Darts"], [giftBtn, "Storage"]]) { btn.disabled = false; btn.title = label; btn.setAttribute("aria-label", label); }
        dartsBtn.onclick = () => { sfx("menu"); darts.open(); };
        giftBtn.onclick = () => {
            sfx("menu");
            buildChoice = null; movingItem = null; interactionMode = "inspect";
            storeCat = STORAGE_TAB; storeSub = 0; storePage = 0;
            store.hidden = false; fitStore(); renderStore(); setModeButtons();
        };
        // PopupDarts.checkForDartsPopup: a new week or day is announced once.
        if (darts.refresh()) confirmBox(config.localization_strings.find(l => l.name === "DARTS_FREE_DART_POPUP")?.text || "Play your free dart?", () => darts.open(true));
    }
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
    collectBtn.onclick = () => setTool("collect");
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

    // Player-issued unit moves use the original pathfinder (path.js).
    const findUnitPath = (item, startX, startY, endX, endY) => findPath(placed, MAP_SIZE, item, startX, startY, endX, endY);
    const routeFor = (u, x, y) => { const from = unitPos(u); return findUnitPath(u, from.x, from.y, x, y); };
    const NO_PATH = "No clear path to that location. Move the unit to an accessible tile.";

    async function animateUnitMove(item, targetX, targetY, targetOffsetX = 0, targetOffsetY = 0) {
        const fromTile = { ...unitPos(item) };
        const route = findUnitPath(item, fromTile.x, fromTile.y, targetX, targetY);
        if (!route) {
            setStatus(NO_PATH, true);
            return false;
        }
        const points = [{ x: fromTile.x, y: fromTile.y }, ...route.slice(1).map(p => ({ x: p.x, y: p.y }))];
        points[points.length - 1] = { x: targetX + targetOffsetX, y: targetY + targetOffsetY };
        // Speed is the unit's velocity in px per frame at 30 fps, plus one frame to turn at each tile.
        const velocity = isVillager(item) ? gathering.villagerSpeed() : Number(item.def.velocity) || 3;
        const lengths = [0];   // cumulative frames
        for (let i = 1; i < points.length; i++) lengths[i] = lengths[i - 1] + Math.ceil(screenSpan(points[i - 1], points[i]) / velocity) + 1;
        const routeLength = lengths[lengths.length - 1];
        const from = tileCenter(fromTile.x, fromTile.y);
        const token = item.walkToken = (item.walkToken || 0) + 1;
        item.moving = true;
        item.vis = fromTile;
        // The server saves the destination straight away, so the model does too; `vis` is where the
        // sprite is. A second order during the walk then starts from the right place.
        const fromX = item.x, fromY = item.y;
        forgetUnitFacing(item.item[0], fromX, fromY);
        writeUnitOffset(item.item[0], fromX, fromY, targetX, targetY, targetOffsetX, targetOffsetY);
        item.offsetX = clampSubTile(targetOffsetX);
        item.offsetY = clampSubTile(targetOffsetY);
        item.x = targetX;
        item.y = targetY;
        item.item[1] = targetX;
        item.item[2] = targetY;
        const superseded = () => item.walkToken !== token || item.node.destroyed;
        const to = tileCenter(targetX + targetOffsetX, targetY + targetOffsetY);
        const node = item.node;
        const endZ = (targetX + targetY) * 10 + 7;
        const entry = manifest[item.def.img_name];
        const sprite = node instanceof PIXI.Sprite && Boolean(entry);
        // IsoUnit.updateUnitDirectionTilePixel: the unit turns towards every next tile, not just the last one.
        const headings = points.slice(1).map((point, i) => {
            const p = tileCenter(points[i].x, points[i].y), q = tileCenter(point.x, point.y);
            return p.x === q.x && p.y === q.y ? null : facingFor(q.x - p.x, q.y - p.y);
        });
        const poses = new Map();   // facing -> walk frames and standing pose, all loaded before setting off
        const usable = t => t && t.valid !== false && (t.width > 0 || t.orig?.width > 0) && (t.height > 0 || t.orig?.height > 0);
        await Promise.all([...new Set(headings.filter(Boolean).map(h => h[0]))].map(async facing => {
            if (!sprite) return;
            // Units with exported walk cycles play them; others slide in their idle pose.
            const walk = entry.walk?.[String(facing)];
            const frames = walk ? (await Promise.all(Array.from({ length: walk.frames },
                (_, n) => walkTexture(item.def.img_name, facing, n + 1)))).filter(usable) : [];
            const origin = entry.frameOrigins?.[String(facing)] || entry;
            const idle = { texture: await frameTexture(item.def.img_name, facing),
                ax: origin.ax ?? entry.ax ?? entry.w / 2, ay: origin.ay ?? entry.ay ?? entry.h - 8 };
            // Stand on a frame of the same walk cycle (manifest walk[facing].rest): the separate idle
            // frames turn the head differently, which looked like the unit changing direction.
            const rest = frames.length && walk.rest ? await walkTexture(item.def.img_name, facing, walk.rest) : null;
            poses.set(facing, { frames, ax: walk?.ax, ay: walk?.ay, rest: rest ? { texture: rest, ax: walk.ax, ay: walk.ay } : idle });
        }));
        if (superseded()) return;
        let heading = headings.find(Boolean) || [UNIT_IDLE_FRAME, false];
        const last = [...headings].reverse().find(Boolean);
        if (last) rememberUnitFacing(item.item[0], targetX, targetY, last);
        const show = (texture, ax, ay, cx, cy) => {
            if (sprite) {
                if (usable(texture)) node.texture = texture;
                node.scale.x = heading[1] ? -1 : 1;
                node.x = heading[1] ? cx + ax : cx - ax;
                node.y = cy - ay;
            } else {
                // Placeholder containers draw around the tile centre, so move them by the offset.
                node.x = cx - from.x;
                node.y = cy - from.y;
            }
        };

        const duration = Math.max(1, routeLength) * 1000 / WALK_FPS;
        const started = performance.now();
        await new Promise(resolve => {
            const tick = now => {
                if (superseded()) return resolve();
                const progress = Math.min(1, (now - started) / duration);
                const t = progress;
                const travelled = routeLength * t;
                let segment = 1;
                while (segment < lengths.length - 1 && lengths[segment] < travelled) segment++;
                const segmentLength = lengths[segment] - lengths[segment - 1] || 1;
                const segmentT = Math.max(0, Math.min(1, (travelled - lengths[segment - 1]) / segmentLength));
                const a = points[segment - 1], b = points[segment];
                const tileX = a.x + (b.x - a.x) * segmentT, tileY = a.y + (b.y - a.y) * segmentT;
                const screen = tileCenter(tileX, tileY);
                heading = headings[segment - 1] || heading;
                const pose = poses.get(heading[0]);
                if (pose?.frames.length) show(pose.frames[Math.floor((now - started) / (1000 / WALK_FPS)) % pose.frames.length], pose.ax, pose.ay, screen.x, screen.y);
                else show(pose?.rest.texture, pose?.rest.ax, pose?.rest.ay, screen.x, screen.y);
                item.vis = { x: tileX, y: tileY };
                if (item.c) { item.c.fx = item.vis.x; item.c.fy = item.vis.y; }
                node.zIndex = (tileX + tileY) * 10 + 7;   // depth follows the tile it is on, also on detours
                if (progress < 1) requestAnimationFrame(tick);
                else resolve();
            };
            requestAnimationFrame(tick);
        });
        if (superseded()) return;
        heading = last || heading;
        const rest = poses.get(heading[0])?.rest;
        show(rest?.texture, rest?.ax, rest?.ay, to.x, to.y);
        node.zIndex = endZ;
        if (item.c) { item.c.fx = targetX + item.offsetX; item.c.fy = targetY + item.offsetY; item.c.drawn = true; }
        delete item.vis;
        item.moving = false;
        if (selection.includes(item)) drawRings();
        return true;
    }

    // Plays one of a unit's other original animations (ATAQUE attack, PICAR pick/chop/mine, APAGANDO
    // extinguish fire, MUERTE death) in the direction the unit is facing, then returns to its idle pose.
    // The sheets come from tools/export_sprites.py --anims (manifest "anims"). Nothing in the game calls
    // this yet except the window.__se debug hook; fires will use it.
    async function playUnitAnimation(item, label, { loops = 1, hold = 0 } = {}) {
        const node = item.node;
        const anim = manifest[item.def.img_name]?.anims?.[label];
        if (!anim || !(node instanceof PIXI.Sprite) || item.animating) return false;
        const [facing, mirrored] = unitFacing.get(unitFacingId(item.item[0], item.x, item.y)) || [UNIT_IDLE_FRAME, false];
        const a = anim[String(facing)];
        if (!a) return false;
        const frames = await Promise.all(Array.from({ length: a.frames }, (_, n) => animTexture(item.def.img_name, label, facing, n + 1)));
        if (!frames.every(Boolean)) return false;
        item.animating = true;
        const saved = { texture: node.texture, x: node.x, y: node.y, sx: node.scale.x, tx: item.x, ty: item.y };
        const up = unitPos(item), c = tileCenter(up.x, up.y);
        node.scale.x = mirrored ? -1 : 1;
        node.x = mirrored ? c.x + a.ax : c.x - a.ax;
        node.y = c.y - a.ay;
        const total = frames.length * loops;
        const started = performance.now();
        await new Promise(resolve => {
            const tick = now => {
                const n = Math.floor((now - started) / (1000 / WALK_FPS));
                if (n >= total || item.x !== saved.tx || item.y !== saved.ty) return resolve();
                node.texture = frames[n % frames.length];
                requestAnimationFrame(tick);
            };
            requestAnimationFrame(tick);
        });
        if (hold && item.x === saved.tx && item.y === saved.ty) {
            node.texture = frames[frames.length - 1];
            await new Promise(r => setTimeout(r, hold));
        }
        if (item.x === saved.tx && item.y === saved.ty) {
            node.texture = saved.texture; node.scale.x = saved.sx; node.x = saved.x; node.y = saved.y;
        }
        item.animating = false;
        return true;
    }
    async function runCommand(message, commands, afterSave = null) {
        busy = true;
        if (afterSave) {
            // The local walk animation is presentation-only; it must not hold the
            // global input lock. Start the save and animation, then immediately
            // let the player select or command other objects while this unit walks.
            // API requests remain serialized by api.js so server command order is kept.
            const saveRequest = api.sendCommands(commands);
            const animation = Promise.resolve().then(() => afterSave());
            busy = false;

            animation.then(() => {
                buildChoice = null;
                if (movingItem) movingItem.node.alpha = 1;
                movingItem = null;
                selectedWorker = null;
            }).catch(error => {
                setStatus("Movement animation failed: " + error.message, true);
            });

            saveRequest.catch(async error => {
                setStatus("Move could not be saved: " + error.message, true);
                // Reconcile only after the local animation has settled, otherwise
                // refreshVillage() would destroy/recreate sprites mid-walk.
                busy = true;
                try {
                    await animation.catch(() => {});
                    await refreshVillage();
                } catch (refreshError) {
                    setStatus("Move could not be saved or refreshed: " + refreshError.message, true);
                } finally {
                    busy = false;
                }
            });
            return;
        }
        try {
            await api.sendCommands(commands);
            await refreshVillage();
            buildChoice = null;
            if (movingItem) movingItem.node.alpha = 1;
            movingItem = null;
            selectedWorker = null;
        } catch (error) {
            setStatus("Action may have been saved, but the village could not refresh: " + error.message, true);
        } finally {
            busy = false;
        }
    }

    app.renderer.on("resize", applyView);
    await gathering.populate();
    await animals?.populate();
    combat.attach(combat.snapshot());   // gives a newly spawned villager its combat state
    gathering.regrow();
    if (island) startIsland();
    // Nearest tile no footprint covers.
    function freeTile(tx, ty) {
        for (let r = 0; r < 12; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
            const x = tx + dx, y = ty + dy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) === r && x >= 0 && y >= 0 && x < MAP_SIZE && y < MAP_SIZE
                && island?.def.shape?.[Math.floor(x / 20) + 5 * Math.floor(y / 20)] !== 5      // never into a quest island's water
                && !placed.some(p => x >= footX(p) && x <= p.x && y >= footY(p) && y <= p.y)) return [x, y];
        }
        return [tx, ty];
    }
    function startIsland() {
        document.body.classList.add("on-quest");
        quest = (island.survival ? createSurvival : island.attack ? createAttack : createQuest)(island, {
            config,
            itemDefs, placed, api, townId,
            confirm: (message, yes) => confirmBox(message, yes),
            focus: p => { const c = tileCenter(p.x, p.y); centerOn(c.x, c.y); },
            selectArmy: () => setSelection(placed.filter(p => p.mine && combat.isAlive(p))),
            spawnFoe: async (unit, x, y, stats) => {
                const def = itemDefs.get(unit);
                const item = [unit, ...freeTile(x, y), 0, 0, 0];
                island.foes.add(item);
                map.items.push(item);
                await addItem(item);
                const p = placed.find(q => q.item === item);
                if (!p) return null;
                p.def = { ...def, ...stats };
                combat.add(p);
                return p;
            },
            // Scenery put down by a quest script, on the exact tile (rocks that close a path).
            spawnProp: async (unit, x, y) => {
                const item = [unit, x, y, 0, 0, 0];
                island.neutral.add(item);
                map.items.push(item);
                await addItem(item);
                combat.refreshObstacles();
                return placed.find(q => q.item === item) || null;
            },
            spawnOwn: async (unit, x, y) => {
                const item = [unit, ...freeTile(x, y), 0, 0, 0];
                island.mine.add(item);
                map.items.push(item);
                await addItem(item);
                const p = placed.find(q => q.item === item) || null;
                if (p) combat.add(p);
                return p;
            },
            remove: removeEntry,
            combat, layer: objects,
            mark: async p => {
                const icon = new PIXI.Sprite(await PIXI.Assets.load("assets/ui/icon_collect.png"));
                icon.anchor.set(0.5, 1);
                icon.position.set(p.node.x + p.node.width / 2, p.node.y);
                icon.zIndex = 1e6;
                objects.addChild(icon);
                return icon;
            },
        });
        quest.start();
        const c = tileCenter(island.def.start[0], island.def.start[1]);
        centerOn(c.x, c.y);
    }
    window.__se = { magic, quest, island, combat, gathering, map, refreshVillage, playUnitAnimation, app, world, view, placed, centerOn, missing, animateUnitMove, openFriendsPanel, closeBottomPanel }; // handy for debugging in the console

    if (missing) console.info(`${missing} item(s) drawn as placeholders (sprite not exported yet — see tools/export_sprites.py)`);
}

function findFreeTile(x, y, w, h, placed) {
    x = x - w + 1; y = y - h + 1;   // first tile of the footprint
    const occupied = (tx, ty) => placed.some(p =>
        tx < footX(p) + p.w && tx + 1 > footX(p) && ty < footY(p) + p.h && ty + 1 > footY(p)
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

function placeholder(def, x, y, w, h, isUnit, offsetX = 0, offsetY = 0) {
    if (isUnit) return unitPlaceholder(def, x + offsetX, y + offsetY);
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

main().then(finishBootScreen).catch(err => {
    console.error(err);
    failBootScreen(err);
    setStatus("Could not load the game: " + err.message, true);
});
