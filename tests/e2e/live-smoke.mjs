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
    const status = await page.locator("#status").textContent();
    if (status && /error|failed|invalid/i.test(status)) throw new Error("Game reported a startup error: " + status);
    console.log("PASS: authenticated HTML5 client booted and rendered a canvas.");
  } else {
    console.log("SKIP: authenticated village test; configure GitHub Actions secret SOCIAL_EMPIRES_TEST_USERID to enable it.");
  }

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
