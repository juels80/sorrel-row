import { defineConfig, devices } from "@playwright/test";
import { SITE } from "./tests/settings";

export default defineConfig({
  testDir: "tests",
  // The tests share one database and empty it as they go, so they take turns.
  workers: 1,
  timeout: 20_000,
  expect: { timeout: 8_000 },
  forbidOnly: Boolean(process.env.CI),
  reporter: [["list"], ["html", { open: "never" }]],
  use: { ...devices["Desktop Chrome"], baseURL: SITE, trace: "retain-on-failure" },
  // Builds and runs the site with its own database. See tests/start.ts.
  webServer: { command: "npx tsx tests/start.ts", url: SITE, timeout: 180_000, reuseExistingServer: false },
});
