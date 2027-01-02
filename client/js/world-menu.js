import { openSurvival } from "./survival.js";
import * as api from "./api.js";
const stages = [
  ["Mysterious Isle",148],["Unknown Isle",149],["Undiscovered Isle",182],["Arctic Isle",145],
  ["Emergent Isle",183],["Misty Isle",431],["Dune Isle",432],["Desert Isle",144],
  ["Nest Isle",436],["Aztec Isle",294],["Asian Isle",293],["Wild Isle",296],
  ["Conquered Isle",297],["Civilizated Isle",295],["Hero Isle",298],["Mythical Isle",433],
  ["Mineral Isle",284],["Dangerous Isle",435],["Celestial Isle",1384],["Mythological Isle",1385],
  ["Necro Isle",1386],["Dragons Isle",1387],["Monsters Isle",1388],["Pharaohs Isle",1489],
  ["Elven Empire",1490],["God Isle 1",1506],["God Isle 2",1507],["God Isle 3",1511]
];

// Coordinates are the original PopupQuestsManager.buttonCoords values from the SWF.
const coords = [
  [132,203],[550,246],[130,400],[370,545],[620,435],[893,530],[1053,318],
  [1311,214],[1303,507],[1726,540],[1586,270],[2046,260],[1896,415],[2066,543],
  [2412,541],[2779,534],[2519,320],[2771,232],[3044,250],[3500,250],
  [3030,500],[3250,540],[3510,490],[3770,515],[3955,308],[4496,265],
  [4898,260],[4623,508]
];

const style = document.createElement("style");
style.textContent = `
/* iconMenuWorld (0.9.26b): a 69x306 banner whose tip points at the World button. */
#world-menu{position:absolute;z-index:30;left:634.45px;top:-240.9px;width:69px;height:306.4px;pointer-events:auto;
 background:url("assets/ui/world_menu.png") 0 0/100% 100% no-repeat}
#world-menu[hidden],#quest-world[hidden]{display:none}
#world-menu button{position:absolute;left:0;width:69px;border:0;padding:0;cursor:pointer;pointer-events:auto;
 background:url("assets/ui/world_menu.png") no-repeat;background-size:69px 306.4px;background-color:transparent}
#world-menu button:hover,#world-menu button:focus-visible{filter:brightness(1.14) saturate(1.1);outline:0}
#world-menu button:active{transform:translateY(1px)}
#world-tip{position:absolute;left:34px;transform:translateX(-50%);white-space:nowrap;padding:4px 9px;border:2px solid #5a3414;
 border-radius:8px;background:#fff4c8;color:#3c240c;font:bold 12px Arial,sans-serif;pointer-events:none;z-index:1}
#world-tip[hidden]{display:none}
#quest-world{position:fixed;z-index:100;inset:0;background:rgba(18,13,8,.82);display:flex;
 align-items:center;justify-content:center;padding:10px;box-sizing:border-box;pointer-events:auto;touch-action:auto}
#quest-frame{position:relative;width:min(723px,calc(100vw - 20px));aspect-ratio:723/562;
 max-height:calc(100vh - 20px);background:#a67b43 center/100% 100% no-repeat;overflow:hidden;
 box-shadow:0 5px 25px #000}
#quest-content{position:absolute;left:0;top:0;width:723px;height:562px;transform-origin:top left}
#quest-map-art{position:absolute;inset:0;width:723px;height:562px;object-fit:fill;pointer-events:none}
#quest-islands{position:absolute;inset:0;pointer-events:none}
.quest-island{position:absolute;width:146px;height:165px;left:0;top:0;transform:translate(-71.15px,-142.45px);
 border:0;padding:0;background:transparent;cursor:pointer;pointer-events:auto}
.quest-island::before{content:"";position:absolute;left:5px;right:5px;bottom:1px;height:25px;z-index:1;
 background:linear-gradient(180deg,#f3d493 0%,#d3a45a 52%,#9a642c 100%);
 border:1px solid #75451c;clip-path:polygon(0 0,100% 0,100% 72%,50% 100%,0 72%);
 filter:drop-shadow(0 2px 1px #54310f);pointer-events:none}
.quest-island span{position:absolute;left:7px;right:7px;bottom:4px;min-height:18px;line-height:18px;text-align:center;
 color:#251507;font:bold 11px Georgia,serif;text-shadow:0 1px #fff1bd;pointer-events:none;z-index:3}
.quest-island.locked{cursor:default}
.quest-island.show-lock::after{content:"";position:absolute;left:32px;top:0;width:82px;height:105px;z-index:2;
 background:url("assets/ui/world_quest_lock.png") center/contain no-repeat;pointer-events:none}
.quest-island i{position:absolute;left:17px;right:17px;top:72px;height:36px;z-index:2;display:flex;align-items:center;justify-content:center;
 background:url("assets/ui/btn_blue.png") center/100% 100% no-repeat;color:#fff;font:bold 12px Arial,sans-serif;font-style:normal;
 text-shadow:0 1px 2px #0a2a55;pointer-events:none}
.quest-island b{position:absolute;left:0;right:0;bottom:-19px;z-index:3;text-align:center;color:#c9c9c9;
 font:bold 19px Arial,sans-serif;letter-spacing:-2px;text-shadow:0 1px 2px #4b4b4b}
.quest-island:focus-visible{filter:drop-shadow(0 0 5px #fff27a)}
#quest-frame-art{position:absolute;inset:0;width:100%;height:100%;pointer-events:none}
#quest-close,#quest-prev,#quest-next{position:absolute;z-index:4;border:0;padding:0;cursor:pointer;
 background:url("assets/ui/btn_blue.png") center/100% 100% no-repeat;color:#fff;font:bold 18px Arial,sans-serif;
 text-shadow:-1px -1px #55320e,1px 1px #55320e;min-width:42px;height:36px}
#quest-close{right:8px;top:8px}#quest-prev{left:8px;bottom:8px}#quest-next{right:8px;bottom:8px}
#quest-page{position:absolute;z-index:4;left:12px;top:12px;bottom:auto;transform:none;
 color:#fff;font:bold 13px Arial,sans-serif;text-shadow:0 1px 3px #000;pointer-events:none}
#quest-prev:disabled,#quest-next:disabled{opacity:.45;cursor:default}
`;
document.head.append(style);

