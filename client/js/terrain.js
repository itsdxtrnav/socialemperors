// Terrain for the HTML5 client.
//
// The original game draws the ground as a 5x5 grid of 20x20-tile "Expandable Land"
// blocks (config items 1000-1006, sprites terreno*.swf). A block is either not
// owned yet (frame 0 of the sprite) or purchased (frame 3, see
// Base.addExpandedTileBuilding in the decompiled client). `map.expansions` lists
// the owned blocks; block (bx, by) has id bx + 5 * by + 1. The area outside the
// land is filled with a flat colour chosen by the map skin (Config.BG_SKIN_COLORS).
//
// On top of the original land textures this adds subtle ground variation
// (soft dirt patches and lighter/darker grass tones) and plans a scatter of the
// original flower and stone decoration sprites. Those are ambient only: they are
// not part of the save and are hidden under anything the player builds.

import { TILE_H, tileTop } from "./iso.js";

export const BIG_TILE = 20;   // tiles per land block side (Config.EI_TILES_IN_BIGTILE)
export const GRID = 5;        // land blocks per side
// Config.BG_SKIN_COLORS from the original client.
export const SKIN_COLORS = [0x669c2c, 0xeabc4c, 0xdfecf2, 0x2e94e6, 0x863814, 0x398a00, 0xffffff];

const TERRAIN_DIR = "assets/terrain/";
const BLOCK_PX = { w: BIG_TILE * 108, h: BIG_TILE * TILE_H };

// Original decoration sprites (config items 62-67 flowers, 69-72 stones).
const FLOWERS = ["floresAmarillas2", "floresBlancas", "floresLilas", "floresRojas", "floresRosas", "floresVerdes"];
const STONES = ["piedras1", "piedras2", "piedras3", "piedras4"];

function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
        a = (a + 0x6d2b79f5) >>> 0;
        let t = a;
        t = Math.imul(t ^ (t >>> 15), t | 1);
        t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

export function blockId(bx, by) {
    return bx + GRID * by + 1;
}

export function ownedBlocks(expansions) {
    const owned = new Set((expansions || []).map(Number));
    const blocks = [];
    for (let by = 0; by < GRID; by++) {
        for (let bx = 0; bx < GRID; bx++) blocks.push({ bx, by, id: blockId(bx, by), owned: owned.has(blockId(bx, by)) });
    }
    return blocks;
}

// A soft round blob drawn once on a canvas; sprites reuse it at different sizes and tints.
function blobTexture(rgb, alpha) {
    const size = 256;
    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext("2d");
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, `rgba(${rgb},${alpha})`);
    g.addColorStop(0.55, `rgba(${rgb},${alpha * 0.55})`);
    g.addColorStop(1, `rgba(${rgb},0)`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
    return PIXI.Texture.from(canvas);
}

// Returns { land, patches, blocks } or null when the land textures cannot be loaded.
export async function buildTerrain(skin, expansions) {
    const blocks = ownedBlocks(expansions);
    let locked, owned;
    try {
        [locked, owned] = await Promise.all([
            PIXI.Assets.load(`${TERRAIN_DIR}${skin}_locked.webp`),
            PIXI.Assets.load(`${TERRAIN_DIR}${skin}_owned.webp`),
        ]);
    } catch (error) {
        console.warn("Could not load land textures; using the flat fallback.", error);
        return null;
    }

    const land = new PIXI.Container();
    for (const b of blocks) {
        const top = tileTop(b.bx * BIG_TILE, b.by * BIG_TILE);
        const sprite = new PIXI.Sprite(b.owned ? owned : locked);
        sprite.position.set(top.x - BLOCK_PX.w / 2, top.y);
        land.addChild(sprite);
    }

    const patches = new PIXI.Container();
    const rng = mulberry32(20120826);
    const dirt = blobTexture("128,92,50", 0.55);
    const light = blobTexture("220,240,120", 0.2);
    const dark = blobTexture("30,80,20", 0.18);
    const only = blocks.filter(b => b.owned);
    // Grass in the original is not one flat colour: lighter and darker broad patches.
    for (const b of only) {
        for (let i = 0; i < 14; i++) {
            const t = tileTop(b.bx * BIG_TILE + 1 + rng() * (BIG_TILE - 2), b.by * BIG_TILE + 1 + rng() * (BIG_TILE - 2));
            const s = new PIXI.Sprite(rng() < 0.5 ? light : dark);
            s.anchor.set(0.5);
            const w = 380 + rng() * 520;
            s.width = w;
            s.height = w * 0.5;
            s.position.set(t.x, t.y);
            patches.addChild(s);
        }
        // Bare dirt: a few irregular clumps made of overlapping blobs.
        for (let i = 0; i < 4; i++) {
            const cx = b.bx * BIG_TILE + 2 + rng() * (BIG_TILE - 4);
            const cy = b.by * BIG_TILE + 2 + rng() * (BIG_TILE - 4);
            const blobs = 3 + Math.floor(rng() * 3);
            for (let k = 0; k < blobs; k++) {
                const t = tileTop(cx + (rng() - 0.5) * 2.2, cy + (rng() - 0.5) * 2.2);
                const s = new PIXI.Sprite(dirt);
                s.anchor.set(0.5);
                const w = 120 + rng() * 150;
                s.width = w;
                s.height = w * 0.5;
                s.position.set(t.x, t.y + 27);
                s.alpha = 0.55 + rng() * 0.35;
                patches.addChild(s);
            }
        }
    }
    // A block bought while playing gets the owned texture.
    const setOwned = id => {
        const i = blocks.findIndex(b => b.id === id);
        if (i < 0) return;
        blocks[i].owned = true;
        land.children[i].texture = owned;
    };
    return { land, patches, blocks, setOwned };
}

// Plan which decoration sprites to scatter: [{ img, x, y }] in tile coordinates.
// Flowers come in small same-colour clusters, stones are scattered singly.
export function planDecor(blocks) {
    const rng = mulberry32(1530);
    const plan = [];
    for (const b of blocks) {
        if (!b.owned) continue;
        const x0 = b.bx * BIG_TILE, y0 = b.by * BIG_TILE;
        const inside = v => 1 + Math.floor(rng() * (BIG_TILE - 2)) + v;
        for (let c = 0; c < 9; c++) {
            const img = FLOWERS[Math.floor(rng() * FLOWERS.length)];
            const cx = inside(x0) , cy = inside(y0);
            const count = 2 + Math.floor(rng() * 4);
            for (let k = 0; k < count; k++) {
                const x = cx + Math.round((rng() - 0.5) * 4);
                const y = cy + Math.round((rng() - 0.5) * 4);
                if (x > x0 && x < x0 + BIG_TILE - 1 && y > y0 && y < y0 + BIG_TILE - 1) plan.push({ img, x, y });
            }
        }
        for (let s = 0; s < 14; s++) {
            plan.push({ img: STONES[Math.floor(rng() * STONES.length)], x: inside(x0), y: inside(y0) });
        }
    }
    // One decoration per tile.
    const seen = new Set();
    return plan.filter(p => {
        const key = p.x + "," + p.y;
        if (seen.has(key)) return false;
        seen.add(key);
        return true;
    });
}
