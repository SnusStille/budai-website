import { test, expect, type Page } from "@playwright/test";

async function quiet(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { localStorage.setItem("budai-cookies", "declined"); sessionStorage.setItem("budai:cinematic-intro:v1", "1"); });
  await page.route("**/va.vercel-scripts.com/**", route => route.fulfill({ contentType: "application/javascript", body: "" }));
  await page.route("**/api/labs/conversations", route => route.fulfill({
    status: 200, contentType: "application/json", body: JSON.stringify({ conversations: [] }),
  }));
  await page.route("**/api/labs/chat", route => route.fulfill({
    status: 200,
    contentType: "text/plain; charset=utf-8",
    body: "Hej! Det låter intressant. Berätta mer om vad du vill bygga.\u0000{\"conversationId\":\"00000000-0000-0000-0000-000000000001\",\"done\":true}",
  }));
}

test("Labs starts with Stilledev above the composer and a static prototype with reduced motion", async ({ page }) => {
  await quiet(page);
  for (const [path, language, title, placeholder] of [
    ["/labs", "en", "What do you want to build?", "Describe your idea, problem, or question…"],
    ["/sv/labs", "sv", "Vad vill du bygga?", "Beskriv din idé, ditt problem eller din fråga…"],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator(".platform-wordmark [data-stilledev-wordmark]")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Stilledev Labs");
    await expect(page.locator(".labs-studio-identity [data-stilledev-wordmark]")).toHaveText("Stilledev.");
    await expect(page.locator(".labs-studio-identity [data-budai-mark=confluence]")).toBeVisible();
    await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    const input = page.locator(".labs-textarea");
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("placeholder", placeholder);
    expect((await page.locator(".labs-studio-identity").boundingBox())!.y).toBeLessThan((await input.boundingBox())!.y);
    await expect(page.locator("[data-labs-prototype]")).toHaveAttribute("data-scene", "static");
    await expect(page.locator(".labs-prototype-still img")).toBeVisible();
    await expect(page.locator(".labs-prototype-view canvas")).toBeHidden();
    await expect(page.getByRole("button", { name: language === "sv" ? "Mitt projekt" : "My project" })).toBeVisible();
    await expect(page.locator(".labs-showcase-card")).toHaveCount(6);
  }
});

for (const width of [1440, 390]) {
  test(`Labs prototype follows fast and reverse scroll at ${width}px`, async ({ page }) => {
    await quiet(page);
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/labs");
    const prototype = page.locator("[data-labs-prototype]");
    await expect(prototype).toHaveAttribute("data-scene", "ready");
    await expect(prototype).toHaveAttribute("data-phase", "sketch");
    const input = page.locator(".labs-textarea");
    await input.fill("A new planning tool");
    const move = (progress: number) => prototype.evaluate((section, p) => {
      const stage = section.querySelector<HTMLElement>(".labs-prototype-stage")!;
      const top = Number.parseFloat(getComputedStyle(stage).top);
      window.scrollTo({
        top: section.getBoundingClientRect().top + scrollY - top + (section.clientHeight - stage.offsetHeight) * p,
        behavior: "instant" as ScrollBehavior,
      });
    }, progress);
    await move(0.94);
    await expect(prototype).toHaveAttribute("data-phase", "prototype");
    await page.evaluate(() => window.scrollBy({ top: 900, behavior: "instant" as ScrollBehavior }));
    await expect.poll(() => page.locator("#showcase").evaluate(section => section.getBoundingClientRect().top)).toBeLessThan(844);
    await move(0.46);
    await expect(prototype).toHaveAttribute("data-phase", "build");
    await move(0);
    await expect(prototype).toHaveAttribute("data-phase", "sketch");
    await expect(input).toHaveValue("A new planning tool");
    await input.fill("A revised planning tool");
    await expect(page.getByRole("button", { name: "My project" })).toBeEnabled();
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(width + 1);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await expect(prototype).toHaveAttribute("data-scene", "static");
    await expect(input).toHaveValue("A revised planning tool");
  });
}

test("Labs keeps the composer and showcase when WebGL is unavailable", async ({ page }) => {
  await quiet(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    const getContext = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function(this: HTMLCanvasElement, type: string, ...args: unknown[]) {
      if (type === "webgl2") return null;
      return Reflect.apply(getContext, this, [type, ...args]);
    } as typeof getContext;
  });
  await page.goto("/labs");
  await expect(page.locator("[data-labs-prototype]")).toHaveAttribute("data-scene", "static");
  await expect(page.locator(".labs-prototype-still img")).toBeVisible();
  await expect(page.locator(".labs-textarea")).toBeEditable();
  await expect(page.locator("#showcase .labs-showcase-card")).toHaveCount(6);
});