const lane = document.getElementById("bottom-ui-lane");
const worldBtn = document.getElementById("btn-world");
if (!lane || !worldBtn) throw new Error("World dock controls were not found");

worldBtn.disabled = false;
worldBtn.removeAttribute("title");
worldBtn.setAttribute("aria-label", "World");
worldBtn.setAttribute("aria-expanded", "false");

const menu = document.createElement("div");
menu.id = "world-menu";
menu.hidden = true;
menu.setAttribute("role", "group");
menu.setAttribute("aria-label", "World options");

// Top edge and height of each entry inside the banner; level needed (Config.MIN_LEVEL_*).
const entries = [["Tourney",0,85,15],["Survival",85,70,20],["Quests",155,63,6],["PvP",218,66,6]];
const tip = document.createElement("div");
tip.id = "world-tip";
tip.hidden = true;
const buttons = {};
let maintenance = false;   // globals.TOURNAMENT_ACTIVATED
// GuiManager.showTooltipWorld: only a locked entry has a tooltip.
function lockText(label, minLevel) {
  if (label === "Tourney" && maintenance) return "Under maintenance";
  return progress && progress.level < minLevel ? "Unlock level " + minLevel : "";
}
for (const [label, top, height, minLevel] of entries) {
  const button = document.createElement("button");
  button.type = "button";
  button.setAttribute("aria-label", label);
  button.style.cssText = `top:${top}px;height:${height}px;background-position:0 -${top}px`;
  const show = () => {
    tip.textContent = lockText(label, minLevel);
    tip.hidden = !tip.textContent;
    tip.style.top = Math.max(0, top - 6) + "px";
  };
  for (const type of ["pointerenter", "focus"]) button.addEventListener(type, show);
  for (const type of ["pointerleave", "blur"]) button.addEventListener(type, () => { tip.hidden = true; });
  // A locked entry does nothing but show why (touch screens have no hover).
  button.addEventListener("click", event => {
    if (lockText(label, minLevel)) { event.stopImmediatePropagation(); show(); return; }
    if (label !== "Quests" && label !== "PvP" && label !== "Survival") {   // not in this client yet
      tip.textContent = "Not available yet";
      tip.style.top = Math.max(0, top - 6) + "px";
      tip.hidden = false;
    }
  });
  button.dataset.world = label;
  buttons[label] = button;
  menu.append(button);
}
menu.append(tip);
const questButton = buttons.Quests;
lane.append(menu);

