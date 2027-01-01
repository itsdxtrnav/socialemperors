// Survival mode (popups/PopupSurvival, quest/QuestSurvival, battle/IASurvival): your 30 strongest units
// hold the Relic against waves for as long as they can. Surviving long enough wins a unit; nothing is
// ever lost. Three lives, one back every three hours. Only the first two maps were ever released.
import { armyOf } from "./quest.js";
import { MAP_SIZE } from "./iso.js";

const SHAPE = [10, 6, 6, 6, 11, 8, 3, 3, 3, 9, 8, 3, 3, 3, 9, 8, 3, 3, 3, 9, 12, 7, 7, 7, 13];
const RELIC = 1253, ARMY = 30, BOSS_WEAVES = 2, WEAVE_UNITS = 5, AFTER_BOSS = 5000, MAX_KAMIKAZES = 80, GO_ON = 30;
const LIFE_MS = 3 * 3600000, LIFE_CASH = 3;
const POINTS = [[5, 95], [95, 5], [95, 95], [5, 5], [50, 95], [95, 50], [50, 5], [5, 50]];
// [units, seconds to the next wave, count, boss, waves of this kind, seconds between waves while a boss lives]
export const SURVIVAL_MAPS = [
    { id: "100000035", name: "Corrupted Egypt", land: 1, prizes: [[619, 5], [577, 8], [662, 12], [629, 15]],
        waves: [[[593], 20, 8, 0, 4], [[669], 5, 1, 1, 1, 20], [[613, 594], 18, 8, 0, 4], [[538], 5, 1, 1, 1, 20],
            [[614, 595], 15, 8, 0, 4], [[665], 5, 1, 1, 1, 20], [[613, 596], 10, 8, 0, 4], [[671], 5, 1, 1, 1, 20],
            [[612, 614, 597], 8, 8, 0, 4], [[753], 5, 6, 1, 1, 20], [[743], 3, 5, 0, 1000]] },
    { id: "100000036", name: "Darklands", land: 4, prizes: [[607, 5], [655, 8], [687, 12], [652, 15]],
        waves: [[[558], 20, 8, 0, 4], [[667], 5, 4, 1, 1, 20], [[729, 643], 18, 8, 0, 4], [[742], 5, 1, 1, 1, 20],
            [[730, 715], 15, 8, 0, 4], [[745], 5, 1, 1, 1, 20], [[619, 687, 620], 10, 8, 0, 4], [[754], 5, 2, 1, 1, 20],
            [[712, 621, 624], 8, 8, 0, 4], [[723], 5, 2, 1, 1, 20], [[743], 3, 5, 0, 1000]] },
];
const THUMBS = "/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/";
const num = v => Number(v) || 0;
const time = s => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));

export const survivalIdFromUrl = () => new URLSearchParams(location.search).get("survival");

export function livesLeft(state) {
    const used = (state.survivalVidaTimeStamp || []).filter(t => Date.now() - num(t) * 1000 < LIFE_MS);
    return { free: Math.max(0, 3 - used.length), extra: num(state.survivalVidasExtra), next: used.length ? num(used[0]) * 1000 + LIFE_MS - Date.now() : 0 };
}

export async function openSurvival({ api, cover }) {
    await api.loadSession();
    const [config, info] = await Promise.all([api.getGameConfig(), api.getPlayerInfo()]);
    const defs = new Map(config.items.map(i => [num(i.id), i]));
    const state = info.privateState;
    cover.innerHTML = "";
    const win = el("div", "pvp-window sv-window", cover);
    const head = el("div", "pvp-head", win);
    el("b", "", head, "SURVIVAL MODE!!");
    const close = el("button", "", head, "×");
    close.type = "button"; close.setAttribute("aria-label", "Close");
    close.onclick = () => { cover.hidden = true; };
    el("p", "", win, "Protect the central Relic! Your 30 most powerful units fight, and you won't lose any. Resist long enough and win a unit.");
    const lives = el("div", "sv-lives", win);
    const text = el("span", "", lives);
    const buy = el("button", "", lives, `Buy life for ${LIFE_CASH} cash`);
    buy.type = "button";
    const maps = SURVIVAL_MAPS.map(map => {
        const row = el("div", "sv-map", win);
        const title = el("div", "sv-title", row);
        el("b", "", title, map.name);
        const best = num(state.survivalMaps?.[map.id]?.tp);
        el("span", "", title, best ? `Best time: ${time(best)}` : "");
        const prizes = el("div", "sv-prizes", row);
        for (const [unit, minutes] of map.prizes) {
            const def = defs.get(unit), cell = el("figure", "", prizes);
            if (def) Object.assign(el("img", "", cell), { src: THUMBS + encodeURIComponent(def.img_name) + ".jpg", alt: def.name, title: def.name });
            el("figcaption", "", cell, `${minutes} min.`);
        }
        const play = el("button", "", row, "Play");
        play.type = "button";
        play.onclick = () => { location.href = "?survival=" + map.id; };
        return play;
    });
    for (const name of ["Sieged Heaven", "Frozen Realm", "Lost Land"]) el("div", "sv-soon", win, `${name} · Coming soon`);
    const refresh = () => {
        const l = livesLeft(state);
        text.textContent = `Lives: ${l.free + l.extra}` + (l.free < 3 && l.next > 0 ? ` · next life in ${time(l.next / 60000)} h` : "");
        for (const play of maps) play.disabled = l.free + l.extra < 1;
    };
    buy.onclick = async () => {
        if (num(info.playerInfo.cash) < LIFE_CASH) { buy.textContent = "Not enough cash"; return; }
        info.playerInfo.cash = num(info.playerInfo.cash) - LIFE_CASH;
        state.survivalVidasExtra = num(state.survivalVidasExtra) + 1;
        refresh();
        await api.sendCommands([["add_survival_vida_extra"]]);
    };
    refresh();
}

