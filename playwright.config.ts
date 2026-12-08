import { defineConfig } from "@playwright/test";

const baseURL = process.env.TEST_BASE_URL || "http://127.0.0.1:3000";
export default defineConfig({
  testDir: "./tests",
  testIgnore: process.env.TEST_WAITLIST_DEV === "1" ? undefined : "**/waitlist-dev.spec.ts",
  timeout: 45_000,
  expect: { timeout: 10_000 },
  fullyParallel: false,
  workers: 1,
  retries: 0,
  reporter: [["list"], ["html", { open: "never" }]],
  outputDir: "test-results",
  use: {
    baseURL,
    storageState: process.env.TEST_STORAGE_STATE,
    viewport: { width: 1440, height: 1000 },
    launchOptions: {
      executablePath: process.env.BROWSER_EXECUTABLE_PATH,
      args: process.env.BROWSER_ARGS_JSON ? JSON.parse(process.env.BROWSER_ARGS_JSON) : undefined,
    },
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  webServer: process.env.TEST_BASE_URL || process.env.TEST_UNIT_ONLY ? undefined : {
    command: "npm run start -- --hostname 0.0.0.0",
    url: baseURL,
    reuseExistingServer: true,
    timeout: 45_000,
  },
});
