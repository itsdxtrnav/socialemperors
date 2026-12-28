// The Dragon and Monster Breeding Nests (popups/PopupDragons, PopupMonstersNest, PopupInactiveNest):
// ten "take care" / "feed" steps six hours apart raise each creature; cash skips the wait.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };
const ART = "assets/ui/nest/";
const STEPS = 10, STEP_SECONDS = 21600;

const NESTS = {
    dragon: { units: [638, 649, 651, 684, 698, 695], cash: [3, 15], title: 1093, get: 1099, gold: "ACTIVATE_DRAGON_NEST_GOLD", price: "ACTIVATE_DRAGON_NEST_CASH",
        active: "dragonNestActive", step: "stepNumber", number: "dragonNumber", time: "timeStampTakeCare",
        cmd: { on: "activate_dragon", off: "desactivate_dragon", step: "next_step", next: "next_dragon", skip: "buy_step_cash" } },
    monster: { units: [717, 713, 742, 653], cash: [7, 7], title: 1134, get: 1133, gold: "ACTIVATE_MONSTER_NEST_GOLD", price: "ACTIVATE_MONSTER_NEST_CASH",
        active: "monsterNestActive", step: "stepMonsterNumber", number: "monsterNumber", time: "timeStampTakeCareMonster",
        cmd: { on: "activate_monster", off: "desactivate_monster", step: "next_monster_step", next: "next_monster", skip: "buy_monster_step_cash" } },
};

