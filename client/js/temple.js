// The Supreme Dragon Temple (popups/PopupBahamutSupremeInvocationTemple): twelve offerings in any
// order, 48 hours apart (or 5 cash), and the Supreme Bahamut Dragon answers. The temple then resets.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const WAIT = 48 * 3600, SKIP_PRICE = 5, SUPREME = 2003, COLLECTION_UNIT = 629;
const RES = { g: ["coins", "gold"], s: ["stone", "stone"], w: ["wood", "wood"], f: ["food", "food"] };
export const STEPS = [
    { res: "g", amount: 100000 }, { res: "s", amount: 100000 }, { res: "w", amount: 100000 }, { res: "f", amount: 100000 },
    { res: "m", amount: 50 }, { res: "c", amount: 50 },
    { unit: 649 }, { unit: 684 }, { unit: 695 }, { unit: 853 }, { unit: 875 },
    { collection: 23 },
];

// ctx: info, map, townId, itemDefs, thumb(def), owned(unitId) -> entry|undefined, sacrifice(entry),
//      place(def, message) -> bool, send(commands), updateHud, setStatus, sfx
export function openTemple(ctx) {
    const { info, map, itemDefs } = ctx;
    const state = info.privateState || (info.privateState = {});
    const done = () => Array.isArray(state.templeStep) ? state.templeStep : (state.templeStep = []);
    const now = () => Math.floor(Date.now() / 1000);
    const left = () => Number(state.timeStampTemple) > 0 ? Math.max(0, Number(state.timeStampTemple) + WAIT - now()) : 0;
    const gifts = () => Number(state.gifts?.[COLLECTION_UNIT]) || 0;
    const send = commands => ctx.send(commands).catch(e => ctx.setStatus("Could not save: " + e.message, true));
    const have = res => res === "m" ? Number(state.mana) || 0 : res === "c" ? Number(info.playerInfo.cash) || 0 : Number(map[RES[res][0]]) || 0;

    document.getElementById("temple-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "temple-box";
    const box = el("div", "ex-box tp-box", cover);
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 640, (innerHeight - 8) / 580)})`; };
    fit(); addEventListener("resize", fit);
    let tick = 0;
    const close = () => { clearInterval(tick); removeEventListener("resize", fit); cover.remove(); };
    const button = (parent, label, onClick, cls = "ns-btn") => {
        const b = el("button", cls, parent, label);
        b.type = "button"; b.onclick = onClick;
        return b;
    };

    function offer(index) {
        const step = STEPS[index];
        if (step.res) {
            const price = step.amount;
            if (have(step.res) < price) { ctx.setStatus("Not enough " + (step.res === "m" ? "mana" : step.res === "c" ? "cash" : RES[step.res][1]) + ".", true); return; }
            if (step.res === "m") state.mana = have("m") - price;
            else if (step.res === "c") info.playerInfo.cash = have("c") - price;
            else map[RES[step.res][0]] = have(step.res) - price;
            ctx.updateHud();
        } else if (step.unit) {
            const entry = ctx.owned(step.unit);
            if (!entry) { ctx.setStatus("You need a " + itemDefs.get(step.unit)?.name + " on your map.", true); return; }
            ctx.sacrifice(entry);
        } else if (!gifts()) { ctx.setStatus("Complete the collection first: its reward must be in your storage.", true); return; }
        done().push(index);
        state.timeStampTemple = now();
        send([["next_temple_step", index]]);
        ctx.sfx("collect");
        draw();
    }

    function draw() {
        clearInterval(tick);
        box.replaceChildren();
        el("h2", "tp-title", box, "Supreme Dragon Temple");
        button(box, "✕", close, "gv-hit ns-close shown tp-x").setAttribute("aria-label", "Close");
        Object.assign(el("img", "tp-art", box), { src: "assets/ui/temple/bahamut.webp", alt: "Supreme Bahamut Dragon" });
        const bar = el("div", "tp-bar", box);
        el("div", "rd-fill", bar).style.width = 100 * done().length / STEPS.length + "%";
        el("span", "", bar, `${done().length}/${STEPS.length}`);
        const all = done().length >= STEPS.length, waiting = all ? 0 : left();
        const grid = el("div", "tp-grid", box);
        STEPS.forEach((step, i) => {
            const offered = done().includes(i);
            const tile = button(grid, "", () => offer(i), "tp-step" + (offered ? " done" : ""));
            tile.disabled = offered || waiting > 0;
            const def = itemDefs.get(step.unit || (step.collection ? COLLECTION_UNIT : 0));
            let label;
            if (step.res) {
                el("b", "tp-amount", tile, step.amount.toLocaleString("en-US"));
                label = step.res === "m" ? "mana" : step.res === "c" ? "cash" : RES[step.res][1];
            } else {
                if (def) Object.assign(el("img", "", tile), { src: ctx.thumb(def), alt: "" });
                label = step.collection ? "Collection: " + (def?.name || "reward") : def?.name || "Dragon";
            }
            el("small", "", tile, offered ? "✓ Offered" : label);
        });
        const foot = el("div", "sp-row tp-foot", box);
        if (all) {
            button(foot, "Get the Supreme Bahamut Dragon", () => {
                const def = itemDefs.get(SUPREME);
                if (!def || !ctx.place(def, def.name + " has answered your call!")) return;
                if (gifts()) { state.gifts[COLLECTION_UNIT] -= 1; send([["sell_gift", COLLECTION_UNIT, ctx.townId]]); }
                state.templeStep = []; state.timeStampTemple = 0;
                send([["reset_temple"]]);
                close();
            });
        } else if (waiting) {
            const clock = el("b", "", foot);
            const show = () => {
                const s = left();
                if (!s) { draw(); return; }
                clock.textContent = `Next offering in ${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
            };
            show(); tick = setInterval(show, 1000);
            button(foot, `Offer now for ${SKIP_PRICE} cash`, () => {
                if (have("c") < SKIP_PRICE) { ctx.setStatus("Not enough cash.", true); return; }
                info.playerInfo.cash = have("c") - SKIP_PRICE;
                ctx.updateHud();
                state.timeStampTemple = -1;
                send([["buy_temple_step_cash", SKIP_PRICE]]);
                draw();
            });
        } else el("span", "", foot, "Choose an offering.");
    }
    draw();
}
