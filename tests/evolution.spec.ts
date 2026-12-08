import { test, expect, type Page } from "@playwright/test";

async function quiet(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("budai-cookies", "declined");
    sessionStorage.setItem("budai:cinematic-intro:v1", "1");
  });
}

test("the homepage replaces the studio note with a real, linked founder presentation", async ({ page }) => {
  await quiet(page);
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/");
  await expect(page.locator(".landing-details, #studio-note-title")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("0159.3293° N");
  await expect(page.locator("body")).not.toContainText("Built in Sweden. Made for clarity.");
  const founder = page.locator(".founder-interlude");
  await expect(founder.getByRole("heading", { name: "Oliver Stille" })).toBeVisible();
  await expect(founder).toContainText("Founder of Stilledev");
  await expect(founder).toContainText("Building digital products, AI solutions and intelligent software.");
  await expect(founder.getByRole("link", { name: "Meet Oliver and the studio" })).toHaveAttribute("href", "/oliver-stille");
  const portrait = founder.locator("img");
  await portrait.scrollIntoViewIfNeeded();
  await expect(portrait).toHaveAttribute("alt", "Oliver Stille, founder of Stilledev.");
  await expect.poll(() => portrait.evaluate((image: HTMLImageElement) => image.complete && image.naturalWidth)).toBeGreaterThan(0);
  expect(errors).toEqual([]);
});

test("the rejected value and Signal-system sections are gone and the 3D brain is restored", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator(".value-rail-item, .value-system, .signal-system")).toHaveCount(0);
  await expect(page.getByText("DESIGNED FOR CLARITY")).toHaveCount(0);
  await expect(page.getByText("A signal gains context.")).toHaveCount(0);
  await expect(page.locator("[data-brain-journey]")).toBeVisible();
  await expect(page.locator(".original-brain-stage")).toHaveCount(5);
  await expect(page.locator("#signal-title")).toHaveText("A workspace for your mind.");
  await expect(page.locator(".platform-wordmark [data-stilledev-wordmark]")).toBeVisible();
});

test("Labs is reachable as a brief-first project studio", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator(".platform-wordmark [data-stilledev-wordmark]")).toBeVisible();
  const labs = page.locator('.labs-switcher a[href="/labs"]');
  await expect(labs).toBeVisible();
  await expect(labs).toHaveText("Labs");
});

test("the floating gift and calendar are absent in both languages without hiding workflow UI", async ({ page }) => {
  await quiet(page);
  for (const path of ["/", "/sv", "/labs", "/sv/labs"]) {
    await page.goto(path);
    await expect(page.locator(".xmas-fab, .xmas-cal-backdrop, .xmas-cal-panel")).toHaveCount(0);
    await expect(page.getByRole("button", { name: /Open Christmas calendar|Öppna julkalender/ })).toHaveCount(0);
  }
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.getByRole("button", { name: /Back to top|Till toppen/ })).toBeVisible();
  await expect(page.getByRole("button", { name: "Feedback" })).toBeAttached();
});

test("the complete Stilledev icon set, manifest and image sitemap are served", async ({ request }) => {
  for (const [file, size] of [["favicon-16x16.png", 16], ["favicon-32x32.png", 32], ["favicon-48x48.png", 48], ["apple-touch-icon.png", 180], ["icon-192.png", 192], ["icon-512.png", 512]] as const) {
    const response = await request.get(`/${file}`);
    expect(response.ok()).toBe(true);
    const bytes = await response.body();
    expect([bytes.readUInt32BE(16), bytes.readUInt32BE(20)]).toEqual([size, size]);
  }
  const ico = await request.get("/favicon.ico");
  expect((await ico.body()).readUInt16LE(2)).toBe(1);
  const svg = await (await request.get("/favicon.svg")).text();
  expect(svg).toContain("Stilledev mark");
  expect(svg).not.toContain("BudAI");
  const manifest = await (await request.get("/site.webmanifest")).json();
  expect(manifest).toMatchObject({ name: "Stilledev — Software studio", short_name: "Stilledev", start_url: "/" });
  const imageSitemap = await request.get("/image-sitemap.xml");
  expect(imageSitemap.ok()).toBe(true);
  const xml = await imageSitemap.text();
  expect(xml).toContain("xmlns:image");
  expect(xml).toContain("https://stilledev.se/oliver-stille-stilledev.jpg");
  expect(xml).toContain("Oliver Stille");
});

test("founder pages use the portrait in Open Graph and expose the same bilingual entity", async ({ page }) => {
  await quiet(page);
  for (const path of ["/oliver-stille", "/sv/oliver-stille"]) {
    await page.goto(path);
    await expect(page.locator("meta[property='og:image']")).toHaveAttribute("content", /oliver-stille-stilledev\.jpg/);
    await expect(page.locator(".founder-profile-portrait img")).toBeVisible();
    await expect(page.locator(".founder-profile-portrait img")).toHaveAttribute("alt", "Oliver Stille, founder of Stilledev.");
    await expect(page.locator(".founder-profile-quote")).toContainText(path.startsWith("/sv") ? "Bygger digitala produkter" : "Building digital products");
  }
});

test("changed surfaces stay within the viewport on narrow phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 780 });
  await quiet(page);
  for (const path of ["/", "/oliver-stille", "/labs"]) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await page.goto("/");
  await page.locator(".founder-interlude").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await page.locator("[data-brain-journey]").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});
