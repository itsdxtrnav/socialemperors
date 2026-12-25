import { chromium } from "playwright";
import fs from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import assert from "node:assert/strict";
import { groupPortraitPosition, GROUP_SELECTION_MAX, GROUP_SELECTION_CARD_WIDTH, GROUP_SELECTION_CARD_HEIGHT, GROUP_SELECTION_PANEL_WIDTH, GROUP_SELECTION_PANEL_HEIGHT } from "../../client/js/group-selection-layout.mjs";

const base = (process.env.GAME_URL || "https://socialemperors-5545.onrender.com").replace(/\/$/, "");
const userId = process.env.TEST_USERID;
const positions = Array.from({ length: GROUP_SELECTION_MAX }, (_, i) => groupPortraitPosition(i));
assert.equal(positions.length, 30);
for (let i = 0; i < positions.length; i++) {
  const p = positions[i];
  assert.ok(p.left >= 0 && p.top >= 0, "portrait " + i + " has a negative coordinate");
  assert.ok(p.left + GROUP_SELECTION_CARD_WIDTH <= GROUP_SELECTION_PANEL_WIDTH, "portrait " + i + " exceeds panel width");
  assert.ok(p.top + GROUP_SELECTION_CARD_HEIGHT <= GROUP_SELECTION_PANEL_HEIGHT, "portrait " + i + " exceeds panel height");
  for (let j = 0; j < i; j++) {
    const q = positions[j];
    const separated = p.left + GROUP_SELECTION_CARD_WIDTH <= q.left || q.left + GROUP_SELECTION_CARD_WIDTH <= p.left ||
      p.top + GROUP_SELECTION_CARD_HEIGHT <= q.top || q.top + GROUP_SELECTION_CARD_HEIGHT <= p.top;
    assert.ok(separated, "portraits " + j + " and " + i + " overlap");
  }
}
console.log("PASS: 30 group portraits fit inside the 580×146 panel with no overlap.");

const clientRootForAssets = path.resolve("client");
const constructionMain = await fs.readFile(path.join(clientRootForAssets, "js/main.js"), "utf8");
const constructionManifest = JSON.parse(await fs.readFile(path.join(clientRootForAssets, "assets/sprites/manifest.json"), "utf8"));
assert.ok(constructionMain.includes('playUnitAnimation(actor, "PICAR"'), "builder must loop the original PICAR work animation");
assert.ok(constructionMain.includes("resumeConstructionBuilders()"), "construction workers must resume from saved timers");
for (const villager of ["aldeanohombre", "aldeanamujer"]) {
  const sprite = constructionManifest[villager];
  assert.ok(sprite?.anims?.PICAR && sprite?.walk, villager + " is missing construction/walk metadata");
  for (let facing = 1; facing <= 5; facing++) {
    const work = sprite.anims.PICAR[String(facing)];
    const walk = sprite.walk[String(facing)];
    assert.ok(work?.frames > 0 && walk?.frames > 0, villager + " is missing facing " + facing + " animation metadata");
    for (let frame = 1; frame <= work.frames; frame++) {
      await fs.access(path.join(clientRootForAssets, "assets/sprites", villager, "anim", "PICAR", String(facing), frame + ".png"));
    }
    for (let frame = 1; frame <= walk.frames; frame++) {
      await fs.access(path.join(clientRootForAssets, "assets/sprites", villager, "walk", String(facing), frame + ".png"));
    }
  }
}
console.log("PASS: male/female villagers have all five exported walk cycles and PICAR construction-work frames.");
await fs.mkdir("test-results", { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });

