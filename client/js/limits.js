// Base.checkBuildingConstructionLimit: one mine, mill and market per empire, one of each
// special building, three hatcheries; units may carry their own units_limit.

const ONE_OF_A_KIND = [
    16, 17, 18, 204, 318, 319, 320,   // stone mines (any one level counts for itself)
    13, 14, 15, 203, 315, 316, 317, 77, 78, 79, 205, 312, 313, 314, 5, 6, 7, 202, 300, 301, 302,
    25, 22, 24, 150, 151, 212, 218, 220, 221, 222, 223, 224, 343, 299, 1283, 344, 234, 233, 229, 232, 231, 1394, 197, 261, 262, 363,
    244, 271, 378, 397, 428, 1316, 1372, 1405, 1499, 1441, 266, 352, 366, 325, 389, 415, 387, 430, 1232, 1233, 1255, 486, 470,
    1299, 1345, 1346, 1284, 1463];
const HATCHERY = 226, MARKET = 132, EAGLE = 136;

// The reason the player may not get another `def`, or "" when they may. `placed` is the village.
export function buildLimit(def, placed) {
    const id = Number(def.id), own = placed.filter(p => !p.camp);
    const count = own.filter(p => Number(p.item[0]) === id && !p.c?.dead).length;
    if (def.type === "u") {
        const limit = Number(def.units_limit) || 0;
        return limit && count >= limit ? "You can't have more units of this kind." : "";
    }
    const sub = Number(def.subcat_functional);
    const sameKind = sub === MARKET || sub === EAGLE;
    if (sameKind && own.some(p => p.def.type === "b" && Number(p.def.subcat_functional) === sub)) return `You can only have one ${def.name.replace(/ I+V?$/, "")}.`;
    const max = id === HATCHERY ? 3 : ONE_OF_A_KIND.includes(id) ? 1 : Infinity;
    return count >= max ? `You can't build more ${def.name}.` : "";
}
