// The Rider Academy and Dragon Riding (popups/PopupDragonRiders, PopupDragonRiderTraining,
// PopupDragonTaming): train a rider island by island, then mount him on a matching dragon.
// The original's training minigame (SagaOTDC.swf) is not in the assets, so Train and
// Ride the Dragon succeed directly.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const at = (node, x, y, w, h) => {
    node.style.left = x + "px"; node.style.top = y + "px";
    if (w) node.style.width = w + "px";
    if (h) node.style.height = h + "px";
    return node;
};
const ART = "assets/ui/rider/";
const STEP_SECONDS = 15 * 3600;
export const RIDER_IDS = [822, 823, 824];
const ATTACK_GAIN = [0, 15, 20, 25], LIFE_GAIN = [0, 100, 150, 200];
let spedUp = false;   // "Fast train" appears once a wait has been bought off

// Which of the two units inside is the rider, which the dragon, and whether they fit.
export function pairUp(ids, dragons) {
    const dragon = ids.find(id => dragons[id]);
    const rider = ids.find(id => RIDER_IDS.includes(id));
    const fits = dragon !== undefined && rider !== undefined
        && Number(dragons[dragon].rider) === RIDER_IDS.indexOf(rider) + 1;
    return { rider, dragon, fits };
}

// ctx: config, itemDefs, info, map, send(commands), updateHud, setStatus, sfx, thumb(def)
function popup(ctx, art, title, helpName) {
    const literal = name => (ctx.config.localization_strings.find(s => s.name === name)?.text || "").trim();
    document.getElementById("rider-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "rider-box";
    const box = el("div", "ex-box rd-box", cover);
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 748, (innerHeight - 8) / 585)})`; };
    fit(); addEventListener("resize", fit);
    const win = { box, literal, tick: 0 };
    win.close = () => { clearInterval(win.tick); removeEventListener("resize", fit); cover.remove(); };
    win.button = (label, onClick, text, x, y, w = 130, h = 40, cls = "ns-btn") => {
        const b = at(el("button", cls, box, text), x - w / 2, y - h / 2, w, h);
        b.type = "button"; b.setAttribute("aria-label", label); b.onclick = onClick;
        return b;
    };
    win.clear = () => {
        clearInterval(win.tick);
        box.replaceChildren();
        box.style.backgroundImage = `url("${ART}${art}.png")`;
        at(el("div", "rd-title", box, literal(title)), 117, 9, 500);
        win.button("Help", () => {
            const help = at(el("div", "rd-help", box, literal(helpName)), 70, 58, 608, 470);
            help.onclick = () => help.remove();
        }, "?", 62, 40, 36, 36, "ns-btn rd-round");
        win.button("Close", win.close, "✕", 690, 40, 36, 36, "gv-hit ns-close shown");
    };
    win.save = commands => ctx.send(commands).catch(e => ctx.setStatus("Could not save: " + e.message, true));
    return win;
}

// ctx.place(def, message) -> bool puts the trained rider on the map next to the academy.
export function openRiderAcademy(ctx) {
    const { config, itemDefs, info } = ctx;
    const state = info.privateState || (info.privateState = {});
    const riders = config.globals.DRAGON_RIDERS, dragons = config.globals.DRAGONS;
    const num = key => Number(state[key]) || 0;
    const now = () => Math.floor(Date.now() / 1000);
    const left = () => num("riderTimeStamp") > 0 ? Math.max(0, num("riderTimeStamp") + STEP_SECONDS - now()) : 0;
    const chosen = () => riders[num("riderNumber")] ? num("riderNumber") : 0;
    const win = popup(ctx, chosen() ? "window" : "choose", "POPUP_RIDER_TRAINING_TITLE",
        chosen() ? "POPUP_RIDER_TRAINING_HELP_TRAIN" : "POPUP_RIDER_TRAINING_HELP_SELECT");

    function choose() {
        const { box, literal } = win;
        at(el("div", "rd-head", box, literal("POPUP_RIDER_TRAINING_SELECT")), 96, 52, 552);
        at(el("div", "rd-text", box, literal("POPUP_RIDER_TRAINING_DRAGONS")), 113, 388, 522);
        const faces = at(el("div", "rd-dragons", box), 73, 415, 600, 105);
        const gain = at(el("div", "rd-text", box), 115, 532, 519);
        const show = type => {
            faces.replaceChildren();
            for (const [id, entry] of Object.entries(dragons)) {
                const def = itemDefs.get(Number(id));
                if (Number(entry.rider) !== type || !def) continue;
                Object.assign(el("img", "", faces), { src: ctx.thumb(def), alt: def.name, title: def.name });
            }
            gain.textContent = literal("POPUP_RIDER_GAIN").replace("#0#", ATTACK_GAIN[type]).replace("#1#", LIFE_GAIN[type]);
        };
        RIDER_IDS.forEach((id, i) => {
            const type = i + 1, x = 177 + i * 194, def = itemDefs.get(id);
            const locked = Number(riders[type].unlockLevel) > (Number(ctx.map.level) || 1);
            const picture = win.button(def?.name || "Rider " + type, () => show(type), "", x, 188, 150, 176, "rd-rider");
            picture.style.backgroundImage = `url("${ART}rider${type}.png")`;
            picture.onpointerenter = () => show(type);
            at(el("div", "rd-name", box, def?.name || ""), x - 80, 282, 160);
            if (locked) at(el("div", "rd-locked", box, "🔒 Level " + riders[type].unlockLevel), x - 55, 327, 110);
            else {
                const train = win.button("Train " + (def?.name || type), () => {
                    Object.assign(state, { riderNumber: type, riderStepNumber: 0, riderTimeStamp: 0 });
                    win.save([["rider_select", type]]);
                    ctx.sfx("collect");
                    win.close();
                    openRiderAcademy(ctx);
                }, literal("POPUP_RIDER_TRAINING_BUTTON_TRAIN") || "Train", x, 347, 120, 38);
                train.onpointerenter = () => show(type);
            }
        });
        show(1);
    }

    function training() {
        const { box, literal } = win;
        const type = chosen(), rider = riders[type], def = itemDefs.get(RIDER_IDS[type - 1]);
        const steps = Number(rider.steps), step = Math.min(num("riderStepNumber"), steps), waiting = left();
        at(el("div", "rd-head", box, def?.name || ""), 224, 56, 290);
        at(el("div", "rd-text rd-right", box, literal("POPUP_RIDER_TRAINING_PROGRESS") || "Progress"), 60, 87, 130);
        const track = at(el("div", "rd-track", box), 207, 89, 350, 16);
        el("div", "rd-fill", track).style.width = 100 * step / steps + "%";
        at(el("div", "rd-text", box, `${step}/${steps}`), 558, 87, 72);
        const map = at(el("img", "", box), 91, 116, 580, 380);
        map.src = `${ART}map${type}_${step + 1}.webp`; map.alt = "Training map, step " + step;
        if (waiting) {
            const timer = el("div", "ns-timer", box);
            at(timer, 547, 138);
            el("div", "", timer, literal("POPUP_RIDER_TRAINING_RECUPERATED_IN") || "Recovered in");
            const clock = el("div", "ns-clock", timer);
            const tick = () => {
                const s = left();
                if (!s) { draw(); return; }
                clock.textContent = `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
            };
            win.tick = setInterval(tick, 1000); tick();
            const price = Number(rider.stepCost);
            const skip = el("button", "ns-btn ns-skip", timer, (literal("POPUP_RIDER_TRAINING_RECUPERATE_FOR") || "Recover Now #0#").replace("#0#", price + " cash"));
            skip.type = "button";
            skip.onclick = () => {
                if ((Number(info.playerInfo.cash) || 0) < price) { ctx.setStatus("Not enough cash.", true); return; }
                info.playerInfo.cash = Number(info.playerInfo.cash) - price;
                ctx.updateHud();
                spedUp = true;
                state.riderTimeStamp = -1;
                win.save([["rider_buy_step_cash", price]]);
                draw();
            };
            return;
        }
        const done = step >= steps;
        const advance = () => {
            state.riderStepNumber = step + 1;
            state.riderTimeStamp = now();
            win.save([["rider_next_step", "1"]]);
            ctx.sfx("collect");
            draw();
        };
        const label = done ? literal("POPUP_RIDER_TRAINING_BUTTON_GET") || "Get rider" : literal("POPUP_RIDER_TRAINING_BUTTON_TRAIN") || "Train";
        const fast = spedUp && !done;
        win.button(label, () => {
            if (!done) { advance(); return; }
            if (!def || !ctx.place(def, def.name + " is ready!")) return;
            Object.assign(state, { riderNumber: 0, riderStepNumber: 0, riderTimeStamp: 0 });
            win.save([["rider_select", "0"]]);
            win.close();
        }, label, fast ? 297 : 377, 516, 150, 40);
        if (fast) win.button("Fast train", advance, "Fast train", 477, 516, 150, 40);
    }

    function draw() { win.clear(); if (chosen()) training(); else choose(); }
    draw();
}