// The map is loaded like a quest island: the saved scenery, the Relic, and your army around it.
export async function loadSurvival(id, { api, info, itemDefs }) {
    const map = SURVIVAL_MAPS.find(m => m.id === id);
    const data = map && await api.getNeighborInfo(id);
    if (!data?.map?.items) throw new Error("Unknown survival map " + id);
    const home = info.map;
    const foes = new Set(), neutral = new Set(), mine = new Set(), gifts = new Set();
    const items = data.map.items.map(i => [...i]);
    const taken = new Set();
    let relic = null;
    for (const item of items) {
        const d = itemDefs.get(num(item[0]));
        if (!d) continue;
        if (num(item[0]) === RELIC) { mine.add(item); relic = item; } else neutral.add(item);
        const w = num(d.width) || 1, h = num(d.height) || 1;
        for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) taken.add(`${item[1] - x},${item[2] - y}`);
    }
    if (!relic) throw new Error("Survival map without a Relic: " + id);
    const start = [relic[1], relic[2]];
    const spot = () => {
        for (let r = 1; r < 30; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
            const x = start[0] + dx, y = start[1] + dy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || taken.has(`${x},${y}`)) continue;
            taken.add(`${x},${y}`);
            return [x, y];
        }
        return start;
    };
    const power = unit => num(itemDefs.get(unit)?.attack) * num(itemDefs.get(unit)?.life);
    for (const unit of armyOf(home, itemDefs).sort((a, b) => power(b) - power(a)).slice(0, ARMY)) {
        const item = [unit, ...spot(), 0, 0, 0];
        items.push(item); mine.add(item);
    }
    return { survival: true, id, map: { ...home, items, expansions: Array.from({ length: 25 }, (_, i) => i + 1), skin: data.map.skin, h5Camp: [] },
        def: { start, shape: SHAPE, land: map.land }, spec: map, foes, neutral, mine, gifts, items, relic };
}

