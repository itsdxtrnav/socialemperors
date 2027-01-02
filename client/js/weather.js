// popups/PopupWeather, the Weather Machine (building 373): six landscapes. Meadows come free, each
// other one is unlocked once for cash (COST_UNLOCK_SKIN), then can be applied at will.
import { SKIN_COLORS } from "./terrain.js";

const THEMES = [[0, 535], [1, 536], [2, 537], [4, 538], [5, 539], [6, 1115]];   // skin id, name string

export function openWeather({ config, info, map, townId, send, updateHud, setStatus }) {
    const literal = (id, fallback) => (config.localization_strings.find(s => Number(s.id) === id)?.text || fallback).trim();
    const state = info.privateState || (info.privateState = {});
    const unlocked = state.unlockedSkins && !Array.isArray(state.unlockedSkins) ? state.unlockedSkins : (state.unlockedSkins = {});
    const price = Number(config.globals.COST_UNLOCK_SKIN) || 20;

    document.getElementById("weather-box")?.remove();
    const cover = document.body.appendChild(document.createElement("div"));
    cover.id = "weather-box"; cover.className = "ex-cover";
    const box = cover.appendChild(document.createElement("div"));
    box.className = "bank hr-box";
    const add = (parent, tag, cls, text) => {
        const node = parent.appendChild(document.createElement(tag));
        if (cls) node.className = cls;
        if (text !== undefined) node.textContent = text;
        return node;
    };
    add(box, "h2", "", "Weather Machine");
    const row = add(box, "div", "hr-row");
    for (const [skin, name] of THEMES) {
        const card = add(row, "div", "hr-card");
        add(card, "b", "", literal(name, "Landscape"));
        add(card, "div", "wx-swatch").style.background = "#" + SKIN_COLORS[skin].toString(16).padStart(6, "0");
        const owned = skin === 0 || unlocked[skin];
        const current = (Number(map.skin) || 0) === skin;
        const b = add(card, "button", "", current ? "In use" : owned ? "Apply" : `Unlock: ${price} cash`);
        b.type = "button"; b.disabled = current;
        b.onclick = async () => {
            const commands = [];
            if (!owned) {
                if (Number(info.playerInfo.cash) < price) { setStatus("Not enough cash.", true); return; }
                info.playerInfo.cash = Number(info.playerInfo.cash) - price;
                unlocked[skin] = true;
                commands.push(["unlock_skin", String(skin)]);
                updateHud();
            }
            commands.push(["set_skin", townId, String(skin)]);
            box.querySelectorAll("button").forEach(x => x.disabled = true);
            try {
                await send(commands);
                location.reload();      // the terrain is built when the village loads
            } catch (error) { setStatus("Could not save: " + error.message, true); cover.remove(); }
        };
    }
    const x = add(box, "button", "bank-x", "×");
    x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = () => cover.remove();
}
