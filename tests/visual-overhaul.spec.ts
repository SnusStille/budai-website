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
  await expect(page.locator(".hero-contact")).toHaveText("info@stilledev.se");
  await expect(page.locator(".hero-assurance")).toContainText("No account needed");
  await expect(page.locator(".hero-signal-card")).toBeVisible();
  await expect(page.locator(".hero-bottom .studio-clock")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the product switcher sits beside Stilledev and the obsolete studio note is gone", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  const wordmark = await page.locator(".platform-wordmark").boundingBox();
  const switcher = await page.locator(".platform-topbar-left .labs-switcher").boundingBox();
  expect(switcher).not.toBeNull();
  expect(wordmark).not.toBeNull();
  expect(switcher!.x).toBeGreaterThan(wordmark!.x + wordmark!.width);
  expect(switcher!.x - (wordmark!.x + wordmark!.width)).toBeLessThan(16);
  await expect(page.locator(".platform-topbar-center .labs-switcher")).toHaveCount(0);
  await expect(page.locator(".landing-details, #studio-note-title")).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText("STUDIO NOTE");
  await expect(page.locator(".xmas-fab, .xmas-cal-panel")).toHaveCount(0);
});

test("the landing pairs three product promises with the real founder portrait", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator(".value-rail-item")).toHaveCount(3);
  await expect(page.locator(".value-rail-item").first()).toContainText("One calm workspace");
  await expect(page.locator(".founder-interlude")).toContainText("Oliver Stille");
  await expect(page.locator(".founder-interlude")).toContainText("Founder of Stilledev");
  await expect(page.locator(".founder-interlude")).toContainText("Building digital products, AI solutions and intelligent software.");
  await expect(page.locator(".founder-portrait-image")).toBeVisible();
  await expect(page.locator(".value-rail-link")).toHaveCount(3);
  for (const link of await page.locator(".value-rail-item").all()) await expect(link).toHaveAttribute("href", "#playground");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("the homepage separates the BudAI product from the Labs studio", async ({ page }) => {
  await quiet(page);
  await page.goto("/");
  await expect(page.locator(".labs-bridge")).toContainText("The product is BudAI.");
  await expect(page.locator(".labs-bridge")).toContainText("The studio is Labs.");
  await expect(page.locator(".labs-bridge-card")).toHaveCount(2);
  await expect(page.locator(".labs-bridge-primary")).toHaveAttribute("href", "/labs");
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("an unconfigured Playground explains the missing server key instead of failing silently", async ({ page }) => {
  await quiet(page);
  await page.route("**/api/features", route => route.fulfill({
    contentType: "application/json",
    body: JSON.stringify({ aiConfigured: false, imageGeneration: false, models: [{ id: "quality", label: "Quality" }] }),
  }));
  await page.goto("/#playground");
  await expect(page.locator(".pg-config-notice")).toContainText("ANTHROPIC_API_KEY");
  await expect(page.getByRole("textbox", { name: "Message BudAI", exact: true })).toHaveAttribute("placeholder", /isn’t connected/);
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
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
  const input = page.locator(".labs-textarea");
  await expect(input).toBeInViewport();
  await input.fill("Jag vill bygga en bokningsapp.");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.assistant")).toContainText("Berätta vem");
  await expect(input).toBeInViewport();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(errors).toEqual([]);
});

test("Playground shows six starters at once and keeps a usable mobile composer", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await quiet(page);
  await page.goto("/#playground");
  await expect(page.locator(".pg-capability-grid-primary .pg-suggest-chip")).toHaveCount(6);
  await expect(page.locator(".pg-capability-grid-primary .pg-suggest-chip").first()).toBeVisible();
  await expect(page.locator(".pg-capability-grid-primary .pg-suggest-chip").last()).toBeVisible();
  expect((await page.locator("[data-playground-surface] > div").first().boundingBox())!.height).toBeGreaterThan(700);

  await page.setViewportSize({ width: 390, height: 844 });
  // Resizing alone can surface the one-time small-screen handoff.
  const dismissHandoff = page.locator(".desktop-notice-confirm");
  if (await dismissHandoff.isVisible()) await dismissHandoff.click();
  await expect(page.locator(".desktop-notice")).toHaveCount(0);
  await expect(page.locator(".pg-composer-shell")).toBeInViewport();
  const smallTargets = await page.locator("[data-playground-surface] button").evaluateAll((buttons) => buttons
    .filter((button) => {
      const rect = button.getBoundingClientRect();
      return rect.width > 0 && rect.height > 0 && rect.height < 40;
    })
    .map((button) => button.getAttribute("aria-label") || button.textContent?.trim()));
  expect(smallTargets).toEqual([]);
  expect((await page.locator("[role=log]").boundingBox())!.height).toBeGreaterThan(250);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});

test("phone Playground keeps optional composer controls collapsed until requested", async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await quiet(page);
  await page.addInitScript(() => sessionStorage.setItem("stilledev:desktop-notice:v1", "seen"));
  await page.goto("/");
  await expect(page.locator("#phone-chat")).toBeVisible();
  await expect(page.locator("#phone-chat-options")).toBeHidden();
  await page.getByRole("button", { name: "More options", exact: true }).click();
  await expect(page.locator("#phone-chat-options")).toBeVisible();
  await expect(page.getByRole("combobox", { name: "Persona", exact: true })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await context.close();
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
    await expect(page.locator(".labs-work-card")).toHaveCount(10);
    await page.locator("#studio-contact").getByRole("button").click();
    await expect(page.locator(".labs-textarea")).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
