// The original "Starting quest" window (popups/PopupLoadingQuest.as): the island's picture and goal,
// the difficulty stars and Start Battle. It waits over the loaded island with the battle paused.
// The background is 620x545; positions are the Flash ones shifted to its corner.
const ART = "assets/ui/quest/";
const WIDTH = 620, HEIGHT = 545;

// Quest class -> [picture (GameStatic.IMAGES_QUESTBEGIN frame), description].
const INTROS = {
    QuestBossGolem: [1, "Collect the 4 gems to discover the desert mistery!"],
    QuestBossYeti: [2, "Rescue the penguins and defeat the evil Yeti!"],
    QuestBossWorm: [5, "Find the braziers and defeat the hidden menace!"],
    QuestBossDragon: [4, "Defeat the dragon!"],
    QuestBossDragon2: [8, "Defeat the Deadly Dragon and his eggs!!"],
    QuestIslaTrolls1: [4, "Defeat the trolls to win the chest!"],
    QuestIslaTrolls2: [4, "Defeat the trolls to win the chest!"],
    QuestIslaTrolls3: [4, "Defeat the skeletons to win the chest!"],
    QuestIslaTrolls4: [4, "Defeat the trolls to win the chest!"],
    QuestIslaChinos: [4, "Defeat the chinese to win the chest!"],
    QuestIslaAztecas: [4, "Defeat the aztecs to win the chest!"],
    QuestIslaHumanos: [4, "Defeat the Humans to win the chest!"],
    QuestIslaHumanos2: [4, "Defeat the Humans to win the chest!"],
    QuestIslaHeroes: [4, "Defeat the Heroes to win the chest!"],
    QuestIslaKamikazes: [4, "Use your kamikazes to destroy the Town Hall!"],
    QuestIslaVikingo: [4, "Defeat the vikings to win!"],
    QuestIslaAtlantis: [4, "Defeat the atlantis tribe to win!"],
    QuestIslaEgipto: [4, "Defeat the egyptians to win!"],
    QuestIslaEgg1: [4, "You find a huge egg.."],
    QuestIslaEgg2: [4, "You find a huge egg.."],
    QuestIslaHard1: [4, "Defeat the Celestial Empire!"],
    QuestIslaHard2: [4, "Defeat the Mythological Empire!"],
    QuestIslaHard3: [4, "Defeat the Necro Empire!"],
    QuestIslaHard4: [4, "Defeat the Dragon Empire!"],
    QuestIslaHard5: [4, "Defeat the Monster Empire!"],
    QuestIslaHard6: [4, "Defeat the Pharaohs Empire!!"],
    QuestIslaHard7: [4, "Defeat the Wicked Imperial Elves!!"],
};

function el(tag, cls, parent, text) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    parent.appendChild(node);
    return node;
}

// `best`: stars already earned on this island; one more than that can be picked. Resolves to 1, 2 or 3.
export function showQuestIntro({ questClass, best }) {
    const box = document.createElement("div");
    box.id = "quest-intro";
    document.body.appendChild(box);
    const win = el("div", "qi-window", box);
    const fit = () => win.style.setProperty("--fit", Math.min(1, (innerWidth - 8) / WIDTH, (innerHeight - 8) / HEIGHT));
    fit();
    addEventListener("resize", fit);
    const [picture, description] = INTROS[questClass] || [4, "Defeat all enemies!"];
    el("h2", "qi-title", win, "STARTING QUEST");
    el("p", "qi-desc", win, description);
    el("img", "qi-picture", win).src = `${ART}start_${picture}.jpg`;
    el("p", "qi-ready", win, "Your Army is ready to start the battle!");
    el("div", "qi-label", win, "Choose difficulty");
    const top = Math.min(3, best + 1);
    let chosen = top;
    const stars = [1, 2, 3].map(n => {
        const star = el("button", "qi-star", win);
        star.type = "button";
        star.style.left = (227 + (n - 1) * 44) + "px";
        star.setAttribute("aria-label", n === 1 ? "1 star" : `${n} stars`);
        star.disabled = n > top;
        star.title = star.disabled ? `Complete the quest with ${n - 1} star${n > 2 ? "s" : ""} to unlock` : "";
        star.onclick = () => { chosen = n; paint(); };
        return star;
    });
    const paint = () => stars.forEach((s, i) => { s.classList.toggle("on", i < chosen); s.setAttribute("aria-pressed", i + 1 === chosen); });
    paint();
    const go = el("button", "qi-start", win);
    go.type = "button";
    go.setAttribute("aria-label", "Start Battle");
    return new Promise(resolve => {
        go.onclick = () => { removeEventListener("resize", fit); box.remove(); resolve(chosen); };
    });
}
