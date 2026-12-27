// Attacking another empire (original battle/Assault.as, managers/HonorManager.as and
// popups/PopupAttackFinished.as). /client/?attack=<user id>. Destroy the Town Hall to win.
// The attacked empire is never changed; only your loot, XP, honor and lost units are saved.
import { recordMission } from "./missions.js";
import { armyOf } from "./quest.js";
import { MAP_SIZE } from "./iso.js";

const TOWNHALL = 135, PEASANT_NAMES = [500, 501];
const SCENERY = new Set([411, 811, 812, 813, 1011]);
const THUMBS = "/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/";
const ART = "assets/ui/attack/";
const num = v => Number(v) || 0;

export const attackIdFromUrl = () => new URLSearchParams(location.search).get("attack");

export async function loadAttack(id, { api, info, itemDefs }) {
    const data = await api.getNeighborInfo(id);
    if (!data?.map?.items) throw new Error("Unknown empire " + id);
    const home = info.map, theirs = data.map;
    const items = theirs.items.map(i => [...i]);
    const foes = new Set(), neutral = new Set(), mine = new Set(), gifts = new Set();
    const box = [MAP_SIZE, MAP_SIZE, 0, 0], taken = new Set();
    for (const item of items) {
        const d = itemDefs.get(Number(item[0]));
        if (!d) continue;
        const w = d.type === "u" ? 1 : num(d.width) || 1, h = d.type === "u" ? 1 : num(d.height) || 1;
        for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) taken.add(`${item[1] - x},${item[2] - y}`);
        if (SCENERY.has(Number(d.subcat_functional)) && d.type !== "u") { neutral.add(item); continue; }
        if (d.race !== theirs.race) continue;                       // trees, stones, animals
        foes.add(item);
        box[0] = Math.min(box[0], item[1]); box[1] = Math.min(box[1], item[2]);
        box[2] = Math.max(box[2], item[1]); box[3] = Math.max(box[3], item[2]);
    }
    // The army lands outside one side of the empire, picked at random.
    const mid = [Math.round((box[0] + box[2]) / 2), Math.round((box[1] + box[3]) / 2)];
    const sides = [[box[0] - 6, mid[1]], [box[2] + 6, mid[1]], [mid[0], box[1] - 6], [mid[0], box[3] + 6]]
        .filter(([x, y]) => x >= 2 && y >= 2 && x < MAP_SIZE - 2 && y < MAP_SIZE - 2);
    const start = sides[Math.floor(Math.random() * sides.length)] || mid;
    const spot = () => {
        for (let r = 0; r < 40; r++) for (let dx = -r; dx <= r; dx++) for (let dy = -r; dy <= r; dy++) {
            const x = start[0] + dx, y = start[1] + dy;
            if (Math.max(Math.abs(dx), Math.abs(dy)) !== r || x < 0 || y < 0 || x >= MAP_SIZE || y >= MAP_SIZE || taken.has(`${x},${y}`)) continue;
            taken.add(`${x},${y}`);
            return [x, y];
        }
        return start;
    };
    const army = armyOf(home, itemDefs);
    for (const unit of army) {
        const item = [unit, ...spot(), 0, 0, 0];
        items.push(item); mine.add(item);
    }
    // Their ground and buildings; the top bar keeps showing your own resources and level.
    const map = { ...home, items, expansions: theirs.expansions, skin: theirs.skin, h5Camp: [] };
    return { attack: true, id, def: { start }, map, foes, neutral, mine, gifts, items, army,
        opponent: { name: data.playerInfo.name, level: num(theirs.level) || 1 },
        me: { name: info.playerInfo.name, level: num(home.level) || 1 } };
}

// Assault.killed: what a destroyed defender or a fallen attacker is worth in gold.
function lootOf(d, opponentLevel) {
    if (Number(d.subcat_functional) === TOWNHALL) return opponentLevel * 100;
    if (num(d.attack) <= 0) return 0;
    const cost = num(d.cost);
    return d.cost_type === "g" ? Math.floor(cost / 2) : d.cost_type === "s" ? Math.floor(cost / 8) : d.cost_type === "c" ? cost * 10 : 0;
}
// HonorManager: enemy value destroyed minus own value lost, in tenths of the defence; always 1 to 10.
function honorFor(losses, killed, defence, itemDefs) {
    const value = list => list.reduce((sum, [id, n]) => sum + Math.min(num(itemDefs.get(id)?.cost), 1000) / 100 * n, 0);
    const total = value(defence);
    if (!total) return 1;
    return Math.max(1, Math.min(10, Math.round((value(killed) - value(losses)) / total * 10)));
}

