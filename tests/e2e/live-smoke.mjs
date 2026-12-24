import { chromium } from "playwright";
import fs from "node:fs/promises";

const base = (process.env.GAME_URL || "https://socialemperors-5545.onrender.com").replace(/\/$/, "");
const userId = process.env.TEST_USERID;
await fs.mkdir("test-results", { recursive: true });
const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 });
const errors = [];
page.on("pageerror", error => errors.push(error.message));
page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text()); });

try {
  const login = await page.goto(base + "/", { waitUntil: "domcontentloaded", timeout: 90000 });
  if (!login?.ok()) throw new Error("Login route did not return HTTP success.");
  await page.locator('select[name="GAMEVERSION"]').waitFor({ state: "visible", timeout: 15000 });
  await page.screenshot({ path: "test-results/login.png", fullPage: true });

  const unauth = await page.goto(base + "/client/", { waitUntil: "domcontentloaded", timeout: 90000 });
  if (!unauth?.ok()) throw new Error("Client route failed for unauthenticated visitor.");
  if (!page.url().endsWith("/")) throw new Error("Unauthenticated /client/ did not redirect to login.");
  console.log("PASS: login page and unauthenticated client redirect.");

  if (userId) {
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
  const uiPage = await browser.newPage({ viewport: { width: 1280, height: 800 } });
  await uiPage.setContent(`<!doctype html><html><head><base href="${base}/client/"></head><body>
    <div id="bottom-ui-lane" style="position:fixed;left:50%;bottom:0;transform:translateX(-50%);width:760px;height:125px;pointer-events:none">
      <nav id="dock-tools" style="pointer-events:auto"><button id="btn-world" type="button" disabled>World</button></nav>
    </div></body></html>`);
  await uiPage.addScriptTag({ path: "client/js/world-menu.js" });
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
    const frame = document.querySelector("#quest-frame-art");
    return map?.complete && map.naturalWidth > 0 && frame?.complete && frame.naturalWidth > 0;
  }, null, { timeout: 20000 });
  await uiPage.locator("#quest-next").click();
  if (await uiPage.locator("#quest-page").textContent() !== "2 / 7") throw new Error("Next page control failed.");
  await uiPage.locator("#quest-prev").click();
  if (await uiPage.locator("#quest-page").textContent() !== "1 / 7") throw new Error("Previous page control failed.");
  await uiPage.locator("#quest-close").click();
  if (await uiDialog.isVisible()) throw new Error("Quest map close control failed.");
  await uiPage.screenshot({ path: "test-results/world-quests-fixture.png", fullPage: true });
  await uiPage.close();
  console.log("PASS: isolated World menu and original quest-map UI interaction test.");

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