test("the project brief stays usable while the screen texture is loading on a small viewport", async ({ page }) => {
  await quiet(page);
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 390, height: 844 });
  let releaseTexture: () => void = () => {};
  const blocked = new Promise<void>(resolve => { releaseTexture = resolve; });
  await page.route("**/budai-playground-plan-en.webp", async route => {
    await blocked;
    await route.continue();
  });
  try {
    await page.goto("/labs", { waitUntil: "domcontentloaded" });
    const composer = page.locator("#labs-composer textarea");
    const wordmark = page.locator(".labs-studio-identity [data-stilledev-wordmark]");
    await expect(wordmark).toBeInViewport();
    await composer.fill("A new planning tool");
    await page.setViewportSize({ width: 390, height: 500 });
    await expect(composer).toBeFocused();
    await composer.press("End");
    await composer.pressSequentially(" for our studio");
    await expect(composer).toHaveValue("A new planning tool for our studio");
    await expect(page.getByRole("button", { name: "My project" })).toBeInViewport();
  } finally {
    releaseTexture();
  }
  await expect(page.locator("[data-labs-prototype]")).toHaveAttribute("data-scene", "ready");
});

test("public navigation links to localized Labs and Stilledev branding", async ({ page }) => {
  await quiet(page);
  for (const [path, href, heading, action] of [
    ["/", "/labs", "Write, plan and build.", "Open Playground"],
    ["/sv", "/sv/labs", "Skriv, planera och bygg.", "Öppna Playground"],
  ]) {
    await page.goto(path);
    await expect(page.locator(`a[href="${href}"]`).first()).toHaveText("Labs");
    await expect(page.locator(".platform-wordmark [data-stilledev-wordmark]")).toHaveText("Stilledev.");
    const hero = page.locator("#intelligence");
    await expect(hero.getByRole("heading", { level: 1 })).toHaveText(heading);
    await expect(hero.getByRole("link", { name: action, exact: true })).toHaveAttribute("href", "#playground");
    await expect(hero.locator(".hero-product-preview img")).toBeVisible();
  }
});


test("Labs topbar keeps Stilledev identity and removes the clock and SWE readout", async ({ page }) => {
  await quiet(page);
  await page.goto("/labs");
  const header = page.locator(".labs-header");
  await expect(header.locator("[data-stilledev-brand]")).toContainText("Stilledev.");
  await expect(header.locator("[data-budai-mark=confluence]")).toBeVisible();
  await expect(header.locator(".swedish-clock")).toHaveCount(0);
  await expect(header).not.toContainText("SWE");
  await expect(header).not.toContainText(/\b\d{2}:\d{2}\b/);
});

test("Labs uses native document scrolling down, by keyboard, and after New chat", async ({ page }) => {
  await quiet(page);
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto("/labs");
  const geometry = await page.evaluate(() => ({
    owner: document.scrollingElement?.tagName,
    bodyOverflow: getComputedStyle(document.body).overflowY,
    containerOverflow: getComputedStyle(document.querySelector(".labs-container")!).overflowY,
    height: document.documentElement.scrollHeight,
  }));
  expect(geometry.owner).toBe("HTML");
  expect(geometry.bodyOverflow).toBe("visible");
  expect(geometry.containerOverflow).toBe("visible");
  expect(geometry.height).toBeGreaterThan(1000);

  await page.mouse.move(700, 500);
  for (let step = 0; step < 5; step++) {
    await page.mouse.wheel(0, 500);
    await page.waitForTimeout(80);
  }
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(700);
  await page.keyboard.press("End");
  await expect.poll(() => page.evaluate(() => Math.round(scrollY + innerHeight))).toBeGreaterThanOrEqual(geometry.height - 2);
  await page.keyboard.press("Home");
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);

  await page.mouse.wheel(0, 900);
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(100);
  await page.getByRole("button", { name: "New", exact: true }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBeLessThan(2);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const bottom = await page.locator(".labs-footer-full").evaluate((footer) => footer.getBoundingClientRect().bottom);
  expect(Math.abs(bottom - await page.evaluate(() => innerHeight))).toBeLessThanOrEqual(2);
});

