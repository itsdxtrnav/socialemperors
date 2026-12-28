// The Market window (popups/PopupMarket and ButtonMarket): buy or sell wood, stone and
// food for gold. Market I/II/III trade 100/200/300 at a time, 20 trades per 20 hours.
// Each purchase raises that resource's price by 2% and each sale lowers it.

const AMOUNT = { 23: 100, 335: 100, 188: 200, 345: 200, 189: 300, 346: 300 };
const MAX_TRADES = 20, PERIOD = 20 * 3600, SELL = 0.75, STEP = 0.02, MIN_STEPS = -25, MAX_STEPS = 200;
const BASE = { w: 100, s: 150, f: 100 };
const KEY = { w: "wood", s: "stone", f: "food" };

import { recordMission } from "./missions.js";

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };

export function openMarket({ def, map, info, townId, send, updateHud, setStatus, sfx }) {
    const amount = AMOUNT[Number(def.id)] || 100;
    const state = info.privateState || (info.privateState = {});
    const traded = state.resourcesTraded || (state.resourcesTraded = {});
    if (Date.now() / 1000 - (Number(map.timestampLastTrade) || 0) > PERIOD) map.numTradesDone = 0;

    document.getElementById("market-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "market-box";
    const box = el("div", "ex-box mk-box", cover);
    box.style.width = "651px"; box.style.height = "447px";
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 651, (innerHeight - 8) / 447)})`; };
    fit(); addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); cover.remove(); };

    const price = (type, sell) => {
        const base = BASE[type] * amount / 100;
        const cost = Math.round(base + base * (Number(traded[type]) || 0) * STEP);
        return sell ? Math.round(cost * SELL) : cost;
    };
    function trade(type, sell) {
        if ((Number(map.numTradesDone) || 0) >= MAX_TRADES) {
            setStatus("Market resources have been exhausted. Come back in 24 hours to trade more!", true); return;
        }
        const cost = price(type, sell);
        if (!sell && Number(map.coins) < cost) { setStatus("Not enough gold.", true); return; }
        if (sell && Number(map[KEY[type]]) < amount) { setStatus(`You don't have enough ${KEY[type]} to sell!`, true); return; }
        const way = sell ? 1 : -1;
        map.coins = Number(map.coins) + way * cost;
        map[KEY[type]] = Number(map[KEY[type]]) - way * amount;
        map.numTradesDone = (Number(map.numTradesDone) || 0) + 1;
        map.timestampLastTrade = Math.floor(Date.now() / 1000);
        traded[type] = Math.min(Math.max(MIN_STEPS, (Number(traded[type]) || 0) - way), MAX_STEPS);
        send([["trade_resource_b", townId, type, sell ? 1 : 0, amount]])
            .catch(error => setStatus("Trade not saved: " + error.message, true));
        recordMission("marketUsed");
        sfx("collect");
        updateHud();
        draw();
    }

    function draw() {
        box.replaceChildren();
        const image = (src, x, y, parent = box, cls = "") => at(Object.assign(el("img", cls, parent), { src, alt: "", draggable: false }), x, y);
        image("assets/ui/market/window.png", 0, 0);
        at(el("div", "mk-title", box, def.name), 148, 11);
        const x = at(el("button", "co-hot", box), 586, 21);
        x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = close;
        ["w", "s", "f"].forEach((type, i) => {
            for (const sell of [false, true]) {
                const card = at(el("div", "mk-card", box), 37 + i * 192, sell ? 221 : 65);
                image("assets/ui/market/card.png", 0, 0, card);
                image(`assets/ui/level/${type}.png`, 62, 4, card, "mk-res");
                at(el("b", "mk-amount", card, amount + "x"), 12, 30);
                at(el("b", "mk-cost", card, String(price(type, sell))), 17, 69);
                const b = at(el("button", `mk-btn ${sell ? "sell" : "buy"}`, card, sell ? "sell" : ""), 27, 93);
                b.type = "button";
                b.setAttribute("aria-label", `${sell ? "Sell" : "Buy"} ${KEY[type]}`);
                b.onclick = () => trade(type, sell);
            }
        });
        at(el("div", "mk-foot", box, "Trades left today:"), 62, 383);
        at(el("b", "mk-left", box, String(MAX_TRADES - (Number(map.numTradesDone) || 0))), 396, 383);
    }
    draw();
}
