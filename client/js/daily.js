// The daily bonus (popups/PopupNewDaily): one prize a day, five days in a row, each
// better than the last. Missing a day starts over. The server command is win_bonus.

import { recordMission } from "./missions.js";

const ART = "assets/ui/bonus/";
const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };
const art = (src, x, y, parent, cls = "") => at(Object.assign(el("img", cls, parent), { src, alt: "", draggable: false }), x, y);

export function createDailyBonus({ config, info, map, itemDefs, townId, thumb, send, updateHud, setStatus, sfx }) {
    const prizes = config.globals.DAILY_BONUS_CONFIG;
    const heroes = config.globals.DAILY_BONUS_CONFIG_HEROES.map(Number).filter(id => itemDefs.get(id));
    const state = info.privateState || (info.privateState = {});
    const dayOf = seconds => Math.floor((seconds - new Date().getTimezoneOffset() * 60) / 86400);
    const gap = () => dayOf(Date.now() / 1000) - dayOf(Number(state.timestampLastBonus) || 0);
    const ready = () => gap() >= 1;
    const position = () => gap() > 1 ? 0 : Math.max(0, (Number(state.bonusNextId) || 0) - 1) % prizes.length;

    function open() {
        if (!ready()) { setStatus("Come back tomorrow for your next daily bonus."); return; }
        document.getElementById("bonus-box")?.remove();
        const today = position(), prize = prizes[today];
        const hero = prize.type === "hero" ? heroes[Math.floor(Math.random() * heroes.length)] : 0;
        const gold = prize.type === "g" ? Number(prize.qty) : 0, cash = prize.type === "c" ? Number(prize.qty) : 0;

        const cover = el("div", "ex-cover", document.body); cover.id = "bonus-box";
        const box = el("div", "ex-box db-box", cover);
        box.style.width = "605px"; box.style.height = "470px";
        const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 605, (innerHeight - 8) / 470)})`; };
        fit(); addEventListener("resize", fit);

        art(ART + "window.png", 0, 0, box);
        at(el("div", "db-title", box, "Daily Bonus"), 155, 5);
        at(el("div", "db-prize-text", box, gold ? `You won ${gold} gold!` : cash ? `You won ${cash} cash!` : "You won a hero!\nCheck your storage!"), 240, 150);
        art(gold ? "assets/ui/level/g.png" : cash ? "assets/ui/level/c.png" : thumb(itemDefs.get(hero)), 92, 137, box, "db-prize");

        const cycling = [];
        prizes.forEach((p, i) => {
            const x = 54 + i * 100;
            at(el("div", "db-day", box, `Day ${i + 1}`), x + 8, 266);
            const icon = art(p.type === "hero" ? thumb(itemDefs.get(heroes[0])) : `assets/ui/level/${p.type}.png`, x + 17, 284, box, "db-icon");
            if (p.type === "hero") cycling.push(icon);
            at(el("div", "db-what", box, p.type === "hero" ? "1 Hero!" : p.type === "g" ? `${p.qty} gold` : `${p.qty} cash`), x + 8, 342);
            if (i < today) art(ART + "check.png", x + 24, 290, box, "db-check");
            if (i === today) at(el("div", "db-mark", box, "Today"), x + 8, 368);
            if (i === today + 1) at(el("div", "db-mark", box, "Tomorrow"), x + 8, 368);
        });
        let turn = 0;
        const timer = setInterval(() => { turn++; for (const icon of cycling) icon.src = thumb(itemDefs.get(heroes[turn % heroes.length])); }, 4000);

        const get = at(el("button", "db-get", box, "Get Prize"), 213, 424);
        get.type = "button";
        get.onclick = () => {
            clearInterval(timer); removeEventListener("resize", fit); cover.remove();
            map.coins = Number(map.coins) + gold;
            info.playerInfo.cash = Number(info.playerInfo.cash) + cash;
            if (hero) {
                const gifts = Array.isArray(state.gifts) ? state.gifts : (state.gifts = []);
                while (gifts.length <= hero) gifts.push(0);
                gifts[hero] += 1;
            }
            state.bonusNextId = today + 2;
            state.timestampLastBonus = Math.floor(Date.now() / 1000);
            send([["win_bonus", gold, townId, hero, today + 1, cash]])
                .catch(error => setStatus("Bonus not saved: " + error.message, true));
            recordMission("dailyBonus");
            sfx("collect");
            updateHud();
        };
    }
    return { open, ready };
}
