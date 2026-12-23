// Music and sound effects, as in the original SoundManager: volume 0.25, the village theme loops,
// and the Music and Sound switches are remembered (the original keeps them in a SharedObject).
const MUSIC = "/default01.static.socialpointgames.com/static/socialempires/music/";
const VOLUME = 0.25, KEY = "se-settings", MAX_SAME = 3;

export const settings = { music: true, sfx: true };
try { Object.assign(settings, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch { /* storage unavailable */ }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch { /* storage unavailable */ } };

let track = null, unlocked = false;
const playing = {};

export function sfx(name) {
    if (!settings.sfx || !unlocked || (playing[name] || 0) >= MAX_SAME) return;
    const audio = new Audio(`assets/sfx/${name}.mp3`);
    audio.volume = VOLUME;
    playing[name] = (playing[name] || 0) + 1;
    const done = () => { playing[name]--; audio.onended = audio.onerror = null; };
    audio.onended = audio.onerror = done;
    audio.play().catch(() => audio.onerror && done());
}

function syncMusic() {
    if (!track) return;
    if (settings.music && unlocked && !document.hidden) track.play().catch(() => {});
    else track.pause();
}

export function initMusic(race) {
    track = new Audio(MUSIC + encodeURIComponent(race === "t" ? "trollcamp_v2.mp3" : "Spirit of Eternity.mp3"));
    track.loop = true;
    track.volume = VOLUME;
    track.preload = "none";
    // Browsers only allow audio after the player has touched the page.
    const unlock = () => {
        unlocked = true;
        syncMusic();
        removeEventListener("pointerup", unlock, true);
        removeEventListener("keydown", unlock, true);
    };
    addEventListener("pointerup", unlock, true);
    addEventListener("keydown", unlock, true);
    document.addEventListener("visibilitychange", syncMusic);
}

export function toggle(name) {
    settings[name] = !settings[name];
    save();
    syncMusic();
    return settings[name];
}
