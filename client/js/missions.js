// King Arthur's Missions, after the original managers/MissionsManager.as and popups/MissionPopup.as:
// goals in id order, 15 open at a time, gold rewards, and skipping for cash. The goal table
// (assets/missions.json) is Constants.MISSIONS; titles, texts and rewards come from the game config.
import * as api from "./api.js";

const UI = "assets/ui/missions/";
const PHOTOS = "/default01.static.socialpointgames.com/static/socialempires/images_new/";
const ACTIVE = 15, ROWS = 5, HOST = "Arthur";

// ---- What happened this session ------------------------------------------------
// The original counts these in memory. Our quest and attack islands are separate page
// loads, so they are kept for the browser tab instead.
let key = "se-missions";
const stats = () => { try { return JSON.parse(sessionStorage.getItem(key)) || {}; } catch { return {}; } };
const save = s => { try { sessionStorage.setItem(key, JSON.stringify(s)); } catch { /* private window */ } };
export function setMissionUser(user) { key = "se-missions-" + user; }
export function recordMission(name, id = "", amount = 1) {
    const s = stats(), k = id === "" ? name : name + ":" + id;
    s[k] = (s[k] || 0) + amount; save(s);
}
export function recordMissionMax(name, id, value) {
    const s = stats(), k = name + ":" + id;
    s[k] = Math.max(s[k] || 0, value); save(s);
}
export function recordCollect(def) {
    recordMission("collected", "s" + Number(def.subcat_functional));
    recordMission("collected", "i" + Number(def.id));
}
export function recordKill(def, isBuilding) {
    const name = isBuilding ? "destroyed" : "killed";
    recordMission(name, "s" + Number(def.subcat_functional));
    recordMission(name, "i" + Number(def.id));
    if (!isBuilding) recordMission("killedEnemy");
}

