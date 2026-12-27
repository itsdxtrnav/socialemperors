// Daily darts, after the original popups/PopupDarts.as (art from PopupDartsMC), and the storage
// ("gift box") the prizes go to. 25 balloons hide 6 units; one free dart a day, more for cash.
import * as api from "./api.js";

const UI = "assets/ui/darts/";
const THUMBS = "/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/";
const WEEK = 7 * 86400, BALLOONS = 25;
// Balloon colour by original MovieClip name balloon01..25 (symbols 713, 721, 729, 737).
const COLOUR = [0, 1, 0, 2, 3, 2, 2, 0, 1, 2, 3, 3, 1, 3, 0, 3, 0, 0, 1, 2, 1, 2, 3, 0, 3];
const SPOT = [[-279, -210.55], [-219, -211.55], [-154, -212.55], [-87, -212.55], [-23, -210.55], [-280, -150.55], [-215, -150.55],
    [-146, -149.55], [-87, -146.55], [-26, -151.55], [-282, -87.55], [-217, -84.55], [-152, -86.55], [-89, -84.55], [-31, -88.55],
    [-282, -16.55], [-220, -23.55], [-154, -25.55], [-88, -23.55], [-23, -22.55], [-277, 40.4], [-217, 37.4], [-154, 43.4],
    [-86, 38.4], [-23, 40.4]];
// Which of the six prizes each balloon hides, before the seeded shuffle: 1, 1, 4, 4, 7, 8 balloons.
const PRIZES = [0, 1, 2, 3, 2, 3, 2, 3, 2, 3, ...Array(7).fill(4), ...Array(8).fill(5)];

// utils/RandomGenerator (Park-Miller) with GameStatic.shuffleArrayWithSeed.
function shuffle(list, seed) {
    const from = [...list], n = from.length, out = [];
    let s = seed >>> 0;
    for (let i = 0; i < n; i++) {
        s = s * 16807 % 2147483647;
        out.push(from.splice(Math.floor(s / 2147483647 * (n - i)), 1)[0]);
    }
    return out;
}

