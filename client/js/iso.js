// Isometric projection helpers. One map tile is a 2:1 diamond, TILE_W x TILE_H pixels.
// (Measured from the original art: a 2x2 building sprite is 216px wide, a 4x4 one 432px.)

export const TILE_W = 108;
export const TILE_H = 54;
export const MAP_SIZE = 100; // tiles per side

// Screen position of the TOP vertex of tile (x, y).
export function tileTop(x, y) {
    return { x: (x - y) * TILE_W / 2, y: (x + y) * TILE_H / 2 };
}

// Screen position of the CENTER of tile (x, y).
export function tileCenter(x, y) {
    const t = tileTop(x, y);
    return { x: t.x, y: t.y + TILE_H / 2 };
}

// Inverse of tileCenter, for turning a screen/world point into fractional tile coordinates.
export function worldToTile(wx, wy) {
    const a = wx / (TILE_W / 2);          // x - y
    const b = (wy - TILE_H / 2) / (TILE_H / 2); // x + y
    return { x: (a + b) / 2, y: (b - a) / 2 };
}

// A saved item's (x, y) is the near corner of its footprint, as in the Flash game
// (QuestsInMap.spawnSavedQuest): it covers x-w+1..x by y-h+1..y. These give the first tile.
export const footX = p => p.x - (p.w || 1) + 1;
export const footY = p => p.y - (p.h || 1) + 1;

// Left and bottom vertices of a w x h footprint whose first tile is (x, y).
// Buildings are drawn with the sprite's left edge on the left vertex and its
// bottom edge on the bottom vertex of the footprint diamond.
export function footprintAnchor(x, y, w, h) {
    return {
        left: (x - y - h) * TILE_W / 2,
        bottom: (x + y + w + h) * TILE_H / 2,
    };
}

export function footprintPolygon(x, y, w, h) {
    const top = tileTop(x, y);
    const right = tileTop(x + w, y);
    const bottom = tileTop(x + w, y + h);
    const left = tileTop(x, y + h);
    return [top.x, top.y, right.x, right.y, bottom.x, bottom.y, left.x, left.y];
}