export function createSurvival(survival, ctx) {
    const { placed, api, itemDefs } = ctx;
    const { waves } = survival.spec;
    let clock = 0, next = 3000, spawns = 0, current = 0, boss = null, weaves = 0, over = false, started = false, think = 0, spawning = false;
    const enemies = new Set();
    const bar = document.getElementById("quest-bar");
    const text = bar.querySelector("span");
    bar.hidden = false;
    bar.querySelector("#quest-army").onclick = () => ctx.selectArmy();
    bar.querySelector("#quest-retreat").onclick = () => ctx.confirm("Are you sure you want to exit the survival map?", () => finish());
    const relic = () => placed.find(p => p.item === survival.relic);
    const banner = message => {
        const node = el("div", "sp-banner", document.body, message);
        setTimeout(() => node.remove(), 2500);
    };
    const report = () => {
        const r = relic();
        text.textContent = `${time(clock / 1000)} · Relic ${r ? Math.max(0, Math.round(r.health)) : 0}/${num(r?.def.life)} · Enemies ${enemies.size}`;
    };

    // getEnemyIds + spawnEnemies.
    async function wave() {
        const last = waves.length - 1;
        if (boss && weaves >= BOSS_WEAVES) { next = Infinity; return; }
        let index = 0;
        if (!boss) spawns++;
        for (let from = 0; index < waves.length && !(spawns > from && spawns <= from + waves[index][4]); index++) from += waves[index][4];
        index = Math.min(index, last);
        let units, everywhere = false;
        if (boss) {                       // the previous wave again, from all eight directions
            weaves++;
            const [kinds] = waves[current - 1];
            units = Array.from({ length: WEAVE_UNITS }, () => kinds[Math.floor(Math.random() * kinds.length)]);
            everywhere = true;
            next = clock + waves[current][5] * 1000;
        } else {
            current = index;
            const [kinds, seconds, count, isBoss, , weaveSeconds] = waves[index];
            if (isBoss) {
                boss = new Set();
                weaves = 0;
                units = Array.from({ length: count }, (_, i) => kinds[i % kinds.length]);
                next = clock + weaveSeconds * 1000;
                banner("BOSS IS COMING!!!");
            } else {
                units = Array.from({ length: count }, () => kinds[Math.floor(Math.random() * kinds.length)]);
                next = clock + seconds * 1000;
                if (index === last) { if (enemies.size >= MAX_KAMIKAZES) return; everywhere = true; }
                banner(`ENEMY WAVE ${spawns} IS COMING!!!`);
            }
        }
        const isBossWave = boss && !everywhere;
        const points = everywhere ? POINTS : [POINTS[Math.floor(Math.random() * POINTS.length)]];
        for (const [x, y] of points) for (const unit of units) {
            if (over || !itemDefs.get(unit)) continue;
            const p = await ctx.spawnFoe(unit, x, y);
            if (!p) continue;
            p.summoned = true;            // no gold or XP in survival
            enemies.add(p);
            if (isBossWave) boss.add(p);
        }
    }

    // IASurvival: go for the Relic, but turn on a defender who gets close.
    function march() {
        const r = relic();
        if (!r?.c) return;
        const defenders = placed.filter(p => p.mine && p.def.type === "u" && p.c && !p.c.dead);
        for (const e of enemies) {
            if (!e.c || e.c.dead) continue;
            const busy = defenders.some(d => Math.hypot(d.c.fx - e.c.fx, d.c.fy - e.c.fy) <= 4);
            if (!busy && e.c.target !== r) Object.assign(e.c, { target: r, forced: true, route: null, slotFor: null });
            else if (busy && e.c.target === r && e.c.forced) Object.assign(e.c, { target: null, forced: false, route: null, slotFor: null });
        }
    }

    function update(ms) {
        if (over || !started) return;
        clock += ms;
        if (clock >= next && !spawning) { spawning = true; wave().finally(() => { spawning = false; }); }
        think += ms;
        if (think >= 1000) { think = 0; march(); report(); }
    }
    function onDeath(p) {
        if (over) return;
        if (p.item === survival.relic) return finish(true);
        if (!enemies.delete(p)) return;
        if (boss?.delete(p) && !boss.size) { boss = null; next = clock + AFTER_BOSS; return; }
        const kamikazes = current >= waves.length - 1 && enemies.size < GO_ON;
        if ((!enemies.size || kamikazes) && !boss && !spawning) next = Math.min(next, clock + 500);
    }
    async function finish(destroyed = false) {
        if (over) return;
        over = true;
        const seconds = Math.floor(clock / 1000);
        const prize = survival.spec.prizes.filter(([, minutes]) => seconds >= minutes * 60).pop();
        const def = prize && itemDefs.get(prize[0]);
        api.sendAlways([["end_survival", survival.id, seconds, JSON.stringify(def ? { [prize[0]]: 1 } : {})]]).catch(() => {});
        const cover = el("div", "ex-cover", document.body);
        const box = el("div", "bank", cover);
        el("h2", "", box, def ? "Good Job!!" : "Try it again");
        if (destroyed) el("p", "", box, "YOUR RELIC HAS BEEN DESTROYED!!!");
        el("p", "", box, `Your survival time was ${time(seconds)}`);
        if (def) {
            el("p", "", box, `You win a prize! ${def.name} is in your storage.`);
            Object.assign(el("img", "sv-won", box), { src: THUMBS + encodeURIComponent(def.img_name) + ".jpg", alt: def.name });
        }
        const ok = el("button", "bank-go", box, "Ok");
        ok.type = "button";
        ok.onclick = () => { location.href = location.pathname; };
    }
    function start() {
        started = true;
        // A life is spent on entering.
        api.sendAlways([["start_survival"]]).catch(() => {});
        report();
    }
    return { update, start, onDeath, paused: () => false, tap: () => false, markerAt: () => null };
}