export function createAttack(battle, ctx) {
    const { itemDefs, placed, api, config } = ctx;
    const started = Date.now();
    const losses = new Map(), killed = new Map();
    let gold = 0, xp = 0, over = false, won = false;
    const defends = d => (num(d.attack) > 0 || Number(d.subcat_functional) === TOWNHALL) && !PEASANT_NAMES.includes(Number(d.id));

    const bar = document.getElementById("quest-bar");
    const text = bar.querySelector("span");
    bar.hidden = false;
    bar.querySelector("#quest-army").onclick = () => ctx.selectArmy();
    bar.querySelector("#quest-retreat").onclick = () => ctx.confirm("Do you want to quit the battle?", () => finish(true));

    const standing = () => placed.filter(p => p.foe && !p.c?.dead && defends(p.def)).length;
    const report = () => { text.textContent = `${battle.opponent.name} (level ${battle.opponent.level})  Defenders: ${standing()}`; };
    const count = (map, id) => map.set(id, (map.get(id) || 0) + 1);
    const max = num(config.globals.MAX_GOLD_ASSAULT) || 20000;
    let defence = [];

    function start() {
        const all = new Map();
        for (const p of placed) if (p.foe && defends(p.def)) count(all, Number(p.item[0]));
        defence = [...all];
        report();
    }
    function onDeath(p) {
        if (over) return;
        const id = Number(p.item[0]);
        if (p.mine) count(losses, id);
        else if (p.foe) {
            const loot = lootOf(p.def, battle.opponent.level);
            if (gold + loot <= max) {
                xp += Math.ceil(loot * 0.05) || (/wall/i.test(p.def.name) ? 0 : 1);
                gold += loot;
            } else gold = max;
            if (defends(p.def)) count(killed, id);
            if (Number(p.def.subcat_functional) === TOWNHALL) { won = true; return finish(false); }
        }
        report();
        if (!placed.some(q => q.mine && !q.c?.dead)) finish(false);
    }

    // Assault.recoverPlayerUnits: a share of the fallen walks home, picked at random.
    function recovered() {
        const level = battle.me.level, g = config.globals;
        const percent = num(level < 10 ? g.PERCENT_UNITS_RECOVERED_ATTACKER_L9
            : level > 15 ? g.PERCENT_UNITS_RECOVERED_ATTACKER_L16 : g.PERCENT_UNITS_RECOVERED_ATTACKER_L10_L15);
        const fallen = [...losses].flatMap(([id, n]) => Array(n).fill(id));
        const back = new Map();
        for (let n = Math.ceil(fallen.length * percent / 100); n > 0 && fallen.length; n--) {
            count(back, fallen.splice(Math.floor(Math.random() * fallen.length), 1)[0]);
        }
        return [...losses].map(([id, n]) => [id, n, back.get(id) || 0]);
    }

    async function finish(voluntary) {
        if (over) return;
        over = true;
        if (won && !gold) gold = 25;
        const units = recovered();
        recordMission("attacks");
        if (won) {
            const mine = Number(battle.me?.level) || 0, theirs = Number(battle.opponent?.level) || 0;
            if (theirs === mine) recordMission("attacksSameLevel");
            if (theirs > mine) recordMission("attacksMoreLevel");
        }
        const honor = honorFor([...losses], [...killed], defence, itemDefs);
        showAttackResult({ won, gold, xp, honor, units, defence, killed: [...killed], army: tally(battle.army), me: battle.me, opponent: battle.opponent },
            itemDefs, () => api.sendAttackResult({
                client: "html5", map: ctx.townId, victim: battle.id, win: won ? 1 : 0, voluntary_end: voluntary ? 1 : 0,
                duration: Math.round((Date.now() - started) / 1000), resources: { g: gold, x: xp }, honor, units,
            }));
    }

    return { start, onDeath, report, tap: () => false, markerAt: () => null, update: () => {}, paused: () => false };
}

const tally = ids => [...ids.reduce((map, id) => map.set(id, (map.get(id) || 0) + 1), new Map())];

function el(tag, cls, parent, content) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (content !== undefined) node.textContent = content;
    parent.appendChild(node);
    return node;
}

