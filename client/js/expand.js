// Buying land, as in the original (core/Base.clickOverPurchaseTile and purchaseLand,
// expansion/ExPayTab, popups/PopupExpand, expansion/ExpandTab).
//
// The village is a 5x5 grid of 20x20-tile blocks. It starts with the middle one (13) and
// can grow into the eight around it (Base.availableGrid). Each shows a FOR SALE sign; only
// a block next to owned land can be bought. The price depends on how many are owned
// (config expansion_prices). Gold also needs that many neighbours; cash does not.

import { tileTop } from "./iso.js";
import { BIG_TILE, GRID } from "./terrain.js";

export const BUYABLE = [7, 8, 9, 12, 14, 17, 18, 19];
const ART = "assets/ui/expand/";
const fmt = n => Number(n || 0).toLocaleString("en-US");
const ordinal = n => n + (["th", "st", "nd", "rd"][n % 100 > 10 && n % 100 < 14 ? 0 : n % 10] || "th");
const centerOf = id => {
    const bx = (id - 1) % GRID, by = Math.floor((id - 1) / GRID);
    return tileTop(bx * BIG_TILE + BIG_TILE / 2, by * BIG_TILE + BIG_TILE / 2);
};
export const blockOf = (x, y) => Math.floor(x / BIG_TILE) + GRID * Math.floor(y / BIG_TILE) + 1;

