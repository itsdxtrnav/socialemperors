// MondayBonusPopUp: on Mondays, pick one of three boxes for one of MONDAY_BONUS_REWARDS
// (2500 gold, 5 cash or a unit from MONDAY_BONUS_UNITS). The server command is weekly_reward.
export function createMondayBonus({ config, info, map, itemDefs, thumb, send, updateHud, setStatus, sfx }) {
    const rewards = config.globals.MONDAY_BONUS_REWARDS;
    const units = [].concat(config.globals.MONDAY_BONUS_UNITS).flatMap(v => String(v).split(",")).map(Number).filter(id => itemDefs.get(id));
    const state = info.privateState || (info.privateState = {});
    const pick = list => list[Math.floor(Math.random() * list.length)];
    const day = ms => new Date(ms).toDateString();
    const ready = () => new Date().getDay() === 1 && day((Number(state.timeStampMondayBonus) || 0) * 1000) !== day(Date.now());

    function open() {
        if (!ready()) return;
        document.getElementById("monday-box")?.remove();
        const cover = document.body.appendChild(document.createElement("div"));
        cover.id = "monday-box";
        cover.className = "ex-cover";
        const box = cover.appendChild(document.createElement("div"));
        box.className = "bank";
        box.innerHTML = `<h2>MONDAY BONUS!</h2><p>Here is your Monday reward!!<br>Choose a box and get your mystery reward!!</p>
            <div class="bank-rate">${[1, 2, 3].map(n => `<button type="button" class="mb-gift" aria-label="Box ${n}">🎁</button>`).join("")}</div>
            <button type="button" class="bank-x" aria-label="Close">×</button>`;
        box.querySelector(".bank-x").onclick = () => cover.remove();
        for (const gift of box.querySelectorAll(".mb-gift")) gift.onclick = () => claim(box);
    }

    function claim(box) {
        if (!ready()) return;
        const prize = pick(rewards), unit = prize.type === "u" ? pick(units) : 0;
        const value = unit || Number(prize.value);
        state.timeStampMondayBonus = Math.floor(Date.now() / 1000);
        if (prize.type === "g") map.coins = Number(map.coins) + value;
        else if (prize.type === "c") info.playerInfo.cash = Number(info.playerInfo.cash) + value;
        else {
            const gifts = Array.isArray(state.gifts) ? state.gifts : (state.gifts = []);
            while (gifts.length <= unit) gifts.push(0);
            gifts[unit] += 1;
        }
        updateHud();
        sfx("collect");
        send([["weekly_reward", prize.type, value]]).catch(error => setStatus("Could not save: " + error.message, true));
        box.querySelector("p").textContent = "Your Reward!";
        const shown = box.querySelector(".bank-rate");
        shown.textContent = "";
        if (unit) {
            shown.appendChild(Object.assign(document.createElement("img"), { src: thumb(itemDefs.get(unit)), alt: "", className: "mb-unit" }));
            shown.append(itemDefs.get(unit).name + " (in your storage)");
        } else shown.append(value + (prize.type === "g" ? " gold" : " cash"));
    }
    return { open, ready };
}
