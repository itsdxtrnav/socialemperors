// The Graveyard (popups/PopupGraveyard) and the Heroes' Graveyard (PopupResurrectHeroes):
// units and heroes that died are kept in privateState.deadHeroes until they are revived.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };

const PEASANTS = [500, 501];
const HERO_COST = 500;   // Config.RESURRECT_MULTIPLIER x the hero's cash price, paid in gold

const heroMap = config => config.globals?.RESURRECTABLE_UNITS || {};
const dead = state => (state.deadHeroes && !Array.isArray(state.deadHeroes)) ? state.deadHeroes : (state.deadHeroes = {});
const short = n => n >= 1000 ? n / 1000 + "k" : String(n);

export function buryUnit(config, info, id) {
    if (PEASANTS.includes(id)) return;
    const state = info.privateState || (info.privateState = {});
    const key = String(heroMap(config)[id] || id), list = dead(state);
    list[key] = (Number(list[key]) || 0) + 1;
}

// ctx: config, itemDefs, info, map, heroes, canRevive(def) -> bool, revive(def) -> tile or null,
// send(commands), updateHud, setStatus, sfx, thumb(def)
export function openGraveyard(ctx) {
    const { config, itemDefs, info, map, heroes } = ctx;
    const state = info.privateState || (info.privateState = {});
    const literal = (id, fallback) => (config.localization_strings.find(s => Number(s.id) === id)?.text || fallback).trim();
    const heroIds = [...new Set(Object.values(heroMap(config)))];
    const perPage = heroes ? 4 : 6, size = heroes ? [726, 517] : [786, 583];
    let page = 0, help = false;

    document.getElementById("grave-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "grave-box";
    const box = el("div", "ex-box gv-box", cover);
    box.style.width = size[0] + "px"; box.style.height = size[1] + "px";
    box.style.backgroundImage = `url("assets/ui/grave/${heroes ? "heroes" : "window"}.png")`;
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / size[0], (innerHeight - 8) / size[1])})`; };
    fit(); addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); cover.remove(); };

    function price(def) {
        if (heroes) return [["g", Number(def.cost_unit_cash) * HERO_COST]];
        const cost = Number(def.cost), half = Math.round(cost / 2);
        return def.cost_type === "c" ? [["c", half]] : [["f", cost], ["g", half]];
    }
    const wallet = type => Number({ g: map.coins, w: map.wood, s: map.stone, f: map.food, c: info.playerInfo.cash }[type]);
    const spend = (type, amount) => {
        if (type === "c") info.playerInfo.cash = Number(info.playerInfo.cash) - amount;
        else { const key = { g: "coins", w: "wood", s: "stone", f: "food" }[type]; map[key] = Number(map[key]) - amount; }
    };
    const ICON = { g: "ico_gold", f: "ico_food", c: "ico_cash" };

    function revive(def, potion) {
        const id = Number(def.id), list = dead(state);
        if (!(Number(list[id]) > 0) || !ctx.canRevive(def)) return;
        if (potion) {
            if ((Number(state.potion) || 0) < Number(def.potion)) return;
        } else {
            const lack = price(def).find(([type, amount]) => wallet(type) < amount);
            if (lack) { ctx.setStatus(`Not enough ${{ g: "gold", f: "food", c: "cash" }[lack[0]]}.`, true); return; }
        }
        const tile = ctx.findTile(def);
        if (!tile) { ctx.setStatus("There is no free room next to the graveyard.", true); return; }
        if (potion) state.potion = Number(state.potion) - Number(def.potion);
        else for (const [type, amount] of price(def)) spend(type, amount);
        list[id] -= 1;
        if (!list[id]) delete list[id];
        ctx.sfx("collect");
        close();
        ctx.place(def, tile, ["resurrect_hero", id, tile.x, tile.y, ctx.townId, potion ? "1" : "0"]);
    }

    function card(def, i) {
        const count = Number(dead(state)[def.id]) || 0;
        const root = el("div", "gv-card", box);
        if (heroes) at(root, 55 + i * 153, 76);
        else at(root, 98 + (i % 3) * 199, 80 + Math.floor(i / 3) * 207);
        el("div", "gv-name", root, def.name);
        const photo = el("img", "gv-photo", root); photo.src = ctx.thumb(def); photo.alt = "";
        el("div", "gv-count", root, "x" + count);
        if (heroes) el("div", "gv-for", root, `${short(price(def)[0][1])} gold`);
        else {
            el("div", "gv-for", root, literal(1050, "Resurrect for"));
        }
        const row = el("div", "gv-buttons", root);
        const button = (label, onClick, enabled, nodes) => {
            const b = el("button", "gv-btn", row); b.type = "button"; b.setAttribute("aria-label", label);
            b.disabled = !enabled; b.onclick = onClick; b.append(...nodes);
            return b;
        };
        const img = src => Object.assign(document.createElement("img"), { src, alt: "" });
        const span = text => Object.assign(document.createElement("span"), { textContent: text });
        if (!heroes) button(`Potions: ${def.name}`, () => revive(def, true),
            count > 0 && (Number(state.potion) || 0) >= Number(def.potion),
            [img("assets/ui/grave/potion.png"), span(String(def.potion))]);
        const cost = heroes ? [span(literal(521, "Resurrect"))]
            : price(def).flatMap(([type, amount]) => [img(`assets/ui/${ICON[type]}.png`), span(short(amount))]);
        button(`Resurrect ${def.name}`, () => revive(def, false), count > 0, cost);
    }

    function draw() {
        box.replaceChildren();
        const title = el("div", "gv-title", box, heroes ? literal(519, "Heroes' Graveyard") : literal(1045, "Graveyard"));
        at(title, 0, heroes ? 8 : 6);
        const text = el("div", "gv-desc", box, heroes ? literal(520, "") : literal(1046, ""));
        at(text, 40, heroes ? 456 : 54);
        const x = el("button", "gv-hit", box); x.setAttribute("aria-label", "Close"); x.onclick = close;
        x.classList.add(heroes ? "gv-close-h" : "gv-close");

        // Heroes are always listed; other units only once they have died.
        const ids = heroes ? heroIds : Object.keys(dead(state)).filter(id => !heroIds.includes(id) && dead(state)[id] > 0);
        const defs = ids.map(id => itemDefs.get(Number(id))).filter(Boolean);
        const pages = Math.max(1, Math.ceil(defs.length / perPage));
        page = Math.min(page, pages - 1);
        defs.slice(page * perPage, (page + 1) * perPage).forEach(card);
        for (const [dir, label] of [[-1, "Previous"], [1, "Next"]]) {
            const b = el("button", `gv-hit gv-arrow ${heroes ? "h" : "u"}${dir < 0 ? "prev" : "next"}`, box);
            b.setAttribute("aria-label", label);
            b.disabled = dir < 0 ? page === 0 : page >= pages - 1;
            b.onclick = () => { page += dir; draw(); };
        }
        if (heroes) return;

        if (!defs.length) at(el("div", "gv-none", box, literal(1047, "You have no dead units!")), 100, 220);
        const pack = config.globals.GRAVEYARD_POTIONS;
        at(el("div", "gv-small", box, `${literal(1048, "Available")}: ${Number(state.potion) || 0}`), 60, 530);
        const buy = el("button", "gv-buy", box, `${literal(1564, "Buy #0# potions").replace("#0#", pack.amount)} · ${pack.price.c} cash`);
        at(buy, 476, 530);
        buy.onclick = () => {
            if (Number(info.playerInfo.cash) < Number(pack.price.c)) { ctx.setStatus("Not enough cash.", true); return; }
            info.playerInfo.cash -= Number(pack.price.c);
            state.potion = (Number(state.potion) || 0) + Number(pack.amount);
            ctx.updateHud();
            ctx.send([["graveyard_buy_potions"]]).catch(e => ctx.setStatus("Could not save: " + e.message, true));
            draw();
        };
        const q = el("button", "gv-hit gv-help", box); q.setAttribute("aria-label", "Help");
        q.onclick = () => { help = true; draw(); };
        if (help) {
            const panel = el("div", "gv-help-panel", box);
            el("p", "", panel, literal(1107, ""));
            for (const id of [1108, 1109, 1110, 1111, 1113, 1114]) el("p", "", panel, "· " + literal(id, ""));
            const ok = el("button", "gv-buy", panel, "OK");
            ok.onclick = () => { help = false; draw(); };
        }
    }
    draw();
}
