// Collections, as in the original (managers/CollectableManager, popups/popupCollections,
// popups/PopUpCollectionComplete and the drop token in core/Token).
//
// 23 sets of five collectibles drop from harvesting and fighting. A full set can be
// traded for its reward, which goes to the storage; or the set can be finished at
// once for cash. The counts live in privateState.collections: [claimed, x1..x5] by id.

const ART = "assets/ui/collect/";
// Cumulative percentages for epic, rare and uncommon (DROP_RATES).
const RATES = [0.5, 2.5, 4];
const UNIQUE = [21, 22], NO_CASH = [23], FIXED_PRICE = [10, 20];
const BOSS = 84, MINE_TREASURE = 218, CHEST = 82;
const SOURCES = ["mobs", "boss", "assault", "harvest", "chest", "hardcore"];

let ctx = null;

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };
const art = (name, x, y, parent, cls = "") => at(Object.assign(el("img", cls, parent), { src: ART + name + ".png", alt: "", draggable: false }), x, y);
// One 60x60 cell of collectibles_new.png: a row per collection.
function icon(collection, item, parent, size = 60) {
    const node = el("i", "co-item", parent);
    node.style.cssText = `width:${size}px;height:${size}px;background-size:${size * 5}px ${size * 23}px;background-position:${-(item - 1) * size}px ${-(collection - 1) * size}px`;
    return node;
}

const row = id => {
    const all = ctx.state;
    while (all.length <= id) all.push([]);
    while (all[id].length < 6) all[id].push(0);
    return all[id];
};
const claimed = id => ctx.done.includes(id);
const full = id => row(id).slice(1).every(n => n > 0);
const priceOf = c => FIXED_PRICE.includes(c.id) ? c.cash : Math.max(1, c.cash - row(c.id).slice(1).filter(n => n >= 1).length);

// CollectableManager.getLoot: which collectible (if any) this drop gives.
function roll(source) {
    const spread = source === "boss" || source === "chest" ? RATES[1] : source === "mine" ? RATES[2] : 100;
    if (source === "mine") source = SOURCES[Math.floor(Math.random() * SOURCES.length)];
    const throwOf = Math.random() * spread;
    let rarity = RATES.findIndex(limit => limit > throwOf);
    if (rarity < 0 || (source === "hardcore" && Math.random() >= 0.5)) return null;
    for (; rarity < RATES.length; rarity++) {
        const list = ctx.bySource.get(source + rarity);
        if (list) return list[Math.floor(Math.random() * list.length)];
    }
    return null;
}

// Where a kill's collectible comes from: attacks on players, the enemy faction's troops,
// or a boss. Buildings give none.
export function lootKill(def, p, { assault = false, race = "h" } = {}) {
    if (def.type !== "u") return;
    const enemyRace = def.race && def.race !== race;
    const boss = Number(def.subcat_functional) === BOSS;
    loot(assault ? "assault" : enemyRace ? "mobs" : boss ? "boss" : null, p);
    if (boss && ctx?.quest) loot(enemyRace ? "mobs" : "boss", p);   // Quest.elementKilled rolls for a boss too
}
export function lootCollect(def, p) {
    const id = Number(def.id);
    loot(id === MINE_TREASURE ? "mine" : id === CHEST ? "chest" : "harvest", p);
}
export function loot(source, p) {
    if (!ctx || !source || ctx.race === "t") return;
    const found = roll(source);
    if (!found) return;
    const [collection, item] = found;
    row(collection)[item] += 1;
    ctx.send([["add_collectable", collection, item]]).catch(error => console.warn("Collectible not saved", error));
    fly(collection, item, p);
}

