// Wizardry: the spellbook over the bottom panel (popups/PopupMagic), the Wizardry's book of spells
// (PopupWizardry), mana (PopupBuyMana) and what each spell does (core/magic/Spell*.as).

const el = (tag, cls, parent, text) => parent.appendChild(Object.assign(document.createElement(tag), { className: cls, textContent: text ?? "" }));
const ART = "assets/ui/magic/";
const ICON = { magic_fire: "fire", magic_stone: "stone", magic_frozen: "frozen", magic_heal: "heal", magic_golem: "golem", magic_crack: "crack",
    magic_poison: "poison", magic_shield: "shield", magic_yeti: "yeti", magic_enlarge: "enlarge", magic_dragon: "dragon",
    magic_full_limit: "full_limit", magic_speed_increaser: "speed_increaser", magic_range_increaser: "range_increaser", magic_black_hole: "black_hole" };
const USES_LVL2 = 25, USES_LVL3 = 50;
const SWALLOW_MAX_LIFE = 500;                       // IsoUnit.MAX_HEALTH_TO_CAN_BE_SWALLOWED
const DRAGONS = [862, 853, 875, 891], GOLEM = 630, YETI = 631;
const SUMMON_LIFE = [4000, 5000, 7000];

export const spellLevel = uses => uses === undefined ? 0 : uses >= USES_LVL3 ? 3 : uses >= USES_LVL2 ? 2 : 1;