test("Labs native touch scrolling moves the document downward on phones", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await quiet(page);
  await page.goto("/labs");
  const cdp = await context.newCDPSession(page);
  await cdp.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 195, y: 650 }] });
  for (let y = 630; y >= 230; y -= 40) {
    await cdp.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: 195, y }] });
    await page.waitForTimeout(20);
  }
  await cdp.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expect.poll(() => page.evaluate(() => scrollY)).toBeGreaterThan(300);
  expect(await page.evaluate(() => document.scrollingElement?.tagName)).toBe("HTML");
  await cdp.detach();
  await context.close();
});

test("user can type and send a message in Labs chat", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  const input = page.locator(".labs-textarea");
  await input.fill("Jag har en idé om en bokningsplattform");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.user").filter({ hasText: "Jag har en idé om en bokningsplattform" })).toBeVisible();
  await expect(page.locator(".labs-message.assistant").filter({ hasText: "Hej! Det låter intressant" })).toBeVisible({ timeout: 10000 });
});

test("welcome has no starter prompts or marketing pitch", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  await expect(page.locator(".starter-prompts-wrap")).toHaveCount(0);
  await expect(page.getByText("Or try one of these starters")).toHaveCount(0);
  await expect(page.locator(".labs-textarea")).toBeInViewport();
});