try {
  // World UI test below runs independently of the live login service.

  if (userId) {
    await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
    await page.locator('select[name="USERID"]').selectOption(userId);
    await page.locator('select[name="GAMEVERSION"]').selectOption("html5");
    await Promise.all([
      page.waitForURL(/\/client\//, { timeout: 30000 }),
      page.locator('button[type="submit"]').click()
    ]);
    await page.locator("#status").waitFor({ state: "visible", timeout: 30000 });
    await page.waitForFunction(() => !!document.querySelector("canvas"), null, { timeout: 90000 });
    await page.waitForTimeout(8000);
    await page.screenshot({ path: "test-results/village.png", fullPage: true });

    // Exercise the World -> Quests flow in a real browser, not just a static DOM check.
    const worldButton = page.locator("#btn-world");
    await worldButton.waitFor({ state: "visible", timeout: 15000 });
    await worldButton.click();
    const worldMenu = page.locator("#world-menu");
    await worldMenu.waitFor({ state: "visible", timeout: 5000 });
    for (const label of ["PvP", "Quests", "Survival", "Tourney"]) {
      if (await worldMenu.getByRole("button", { name: label }).count() !== 1) {
        throw new Error("World menu is missing the " + label + " option.");
      }
    }
    await worldMenu.getByRole("button", { name: "Quests" }).click();
    const questDialog = page.getByRole("dialog", { name: "Quests island map" });
    await questDialog.waitFor({ state: "visible", timeout: 5000 });
    await page.waitForFunction(() => {
      const image = document.querySelector("#quest-map-art");
      const frame = document.querySelector("#quest-frame-art");
      return image?.complete && image.naturalWidth > 0 && frame?.complete && frame.naturalWidth > 0;
    }, null, { timeout: 15000 });
    await page.locator("#quest-next").click();
    if (await page.locator("#quest-page").textContent() !== "2 / 7") {
      throw new Error("Quest map next-page control did not advance to page 2.");
    }
    await page.locator("#quest-prev").click();
    if (await page.locator("#quest-page").textContent() !== "1 / 7") {
      throw new Error("Quest map previous-page control did not return to page 1.");
    }
    await page.screenshot({ path: "test-results/world-quests.png", fullPage: true });
    await page.locator("#quest-close").click();
    if (await questDialog.isVisible()) throw new Error("Quest map close control did not close the dialog.");
    console.log("PASS: World menu opens; all four options render; Quests map art loads; page controls and close work.");
    const status = await page.locator("#status").textContent();
    if (status && /error|failed|invalid/i.test(status)) throw new Error("Game reported a startup error: " + status);
    console.log("PASS: authenticated HTML5 client booted and rendered a canvas.");
  } else {
    console.log("SKIP: authenticated village test; configure GitHub Actions secret SOCIAL_EMPIRES_TEST_USERID to enable it.");
  }

  // The World UI has no dependency on an authenticated player session, so exercise
  // its real module in an isolated browser fixture even when the private test-user
  // secret is not configured for this repository.
  const clientRoot = path.resolve("client");
  const fixtureServer = http.createServer(async (req, res) => {
    try {
      const pathname = new URL(req.url, "http://127.0.0.1").pathname;
      if (pathname === "/fixture.html") {
        res.writeHead(200, { "content-type": "text/html; charset=utf-8" });
        res.end(`<!doctype html><html><head><meta name="viewport" content="width=device-width,initial-scale=1"></head><body>
          <div id="bottom-ui-lane" style="position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:760px;height:125px;pointer-events:none">
            <nav id="dock-tools" style="pointer-events:auto"><button id="btn-world" type="button">World</button></nav>
          </div><script type="module" src="/js/world-menu.js"></script></body></html>`);
        return;
      }
      const filePath = path.resolve(clientRoot, "." + pathname);
      if (!filePath.startsWith(clientRoot + path.sep)) { res.writeHead(403); res.end(); return; }
      const data = await fs.readFile(filePath);
      const ext = path.extname(filePath).toLowerCase();
      const type = ext === ".js" ? "text/javascript" : ext === ".jpg" || ext === ".jpeg" ? "image/jpeg" : ext === ".png" ? "image/png" : "application/octet-stream";
      res.writeHead(200, { "content-type": type });
      res.end(data);
    } catch {
      res.writeHead(404);
      res.end();
    }
  });
  await new Promise(resolve => fixtureServer.listen(0, "127.0.0.1", resolve));
  const fixtureUrl = "http://127.0.0.1:" + fixtureServer.address().port;
  const uiPage = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await uiPage.goto(fixtureUrl + "/fixture.html");
  await uiPage.waitForFunction(() => Boolean(document.querySelector("#world-menu")));
  await uiPage.locator("#btn-world").click();
  const uiMenu = uiPage.locator("#world-menu");
  await uiMenu.waitFor({ state: "visible" });
  for (const label of ["PvP", "Quests", "Survival", "Tourney"]) {
    if (await uiMenu.getByRole("button", { name: label }).count() !== 1) {
      throw new Error("World menu fixture is missing " + label + ".");
    }
  }
  await uiMenu.getByRole("button", { name: "Quests" }).click();
  const uiDialog = uiPage.getByRole("dialog", { name: "Quests island map" });
  await uiDialog.waitFor({ state: "visible" });
  await uiPage.waitForFunction(() => {
    const map = document.querySelector("#quest-map-art");
    return map?.complete && map.naturalWidth > 0;
  }, null, { timeout: 10000 });
  await uiPage.locator("#quest-next").click();
  if (await uiPage.locator("#quest-page").textContent() !== "2 / 7") throw new Error("Next page control failed.");
  await uiPage.locator("#quest-prev").click();
  if (await uiPage.locator("#quest-page").textContent() !== "1 / 7") throw new Error("Previous page control failed.");
  await uiPage.screenshot({ path: "test-results/world-quests-fixture.png", fullPage: true });
  await uiPage.locator("#quest-close").click();
  if (await uiDialog.isVisible()) throw new Error("Quest map close control failed.");
  await uiPage.close();
  await new Promise(resolve => fixtureServer.close(resolve));
  console.log("PASS: local Chromium test: World menu, four options, local original map image, paging and close.");

  if (errors.length) {
    await fs.writeFile("test-results/browser-errors.txt", errors.join("\n"));
    throw new Error("Browser console/page errors detected: " + errors.join(" | "));
  }
} catch (error) {
  await page.screenshot({ path: "test-results/failure.png", fullPage: true }).catch(() => {});
  throw error;
} finally {
  await browser.close();
}
