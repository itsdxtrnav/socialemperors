// popups/PopupHeroes, the Altar of Heroes (building 150): buy a hero for cash once your level allows it.
// The hero appears beside the altar. The server command is buy_cash.
const HEROES = [535, 533, 534, 550, 554, 555, 556, 557];      // PopupHeroes.refreshItems order
const TEXT = { 535: 459, 533: 460, 534: 461, 550: 462, 554: 463, 555: 464, 556: 465, 557: 466 };
const PER_PAGE = 4;

export function openAltar({ config, itemDefs, info, map, buy, setStatus }) {
    const literal = (id, fallback) => (config.localization_strings.find(s => Number(s.id) === id)?.text || fallback).trim();
    const level = Number(map.level) || 1;
    let page = 0;

    document.getElementById("altar-box")?.remove();
    const cover = document.body.appendChild(document.createElement("div"));
    cover.id = "altar-box"; cover.className = "ex-cover";
    const box = cover.appendChild(document.createElement("div"));
    box.className = "bank hr-box";
    const add = (parent, tag, cls, text) => {
        const node = parent.appendChild(document.createElement(tag));
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    };

    function draw() {
        box.replaceChildren();
        add(box, "h2", "", literal(811, "Altar of Heroes"));
        add(box, "p", "", literal(812, "This building allows you to invoke powerful heroes"));
        const row = add(box, "div", "hr-row");
        for (const id of HEROES.slice(page * PER_PAGE, (page + 1) * PER_PAGE)) {
            const def = itemDefs.get(id);
            if (!def) continue;
            const card = add(row, "div", "hr-card");
            add(card, "b", "", def.name);
            const photo = add(card, "img");
            photo.src = `/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/${def.img_name}_altar.png`;
            photo.alt = "";
            add(card, "small", "", literal(TEXT[id], ""));
            add(card, "span", "hr-stats", `Attack ${def.attack} · Life ${def.life} · Range ${def.attack_range}`);
            if (level < Number(def.min_level)) { add(card, "span", "hr-lock", `🔒 Level ${def.min_level}`); continue; }
            const price = Number(def.cost_unit_cash);
            const b = add(card, "button", "", `${literal(813, "Get Hero!")} ${price} cash`);
            b.type = "button";
            b.onclick = () => {
                if (Number(info.playerInfo.cash) < price) { setStatus("Not enough cash.", true); return; }
                if (buy(def, price)) cover.remove();
            };
        }
        const nav = add(box, "div", "hr-nav");
        for (const [dir, label] of [[-1, "◀"], [1, "▶"]]) {
            const b = add(nav, "button", "", label);
            b.type = "button"; b.setAttribute("aria-label", dir < 0 ? "Previous" : "Next");
            b.disabled = dir < 0 ? page === 0 : (page + 1) * PER_PAGE >= HEROES.length;
            b.onclick = () => { page += dir; draw(); };
        }
        const x = add(box, "button", "bank-x", "×");
        x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = () => cover.remove();
    }
    draw();
}