// ctx: config, itemDefs, info, map, send(commands), place(def) -> bool, updateHud, setStatus, sfx, thumb(def)
export function openNest(kind, ctx) {
    const nest = NESTS[kind], { config, itemDefs, info, map } = ctx;
    const state = info.privateState || (info.privateState = {});
    const literal = id => (config.localization_strings.find(s => Number(s.id) === id)?.text || "").trim();
    const now = () => Math.floor(Date.now() / 1000);
    const num = key => Number(state[key]) || 0;
    const left = () => num(nest.time) > 0 ? Math.max(0, num(nest.time) + STEP_SECONDS - now()) : 0;
    const save = commands => ctx.send(commands).catch(e => ctx.setStatus("Could not save: " + e.message, true));

    document.getElementById("nest-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "nest-box";
    const box = el("div", "ex-box ns-box", cover);
    box.style.width = "748px"; box.style.height = "592px";
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 748, (innerHeight - 8) / 592)})`; };
    fit(); addEventListener("resize", fit);
    let tick = 0;
    const close = () => { clearInterval(tick); removeEventListener("resize", fit); cover.remove(); };

    function pay(type, amount) {
        const wallet = type === "c" ? Number(info.playerInfo.cash) : Number(map.coins);
        if (wallet < amount) { ctx.setStatus(type === "c" ? "Not enough cash." : "Not enough gold.", true); return false; }
        if (type === "c") info.playerInfo.cash = wallet - amount; else map.coins = wallet - amount;
        ctx.updateHud();
        return true;
    }

    const button = (cls, label, onClick, text) => {
        const b = el("button", cls, box, text); b.type = "button"; b.setAttribute("aria-label", label); b.onclick = onClick;
        return b;
    };

    function inactive() {
        box.style.backgroundImage = `url("${ART}inactive.png")`;
        const image = el("img", "ns-inactive", box); image.src = ART + (kind === "dragon" ? "dragon" : "monster") + "NestInactive.jpg"; image.alt = "";
        el("div", "ns-info", box, literal(1414));
        for (const [type, x, amount] of [["g", 120, Number(config.globals[nest.gold])], ["c", 430, Number(config.globals[nest.price])]]) {
            const b = button("ns-btn ns-pay", type === "c" ? "Pay with cash" : "Pay with gold", () => {
                if (!pay(type, amount)) return;
                Object.assign(state, { [nest.active]: 1, [nest.step]: 0, [nest.number]: 0, [nest.time]: 0 });
                save([[nest.cmd.on, type]]);
                ctx.sfx("collect");
                draw();
            }, literal(1413).replace("#0#", `${amount} ${type === "c" ? "cash" : "gold"}`));
            at(b, x, 418);
        }
    }

    function active() {
        box.style.backgroundImage = `url("${ART}window.png")`;
        const current = num(nest.number), progress = num(nest.step), waiting = left();
        const egg = current % 2 === 0;
        const big = el("img", "ns-big", box); big.src = `${ART}${kind}${current + 1}_${Math.min(progress, STEPS) + 1}.webp`; big.alt = "";
        at(el("div", "ns-small ns-progress", box, literal(1094)), 43, 66);
        at(el("div", "ns-small ns-count", box, `${progress}/${STEPS}`), 551, 66);
        const bar = el("div", "ns-bar", box); bar.style.width = 350 * Math.min(progress, STEPS) / STEPS + "px";
        at(el("div", "ns-note", box, literal(egg ? 1238 : 1250).replace("dragon", kind)), 100, 88);
        const locked = i => i > current;
        nest.units.forEach((id, i) => {
            const def = itemDefs.get(id), x = 77 + i * 100 + (nest.units.length === 4 ? 100 : 0);
            const thumb = el("img", "ns-thumb" + (locked(i) ? " locked" : ""), box);
            thumb.src = def ? ctx.thumb(def) : ""; thumb.alt = def?.name || ""; thumb.title = locked(i) ? "" : def?.name || "";
            at(thumb, x, 415);
            if (locked(i)) { const lock = el("img", "ns-lock", box); lock.src = ART + "lock.png"; lock.alt = ""; at(lock, x + 23, 430); }
            if (i === current) {
                const frame = el("img", "ns-frame", box); frame.src = ART + "frame.png"; frame.alt = ""; at(frame, x, 415);
                at(el("div", "ns-training", box, "▲ " + literal(1102)), x - 35, 508);
            }
        });

        const ready = progress >= STEPS && !waiting;
        const label = ready ? literal(nest.get) : literal(egg ? 1097 : 1098);
        const act = button("ns-btn ns-act", label, () => {
            if (ready) {
                const def = itemDefs.get(nest.units[current]);
                if (!def || !ctx.place(def)) return;
                Object.assign(state, { [nest.step]: 0, [nest.number]: current + 1, [nest.time]: 0 });
                save([[nest.cmd.next, "0"]]);
                close();
                return;
            }
            state[nest.step] = progress + 1;
            state[nest.time] = now();
            save([[nest.cmd.step, 0]]);
            ctx.sfx("collect");
            draw();
        }, label);
        act.disabled = waiting > 0;
        at(act, 286, 364);

        if (waiting) {
            const timer = el("div", "ns-timer", box);
            el("div", "", timer, literal(1095));
            const clock = el("div", "ns-clock", timer);
            const show = () => {
                const s = left();
                if (!s) { draw(); return; }
                clock.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
            };
            tick = setInterval(show, 1000); show();
            const price = nest.cash[egg ? 0 : 1];
            const skip = el("button", "ns-btn ns-skip", timer, `${literal(1096).replace("#0#", price)} cash`);
            skip.type = "button"; skip.setAttribute("aria-label", "Speed up");
            skip.onclick = () => {
                if (!pay("c", price)) return;
                state[nest.time] = 0;
                save([[nest.cmd.skip, price]]);
                draw();
            };
        }
    }

    function draw() {
        clearInterval(tick);
        box.replaceChildren();
        // All creatures raised: the nest goes quiet until it is paid for again.
        if (num(nest.active) && num(nest.number) >= nest.units.length) {
            Object.assign(state, { [nest.active]: 0, [nest.step]: 0, [nest.number]: 0, [nest.time]: 0 });
            save([[nest.cmd.off]]);
        }
        const open = num(nest.active) === 1;
        if (open) active(); else inactive();
        el("div", "ns-title", box, literal(nest.title));
        button("gv-hit ns-close" + (open ? " shown" : ""), "Close", close, open ? "✕" : "");
    }
    draw();
}