// ---- The panel that slides in (PanelCollection) and the token flying to it -----------
let panel = null, panelTimer = 0;
function showPanel(collection) {
    if (!panel) panel = el("div", "co-panel", document.body);
    panel.replaceChildren();
    art("panel", 0, 0, panel);
    for (let i = 1; i <= 5; i++) {
        const count = row(collection)[i], node = at(icon(collection, i, panel, 45), 10 + (i - 1) * 60, 10);
        if (!count) node.style.opacity = "0.3";
        at(el("b", "co-count", panel, "x" + count), 6 + (i - 1) * 60, 35);
    }
    at(el("span", "co-panel-name", panel, ctx.sets[collection - 1].name), 2, 66);
    panel.classList.add("in");
    clearTimeout(panelTimer);
    panelTimer = setTimeout(() => panel.classList.remove("in"), 3000);
}

function fly(collection, item, p) {
    const from = ctx.screenPoint(p);
    const token = icon(collection, item, document.body, 51);
    token.classList.add("co-token");
    showPanel(collection);
    const target = panel.getBoundingClientRect(), scale = target.width / panel.offsetWidth || 1;
    const right = innerWidth - 8 - panel.offsetWidth * scale;   // the panel is still sliding in
    const to = { x: right + (10 + (item - 1) * 60) * scale, y: target.top + 10 * scale };
    token.animate([
        { transform: `translate(${from.x - 25}px, ${from.y - 25}px) scale(1)` },
        { transform: `translate(${from.x - 25}px, ${from.y - 55}px) scale(1.1)`, offset: 0.3 },
        { transform: `translate(${to.x}px, ${to.y}px) scale(${0.75 * scale})` },
    ], { duration: 1200, easing: "ease-in", fill: "forwards" }).finished.then(() => token.remove(), () => token.remove());
    ctx.sfx("collect");
}

