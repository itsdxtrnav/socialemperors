// PopupBuyGold: the bank that changes Config.BUY_GOLD_CASH cash into BUY_GOLD_GOLD gold. The original
// opens it from the Add Cash button when the page offers no payment service.
const CASH = 5, GOLD = 2500;

export function createExchange(ctx) {
    function open() {
        document.getElementById("exchange-box")?.remove();
        const cover = document.body.appendChild(document.createElement("div"));
        cover.id = "exchange-box";
        cover.className = "ex-cover";
        const box = cover.appendChild(document.createElement("div"));
        box.className = "bank";
        box.innerHTML = `<h2>SOCIAL EMPIRES BANK</h2><p>Exchange your cash for gold!</p>
            <div class="bank-rate"><span><img src="assets/ui/hud/cash_icon.png" alt="cash"> ${CASH}</span><b>&rarr;</b><span><i></i> ${GOLD}</span></div>
            <button type="button" class="bank-go">Exchange</button><button type="button" class="bank-x" aria-label="Close">×</button>`;
        box.querySelector(".bank-x").onclick = () => cover.remove();
        box.querySelector(".bank-go").onclick = () => {
            if (!ctx.exchange(CASH, GOLD)) box.querySelector("p").textContent = "You don't have enough cash.";
        };
    }
    return { open };
}
