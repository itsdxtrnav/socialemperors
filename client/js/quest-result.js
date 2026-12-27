// The original "Mission result" window (popups/PopupQuestFinished.as), rebuilt from its own art.
// Positions are the Flash ones, shifted so the 665x489 background's corner is 0,0.
const ART = "assets/ui/quest/";
const THUMBS = "/default01.static.socialpointgames.com/static/socialempires/buildingthumbs/";
const WIDTH = 665, HEIGHT = 489;

// Quest class -> [picture, headline, line under the picture] for a win (GameStatic.IMAGES_QUESTRESULT).
const REWARD = "Check your reward in the store!";
const WINS = {
    QuestBossGolem: [1, "You defeated the Golem!", REWARD],
    QuestBossYeti: [4, "You defeated the Yeti!", REWARD],
    QuestBossWorm: [6, "You defeated the Rockdriller!", REWARD],
    QuestBossDragon: [8, "You defeated Crimson Scale!", REWARD],
    QuestBossDragon2: [9, "You defeated the Deadly Dragon!!", REWARD],
    QuestIslaEgg1: [7, "", "You defeated the Deadly Dragon!!"],
    QuestIslaEgg2: [7, "", "You defeated the Deadly Dragon!!"],
};

function el(tag, cls, parent, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent?.appendChild(node);
    return node;
}

function portraits(parent, lost, itemDefs) {
    const list = el("div", "qr-lost", parent);
    if (!lost.length) return el("div", "qr-none", list, "- No units lost");
    const big = lost.length <= 10, scale = (big ? 2 : 1) * 0.833, columns = big ? 6 : 10;
    lost.slice(0, 30).forEach(([id, count], i) => {
        const def = itemDefs.get(id);
        const card = el("div", "qr-unit", list);
        card.style.cssText = `left:${49 + (i % columns) * 55 * scale}px;top:${144 + Math.floor(i / columns) * 75 * scale}px;--u:${scale}`;
        const img = el("img", "", card);
        img.alt = def?.name || String(id);
        if (def) {
            img.src = THUMBS + encodeURIComponent(def.img_name) + ".jpg";
            img.onerror = () => { img.onerror = null; img.src = `assets/sprites/${encodeURIComponent(def.img_name)}/1.png`; };
        }
        el("span", "", card, `x${count}`);
    });
}

// result: {won, retreat, questClass, gold, xp, lost: [[unit id, count]]}. `save` sends it to the server;
// OK stays off until that worked, and offers another try if it did not.
export function showQuestResult(result, itemDefs, save) {
    const box = document.getElementById("quest-result");
    box.replaceChildren();
    const win = el("div", "qr-window", box);
    const fit = () => win.style.setProperty("--fit", Math.min(1, (innerWidth - 8) / WIDTH, (innerHeight - 8) / HEIGHT));
    fit();
    addEventListener("resize", fit);
    el("h2", "qr-title", win, "Mission result");
    el("div", "qr-header", win, "GOLD & XP COLLECTED");
    el("div", "qr-gold", win, result.gold.toLocaleString("en-US"));
    el("div", "qr-xp", win, result.xp.toLocaleString("en-US"));
    const tabResults = el("button", "qr-tab qr-tab-results", win, "Results");
    const tabLost = el("button", "qr-tab qr-tab-lost", win, "Your units lost");

    const [picture, headline, line] = result.won ? WINS[result.questClass] || [5, "", "You win!"] :
        [result.retreat ? 3 : 2, result.retreat ? "You haven't finished yet!" : "", result.retreat ? "" : "You haven't finished yet!"];
    const scene = el("div", "qr-scene", win);
    el("img", "", scene).src = `${ART}result_${picture}.jpg`;
    el("p", "qr-headline", scene, headline);
    el("p", "qr-line", scene, line);
    portraits(win, result.lost, itemDefs);

    el("p", "qr-message", win, result.won ? "Congratulations!" : "Sorry! Try it another time!");
    const status = el("p", "qr-status", win);
    const ok = el("button", "qr-ok", win);
    ok.setAttribute("aria-label", "OK");

    const show = lost => {
        win.classList.toggle("show-lost", lost);
        tabResults.setAttribute("aria-pressed", !lost);
        tabLost.setAttribute("aria-pressed", lost);
    };
    tabResults.type = tabLost.type = ok.type = "button";
    tabResults.onclick = () => show(false);
    tabLost.onclick = () => show(true);
    show(false);

    const send = async () => {
        ok.disabled = true;
        status.textContent = "Saving Results ...";
        try {
            await save();
            status.textContent = "";
            ok.onclick = () => { location.href = "/client/"; };
        } catch (error) {
            console.error(error);
            status.textContent = "Could not save. Press OK to try again.";
            ok.onclick = send;
        }
        ok.disabled = false;
    };
    box.hidden = false;
    return send();
}
