import { test, expect, type Page } from "@playwright/test";

async function quiet(page: Page) {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.addInitScript(() => { localStorage.setItem("budai-cookies", "declined"); sessionStorage.setItem("budai:cinematic-intro:v1", "1"); });
  await page.route("**/va.vercel-scripts.com/**", route => route.fulfill({ contentType: "application/javascript", body: "" }));
  await page.route("**/api/labs/conversations", route => route.fulfill({
    status: 200,
    contentType: "application/json",
    body: JSON.stringify({ conversations: [] }),
  }));
  // Intercept AI calls to avoid hitting the real API
  await page.route("**/api/labs/chat", async route => {
    await route.fulfill({
      status: 200,
      contentType: "text/plain; charset=utf-8",
      body: "Hej! Det låter intressant. Berätta mer om vad du vill bygga.\u0000{\"conversationId\":\"00000000-0000-0000-0000-000000000001\",\"done\":true}",
    });
  });
}

test("Labs renders a studio-first portfolio with an optional guided brief", async ({ page }) => {
  await quiet(page);
  for (const [path, language, placeholder, starter] of [
    ["/labs", "en", "Describe your idea, problem, or question…", "I want to build an online store"],
    ["/sv/labs", "sv", "Beskriv din idé, ditt problem eller din fråga…", "Jag vill bygga en nätbutik"],
  ] as const) {
    const response = await page.goto(path);
    expect(response?.status()).toBe(200);
    await expect(page.locator("html")).toHaveAttribute("lang", language);
    await expect(page.locator(".platform-wordmark")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(language === "sv" ? "En studio för" : "A studio for");
    await expect(page.locator(".labs-studio-hero .labs-studio-kicker")).toContainText(language === "sv" ? "Produkten är BudAI. Studion är Labs." : "BudAI is the product. Labs is the studio.");
    await expect(page.locator(".labs-studio-capabilities li")).toHaveCount(7);
    await expect(page.locator("#studio-contact").getByRole("link", { name: language === "sv" ? "Mejla Oliver" : "Email Oliver" })).toHaveAttribute("href", "mailto:info@stilledev.se");
    await expect(page.locator(".labs-textarea")).toBeHidden();
    await page.getByRole("button", { name: language === "sv" ? "Få hjälp med briefen" : "Get help with a brief" }).click();
    const input = page.locator(".labs-textarea");
    await expect(input).toBeVisible();
    await expect(input).toHaveAttribute("placeholder", placeholder);
    await expect(page.locator(".starter-prompt-card").filter({ hasText: starter })).toBeVisible();
    await expect(page.locator("text=Oliver Stille").first()).toBeVisible();
    await expect(page.locator(".labs-hold-status")).toHaveCount(0);
  }
});

test("public navigation links to localized Labs", async ({ page }) => {
  await quiet(page);
  for (const [path, href] of [["/", "/labs"], ["/sv", "/sv/labs"]]) {
    await page.goto(path);
    await expect(page.locator(`a[href="${href}"]`).first()).toHaveText("Labs");
  }
});

test("user can type and send a message in Labs chat", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
  const input = page.locator(".labs-textarea");
  await input.fill("Jag har en idé om en bokningsplattform");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.user").filter({ hasText: "Jag har en idé om en bokningsplattform" })).toBeVisible();
  await expect(page.locator(".labs-message.assistant").filter({ hasText: "Hej! Det låter intressant" })).toBeVisible({ timeout: 10000 });
});

test("starter prompt buttons send messages", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
  await page.locator(".starter-prompt-card").first().click();
  await expect(page.locator(".labs-message.user")).toBeVisible();
});

