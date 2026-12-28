// The level-up window (popups/PopupLevel): rank name, what can now be built and the
// level's reward. One window per level gained, also for levels won on a quest island.
// The server pays the reward and remembers which level was last celebrated.

let showing = false;
const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };

function popup(level, { config, race, thumb }) {
    return new Promise(done => {
        const cover = el("div", "ex-cover", document.body); cover.id = "level-box";
        const box = el("div", "ex-box lv-box", cover);
        box.style.width = "484px"; box.style.height = "516px";
        const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 484, (innerHeight - 8) / 516)})`; };
        fit(); addEventListener("resize", fit);
        const info = config.levels[level - 1] || {};
        at(Object.assign(el("img", "", box), { src: "assets/ui/level/window.png", alt: "" }), 0, 0);
        at(el("div", "ex-title", box, `LEVEL ${level}!`), 0, 26);
        at(el("div", "lv-rank", box, `You've reached ${info.name} rank`), 40, 90);
        const unlocked = (config.items || []).filter(d => Number(d.min_level) === level && d.type === "b" &&
            Number(d.in_store) > 0 && d.race === race).slice(0, 4);
        if (unlocked.length) {
            at(el("div", "lv-head", box, "You can now buy:"), 40, 148);
            const row = at(el("div", "lv-unlocks", box), 0, 182);
            for (const d of unlocked) {
                const card = el("figure", "", row);
                Object.assign(el("img", "", card), { src: thumb(d), alt: "" });
                el("figcaption", "", card, d.name);
            }
        }
        if (info.reward_amount) {
            at(el("div", "lv-reward-label", box, "Level reward:"), 40, 340);
            at(el("b", "lv-amount", box, Number(info.reward_amount).toLocaleString("en-US")), 236, 337);
            const icon = at(Object.assign(el("img", "lv-icon", box), { src: `assets/ui/level/${info.reward_type}.png`, alt: "" }), 290, 314);
            icon.onerror = () => icon.remove();
        }
        const skip = at(el("button", "ex-btn co-skip", box, "Skip"), 150, 430);
        skip.type = "button"; skip.setAttribute("aria-label", "Skip");
        skip.onclick = () => { removeEventListener("resize", fit); cover.remove(); done(); };
    });
}

// Call whenever the level may have changed. state is info.privateState.
export async function celebrate({ level, state, townId, send, pay, config, race, thumb, sfx }) {
    if (showing) return;
    const last = Number(state.h5RewardedLevel) || 0;
    if (last >= level) return;
    showing = true;
    try {
        state.h5RewardedLevel = level;
        await send([["h5_level_reward", level, townId]]);
        if (!last) return;   // first visit: nothing to make up for
        for (let n = last + 1; n <= level; n++) {
            pay(config.levels[n - 1] || {});   // the same reward the server just added
            sfx("levelup");
            await popup(n, { config, race, thumb });
        }
    } finally {
        showing = false;
    }
}