const overlay = document.createElement("div");
overlay.id = "quest-world";
overlay.hidden = true;
overlay.setAttribute("role", "dialog");
overlay.setAttribute("aria-modal", "true");
overlay.setAttribute("aria-label", "Quests island map");
overlay.innerHTML = '<div id="quest-frame"><div id="quest-content"><img id="quest-map-art" alt=""><div id="quest-islands"></div></div><button id="quest-close" type="button" aria-label="Close">×</button><button id="quest-prev" type="button" aria-label="Previous page">‹</button><span id="quest-page">1 / 7</span><button id="quest-next" type="button" aria-label="Next page">›</button></div>';
document.body.append(overlay);

let page = 1;
let progress = null;
async function loadProgress() {
  const session = await api.loadSession();
  const [config, info, list] = await Promise.all([api.getGameConfig(), api.getPlayerInfo(), fetch("assets/quests.json").then(r => r.json())]);
  const g = config.globals;
  const mapLevel = Number(info.map?.level);
  const profileLevel = Number(info.playerInfo?.level);
  // Prefer the village map level (also used by the HUD); fall back only when it is missing/invalid.
  // A missing level is treated as 0 so a level-gated island fails closed instead of unlocking by default.
  const level = Number.isFinite(mapLevel) && mapLevel > 0 ? mapLevel
    : Number.isFinite(profileLevel) && profileLevel > 0 ? profileLevel : 0;
  progress = {
    order: list.map(q => q.id), quests: list.map(q => q.id),
    unlocked: Number(info.privateState.unlockedQuestIndex) || 0, ranks: info.privateState.questsRank || {},
    level, minLevels: g.QUESTS_MIN_LEVELS || {}, forever: g.UNLOCKED_FOREVER_QUESTS || [],
  };
  maintenance = Number(g.TOURNAMENT_ACTIVATED) !== 1;
  return session;
}
const frame = overlay.querySelector("#quest-frame");
const content = overlay.querySelector("#quest-content");
const mapArt = overlay.querySelector("#quest-map-art");
const islands = overlay.querySelector("#quest-islands");
const pageLabel = overlay.querySelector("#quest-page");
const previous = overlay.querySelector("#quest-prev");
const next = overlay.querySelector("#quest-next");

function fitMap() {
  const scale = Math.min(frame.clientWidth / 723, frame.clientHeight / 562);
  content.style.transform = `scale(${scale})`;
}
function renderPage() {
  mapArt.src = `assets/ui/world_map_page_${page}.jpg`;
  islands.replaceChildren();
  const startX = (page - 1) * 723;
  stages.forEach(([name, buildingId], index) => {
    const [x,y] = coords[index];
    if (x < startX || x >= startX + 723) return;
    const marker = document.createElement("button");
    marker.type = "button";
    marker.className = "quest-island";
    marker.style.left = (x - startX) + "px";
    marker.style.top = y + "px";
    marker.setAttribute("aria-label", name);
    // PopupQuestsManager: islands open one after another; two also need a level, the God Isles are always open.
    const state = progress, quest = state?.order.indexOf(state.quests[index]) ?? -1;
    const id = state?.quests[index];
    const minLevel = Number(state?.minLevels?.[id]) || 0;
    const levelLocked = !!state && minLevel > 0 && state.level < minLevel;
    const progressionLocked = !!state && quest > state.unlocked && !state.forever.includes(id);
    const open = !!state && !levelLocked && !progressionLocked;
    // Keep the padlock for ordinary progression-locked islands. For islands with an
    // explicit level gate, the padlock is tied to that requirement and disappears
    // as soon as the player reaches it, even if progression still blocks entry.
    const showLock = levelLocked || (minLevel === 0 && progressionLocked);
    marker.title = levelLocked ? `${name} · Requires level ${minLevel}`
      : progressionLocked ? `${name} · Complete the previous quest to unlock` : name;
    if (levelLocked) marker.classList.add("level-locked");
    if (showLock) marker.classList.add("show-lock");
    if (!open) marker.classList.add("locked");
    const label = document.createElement("span");
    label.textContent = name;
    marker.append(label);
    const rank = Math.max(0, Math.min(3, Number(state?.ranks?.[id]) || 0));
    const badge = document.createElement("b");
    badge.textContent = "★".repeat(rank) + "☆".repeat(3 - rank);
    marker.append(badge);
    if (open) { const enter = document.createElement("i"); enter.textContent = "Enter now"; marker.append(enter); }
    marker.addEventListener("click", () => { if (open) location.href = "?quest=" + id; });
    islands.append(marker);
  });
  pageLabel.textContent = page + " / 7";
  previous.disabled = page === 1;
  next.disabled = page === 7;
  fitMap();
}

