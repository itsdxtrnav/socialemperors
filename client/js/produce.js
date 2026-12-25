// Farms, mills, gold and stone mines and sawmills, as in the original client: villagers go inside
// to work, the yield grows 20% per extra villager, mills and mines ask how long to work, and a
// finished building shows its resource above the roof until tapped. The server checks every
// payout (command.py, h5_collect).

const num = v => Number(v) || 0;
const FARM = 122;
const PRODUCER_SUBCATS = [121, FARM, 124];
export const COLLECT_SECONDS = [5 * 60, 60 * 60, 240 * 60, 480 * 60];
export const COLLECT_MULTIPLIER = [0.5, 1, 2, 3];
export const RESOURCE_NAME = { g: "gold", f: "food", w: "wood", s: "stone" };

export const isProducer = def => def?.type === "b" && PRODUCER_SUBCATS.includes(num(def.subcat_functional)) &&
    def.collect_type in RESOURCE_NAME && num(def.unit_capacity) > 0;
export const isFarm = def => num(def?.subcat_functional) === FARM;
export const workersOf = entry => (Array.isArray(entry?.item?.[6]) ? entry.item[6] : []).map(Number);
export const replantCost = def => Math.round(num(def.collect) / 3);
export const earnings = (def, workers, multiplier = 1) =>
    Math.floor(Math.floor(num(def.collect) * (5 + Math.max(workers, 1) - 1) / 5) * multiplier);

// Where a building stands in its work cycle. `now` is in seconds, like the saved timestamps.
export function productionState(entry, variableIds, now = Date.now() / 1000) {
    const def = entry.def, workers = workersOf(entry).length;
    const variable = variableIds.has(num(entry.item[0]));
    const choice = variable ? num(entry.item[7]?.cp) : 0;
    const construction = entry.item[8]?.construction || entry.item[6]?.construction;
    const underConstruction = !!construction && now < Number(construction.started_at) + Number(construction.duration);
    const working = !underConstruction && workers > 0 && (!variable || choice > 0);
    const duration = variable ? COLLECT_SECONDS[choice - 1] || 0 : num(def.activation);
    const elapsed = working ? Math.max(0, Math.min(duration, Math.floor(now - num(entry.item[4])))) : 0;
    return {
        workers, capacity: num(def.unit_capacity), variable, choice, working, duration, elapsed, underConstruction,
        needsChoice: workers > 0 && variable && !choice,
        ready: working && elapsed >= Math.floor(duration),
        progress: working && duration ? elapsed / duration : 0,
        amount: earnings(def, workers, choice ? COLLECT_MULTIPLIER[choice - 1] : 1),
    };
}

export function durationText(seconds) {
    const s = Math.max(0, Math.ceil(seconds)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
    if (h) return m ? `${h}h ${m}m` : `${h}h`;
    if (m) return s % 60 ? `${m}m ${s % 60}s` : `${m}m`;
    return `${s}s`;
}