// ---- The goals -----------------------------------------------------------------
export async function createMissions(ctx) {
    const { config, itemDefs, info, map, townId, placed } = ctx;
    const table = await fetch("assets/missions.json").then(r => r.json());
    // config/patch/missions_0_1.json appends placeholder entries for ids 0 and 1: the first (real) one wins.
    const text = new Map();
    for (const m of config.missions || []) if (!text.has(Number(m.id))) text.set(Number(m.id), m);
    const price = Number(config.globals?.PRICE_COMPLETE_GOAL) || 0;
    const state = info.privateState || (info.privateState = {});
    const completed = new Set((state.completedMissions || []).map(Number));
    const rewarded = new Set((state.rewardedMissions || []).map(Number));
    const last = table.length - 1;
    const active = () => {
        const out = [];
        for (let id = 1; id <= last && out.length < ACTIVE; id++) if (!completed.has(id) || !rewarded.has(id)) out.push(id);
        return out;
    };
    const named = s => String(s ?? "").replaceAll("#0#", HOST);

    const list = v => (Array.isArray(v) ? v : [v]).map(Number);
    const own = () => placed.filter(p => !p.camp && !p.node?.destroyed);
    const defOf = id => itemDefs.get(Number(id));
    // Units on the map plus those working inside buildings.
    const elements = () => own().flatMap(p => [p.def, ...(Array.isArray(p.item[6]) ? p.item[6].map(u => defOf(Array.isArray(u) ? u[0] : u)) : [])]).filter(Boolean);
    const contained = (match, unit) => own().filter(p => match(p.def)).reduce((n, p) =>
        n + (Array.isArray(p.item[6]) ? p.item[6] : []).filter(u => unit(defOf(Array.isArray(u) ? u[0] : u))).length, 0);
    const sub = d => Number(d?.subcat_functional);
    const sum = (s, name, prefix, ids) => ids.reduce((n, id) => n + (s[name + ":" + prefix + id] || 0), 0);

    // [done, goal]. Goals that need something this client does not have yet stay at 0.
    function progress(id) {
        const [, type, a, b, c] = table[id] || [];
        const s = stats(), of = (n, goal) => [Number(n) || 0, Number(goal)], flag = v => of(v ? 1 : 0, 1);
        switch (type) {
            case "BUILT_SUBCATFUNC": case "SUBCATFUNC_COUNT": return of(elements().filter(d => sub(d) === a).length, b);
            case "BUILT_ID": case "TRAINED_ID": return of(elements().filter(d => list(a).includes(Number(d.id))).length, b);
            case "CONTAINED_SUBCATFUNC": return of(contained(d => sub(d) === a, u => sub(u) === b), c);
            case "CONTAINED_ID": return of(contained(d => list(a).includes(Number(d.id)), u => sub(u) === b), c);
            case "UNITS_IN_REFUGE": return of(contained(d => sub(d) === 1311, () => true), a);
            case "COLLECTED_SUBCATFUNC": return of(sum(s, "collected", "s", [a]), b);
            case "COLLECTED_ID": return of(sum(s, "collected", "i", list(a)), b);
            case "CAPTURED_SUBCATFUNC": return of(sum(s, "captured", "s", [a]), b);
            case "KILLED_SUBCATFUNC": return of(sum(s, "killed", "s", [a]), b);
            case "KILLED_ID": return of(sum(s, "killed", "i", list(a)), b);
            case "DESTROYED_ID": return of(sum(s, "destroyed", "i", list(a)), b);
            case "KILLED_ENEMY": return of(s.killedEnemy, a);
            case "POPULATION": return of(ctx.population(), a);
            case "EXPAND": case "OWN_BIG_TILES": return of(map.expansions?.length, a);
            case "ZOOM": return flag(s.zoom);
            case "SACRIFICE_UNIT": return of(s.sacrificed, a);
            case "HEAL_UNITS_WITH_HEALING_SPRING": return of(s.healed, a);
            case "USE_SELECTION_TOOL": return flag(s.selectionTool);
            case "MOVE_UNITS": return flag(s.movedUnits);
            case "DEFEAT_ALL_TROLLS": return flag(s.trollsDefeated);
            case "MOVE_SUBCATFUNC_BUILDING": return of(s["moved:s" + a], b);
            case "SELECT_TIME_SUBCATFUNC": return flag((s["time:s" + a] || 0) >= b);
            case "SELECT_TIME_ID": return flag(list(a).some(i => (s["time:i" + i] || 0) >= b));
            case "POP_UNIT_SUBCATFUNC": return of(s["popped:s" + a], b);
            case "MOVE_SUBCATFUNC_UNIT_NEAR_TOWNHALL": {
                const hall = own().find(p => /town ?hall/i.test(p.def.name));
                if (!hall) return flag(false);
                const near = own().filter(p => p.def.type === "u")
                    .sort((p, q) => Math.hypot(p.x - hall.x, p.y - hall.y) - Math.hypot(q.x - hall.x, q.y - hall.y))
                    .filter(p => Math.hypot(p.x - hall.x, p.y - hall.y) <= 8);
                const pairs = list(a);
                return flag(pairs.every((v, i) => i % 2 || near.filter(p => sub(p.def) === v).length >= pairs[i + 1]));
            }
            case "ATTACK_PLAYER": return of(s.attacks, a);
            case "END_ASSAULTS_SAME_LEVEL": return of(s.attacksSameLevel, a);
            case "END_ASSAULTS_MORE_LEVEL": return of(s.attacksMoreLevel, a);
            case "ASSAULTS_WON": return of(state.attacksWon, a);
            case "HONOR_POINTS": return of(state.honorPoints, a);
            case "COMPLETE_QUEST": return of(state.questsRank?.[a], b);
            case "PLAYER_STATS_MODIFIED": return flag(list(a).length && s["spent:" + a[0]]);
            case "MARKET_TRADE": return flag(s.marketUsed);
            case "DAILY_BONUS": return flag(s.dailyBonus);
            case "RENAME_EMPIRE": return flag(s.renamed);
            case "PLACE_STORED_ITEM": return flag(s.storedPlaced);
            default: return flag(false);
        }
    }

    // ---- Screen --------------------------------------------------------------------
    const el = (tag, cls, parent, value) => {
        const node = document.createElement(tag); if (cls) node.className = cls;
        if (value !== undefined) node.textContent = value;
        parent?.appendChild(node); return node;
    };
    const button = (cls, parent, label, value) => {
        const node = el("button", cls, parent, value); node.type = "button";
        node.setAttribute("aria-label", label); node.title = label; return node;
    };
    const art = (name, cls, parent) => { const img = el("img", cls, parent); img.src = UI + name + ".png"; img.alt = ""; return img; };

    // Under the Missions / Achievements / Collections buttons, so it follows them at every screen size.
    const hud = el("div", "ms-hud", document.getElementById("goals-rail") || document.body); hud.id = "mission-hud";
    const icons = [0, 1].map(() => {
        const node = button("ms-goal", hud, "Goal");
        return { node, img: art("goal_1", "", node), label: el("span", "", node), id: 0 };
    });
    const arrow = button("ms-arrow", hud, "Open missions"); const arrowImg = art("new_mission", "", arrow);
    const toast = el("div", "ms-toast", document.body); toast.hidden = true; toast.setAttribute("role", "status");

    let cover = null, offset = 0, news = false, refit = null;
    window.addEventListener("resize", () => { if (cover) refit?.(); });
    const close = () => { cover?.remove(); cover = null; };
    function open(cls, width, height, background) {
        close();
        cover = el("div", "ms-cover", document.body);
        const box = el("div", "ms-box " + cls, cover);
        box.setAttribute("role", "dialog");
        const fit = () => Math.min(1, (window.innerWidth - 8) / width, (window.innerHeight - 8) / height);
        Object.assign(box.style, { width: width + "px", height: height + "px", zoom: fit(), backgroundImage: `url("${UI}${background}.png")` });
        refit = () => { box.style.zoom = fit(); };
        cover.addEventListener("pointerdown", e => { if (e.target === cover) close(); });
        return box;
    }
    const textButton = (name, parent, label, x, y, action) => {
        const node = button("ms-button", parent, label); art(name, "", node);
        node.style.left = x + "px"; node.style.top = y + "px"; node.onclick = action; return node;
    };
    const payButton = (parent, id, x, y) => {
        const node = textButton("btn_complete", parent, `Complete for ${price} cash`, x, y, () => complete(id, true));
        el("b", "", node, String(price)); return node;
    };

    function openList() {
        news = false;
        const box = open("ms-list", 584, 362, "list");
        el("h2", "", box, "Objectives");
        const x = button("ms-x", box, "Close"); x.onclick = close;
        const goals = active();
        offset = Math.max(0, Math.min(offset, goals.length - ROWS));
        goals.slice(offset, offset + ROWS).forEach((id, i) => {
            const row = el("div", "ms-row", box); row.style.top = (70 + i * 49) + "px"; row.dataset.goal = id;
            const [done, goal] = progress(id);
            el("strong", "", row, named(text.get(id)?.title));
            if (completed.has(id)) {
                el("small", "", row, `(Completed ${goal}/${goal})`);
                textButton("btn_reward", row, "Get Reward Now!", 254, -4, () => reward(id));
            } else {
                el("small", "", row, `(Completed ${Math.min(done, goal)}/${goal})`);
                textButton("btn_info", row, "More info", 252, -3, () => openInfo(id));
                payButton(row, id, 340, -3);
            }
        });
        const scroll = (cls, label, step, y) => {
            const node = button("ms-scroll " + cls, box, label); art("arrow", "", node); node.style.top = y + "px";
            node.onclick = () => { offset += step; openList(); };
        };
        if (offset > 0) scroll("up", "Scroll up", -1, 40);
        if (offset < goals.length - ROWS) scroll("down", "Scroll down", 1, 320);
    }

    function openInfo(id) {
        const m = text.get(id) || {};
        const box = open("ms-info", 569, 392, "info");
        el("h2", "", box, "Goal INFO");
        const x = button("ms-x", box, "Close"); x.onclick = close;
        el("h3", "", box, named(m.title));
        el("p", "", box, named(m.description));
        const photo = (cls, file) => { const img = el("img", cls, box); img.alt = ""; img.onerror = () => img.remove(); img.src = PHOTOS + file; };
        photo("ms-photo", `goal_${String(id).padStart(3, "0")}.jpg`);
        photo("ms-host", `nino_${String(id % 25).padStart(2, "0")}.png`);
        el("b", "ms-reward-label", box, "Reward:");
        el("b", "ms-reward", box, String(m.reward ?? 0));
        textButton("btn_ok", box, "OK", 241, 334, close);
        if (!completed.has(id)) payButton(box, id, 440, 318);
    }

    async function send(command) {
        try { await api.sendCommands([command]); }
        catch (error) { ctx.setStatus("Could not save: " + error.message, true); }
    }

    function complete(id, paid = false) {
        if (completed.has(id)) return;
        if (paid) {
            if (Number(info.playerInfo.cash) < price) { ctx.setStatus("Not enough cash.", true); return; }
            info.playerInfo.cash -= price;
            ctx.updateHud();
        }
        completed.add(id);
        // The original starts its kill counters again once a kill goal is met.
        const [, type] = table[id];
        if (type.startsWith("KILLED")) {
            const s = stats();
            for (const k of Object.keys(s)) if (k.startsWith("killed")) delete s[k];
            save(s);
        }
        send(["complete_mission", id, paid ? 1 : 0]);
        toast.textContent = `MISSION ${id} COMPLETED! ${text.get(id)?.reward ?? 0} gold reward`;
        toast.hidden = false;
        clearTimeout(toast.timer); toast.timer = setTimeout(() => { toast.hidden = true; }, 4000);
        ctx.sfx("collect");
        refresh();
        if (paid) openList();
    }

    function reward(id) {
        if (rewarded.has(id) || !completed.has(id)) return;
        rewarded.add(id);
        map.coins = (Number(map.coins) || 0) + (Number(text.get(id)?.reward) || 0);
        ctx.updateHud();
        send(["reward_mission", townId, id]);
        ctx.sfx("collect");
        news = true;
        refresh();
        openList();
    }

    function refresh() {
        const goals = active();
        icons.forEach((icon, i) => {
            const id = goals[i];
            icon.node.hidden = !id;
            if (!id || (icon.id === id && icon.done === completed.has(id))) return;
            icon.id = id; icon.done = completed.has(id);
            icon.img.src = `${UI}goal_${id % 4 + 1}.png`;
            icon.label.textContent = "Goal " + id;
            icon.node.classList.toggle("done", icon.done);
            icon.node.setAttribute("aria-label", `Goal ${id}: ${named(text.get(id)?.title)}`);
            icon.node.title = named(text.get(id)?.title);
        });
        const waiting = goals.some(id => completed.has(id));
        arrow.hidden = !waiting && !news;
        const src = UI + (waiting ? "get_reward" : "new_mission") + ".png";
        if (!arrowImg.src.endsWith(src)) arrowImg.src = src;
    }

    function check() {
        for (const id of active()) {
            if (completed.has(id)) continue;
            const [done, goal] = progress(id);
            if (done >= goal) complete(id);
        }
        refresh();
    }

    icons.forEach(icon => { icon.node.onclick = () => completed.has(icon.id) ? openList() : openInfo(icon.id); });
    arrow.onclick = openList;
    document.addEventListener("se:missions", e => { e.preventDefault(); offset = 0; openList(); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") close(); });
    check();
    setInterval(check, 1000);
    return { check, progress, active, openList, openInfo, completed, rewarded };
}
