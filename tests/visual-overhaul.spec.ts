import { test, expect, type Page } from "@playwright/test";

async function quiet(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => {
    localStorage.setItem("budai-cookies", "declined");
    sessionStorage.setItem("budai:cinematic-intro:v1", "1");
  });
}

test("the composed hero keeps one primary action and quiet supporting links", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Make room");
  await expect(page.locator(".hero-actions .btn-primary")).toHaveCount(1);
  await expect(page.locator(".hero-contact")).toHaveText("Contact us");
  await expect(page.locator(".hero-bottom .studio-clock")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("Labs starts with its composer visible on a phone and keeps the reply connected after sending", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await quiet(page);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/api/labs/chat", route => route.fulfill({
    status: 200,
    contentType: "text/plain; charset=utf-8",
    body: 'Berätta vem som ska använda tjänsten.\u0000{"conversationId":"00000000-0000-0000-0000-000000000001","done":true}',
  }));
  await page.goto("/sv/labs");
  const input = page.locator(".labs-textarea");
  await expect(input).toBeInViewport();
  await input.fill("Jag vill bygga en bokningsapp.");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.assistant")).toContainText("Berätta vem");
  await expect(input).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("cookie consent clears the floating utility layer and gives the footer room", async ({ page }) => {
  await quiet(page);
  await page.addInitScript(() => localStorage.removeItem("budai-cookies"));
  await page.goto("/");
  const cookie = page.locator(".cookie-consent-banner");
  await expect(cookie).toBeVisible();
  await expect(page.locator(".feedback-launcher").first()).toHaveCSS("opacity", "0");
  await cookie.getByRole("button", { name: /Avvisa|Decline/ }).click();
  await expect(cookie).toHaveCount(0);
});

test("the changelog uses the wider editorial reading surface", async ({ page }) => {
  await quiet(page);
  await page.goto("/changelog");
  const shell = page.locator(".standalone-page-shell > div").last();
  await expect(shell).toHaveClass(/max-w-4xl/);
  expect((await shell.boundingBox())!.width).toBeGreaterThan(850);
});

test("the 3D world reports ready only after its first rendered frame", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    localStorage.setItem("budai-cookies", "declined");
    sessionStorage.setItem("budai:cinematic-intro:v1", "1");
  });
  await page.goto("/");
  await page.locator("#capabilities").scrollIntoViewIfNeeded();
  const canvas = page.locator("[data-world-canvas]");
  await expect(canvas).toHaveCount(1);
  await expect(page.locator("html")).toHaveAttribute("data-world-state", "ready");
  await expect(canvas).toHaveAttribute("data-camera", /.+/);
  await expect.poll(async () => Number(await canvas.getAttribute("data-draw-calls"))).toBeGreaterThan(0);
});

test("Labs hydrates cleanly in both languages on a phone", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.addInitScript(() => {
    localStorage.setItem("budai-cookies", "declined");
    sessionStorage.setItem("budai:cinematic-intro:v1", "1");
  });
  await page.route("**/api/labs/conversations", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ conversations: [] }),
  }));
  const errors: string[] = [];
  page.on("console", message => {
    if (message.type() === "error" && /hydrat|minified react error|did not match|server html/i.test(message.text())) {
      errors.push(message.text());
    }
  });
  page.on("pageerror", error => errors.push(error.message));
  for (const path of ["/labs", "/sv/labs"]) {
    await page.goto(path);
    await expect(page.locator(".labs-textarea")).toBeVisible();
  }
  expect(errors).toEqual([]);
});
