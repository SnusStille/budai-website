import { test, expect } from "@playwright/test";
import { BUDAI_MARK_PATH } from "../lib/brand";

test("one living Confluence identity is the Stilledev corporate mark across the UI, installed icons and social metadata", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { localStorage.setItem("budai-cookies", "declined"); sessionStorage.setItem("budai-buddy-popup-dismissed", "true"); });
  await page.route("**/e/bhs4y1**", route => route.fulfill({ status: 200, contentType: "text/html", body: "<!doctype html><title>Mock Stilledev film</title>" }));
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-budai-intro", "done");
  await expect(page.locator("[data-global-loader]")).toHaveCount(0);
  const marks = page.locator("[data-budai-mark=confluence] svg > path[data-mark-body]");
  // Atomic snapshots: the loader's optional HUD and product states can unmount
  // marks; a sequence of nth() locators would inspect different DOM snapshots.
  const paths = await marks.evaluateAll(nodes => nodes.map(n=>n.getAttribute("d")));
  expect(paths.length).toBeGreaterThanOrEqual(5);
  for (const path of paths) expect(path).toBe(BUDAI_MARK_PATH);
  const words = await page.locator("[data-stilledev-wordmark]").allTextContents();
  expect(words.length).toBeGreaterThanOrEqual(2);
  expect(new Set(words)).toEqual(new Set(["Stilledev."]));
  await expect(page.locator("[data-budai-wordmark]")).toHaveCount(0);
  await expect(page.locator('link[rel="apple-touch-icon"]')).toHaveAttribute("href", "/apple-touch-icon.png");
  await expect(page.locator(".platform-topbar .platform-wordmark")).toContainText("Stilledev.");
  await expect(page.locator(".platform-topbar .platform-wordmark [data-budai-mark=confluence]")).toBeVisible();
  // The same corporate identity is used in the Playground and footer.
  await expect(page.locator("[data-playground-surface] [data-stilledev-brand]").first()).toContainText("Stilledev.");
  await expect(page.locator("footer").getByRole("link", { name: "BudAI home", exact: true })).toContainText("Stilledev.");
  const favicon = await request.get("/favicon.svg");
  expect(favicon.ok()).toBe(true);
  expect(await favicon.text()).toContain("Stilledev mark");
  expect(await favicon.text()).toContain(BUDAI_MARK_PATH);
  expect(await favicon.text()).not.toMatch(/linearGradient|animate|filter/);
  for (const [file, size] of [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["favicon-48x48.png", 48], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]] as const) {
    const response = await request.get(`/${file}`);
    expect(response.ok()).toBe(true);
    const bytes = await response.body();
    expect(bytes.subarray(1, 4).toString()).toBe("PNG");
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([size, size]);
  }
  const ico = await request.get("/favicon.ico");
  expect(ico.ok()).toBe(true);
  expect((await ico.body()).subarray(0, 4)).toEqual(Buffer.from([0, 0, 1, 0]));
  const manifest = await (await request.get("/site.webmanifest")).json();
  expect(manifest.name).toContain("Stilledev");
  expect(manifest.icons).toEqual(expect.arrayContaining([
    expect.objectContaining({ sizes: "192x192" }),
    expect.objectContaining({ sizes: "512x512", purpose: "maskable" }),
  ]));
  const social = await request.get("/og.png");
  expect(social.ok()).toBe(true);
  const socialBytes = await social.body();
  expect([socialBytes.readUInt32BE(16), socialBytes.readUInt32BE(20)]).toEqual([1200, 630]);
  await page.locator(".platform-topbar").screenshot({ path: "test-results/brand-navigation-desktop.png" });
});