// ---- The Collections window -----------------------------------------------------------
function overlay(width, height) {
    document.getElementById("co-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "co-box";
    const box = el("div", "ex-box co-box", cover);
    box.style.width = width + "px"; box.style.height = height + "px";
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / width, (innerHeight - 8) / height)})`; };
    fit(); addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); cover.remove(); };
    return { box, close };
}
const button = (parent, cls, x, y, label, onClick) => {
    const b = at(el("button", cls, parent), x, y);
    b.type = "button"; b.setAttribute("aria-label", label); b.onclick = onClick;
    return b;
};

let first = 0;
export function openCollections() {
    if (!ctx) return;
    const { box, close } = overlay(726, 514);
    draw(box, close);
}
function draw(box, close) {
    box.replaceChildren();
    art("window", 0, 0, box);
    at(el("div", "co-title", box, "Collections"), 170, 12);
    button(box, "co-hot", 666, 34, "Close", close);
    const pages = Math.ceil(ctx.sets.length / 3);
    button(box, "co-hot", 20, 237, "Previous page", () => { first = Math.max(0, first - 3); draw(box, close); });
    button(box, "co-hot", 663, 237, "Next page", () => { if (first + 3 < ctx.sets.length) first += 3; draw(box, close); });
    at(el("div", "co-pages", box, `${first / 3 + 1}/${pages}`), 313, 448);
    ctx.sets.slice(first, first + 3).forEach((set, i) => {
        const line = at(el("div", "co-row", box), [63, 65, 66][i], [69, 194, 319][i]);
        const def = ctx.itemDefs.get(set.reward);
        at(el("b", "co-label", line, "Collection:"), 2, 2);
        at(el("b", "co-name", line, set.name), 98, 2);
        at(el("b", "co-label small", line, "Reward:"), 322, 4);
        at(el("b", "co-name reward", line, def?.name || ""), 418, 2);
        for (let n = 1; n <= 5; n++) {
            const count = row(set.id)[n], node = at(icon(set.id, n, line), (n - 1) * 65, 33);
            node.title = count ? set.items[n - 1][0] : "";
            if (!count) node.classList.add("none");
            at(el("b", "co-count", line, "x" + count), (n - 1) * 65, 73);
        }
        const thumb = at(el("img", "co-reward", line), 348, 35);
        thumb.alt = ""; thumb.src = ctx.thumb(def);
        const owned = !!row(set.id)[0], unique = UNIQUE.includes(set.id) && claimed(set.id);
        if (owned || unique) art("completed", 435, 59, line);
        else if (!NO_CASH.includes(set.id)) {
            const buy = button(line, "co-btn buy", 408, 68, "Complete for cash", () => buyNow(set, box, close));
            el("b", "", buy, String(priceOf(set)));
        }
        const claim = button(line, "co-btn claim", 409, 31, "Claim reward", () => exchange(set, box, close));
        claim.disabled = !full(set.id) || unique;
    });
}

// Units and buildings rewards are unique: not while one is on the map or in storage.
function alreadyHas(set) {
    const def = ctx.itemDefs.get(set.reward);
    const stored = ctx.hasStored(set.reward);
    if (UNIQUE.includes(set.id)) return stored;
    if (Number(def?.subcat_functional) === 411) return false;   // decorations can repeat
    return stored || ctx.map.items.some(i => Number(i[0]) === set.reward);
}

async function finish(set, command) {
    await ctx.send([command]);
    if (!claimed(set.id)) ctx.done.push(set.id);
    row(set.id)[0] = 1;
    for (let n = 1; n <= 5; n++) if (row(set.id)[n] > 0) row(set.id)[n] -= 1;
    const saved = ctx.info.privateState, gifts = Array.isArray(saved.gifts) ? saved.gifts : (saved.gifts = []);
    while (gifts.length <= set.reward) gifts.push(0);
    gifts[set.reward] += 1;   // the server put the reward in the storage
    await ctx.afterReward(set.reward);
    ctx.sfx("levelup");
    completed(set);
}
function exchange(set, box, close) {
    if (!full(set.id)) return;
    if (alreadyHas(set)) { ctx.setStatus("You can't have two of this unit at the same time.", true); return; }
    close();
    finish(set, ["finish_collection", set.id]).catch(error => ctx.setStatus("Could not claim: " + error.message, true));
}
function buyNow(set, box, close) {
    const price = priceOf(set);
    if (Number(ctx.info.playerInfo.cash) < price) { ctx.setStatus("Oh no! You don't have enough cash!", true); return; }
    close();
    finish(set, ["finish_collection", set.id, 1, price]).catch(error => ctx.setStatus("Could not buy: " + error.message, true));
}

function completed(set) {
    const { box, close } = overlay(484, 516);
    const def = ctx.itemDefs.get(set.reward);
    art("done", 0, 0, box);
    at(el("div", "ex-title", box, "Congratulations!"), 0, 26);
    at(el("div", "co-done-text", box, `Congratulations on your ${String(def?.name || "").toUpperCase()}!`), 40, 92);
    const thumb = at(el("img", "co-done-thumb", box), 199, 228);
    thumb.alt = ""; thumb.src = ctx.thumb(def);
    at(el("div", "co-done-text small", box, "It is waiting in your storage."), 40, 372);
    button(box, "ex-btn co-skip", 150, 430, "Skip", close).textContent = "Skip";
}

export async function createCollections({ info, map, itemDefs, quest = false, send, screenPoint, thumb, hasStored, afterReward, setStatus, sfx }) {
    const sets = await (await fetch("assets/collections.json")).json();
    const bySource = new Map();
    for (const set of sets) set.items.forEach(([, source, rarity], i) => {
        const key = source + rarity;
        if (!bySource.has(key)) bySource.set(key, []);
        bySource.get(key).push([set.id, i + 1]);
    });
    const saved = info.privateState || (info.privateState = {});
    ctx = {
        sets, bySource, info, map, itemDefs, quest, send, screenPoint, thumb, hasStored, afterReward, setStatus, sfx,
        race: map.race || "h",
        state: Array.isArray(saved.collections) ? saved.collections : (saved.collections = []),
        done: Array.isArray(saved.collectionsCompleted) ? saved.collectionsCompleted : (saved.collectionsCompleted = []),
    };
    if (!quest) document.addEventListener("se:collections", e => { e.preventDefault(); openCollections(); });
}
