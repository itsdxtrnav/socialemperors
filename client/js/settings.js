// The original settings panel (GuiMC.options_panel): a gear at the right edge that slides out Music,
// Sound, Full screen and Pause, and slides back after five seconds. Also the original pause screen.
import { settings, toggle, sfx } from "./audio.js";

const AUTO_CLOSE_MS = 5000;
const ART = "assets/ui/settings/";

export function initSettings(app) {
    const $ = id => document.getElementById(id);
    const root = $("settings"), gear = $("btn-settings"), full = $("btn-full"), overlay = $("pause");
    let timer = null, paused = false;

    const setOpen = open => {
        clearTimeout(timer);
        root.classList.toggle("is-open", open);
        gear.setAttribute("aria-expanded", String(open));
        for (const b of root.querySelectorAll(".opt:not(#btn-settings)")) b.tabIndex = open ? 0 : -1;
        if (open) timer = setTimeout(() => setOpen(false), AUTO_CLOSE_MS);
    };
    const art = (btn, name, label) => {
        btn.style.backgroundImage = `url("${ART}${name}.png")`;
        btn.title = label;
        btn.setAttribute("aria-label", label);
    };
    gear.onclick = () => setOpen(!root.classList.contains("is-open"));

    const showMusic = () => art($("btn-music"), settings.music ? "music" : "music_off", settings.music ? "Turn music off" : "Turn music on");
    const showSound = () => art($("btn-sound"), settings.sfx ? "sound" : "sound_off", settings.sfx ? "Turn sound off" : "Turn sound on");
    $("btn-music").onclick = () => { toggle("music"); showMusic(); };
    $("btn-sound").onclick = () => { toggle("sfx"); showSound(); sfx("click"); };
    showMusic(); showSound();

    const page = document.documentElement;
    const request = page.requestFullscreen || page.webkitRequestFullscreen;
    const current = () => document.fullscreenElement || document.webkitFullscreenElement;
    const showFull = () => art(full, current() ? "full_off" : "full", current() ? "Leave full screen" : "Full screen");
    showFull();
    if (request) {
        full.onclick = () => {
            const done = current() ? (document.exitFullscreen || document.webkitExitFullscreen).call(document) : request.call(page);
            done?.catch?.(() => {});
        };
        for (const type of ["fullscreenchange", "webkitfullscreenchange"])
            document.addEventListener(type, () => { showFull(); setOpen(false); });
    } else {
        full.disabled = true;   // e.g. Safari on iPhone
        full.title = "This browser does not support full screen";
    }

    // Pausing stops the game loop (combat, villager work, bubbles) and blocks the map until resumed.
    const setPaused = value => {
        paused = value;
        overlay.hidden = !value;
        if (value) { setOpen(false); app.ticker.stop(); $("btn-resume").focus(); }
        else app.ticker.start();
    };
    $("btn-pause").onclick = () => setPaused(true);
    $("btn-resume").onclick = () => setPaused(false);
    addEventListener("keydown", e => {
        if (!paused) return;
        e.stopImmediatePropagation();
        if (e.code === "Escape") setPaused(false);
    }, true);
    addEventListener("resize", () => { if (paused) requestAnimationFrame(() => app.render()); });
    setOpen(false);

    // Every other button gives the original click.
    addEventListener("click", e => { if (e.target.closest?.("button, .pill") && !e.target.closest("#btn-sound")) sfx("click"); }, true);
}
