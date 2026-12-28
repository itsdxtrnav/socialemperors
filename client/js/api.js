// Talks to the existing Social Empires server (the same endpoints the Flash client uses).

const DYN = "/dynamic.flash1.dev.socialpoint.es/appsfb/socialempiresdev/srvempires/";

let session = null;

export async function loadSession() {
    const r = await fetch("/client/api/bootstrap", { credentials: "same-origin" });
    if (r.status === 401) {
        location.href = "/";
        throw new Error("Not logged in");
    }
    session = await r.json();
    return session;
}

function form(extra = {}) {
    const f = new URLSearchParams();
    f.set("USERID", session.userid);
    f.set("user_key", "123456789");
    f.set("language", "en");
    f.set("client_id", "html5");
    f.set("spdebug", "notnull");
    for (const [k, v] of Object.entries(extra)) f.set(k, v);
    return f;
}

async function post(endpoint, extra) {
    const r = await fetch(DYN + endpoint, { method: "POST", body: form(extra) });
    if (!r.ok) throw new Error(`${endpoint}: HTTP ${r.status}`);
    return r.json();
}

export const getGameConfig = () => post("get_game_config.php");
export const getPlayerInfo = () => post("get_player_info.php");
export const getNeighborInfo = (user, map = 0) => post("get_player_info.php", { user, map });

// The Flash client batches commands as: data = "<64 char hash>;<json>"
let commandCounter = 0;
let commandQueue = Promise.resolve();
// Resolves once every command issued so far has reached the server.
export const settled = () => commandQueue;

// On a quest island nothing but the final result may touch the save.
let readOnly = false;
export const setReadOnly = value => { readOnly = value; };
// Collectibles found on a quest island are kept too; they touch nothing else.
export const sendAlways = commands => send(commands);
export const sendQuestResult = result => send([["end_quest", JSON.stringify(result)]]);
export const sendAttackResult = result => send([["end_attack", JSON.stringify(result)]]);
export function sendCommands(commands) {
    return readOnly ? Promise.resolve({ result: "ok" }) : send(commands);
}

function send(commands) {
    const payload = {
        ts: Math.floor(Date.now() / 1000),
        first_number: commandCounter,
        accessToken: "html5",
        tries: 1,
        publishActions: 0,
        commands: commands.map(([cmd, ...args]) => ({ cmd, args })),
    };
    commandCounter += commands.length;
    const data = "0".repeat(64) + ";" + JSON.stringify(payload);

    // Keep commands in the order the player issued them, even when the UI
    // allows another action while an earlier unit move is still being saved.
    const request = commandQueue.then(() => post("command.php", { data }));
    commandQueue = request.catch(() => {});
    return request;
}