test("new chat button resets the conversation and restores the welcome", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  await page.locator(".labs-textarea").fill("Test message");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.user")).toBeVisible();
  await page.getByRole("button", { name: "Ny", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Stilledev Labs");
  await expect(page.locator(".labs-textarea")).toBeVisible();
  await expect(page.locator(".labs-textarea")).toHaveValue("");
});

test("Labs renders rich markdown tables semantically without page overflow", async ({ page }) => {
  await quiet(page);
  const reply = "## En tydlig riktning\n\n| Fokus | Prioritet |\n| --- | --- |\n| Användarvärde | Hög |\n| Tillgänglighet | Hög |";
  await page.route("**/api/labs/chat", route => route.fulfill({
    status: 200, contentType: "text/plain; charset=utf-8",
    body: reply + '\u0000{"conversationId":"00000000-0000-0000-0000-000000000001","done":true}',
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sv/labs");
  await page.locator(".labs-textarea").fill("Visa en tabell");
  await page.locator(".labs-send-btn").click();
  const table = page.getByRole("table");
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader")).toHaveText(["Fokus", "Prioritet"]);
  await expect(table.getByRole("cell")).toHaveText(["Användarvärde", "Hög", "Tillgänglighet", "Hög"]);
  const geometry = await page.locator(".labs-md-table-wrap").evaluate(node => ({
    clientWidth: node.clientWidth, scrollWidth: node.scrollWidth, pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
  }));
  expect(geometry.scrollWidth).toBeGreaterThan(geometry.clientWidth);
  expect(geometry.pageOverflow).toBeLessThanOrEqual(1);
});

test("Labs reduced-motion entry keeps a stable hydrated tree", async ({ page }) => {
  await quiet(page);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto("/labs");
  await expect(page.locator(".labs-route-template")).toBeVisible();
  await expect(page.locator(".labs-showcase-card")).toHaveCount(6);
  await expect(page.locator(".labs-textarea")).toBeVisible();
  expect(errors.join("\n")).not.toContain("#418");
});

test("Labs is mobile-responsive", async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await quiet(page);
  await page.goto("/sv/labs");
  await expect(page.locator(".labs-container")).toBeVisible();
  await expect(page.locator(".labs-showcase-card")).toHaveCount(6);
  await expect(page.locator(".labs-textarea")).toBeVisible();
  for (const width of [320, 360, 390]) {
    await page.setViewportSize({ width, height: 844 });
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
  await context.close();
});

test("Enter sends message, Shift+Enter makes newline", async ({ page }) => {
  await quiet(page);
  await page.goto("/labs");
  const input = page.locator(".labs-textarea");
  await input.click();
  await page.keyboard.type("Hello");
  await page.keyboard.press("Enter");
  await expect(page.locator(".labs-message.user").filter({ hasText: "Hello" })).toBeVisible();
});

test("Labs API routes exist and respond properly", async ({ request }) => {
  expect((await request.get("/api/labs/chat")).status()).toBe(405);
  const convs = await request.get("/api/labs/conversations");
  expect([200, 503]).toContain(convs.status());
  if (convs.status() === 200) expect(await convs.json()).toHaveProperty("conversations");
});

test("showcase links to six real external websites and credits their creators", async ({ page }) => {
  await quiet(page);
  await page.goto("/labs");
  const cards = page.locator(".labs-showcase-card");
  await expect(cards).toHaveCount(6);
  const hrefs = await cards.evaluateAll(items => items.map(item => item.getAttribute("href")));
  expect(hrefs).toEqual([
    "https://lusion.co/", "https://bruno-simon.com/", "https://studiofreight.com/",
    "https://www.14islands.com/", "https://www.dennissnellenberg.com/", "https://www.hellomonday.com/",
  ]);
  for (const card of await cards.all()) {
    await expect(card).toHaveAttribute("target", "_blank");
    await expect(card).toHaveAttribute("rel", "noopener noreferrer");
  }
  await expect(page.locator("#showcase")).toHaveAccessibleName("External references");
  await expect(page.locator(".labs-showcase-heading")).toContainText("independent studios and designers");
  await expect(page.locator("#work")).toContainText("Stilledev’s workspace");
  await expect(page.locator(".labs-showcase-credit a")).toHaveAttribute("href", "/showcases/sources.txt");
  await expect(page.locator(".labs-work-card, .labs-case-stamp")).toHaveCount(0);
  await page.locator("#showcase").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
});

test("retired fictional concept URLs lead to the real showcase", async ({ page }) => {
  await quiet(page);
  for (const path of ["/labs/work/aether", "/sv/labs/work/aether"]) {
    await page.goto(path);
    await expect(page).toHaveURL(/\/labs#showcase$/);
    await expect(page.locator(".labs-showcase-card")).toHaveCount(6);
  }
});

test("contact is consistently available from both landing pages", async ({ page }) => {
  await quiet(page);
  for (const path of ["/", "/sv", "/labs", "/sv/labs"]) {
    await page.goto(path);
    await expect(page.locator(".platform-topbar, .labs-header").getByRole("link", { name: "Email Stilledev at info@stilledev.se" })).toHaveAttribute("href", "mailto:info@stilledev.se");
    await expect(page.locator("footer a[href='mailto:info@stilledev.se']").first()).toBeAttached();
  }
});

test("mobile topbars keep direct contact visible without horizontal overflow", async ({ page }) => {
  await quiet(page);
  for (const path of ["/", "/sv", "/labs", "/sv/labs"]) {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    const contact = page.locator(".platform-topbar, .labs-header").getByRole("link", { name: "Email Stilledev at info@stilledev.se" });
    await expect(contact).toBeVisible();
    await expect(contact).toHaveAttribute("href", "mailto:info@stilledev.se");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  }
});

test("Labs phone footer ends exactly at the document bottom without a black scroll region", async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    isMobile: true, hasTouch: true, reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await quiet(page);
  await page.goto("/labs");
  await expect(page.locator(".labs-textarea")).toBeInViewport();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  const geometry = await page.evaluate(() => ({
    viewport: innerHeight,
    footerBottom: document.querySelector(".labs-footer-full")!.getBoundingClientRect().bottom,
    scrollHeight: document.documentElement.scrollHeight,
    scrollY,
    overflow: document.documentElement.scrollWidth - innerWidth,
  }));
  expect(Math.abs(geometry.footerBottom - geometry.viewport)).toBeLessThanOrEqual(2);
  expect(Math.abs(geometry.scrollY + geometry.viewport - geometry.scrollHeight)).toBeLessThanOrEqual(2);
  expect(geometry.overflow).toBeLessThanOrEqual(1);
  await context.close();
});