// ctx: PIXI, app, world, layer, config, info, map, townId, placed, combat, send(commands),
//      updateHud, setStatus, sfx, summon(unitId, x, y, life, seconds)
export function createMagic(ctx) {
    const { PIXI, config, combat, placed } = ctx;
    const state = ctx.info.privateState || (ctx.info.privateState = {});
    const globals = config.globals;
    const spells = config.magics.filter(s => ICON[s.img_name]);
    const learnt = () => state.magics || (state.magics = {});
    const mana = () => Number(state.mana) || 0;
    const name = s => ICON[s.img_name];
    const levelOf = s => spellLevel(learnt()[s.id]);
    // "Instant Limit" fills the heroes' limit bar, which this client does not have yet.
    const works = s => s.img_name !== "magic_full_limit";
    const areaOf = s => { try { return JSON.parse(s.area)[Math.max(0, levelOf(s) - 1)]; } catch { return 5; } };
    const send = commands => ctx.send(commands).catch(e => ctx.setStatus("Could not save: " + e.message, true));

    // ---- effects -----------------------------------------------------------------------
    const manifest = fetch(ART + "fx.json").then(r => r.json()).catch(() => ({}));
    const sheets = new Map();
    const running = [];
    async function play(kind, x, y, { delay = 0, scale = 1, anchorY = 0.6, alpha = 1 } = {}) {
        const meta = (await manifest)[kind];
        if (!meta) return;
        if (!sheets.has(kind)) sheets.set(kind, PIXI.Assets.load(ART + kind + ".webp").then(sheet =>
            Array.from({ length: meta.n }, (_, i) => new PIXI.Texture({
                source: sheet.source,
                frame: new PIXI.Rectangle(i % meta.cols * meta.w, Math.floor(i / meta.cols) * meta.h, meta.w, meta.h),
            }))));
        const frames = await sheets.get(kind);
        const sprite = new PIXI.Sprite(frames[0]);
        sprite.anchor.set(0.5, anchorY);
        sprite.position.set((x - y) * 54, (x + y) * 27 + 27);
        sprite.scale.set(meta.scale * scale);
        sprite.alpha = alpha;
        sprite.visible = false;
        ctx.layer.addChild(sprite);
        running.push({ sprite, frames, fps: meta.fps, t: -delay });
    }
    ctx.app.ticker.add(ticker => {
        for (let i = running.length - 1; i >= 0; i--) {
            const r = running[i];
            r.t += ticker.deltaMS;
            if (r.t < 0) continue;
            const frame = Math.floor(r.t * r.fps / 1000);
            if (frame >= r.frames.length || r.sprite.destroyed) { r.sprite.destroy(); running.splice(i, 1); continue; }
            r.sprite.visible = true;
            r.sprite.texture = r.frames[frame];
        }
    });

    // The square of tiles around the aimed one.
    const square = (x, y, size) => {
        const x0 = x - Math.floor(size / 2), y0 = y - Math.floor(size / 2), tiles = [];
        for (let dx = 0; dx < size; dx++) for (let dy = 0; dy < size; dy++) tiles.push([x0 + dx, y0 + dy]);
        return tiles;
    };
    const covers = (q, [x, y]) => q.def.type === "u"
        ? Math.round(q.c.fx) === x && Math.round(q.c.fy) === y
        : x <= q.x && x > q.x - q.w && y <= q.y && y > q.y - q.h;
    // Bosses, town halls, treasures and activators are left alone.
    const fair = q => combat.isAlive(q) && !q.c.burrowed && ![84, 135, 811, 812].includes(Number(q.def.subcat_functional));
    const within = (x, y, size, filter) => {
        const tiles = square(x, y, size);
        return placed.filter(q => q.c && fair(q) && filter(q) && tiles.some(t => covers(q, t)));
    };
    const foe = q => combat.isEnemy(q);
    const friend = q => q.def.type === "u" && !combat.isEnemy(q);
    const later = (ms, fn) => setTimeout(fn, ms);

    function effect(s, x, y, level) {
        const size = areaOf(s), i = level - 1, kind = name(s);
        const onUnits = (filter, apply) => within(x, y, size, filter).forEach(apply);
        if (kind === "fire") {
            // 30 fireballs, every third one aimed at an enemy.
            const tiles = square(x, y, size);
            for (let n = 0; n < 30; n++) {
                const foes = within(x, y, size, foe);
                const aim = n % 3 === 0 && foes.length ? foes[Math.floor(Math.random() * foes.length)] : null;
                const [tx, ty] = aim ? [Math.round(aim.c.fx), Math.round(aim.c.fy)] : tiles[Math.floor(Math.random() * tiles.length)];
                play(kind, tx, ty, { delay: n * 100, scale: 0.7, anchorY: 0.55 });
                later(n * 100 + 450, () => placed.filter(q => q.c && fair(q) && foe(q) && covers(q, [tx, ty]))
                    .forEach(q => combat.spell(q, [150, 200, 250][i])));
            }
        } else if (kind === "stone") {
            // A boulder on every tile; units are only grazed and stunned, buildings take it all.
            for (const [tx, ty] of square(x, y, size)) {
                const delay = Math.random() * 3000;
                play(kind, tx, ty, { delay, scale: 0.7, anchorY: 0.75 });
                later(delay + 500, () => placed.filter(q => q.c && fair(q) && foe(q) && covers(q, [tx, ty])).forEach(q => {
                    const unit = q.def.type === "u";
                    combat.spell(q, [800, 1000, 1500][i] * (unit ? 0.1 : 1));
                    if (unit) combat.affect(q, "freeze", { ms: 1500 });
                }));
            }
        } else if (kind === "frozen") {
            for (const [tx, ty] of square(x, y, size)) play(kind, tx, ty, { delay: Math.random() * 2000, scale: 0.5, alpha: 0.7 });
            later(600, () => onUnits(q => foe(q) && q.def.type === "u", q => combat.affect(q, "freeze", { ms: [15000, 20000, 30000][i] })));
        } else if (kind === "heal") {
            for (const [tx, ty] of square(x, y, size)) play(kind, tx, ty, { delay: Math.random() * 1000, anchorY: 0.75 });
            later(500, () => onUnits(friend, q => {
                combat.mend(q, 100);
                if (level > 1) combat.affect(q, "mending", { value: 20, every: 1000, ticks: level === 2 ? 5 : 10 });
            }));
        } else if (kind === "crack") {
            play(kind, x, y, { scale: (level * 2 + 3) / 5, anchorY: 0.5 });
            later(700, () => onUnits(q => foe(q) && Number(q.def.life) < SWALLOW_MAX_LIFE, q => combat.slay(q)));
        } else if (kind === "poison") {
            for (const [tx, ty] of square(x, y, size)) play(kind, tx, ty, { delay: Math.random() * 600, anchorY: 0.75 });
            later(400, () => onUnits(q => foe(q) && q.def.type === "u", q =>
                combat.affect(q, "poison", { value: [15, 20, 25][i], every: 3000, ticks: [5, 7, 10][i] })));
        } else if (kind === "shield") {
            const seconds = [20, 30, 40][i];
            play(kind, x, y, { scale: size / 3, anchorY: 0.5, alpha: 0.5 });
            onUnits(friend, q => combat.affect(q, "shield", { value: [0.7, 0.55, 0.4][i], ms: seconds * 1000 }));
        } else if (kind === "enlarge") {
            onUnits(friend, q => {
                play(kind, q.c.fx, q.c.fy, { anchorY: 0.75 });
                combat.affect(q, "size", { value: 2, ms: [30000, 45000, 60000][i] });
                combat.affect(q, "power", { value: 1.5, ms: [30000, 45000, 60000][i] });
            });
        } else if (kind === "speed_increaser" || kind === "range_increaser") {
            play(kind, x, y, { scale: size / 9, anchorY: 0.6 });
            later(400, () => onUnits(friend, q => combat.affect(q, kind === "speed_increaser" ? "speed" : "range", { value: 2, ms: [15000, 30000, 45000][i] })));
        } else if (kind === "black_hole") {
            const seconds = [15, 20, 30][i];
            const pull = n => {
                if (n % 2 === 0) play(kind, x, y, { scale: size / 7, anchorY: 0.5, alpha: 0.85 });
                onUnits(q => foe(q) && q.def.type === "u" && Number(q.def.life) < SWALLOW_MAX_LIFE, q => combat.slay(q));
                if (n < seconds) later(1000, () => pull(n + 1));
            };
            pull(0);
        } else {
            // Golem's Wrath, Yeti's Trail, Summon Dragon.
            const id = kind === "golem" ? GOLEM : kind === "yeti" ? YETI : DRAGONS[Math.floor(Math.random() * DRAGONS.length)];
            play(kind, x, y, { anchorY: 0.75 });
            later(1500, () => ctx.summon(id, x, y, SUMMON_LIFE[i], kind === "dragon" && level < 3 ? level * 30 : 0));
        }
    }

    // ---- casting -----------------------------------------------------------------------
    let aim = null;                                       // { spell, cover, marker }
    function cancel() {
        aim?.cover.remove();
        aim?.marker.destroy();
        aim = null;
        hint.hidden = true;
    }
    function tileAt(e) {
        const rect = ctx.app.canvas.getBoundingClientRect();
        const p = ctx.world.toLocal(new PIXI.Point(e.clientX - rect.left, e.clientY - rect.top));
        const a = p.x / 54, b = (p.y - 27) / 27;
        return [Math.round((a + b) / 2), Math.round((b - a) / 2)];
    }
    function prepare(s) {
        cancel();
        if (!works(s)) { ctx.setStatus(s.name + " needs the heroes' limit bar, which is not in this version yet.", true); return; }
        if (mana() < Number(s.mana)) { buyMana(); return; }
        const marker = ctx.layer.addChild(new PIXI.Graphics());
        const cover = document.createElement("div");
        cover.id = "spell-aim";
        ctx.app.canvas.after(cover);
        const draw = e => {
            marker.clear();
            for (const [x, y] of square(...tileAt(e), areaOf(s))) {
                const cx = (x - y) * 54, cy = (x + y) * 27;
                marker.poly([cx, cy, cx + 54, cy + 27, cx, cy + 54, cx - 54, cy + 27])
                    .fill({ color: Number(s.target) === 1 ? 0x55ff77 : 0xff6a3d, alpha: 0.35 });
            }
        };
        cover.onpointermove = draw;
        cover.onpointerdown = draw;
        cover.onpointerup = e => { const [x, y] = tileAt(e); cancel(); cast(s, x, y); };
        cover.oncontextmenu = e => { e.preventDefault(); cancel(); };
        aim = { spell: s, cover, marker };
        hint.hidden = false;
    }
    function cast(s, x, y) {
        if (mana() < Number(s.mana)) { buyMana(); return false; }
        const level = levelOf(s);
        if (!level) return false;
        state.mana = mana() - Number(s.mana);
        learnt()[s.id] += 1;
        send([["use_magic", Number(s.id)]]);
        ctx.sfx("collect");
        const banner = el("div", "sp-banner", document.body, s.name);
        setTimeout(() => banner.remove(), 1800);
        effect(s, x, y, level);
        closeBook();
        return true;
    }

    // ---- the spellbook on screen -------------------------------------------------------
    const bar = el("div", "sp-bar", document.body);
    bar.id = "spellbar";
    const hint = el("button", "sp-cancel", bar, "Cancel spell");
    hint.type = "button"; hint.hidden = true; hint.onclick = cancel;
    const fan = el("div", "sp-fan", bar);
    const book = el("button", "sp-book", bar);
    book.type = "button"; book.setAttribute("aria-label", "Cast spell");
    const counter = el("button", "sp-mana", bar);
    counter.type = "button"; counter.title = "Mana points"; counter.onclick = () => buyMana();
    const openBook = el("button", "sp-open", bar, "Spellbook");
    openBook.type = "button"; openBook.onclick = () => { cancel(); closeBook(); openWizardry(); };
    let open = false, first = 0;
    function closeBook() { open = false; refresh(); }
    book.onclick = () => { cancel(); open = !open; refresh(); };
    function refresh() {
        const mine = spells.filter(s => levelOf(s));
        bar.hidden = !mine.length;
        counter.textContent = mana();
        book.classList.toggle("open", open);
        fan.replaceChildren();
        if (!open) return;
        first = Math.min(first, Math.max(0, mine.length - 1));
        mine.slice(first, first + 3).forEach((s, i) => {
            const b = el("button", `sp-spell s${i}`, fan);
            b.type = "button"; b.title = `${s.name} (${s.mana} mana)`; b.setAttribute("aria-label", s.name);
            b.style.backgroundImage = `url("${ART}icon_${name(s)}.jpg")`;
            el("span", "sp-cost", b, s.mana);
            b.onclick = () => prepare(s);
        });
        if (mine.length > 3) {
            const next = el("button", "sp-next", fan, "▶");
            next.type = "button"; next.setAttribute("aria-label", "More spells");
            next.onclick = () => { first = first + 3 >= mine.length ? 0 : first + 3; refresh(); };
        }
    }

    // ---- windows -----------------------------------------------------------------------
    function cover(id, width, height, cls) {
        document.getElementById(id)?.remove();
        const shade = el("div", "ex-cover", document.body); shade.id = id;
        const box = el("div", "ex-box " + cls, shade);
        const fit = () => { box.style.transform = `scale(${Math.min(1, (innerWidth - 8) / width, (innerHeight - 8) / height)})`; };
        fit(); addEventListener("resize", fit);
        const close = () => { removeEventListener("resize", fit); shade.remove(); };
        const x = el("button", "gv-hit ns-close shown sp-x", box, "✕");
        x.type = "button"; x.setAttribute("aria-label", "Close"); x.onclick = close;
        return { box, close };
    }
    const button = (parent, label, onClick, cls = "ns-btn") => {
        const b = el("button", cls, parent, label);
        b.type = "button"; b.onclick = onClick;
        return b;
    };
    const afford = (cash, price) => Number(cash ? ctx.info.playerInfo.cash : ctx.map.coins) >= price;
    function spend(cash, price) {
        if (cash) ctx.info.playerInfo.cash = Number(ctx.info.playerInfo.cash) - price;
        else ctx.map.coins = Number(ctx.map.coins) - price;
        ctx.updateHud();
    }

    function buyMana(after) {
        const { box, close } = cover("mana-box", 420, 250, "sp-manabox");
        el("h2", "", box, "Buy mana");
        const amount = Number(globals.MANA_PER_PURCHASE);
        el("p", "", box, `You have ${mana()} mana. Get ${amount} more:`);
        const row = el("div", "sp-row", box);
        for (const [cash, price, unit] of [[0, Number(globals.COST_MANA_GOLD), "gold"], [1, Number(globals.COST_MANA_CASH), "cash"]]) {
            button(row, `${price.toLocaleString("en-US")} ${unit}`, () => {
                if (!afford(cash, price)) { ctx.setStatus("Not enough " + unit + ".", true); return; }
                spend(cash, price);
                state.mana = mana() + amount;
                send([["buy_mana_new", ctx.townId, cash]]);
                close(); refresh(); after?.();
            });
        }
    }

    let page = 0, chosen = null;
    function openWizardry() {
        const { box } = cover("wizardry-box", 760, 496, "sp-window");
        const draw = () => {
            box.querySelectorAll(":scope > :not(.sp-x)").forEach(n => n.remove());
            const all = [...spells].sort((a, b) => a.level - b.level);
            const pages = Math.ceil(all.length / 4);
            page = (page + pages) % pages;
            if (!all.slice(page * 4, page * 4 + 4).includes(chosen)) chosen = all[page * 4];
            const left = el("div", "sp-left", box), right = el("div", "sp-right", box);
            const top = el("div", "sp-row", left);
            el("span", "sp-have", top, "Mana: " + mana());
            button(top, "Buy mana", () => buyMana(draw));
            const grid = el("div", "sp-grid", left);
            for (const s of all.slice(page * 4, page * 4 + 4)) {
                const entry = button(grid, "", () => { chosen = s; draw(); }, "sp-entry" + (s === chosen ? " on" : ""));
                Object.assign(el("img", "", entry), { src: `${ART}icon_${name(s)}.jpg`, alt: "" });
                el("b", "", entry, s.name);
                const lv = levelOf(s);
                el("small", "", entry, lv ? "★".repeat(lv) : Number(s.level) > Number(ctx.map.level) ? "🔒 Level " + s.level : "Not learnt");
            }
            const turn = el("div", "sp-row", left);
            button(turn, "◀", () => { page--; draw(); });
            el("span", "", turn, `${page + 1}/${pages}`);
            button(turn, "▶", () => { page++; draw(); });
            const s = chosen;
            Object.assign(el("img", "sp-preview", right), { src: `assets/ui/magic/icon_${name(s)}.jpg`, alt: "" });
            el("h2", "", right, s.name);
            el("p", "", right, s.description);
            el("p", "sp-facts", right, `Mana ${s.mana} · Area ${areaOf(s)}×${areaOf(s)}`);
            const lv = levelOf(s);
            if (lv) {
                const uses = learnt()[s.id];
                el("p", "sp-facts", right, lv >= 3 ? "Learnt · highest level" : `Learnt · level ${lv} · ${(lv === 1 ? USES_LVL2 : USES_LVL3) - uses} casts to the next`);
            } else if (Number(s.level) > Number(ctx.map.level)) el("p", "sp-facts", right, "Unlocks at level " + s.level);
            else if (!works(s)) el("p", "sp-facts", right, "Not available in this version yet");
            else {
                const row = el("div", "sp-row", right);
                for (const [cash, price, unit] of [[0, Number(s.gold), "gold"], [1, Number(s.cash), "cash"]]) {
                    button(row, `${price.toLocaleString("en-US")} ${unit}`, () => {
                        if (!afford(cash, price)) { ctx.setStatus("Not enough " + unit + ".", true); return; }
                        spend(cash, price);
                        learnt()[s.id] = 0;
                        send([["buy_magic", Number(s.id), ctx.townId, cash]]);
                        ctx.sfx("collect");
                        refresh(); draw();
                    });
                }
            }
        };
        draw();
    }

    refresh();
    return { openWizardry, buyMana, refresh, cancel, cast: (id, x, y) => cast(spells.find(s => Number(s.id) === id), x, y), aiming: () => !!aim };
}