// The original "Battle Result" window: 683x550, with the Flash positions shifted to its corner.
function showAttackResult(result, itemDefs, save) {
    const box = document.getElementById("quest-result");
    box.replaceChildren();
    const win = el("div", "at-window", box);
    const fit = () => win.style.setProperty("--fit", Math.min(1, (innerWidth - 8) / 683, (innerHeight - 8) / 550));
    fit();
    addEventListener("resize", fit);
    const put = (cls, content, style) => { const node = el("div", cls, win, content); if (style) node.style.cssText = style; return node; };
    const total = list => list.reduce((n, u) => n + u[1], 0);
    const lost = result.units.map(([id, n, back]) => [id, n - back]).filter(u => u[1] > 0);

    put("at-title", "Battle Result");
    put("at-role", "Attacker", "left:5px");
    put("at-role", "Defender", "left:538px");
    put("at-level", result.me.level, "left:131px");
    put("at-level", result.opponent.level, "left:505px");
    put("at-name", result.me.name, "left:179px");
    put("at-name", result.opponent.name, "left:357px");
    [[177, total(result.army) - total(lost), total(lost)], [381, total(result.defence) - total(result.killed), total(result.killed)]].forEach(([x, alive, dead]) => {
        put("at-count", `${alive}`, `left:${x}px;top:94px`);
        put("at-stat", "Units Alive", `left:${x + 36}px;top:94px`);
        put("at-count", `${dead}`, `left:${x}px;top:113px`);
        put("at-stat", "Units Dead", `left:${x + 36}px;top:113px`);
    });

    const body = put("at-body");
    const tabs = [["Results", 57, 122, null], ["Your Army", 189, 122, result.army], ["Enemy Army", 320, 122, result.defence], ["Your units lost", 451, 175, lost]];
    const buttons = tabs.map(([label, x, w, list]) => {
        const tab = el("button", "at-tab", win, label);
        tab.type = "button";
        tab.style.cssText = `left:${x}px;width:${w}px`;
        tab.onclick = () => show(tab, list);
        return tab;
    });
    function show(tab, list) {
        buttons.forEach(b => b.setAttribute("aria-pressed", b === tab));
        body.replaceChildren();
        if (!list) {
            el("img", "at-picture", body).src = `assets/ui/quest/result_${result.won ? 5 : 2}.jpg`;
            el("p", "at-verdict", body, result.won ? "You win!" : "You lost!");
            el("p", "at-won", body, "You won:");
            el("img", "at-icons", body).src = ART + "icons.png";
            [[result.gold.toLocaleString("en-US"), 245], [result.xp.toLocaleString("en-US"), 377], [result.honor, 511]]
                .forEach(([value, x]) => { el("p", "at-value", body, value).style.left = x + "px"; });
            return;
        }
        if (!list.length) return el("p", "at-none", body, "- No units lost -");
        const big = list.length <= 10, scale = (big ? 2 : 1) * 0.833, columns = big ? 6 : 10;
        list.slice(0, 30).forEach(([id, n], i) => {
            const def = itemDefs.get(id), card = el("div", "qr-unit", body);
            card.style.cssText = `left:${65 + (i % columns) * 55 * scale}px;top:${182 + Math.floor(i / columns) * 75 * scale}px;--u:${scale}`;
            const img = el("img", "", card);
            img.alt = def?.name || String(id);
            img.src = THUMBS + encodeURIComponent(def?.img_name || "") + ".jpg";
            img.onerror = () => { img.onerror = null; img.src = `assets/sprites/${encodeURIComponent(def?.img_name || "")}/1.png`; };
            el("span", "", card, `x${n}`);
        });
    }
    show(buttons[0], null);

    put("at-message", result.won ? "Congratulations!" : "Sorry! Try it another time!");
    const status = put("at-status");
    const ok = el("button", "at-ok", win);
    ok.type = "button";
    ok.setAttribute("aria-label", "OK");
    const send = async () => {
        ok.disabled = true;
        status.textContent = "Saving Results ...";
        try {
            await save();
            status.textContent = "";
            ok.onclick = () => { location.href = "/client/"; };
        } catch (error) {
            console.error(error);
            status.textContent = "Could not save. Press OK to try again.";
            ok.onclick = send;
        }
        ok.disabled = false;
    };
    box.hidden = false;
    send();
}