worldBtn.addEventListener("click", event => {
  event.stopPropagation();
  menu.hidden = !menu.hidden;
  tip.hidden = true;
  const tools = document.getElementById("pointer-menu");   // only one dock menu at a time
  if (tools) tools.hidden = true;
  if (!menu.hidden) loadProgress().catch(() => {});
  worldBtn.setAttribute("aria-expanded", String(!menu.hidden));
});
document.addEventListener("click", event => {
  if (!menu.contains(event.target) && event.target !== worldBtn) {
    menu.hidden = true;
    worldBtn.setAttribute("aria-expanded", "false");
  }
});
questButton.addEventListener("click", () => {
  menu.hidden = true;
  worldBtn.setAttribute("aria-expanded", "false");
  overlay.hidden = false;
  page = 1;
  renderPage();
  overlay.querySelector("#quest-close").focus();
  loadProgress().then(renderPage).catch(() => {});
});
overlay.querySelector("#quest-close").addEventListener("click", () => { overlay.hidden = true; worldBtn.focus(); });
previous.addEventListener("click", () => { if (page > 1) { page--; renderPage(); } });
next.addEventListener("click", () => { if (page < 7) { page++; renderPage(); } });
window.addEventListener("resize", () => { if (!overlay.hidden) fitMap(); });
window.addEventListener("keydown", event => {
  if (event.key === "Escape") {
    overlay.hidden = true;
    menu.hidden = true;
    worldBtn.setAttribute("aria-expanded", "false");
  }
});

// PvP. The original matched you with other players; here the empires are the ones shipped with the game
// (and any other saves on this server). Your honor points and rank sit on top.
const RIVALS = ["1111", "100000030", "100000031", "100000032"];
const pvp = document.createElement("div");
pvp.id = "pvp";
pvp.hidden = true;
pvp.setAttribute("role", "dialog");
pvp.setAttribute("aria-label", "Attack an empire");
document.body.append(pvp);

async function openPvp() {
  menu.hidden = true;
  worldBtn.setAttribute("aria-expanded", "false");
  pvp.innerHTML = '<div class="pvp-window">Loading…</div>';
  pvp.hidden = false;
  const win = pvp.firstChild;
  try {
    await api.loadSession();
    const [config, info] = await Promise.all([api.getGameConfig(), api.getPlayerInfo()]);
    const others = (info.neighbors || []).map(n => String(n.pid)).filter(pid => !RIVALS.includes(pid));
    const rivals = (await Promise.all([...RIVALS, ...others].map(id => api.getNeighborInfo(id)
      .then(d => ({ id, name: d.playerInfo.name, level: d.map.level })).catch(() => null)))).filter(Boolean);
    const honor = Number(info.privateState.honorPoints) || 0;
    const ranks = config.honor_levels || [];
    const rank = ranks.reduce((best, r, i) => honor >= Number(r.points) ? i : best, 0);
    win.innerHTML = '<div class="pvp-head"><img alt=""><div><b></b><br><span></span></div><button type="button" aria-label="Close">×</button></div>';
    win.querySelector("img").src = `assets/ui/ranks/b_${rank + 1}.png`;
    win.querySelector("b").textContent = ranks[rank]?.rank || "";
    win.querySelector("span").textContent = `Honor Points: ${honor}`;
    win.querySelector("button").onclick = () => { pvp.hidden = true; };
    for (const rival of rivals) {
      const row = document.createElement("div");
      row.className = "pvp-row";
      const who = document.createElement("span");
      who.textContent = `${rival.name} · level ${rival.level}`;
      const attack = document.createElement("button");
      attack.type = "button";
      attack.textContent = "Attack";
      attack.onclick = () => { location.href = "?attack=" + encodeURIComponent(rival.id); };
      row.append(who, attack);
      win.append(row);
    }
  } catch (error) {
    console.error(error);
    win.textContent = "Could not load the empires. Tap outside to close.";
  }
}
pvp.addEventListener("click", event => { if (event.target === pvp) pvp.hidden = true; });
// Runs after the level lock check above, which stops the event for players below level 6.
buttons.PvP.addEventListener("click", openPvp);

// Survival shares the PvP overlay.
buttons.Survival.addEventListener("click", async () => {
  menu.hidden = true;
  worldBtn.setAttribute("aria-expanded", "false");
  pvp.innerHTML = '<div class="pvp-window">Loading…</div>';
  pvp.hidden = false;
  try { await openSurvival({ api, cover: pvp }); }
  catch (error) { console.error(error); pvp.firstChild.textContent = "Could not load Survival. Tap outside to close."; }
});
