// The Unit Warehouse window (popups/PopupUnitWarehouse): stored units take no housing.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };
const PER_PAGE = 18, MAX_CAPACITY = 1000;

// The stored units as a list of ids, and how many the warehouse can hold.
export const stored = map => Object.entries(map.warehousedUnits || {}).flatMap(([id, n]) => Array(Number(n)).fill(Number(id)));
export const capacity = (map, def) => Math.min(MAX_CAPACITY, Number(def.unit_capacity) + (Number(map.warehouseAditionalCapacitySingle) || 0));

// ctx: config, itemDefs, info, map, def (the warehouse), thumb(def), use(def) -> bool,
// send(commands), updateHud, setStatus, townId
export function openWarehouse(ctx) {
    const { config, itemDefs, info, map } = ctx;
    let page = 0;
    document.getElementById("warehouse-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "warehouse-box";
    const box = el("div", "ex-box wh-box", cover);
    box.style.width = "726px"; box.style.height = "569px";
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 726, (innerHeight - 8) / 569)})`; };
    fit(); addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); cover.remove(); };
    const price = Number(config.globals.WAREHOUSE_CAPACITY_INCREASE_PRICE_SINGLE);

    function draw() {
        box.replaceChildren();
        const units = stored(map), slots = capacity(map, ctx.def), pages = Math.max(1, Math.ceil(slots / PER_PAGE));
        page = Math.min(page, pages - 1);
        at(el("div", "wh-title", box, "THE UNIT WAREHOUSE"), 150, 10);
        at(el("div", "wh-desc", box, "Keep your units safe: they need no housing here."), 66, 88);
        for (let i = page * PER_PAGE; i < Math.min(slots, (page + 1) * PER_PAGE); i++) {
            const n = i - page * PER_PAGE, x = 66 + (n % 6) * 100, y = 121 + Math.floor(n / 6) * 114;
            const def = itemDefs.get(units[i]);
            if (!def) {
                const empty = el("img", "wh-empty", box); empty.src = "assets/ui/warehouse/empty.png"; empty.alt = "empty slot";
                at(empty, x, y);
                continue;
            }
            const card = at(el("div", "wh-card", box), x, y); card.title = def.name;
            const photo = el("img", "", card); photo.src = ctx.thumb(def); photo.alt = def.name;
            const use = el("button", "wh-use", card, "Use"); use.type = "button";
            use.setAttribute("aria-label", "Use " + def.name);
            use.onclick = () => { if (ctx.use(def)) close(); };
        }
        at(el("div", "wh-line", box, `Used: ${units.length}`), 24, 497);
        at(el("div", "wh-line", box, `Empty: ${Math.max(0, slots - units.length)}`), 24, 524);
        at(el("div", "wh-pages", box, `${page + 1} / ${pages}`), 283, 467);
        if (slots < MAX_CAPACITY) {
            at(el("div", "wh-price", box, `Buy 1 more slot for ${price} cash`), 260, 508);
            const buy = at(el("button", "wh-use wh-buy", box, "Buy now"), 515, 505); buy.type = "button";
            buy.onclick = () => {
                if (Number(info.playerInfo.cash) < price) { ctx.setStatus("Not enough cash.", true); return; }
                info.playerInfo.cash = Number(info.playerInfo.cash) - price;
                map.warehouseAditionalCapacitySingle = (Number(map.warehouseAditionalCapacitySingle) || 0) + 1;
                ctx.updateHud();
                ctx.send([["buy_warehouse_capacity_single", ctx.townId]]).catch(e => ctx.setStatus("Could not save: " + e.message, true));
                draw();
            };
        }
        for (const [dir, label, x] of [[-1, "Previous", 12], [1, "Next", 664]]) {
            const arrow = at(el("button", "gv-hit", box), x, 262); arrow.setAttribute("aria-label", label);
            arrow.disabled = dir < 0 ? page === 0 : page >= pages - 1;
            arrow.onclick = () => { page += dir; draw(); };
        }
        const x = at(el("button", "gv-hit", box), 679, 3); x.setAttribute("aria-label", "Close"); x.onclick = close;
    }
    draw();
}
