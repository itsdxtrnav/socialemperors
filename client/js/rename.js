// "Name your town" (popups/EnterNamePopUp): tap the empire name. At least 3 letters.

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text || "" }));
const at = (node, x, y) => { node.style.left = x + "px"; node.style.top = y + "px"; return node; };

export function openRename({ current, save }) {
    document.getElementById("name-box")?.remove();
    const cover = el("div", "ex-cover", document.body); cover.id = "name-box";
    const box = el("form", "ex-box nm-box", cover);
    box.style.width = "535px"; box.style.height = "231px";
    const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / 535, (innerHeight - 8) / 231)})`; };
    fit(); addEventListener("resize", fit);
    const close = () => { removeEventListener("resize", fit); cover.remove(); };
    at(Object.assign(el("img", "", box), { src: "assets/ui/name/window.png", alt: "" }), 0, 0);
    at(el("div", "nm-title", box, "Name your town"), 90, 10);
    const input = at(el("input", "nm-input", box), 79, 78);
    input.maxLength = 20; input.value = current; input.setAttribute("aria-label", "Town name");
    const ok = at(el("button", "nm-btn", box, "Save"), 111, 194);
    ok.type = "submit";
    const cancel = at(el("button", "nm-btn", box, "Cancel"), 315, 194);
    cancel.type = "button"; cancel.onclick = close;
    const check = () => { ok.disabled = input.value.trim().length <= 2; };
    input.oninput = check; check();
    input.onkeydown = e => e.stopPropagation();   // typing must not reach the game's shortcuts
    box.onsubmit = e => {
        e.preventDefault();
        if (ok.disabled) return;
        close();
        save(input.value.trim());
    };
    input.select();
}