export function createExpand({ map, info, config, townId, layer, terrain, runCommand, updateHud, setStatus, sfx }) {
    const owned = () => (map.expansions || []).map(Number);
    const forSale = () => BUYABLE.filter(id => !owned().includes(id));
    const price = () => (config.expansion_prices || [])[owned().length - 1];
    // Base.numRealNeighbours: everyone on the neighbour list except "Best Empire".
    const neighbours = () => (info.neighbors || []).filter(n => n.name !== "Best Empire").length;
    const signs = new Map();   // block id -> PIXI.Container

    async function drawSigns() {
        const texture = await PIXI.Assets.load(ART + "sign.png");
        for (const id of forSale()) {
            const sign = new PIXI.Container();
            const post = new PIXI.Sprite(texture);
            post.anchor.set(72 / 148, 77 / 146);
            const label = (text, style, y) => {
                const t = new PIXI.Text({ text, style: { fontFamily: "SE Rounded", align: "center", ...style } });
                t.anchor.set(0.5); t.position.set(2, y);
                return t;
            };
            sign.addChild(post,
                label("FOR SALE", { fontSize: 20, fill: 0x675234 }, -30),
                label("Click to Buy", { fontSize: 20, fill: 0x000000 }, 53));
            const c = centerOf(id);
            sign.position.set(c.x, c.y);
            layer.addChild(sign);
            signs.set(id, sign);
        }
    }
    document.fonts.load('20px "SE Rounded"').catch(() => {}).then(drawSigns);

    // A click in world coordinates: true if it landed on a sign.
    function tap(wx, wy) {
        for (const [id, sign] of signs) {
            const dx = wx - sign.x, dy = wy - sign.y;
            if (Math.abs(dx) <= 72 && dy >= -77 && dy <= 69) { open(id); return true; }
        }
        return false;
    }

    function overlay(width, height) {
        document.getElementById("expand-box")?.remove();
        const cover = Object.assign(document.createElement("div"), { id: "expand-box", className: "ex-cover" });
        const box = cover.appendChild(Object.assign(document.createElement("div"), { className: "ex-box" }));
        box.style.width = width + "px";
        box.style.height = height + "px";
        const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / width, (innerHeight - 8) / height)})`; };
        fit();
        addEventListener("resize", fit);
        document.body.appendChild(cover);
        const close = () => { removeEventListener("resize", fit); cover.remove(); };
        const add = (tag, cls, x, y, text) => {
            const el = box.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
            el.style.left = x + "px"; el.style.top = y + "px";
            return el;
        };
        const image = (name, x, y, cls = "") => Object.assign(add("img", cls, x, y), { src: ART + name + ".png", alt: "", draggable: false });
        const button = (name, x, y, label, onClick) => {
            const b = add("button", "ex-btn", x, y);
            b.type = "button";
            b.setAttribute("aria-label", label);
            if (name) b.style.backgroundImage = `url(${ART}${name}.png)`;
            b.onclick = onClick;
            return b;
        };
        return { box, close, add, image, button };
    }

    function open(id) {
        const next = price();
        if (!next) return;
        const near = [id - 1, id + 1, id - GRID, id + GRID].some(n => owned().includes(n));
        if (!near) { setStatus("Buy the land next to it first."); return; }
        sfx("menu");
        const { close, add, image, button } = overlay(665, 491);
        image("window", 0, 0);
        add("div", "ex-head", 0, 70, `Buy your ${ordinal(owned().length + 1)} expansion with:`);
        const x = button(null, 622, 6, "Close", close);
        x.textContent = "✕";
        image("or", 316, 141);
        image("gold", 51, 173);
        image("cash", 388, 153);
        add("div", "ex-cost", 0, 255, "Cost: " + fmt(next.coins));
        add("div", "ex-cost right", 333, 255, "Cost: " + fmt(next.cash));
        const missing = Number(next.neighbors) - neighbours();
        if (missing > 0) add("div", "ex-need", 16, 326, `YOU NEED ${missing} MORE NEIGHBORS TO\nPURCHASE THIS EXPANSION WITH GOLD!`);
        else button("buy", 56, 321, "Buy with gold", () => { close(); purchase(id, false); });
        button("buy", 406, 321, "Buy with cash", () => { close(); purchase(id, true); });
    }

    async function purchase(id, isCash) {
        const next = price();
        const cost = Number(isCash ? next.cash : next.coins);
        const have = Number(isCash ? info.playerInfo.cash : map.coins) || 0;
        if (have < cost) { setStatus(`Oh no! You don't have enough ${isCash ? "cash" : "gold"}!`, true); return; }
        const before = owned();
        await runCommand("Buying land…", [["expand", id, isCash ? "cash" : "gold", townId]]);
        if (!owned().includes(id)) map.expansions = [...before, id];
        signs.get(id)?.destroy({ children: true });
        signs.delete(id);
        terrain.setOwned(id);
        updateHud();
        sfx("levelup");
        congratulate();
    }

    function congratulate() {
        const { close, add, image, button } = overlay(484, 516);
        image("done", 0, 0);
        add("div", "ex-title", 0, 26, "Congratulations!");
        add("div", "ex-line one", 0, 108, "Your empire has");
        add("div", "ex-line two", 0, 134, "GROWN!");
        button("skip", 150, 430, "Skip", close).textContent = "Skip";
    }

    // The Expand tab of the store window: the original three cards.
    function cards(onWorld) {
        return ["expand", "conquer_the_world", "troll_civ"].map((name, i) => {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "ex-card";
            b.style.left = [113, 308, 501][i] + "px";
            b.style.top = "198px";
            const text = ["Click on the Buy Now sign to expand your Town.",
                "Compete against other players and conquer the world. Level 6 Required!",
                "Play with a whole new empire with the troll civilization!"][i];
            const img = Object.assign(document.createElement("img"), { src: `${ART}card_${name}.png`, alt: "", draggable: false });
            b.append(img);
            // The troll card has its caption painted on it.
            if (i < 2) b.append(Object.assign(document.createElement("span"), { textContent: text }));
            else b.setAttribute("aria-label", text);
            if (i === 1) b.onclick = onWorld;
            else if (i === 2) b.onclick = () => setStatus("The troll empire is not available in this remake yet.");
            else b.onclick = () => { const next = forSale()[0]; if (next) onWorld(next); };
            return b;
        });
    }

    return { tap, open, cards, forSale, owns: (x, y) => owned().includes(blockOf(x, y)), center: centerOf };
}