export function createDarts(ctx) {
    const { config, itemDefs, info, townId, sfx } = ctx;
    const state = info.privateState || (info.privateState = {});
    const price = Number(config.globals?.DART_COST_CASH) || 20;
    const words = new Map((config.localization_strings || []).map(l => [l.name, l.text]));
    const say = (name, value = "") => String(words.get(name) ?? "").replaceAll("#0#", value);
    const weeks = (config.darts_items || []).filter(w => w.items?.length);
    const now = () => Math.floor(Date.now() / 1000);
    // The real weekly list ended in September 2012 (the last entry is empty), so it repeats from the start.
    function week() {
        if (!weeks.length) return null;
        const first = Date.parse(weeks[0].start_date.replace(" ", "T")) / 1000;
        const n = Math.floor((now() - first) / WEEK);
        return { ...weeks[((n % weeks.length) + weeks.length) % weeks.length], start: first + n * WEEK };
    }
    const save = command => api.sendCommands([command]).catch(error => ctx.setStatus("Could not save: " + error.message, true));

    // checkForDartsReset: a new week clears the board, a new day gives a free dart. True if either happened.
    function refresh() {
        const current = week();
        if (!current) return false;
        const shot = state.dartsBalloonsShot || (state.dartsBalloonsShot = []);
        if (!(Number(state.timeStampDartsReset) >= current.start)) {
            const seed = 1 + Math.floor(Math.random() * 2147483646);
            Object.assign(state, { timeStampDartsReset: now(), timeStampDartsNewFree: now(), dartsBalloonsShot: [], dartsRandomSeed: seed, dartsHasFree: true, dartsGotExtra: false });
            save(["darts_reset", seed]);
            return true;
        }
        const day = t => new Date(t * 1000).toDateString();
        if (day(Number(state.timeStampDartsNewFree) || 0) !== day(now()) && shot.length < BALLOONS) {
            state.timeStampDartsNewFree = now(); state.dartsHasFree = true;
            save(["darts_new_free"]);
            return true;
        }
        return false;
    }

    // ---- Storage ----------------------------------------------------------------
    const gifts = () => (Array.isArray(state.gifts) ? state.gifts : (state.gifts = []));
    function give(id) {
        const list = gifts();
        while (list.length <= id) list.push(0);
        list[id]++;
    }
    function take(id) {
        const list = gifts();
        if (list[id] > 0) list[id]--;
        while (list.length && !list[list.length - 1]) list.pop();
        return list[id] || 0;
    }

    const el = (tag, cls, parent, value) => {
        const node = document.createElement(tag); if (cls) node.className = cls;
        if (value !== undefined) node.textContent = value;
        parent?.appendChild(node); return node;
    };
    const button = (cls, parent, label, value) => {
        const node = el("button", cls, parent, value); node.type = "button";
        node.setAttribute("aria-label", label); node.title = label; return node;
    };
    const image = (src, cls, parent) => { const img = el("img", cls, parent); img.src = src; img.alt = ""; img.draggable = false; return img; };
    const thumb = (id, cls, parent) => image(THUMBS + itemDefs.get(id)?.img_name + ".jpg", cls, parent);
    const put = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };

    let cover = null, throwing = false, closeable = true, timers = [];
    const later = (fn, ms) => timers.push(setTimeout(fn, ms));
    function close() {
        if (!closeable) return;
        timers.forEach(clearTimeout); timers = [];
        cover?.remove(); cover = null; throwing = false;
    }
    function open(width, height, cls) {
        closeable = true; close();
        cover = el("div", "ms-cover", document.body);
        const box = el("div", "ms-box " + cls, cover);
        box.setAttribute("role", "dialog");
        const fit = () => Math.min(1, (window.innerWidth - 8) / width, (window.innerHeight - 8) / height);
        Object.assign(box.style, { width: width + "px", height: height + "px", zoom: fit() });
        box.fit = () => { box.style.zoom = fit(); };
        return box;
    }
    window.addEventListener("resize", () => cover?.firstChild?.fit?.());
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });

    // ---- The game ---------------------------------------------------------------
    function openDarts(ready = false) {
        refresh();
        const current = week();
        const box = open(766, 575, "dt-box");
        box.style.backgroundImage = `url("${UI}window.png")`;
        el("h2", "dt-title", box, say("TITLE_TUTORIAL_DARTS"));
        const x = button("dt-x", box, "Close"); x.onclick = close;
        const help = button("dt-help", box, "Help"); help.onclick = () => {
            const sheet = el("div", "dt-helpsheet", box);
            el("p", "", sheet, say("TITLE_DESCRIPTION_DARTS"));
            sheet.onclick = () => sheet.remove();
        };
        if (!current) { el("p", "dt-info", box, say("DARTS_COME_BACK")); return; }

        const countdown = el("div", "dt-countdown", box);
        const tick = () => {
            const s = Math.max(0, current.start + WEEK - now()), two = n => String(n).padStart(2, "0");
            countdown.textContent = `${Math.floor(s / 86400)}d ${two(Math.floor(s / 3600) % 24)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`;
            if (countdown.isConnected) later(tick, 1000);
        };
        tick();

        const hidden = shuffle(PRIZES, Number(state.dartsRandomSeed) || 0);
        const shot = state.dartsBalloonsShot;
        const found = new Set(shot.map(i => hidden[i]));
        const cards = current.items.map((id, i) => {
            const card = el("div", "dt-card", box); card.style.left = (34.5 + i * 90) + "px";
            const back = image(UI + "card_1.png", "", card);
            el("small", "", card, say(i < 2 ? "DARTS_RARE" : i < 4 ? "DARTS_UNCOMMON" : "DARTS_COMMON"));
            const show = () => {
                if (card.querySelector(".dt-thumb")) return;
                back.src = UI + "card_2.png"; thumb(id, "dt-thumb", card);
                el("span", "", card, itemDefs.get(id)?.name);
            };
            if (found.has(i)) show();
            return show;
        });
        const extra = el("div", "dt-card dt-extra", box);
        const extraBack = image(UI + (found.size === 6 ? "extra_2.png" : "extra_1.png"), "", extra);
        thumb(current.extra_item, "dt-thumb", extra);
        el("span", "", extra, itemDefs.get(current.extra_item)?.name);
        el("div", "dt-collect", box, say("DARTS_COLLECT_FOR_EXTRA"));
        el("div", "dt-free", box, say("DARTS_FREE"));

        const preview = el("div", "dt-preview", box);
        const text = el("p", "dt-info", box), note = el("p", "dt-note", box);
        const play = button("dt-play", box, "Play"); image(UI + "play.png", "", play);
        const label = el("span", "", play), coin = el("i", "", play);
        const aim = image(UI + "dart_1.png", "dt-aim", box); aim.hidden = true;

        function idle() {
            preview.textContent = ""; note.textContent = ""; aim.hidden = true; throwing = false; closeable = true;
            if (shot.length >= BALLOONS) { text.textContent = say("DARTS_COME_BACK"); play.hidden = true; return; }
            text.textContent = say("DARTS_CLICK_ON_PLAY");
            play.hidden = false;
            label.textContent = state.dartsHasFree ? say("DARTS_BUTTON_PLAY") : say("DARTS_BUTTON_PLAY_FOR", price);
            coin.hidden = !!state.dartsHasFree; play.classList.toggle("paid", !state.dartsHasFree);
        }
        let paid = false;
        function aimDart() {
            text.textContent = say("DARTS_THROW"); play.hidden = true;
            throwing = true; closeable = false; aim.hidden = false; aim.src = UI + "dart_1.png";
            put(aim, 180, 230);
        }
        play.onclick = () => {
            paid = !state.dartsHasFree;
            if (paid) {
                if (Number(info.playerInfo.cash) < price) { ctx.setStatus("Not enough cash.", true); note.textContent = "Not enough cash."; return; }
                info.playerInfo.cash -= price; ctx.updateHud();
            }
            aimDart();
        };
        const point = e => {
            const r = box.getBoundingClientRect();
            return [(e.clientX - r.left) / r.width * 766 - 37, (e.clientY - r.top) / r.height * 575 - 24];
        };
        box.addEventListener("pointermove", e => { if (throwing && aim.dataset.flying !== "1") put(aim, ...point(e)); });

        SPOT.forEach(([bx, by], i) => {
            const col = Math.round((bx + 279) / 64), row = Math.round((by + 211) / 63);
            const node = button("dt-balloon", box, "Balloon " + (i + 1));
            put(node, 118 + col * 63.4 - 45, 104 + row * 63.4 - 45);
            const art = image(`${UI}balloon${COLOUR[i]}_${shot.includes(i) ? 4 : 1}.png`, "", node);
            node.disabled = shot.includes(i);
            node.onclick = e => {
                if (!throwing || aim.dataset.flying === "1") return;
                put(aim, ...(e.detail ? point(e) : [parseFloat(node.style.left) + 8, parseFloat(node.style.top) + 21]));
                aim.dataset.flying = "1"; node.disabled = true;
                for (let f = 2; f <= 8; f++) later(() => { aim.src = `${UI}dart_${f}.png`; }, (f - 1) * 45);
                later(() => hit(i, art), 8 * 45);
            };
        });

        function hit(i, art) {
            sfx("collect");
            [2, 3, 4].forEach((f, n) => later(() => { art.src = `${UI}balloon${COLOUR[i]}_${f}.png`; }, n * 80));
            const prize = hidden[i], id = current.items[prize];
            shot.push(i); found.add(prize); cards[prize]();
            const bonus = !state.dartsGotExtra && found.size === 6;
            const won = bonus ? [id, current.extra_item] : [id];
            won.forEach(give);
            if (bonus) { state.dartsGotExtra = true; extraBack.src = UI + "extra_2.png"; }
            api.sendCommands([["store_add_items", JSON.stringify(won)], ["darts_shoot_balloon", i, paid ? 1 : 0, bonus ? 1 : 0]])
                .catch(error => ctx.setStatus("Could not save: " + error.message, true));
            state.dartsHasFree = false;
            aim.hidden = true; aim.dataset.flying = ""; throwing = false; closeable = true;
            text.textContent = `${say("DARTS_YOU_WIN")}\n${itemDefs.get(id)?.name}`;
            note.textContent = say("DARTS_GIFT_BOX");
            preview.textContent = ""; thumb(id, "", preview);
            later(() => {
                if (!bonus) { idle(); return; }
                preview.textContent = ""; thumb(current.extra_item, "", preview);
                text.textContent = `${say("DARTS_WIN_EXTRA")}\n${itemDefs.get(current.extra_item)?.name}`;
                later(idle, 4000);
            }, 3000);
        }
        idle();
        if (ready && state.dartsHasFree && shot.length < BALLOONS) aimDart();
    }

    // The original keeps won and stored things in the gift box until they are placed on the map.
    function openStorage() {
        const box = open(584, 362, "ms-list st-box");
        box.style.backgroundImage = 'url("assets/ui/missions/list.png")';
        el("h2", "", box, "Storage");
        const x = button("ms-x", box, "Close"); x.onclick = close;
        const grid = el("div", "st-grid", box);
        gifts().forEach((count, id) => {
            const def = itemDefs.get(id);
            if (!count || !def) return;
            const card = button("st-card", grid, "Place " + def.name);
            thumb(id, "", card); el("span", "", card, def.name); el("b", "", card, "x" + count);
            card.onclick = () => { close(); ctx.place(def); };
        });
        if (!grid.children.length) el("p", "st-empty", grid, "Your storage is empty.");
    }

    return {
        open: openDarts, openStorage, refresh,
        // A stored item was put on the map: returns how many are left.
        placed(id, x, y) { save(["place_gift", id, x, y, townId, 0]); return take(id); },
    };
}