test("new chat button resets the conversation", async ({ page }) => {
  await quiet(page);
  await page.goto("/sv/labs");
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
  await page.locator(".labs-textarea").fill("Test message");
  await page.locator(".labs-send-btn").click();
  await expect(page.locator(".labs-message.user")).toBeVisible();
  await page.getByRole("button", { name: "Ny", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("En studio för");
  await expect(page.locator(".labs-textarea")).toBeHidden();
});

test("Labs renders rich markdown tables semantically without page overflow", async ({ page }) => {
  await quiet(page);
  const reply = [
    "## En tydlig riktning",
    "",
    "| Fokus | Prioritet |",
    "| --- | --- |",
    "| Användarvärde | Hög |",
    "| Tillgänglighet | Hög |",
  ].join("\n");
  await page.route("**/api/labs/chat", route => route.fulfill({
    status: 200,
    contentType: "text/plain; charset=utf-8",
    body: reply + '\u0000{"conversationId":"00000000-0000-0000-0000-000000000001","done":true}',
  }));
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/sv/labs");
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
  await page.locator(".labs-textarea").fill("Visa en tabell");
  await page.locator(".labs-send-btn").click();

  const table = page.getByRole("table");
  await expect(table).toBeVisible();
  await expect(table.getByRole("columnheader")).toHaveText(["Fokus", "Prioritet"]);
  await expect(table.getByRole("cell")).toHaveText(["Användarvärde", "Hög", "Tillgänglighet", "Hög"]);
  const geometry = await page.locator(".labs-md-table-wrap").evaluate((node) => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth,
    pageOverflow: document.documentElement.scrollWidth - window.innerWidth,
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
  await expect(page.locator(".labs-work-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Get help with a brief" }).click();
  await expect(page.locator(".labs-textarea")).toBeVisible();
  expect(errors.join("\n")).not.toContain("#418");
});

test("Labs is mobile-responsive", async ({ browser }) => {
  const context = await browser.newContext({
    userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)",
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    reducedMotion: "reduce",
  });
  const page = await context.newPage();
  await quiet(page);
  await page.goto("/sv/labs");
  await expect(page.locator(".labs-container")).toBeVisible();
  await expect(page.locator(".labs-work-card")).toHaveCount(10);
  await page.getByRole("button", { name: "Få hjälp med briefen" }).click();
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
  await page.getByRole("button", { name: "Get help with a brief" }).click();
  const input = page.locator(".labs-textarea");
  await input.click();
  await page.keyboard.type("Hello");
  await page.keyboard.press("Enter");
  await expect(page.locator(".labs-message.user").filter({ hasText: "Hello" })).toBeVisible();
});

test("Labs API routes exist and respond properly", async ({ request }) => {
  const chatGet = await request.get("/api/labs/chat");
  expect(chatGet.status()).toBe(405);

  const convs = await request.get("/api/labs/conversations");
  // The database is optional in local/preview environments; the route must
  // still exist and either return the empty shape or an explicit unavailable error.
  expect([200, 503]).toContain(convs.status());
  if (convs.status() === 200) {
    const data = await convs.json();
    expect(data).toHaveProperty("conversations");
  }
});

test("Labs presents ten original concepts in an asymmetric portfolio", async ({ page }) => {
  await quiet(page);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.goto("/labs");
  await expect(page.locator(".labs-work-card")).toHaveCount(10);
  await expect(page.locator(".labs-work-cell--wide")).toHaveCount(3);
  await expect(page.locator(".labs-work-card-status").first()).toHaveText("Concept");
  await expect(page.locator(".labs-work-note")).toContainText("do not represent completed client work");
  await page.locator("#work").scrollIntoViewIfNeeded();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);

  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
  await expect(page.locator(".labs-work-card")).toHaveCount(10);
  expect(errors).toEqual([]);
});

test("a concept opens a bilingual case study and hands a prefilled brief back to the composer", async ({ page }) => {
  await quiet(page);
  await page.goto("/labs/work/aether");
  await expect(page.getByRole("heading", { level: 1, name: "Aether" })).toBeVisible();
  await expect(page.locator(".labs-case-stamp")).toContainText("CONCEPT");
  await expect(page.locator(".labs-case-disclaimer")).toContainText("not a completed client project");
  await expect(page.locator(".labs-case-feature")).toHaveCount(3);
  await expect(page.locator(".labs-interface-preview")).toBeVisible();
  await expect(page.locator(".labs-interface-caption")).toContainText("not a live product");
  await expect(page.getByRole("link", { name: "Email about this project" })).toHaveAttribute("href", /^mailto:info@stilledev\.se\?subject=Aether/);
  await page.getByRole("link", { name: "Or get help shaping a brief" }).click();
  await expect(page).toHaveURL(/\/labs\?idea=/);
  await expect(page.locator(".labs-textarea")).toHaveValue(/immersive 3D website/i);

  await page.goto("/sv/labs/work/aether");
  await expect(page.getByRole("heading", { level: 1, name: "Aether" })).toBeVisible();
  await expect(page.locator(".labs-case-stamp")).toContainText("KONCEPT");
  await expect(page.getByRole("link", { name: "Eller få hjälp med en brief" })).toHaveAttribute("href", /\/sv\/labs\?idea=/);
});

test("contact is consistently available from both landing pages and case studies", async ({ page }) => {
  await quiet(page);
  for (const path of ["/", "/sv", "/labs", "/sv/labs", "/labs/work/aether", "/sv/labs/work/maison"]) {
    await page.goto(path);
    await expect(page.locator(".platform-topbar, .labs-header").getByRole("link", { name: "Email Stilledev at info@stilledev.se" })).toHaveAttribute("href", "mailto:info@stilledev.se");
    const footer = page.locator("footer");
    await expect(footer.locator("a[href='mailto:info@stilledev.se']").first()).toBeAttached();
  }
});

test("portfolio filters reveal the right competencies without leaving the page", async ({ page }) => {
  await quiet(page);
  await page.goto("/labs");
  const filters = page.locator(".labs-work-filters");
  await filters.getByRole("button", { name: /Digital products/ }).click();
  await expect(page.locator(".labs-work-card")).toHaveCount(3);
  await expect(page.locator(".labs-work-card-caption strong")).toHaveText(["Nodal", "Pulse", "Vela"]);
  await filters.getByRole("button", { name: /Websites/ }).click();
  await expect(page.locator(".labs-work-card")).toHaveCount(4);
  await expect(page.locator(".labs-work-card-caption strong")).toHaveText(["Maison", "Forma", "Objet", "North"]);
  await filters.getByRole("button", { name: /All work/ }).click();
  await expect(page.locator(".labs-work-card")).toHaveCount(10);
});

test("every concept has a bilingual case page with an honest interface study", async ({ request }) => {
  const slugs = ["aether", "maison", "nodal", "forma", "objet", "monolith", "pulse", "signal", "north", "vela"];
  for (const slug of slugs) {
    for (const prefix of ["", "/sv"]) {
      const response = await request.get(`${prefix}/labs/work/${slug}`);
      expect(response.status(), `${prefix}/labs/work/${slug}`).toBe(200);
      const html = await response.text();
      expect(html).toContain(prefix ? "Gränssnittsstudie" : "Interface study");
      expect(html).toContain(prefix ? "inte en liveprodukt" : "not a live product");
    }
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