// ctx.inside() -> ids in the building; ctx.takeOut(id); ctx.tame(riderId, dragonId, tamedDef) -> bool
export function openDragonTaming(ctx) {
    const { config, itemDefs } = ctx;
    const dragons = config.globals.DRAGONS;
    const win = popup(ctx, "window", "POPUP_DRAGON_TAMING_TITLE", "POPUP_DRAGON_TAMING_HELP");
    const { box, literal } = win;
    win.clear();
    const inside = ctx.inside();
    const { rider, dragon, fits } = pairUp(inside, dragons);
    const riderDef = itemDefs.get(rider), dragonDef = itemDefs.get(dragon);
    const tamed = fits ? itemDefs.get(Number(dragons[dragon].tamedId)) : null;
    const picture = (src, alt, x, y, w, h) => Object.assign(at(el("img", "rd-fit", box), x, y, w, h), { src, alt });

    at(el("div", "rd-info", box, tamed ? literal("POPUP_DRAGON_TAMING_CLICK_TAME") : inside.length === 2 ? literal("ALERT_DRAGON_RIDER_NOT_MATCHING") : literal("POPUP_DRAGON_TAMING_NEED")), 245, 60, 258, 118);
    if (riderDef) {
        picture(`${ART}rider${RIDER_IDS.indexOf(rider) + 1}.png`, riderDef.name, 90, 130, 130, 120);
        at(el("div", "rd-name", box, riderDef.name), 73, 253, 160);
        win.button("Take the rider out", () => { win.close(); ctx.takeOut(rider); }, literal("POPUP_DRAGON_TAMING_BUTTON_TAKE_OUT") || "Take out", 152, 312, 130, 34);
    } else {
        picture(ART + "sil_hero.png", "", 80, 82, 150, 200);
        at(el("div", "rd-text", box, "Put a Dragon Rider"), 75, 62, 158);
    }
    if (dragonDef) {
        picture(ctx.thumb(dragonDef), dragonDef.name, 515, 80, 160, 170);
        at(el("div", "rd-name", box, dragonDef.name), 516, 253, 160);
        win.button("Take the dragon out", () => { win.close(); ctx.takeOut(dragon); }, literal("POPUP_DRAGON_TAMING_BUTTON_TAKE_OUT") || "Take out", 600, 312, 130, 34);
    } else {
        picture(ART + "sil_dragon.png", "", 515, 117, 160, 150);
        at(el("div", "rd-text", box, "Put a Dragon"), 517, 62, 158);
    }
    if (!tamed) { picture(ART + "sil_mounted.png", "", 275, 291, 200, 202); return; }

    picture(ctx.thumb(tamed), tamed.name, 288, 264, 172, 190);
    at(el("div", "rd-name", box, tamed.name), 294, 458, 160);
    win.button("Ride the Dragon", () => { if (ctx.tame(rider, dragon, tamed)) win.close(); }, literal("POPUP_DRAGON_TAMING_BUTTON_TAME") || "Ride the Dragon", 375, 207, 220, 42);
    at(el("div", "rd-text rd-left", box, literal("POPUP_RIDER_TRAINING_GAIN") || "Dragon gains:"), 518, 352, 160);
    at(el("div", "rd-stat", box, `⚔ +${tamed.attack - dragonDef.attack}`), 516, 380, 60);
    at(el("div", "rd-stat", box, `♥ +${tamed.life - dragonDef.life}`), 580, 380, 80);
    at(el("div", "rd-stat", box, `⚔ ${tamed.attack}`), 516, 436, 60);
    at(el("div", "rd-stat", box, `♥ ${tamed.life}`), 580, 436, 80);
    at(el("div", "rd-stat", box, `➶ ${tamed.attack_range}`), 516, 464, 60);
    at(el("div", "rd-stat", box, `⏱ ${tamed.attack_interval}`), 580, 464, 80);
}
