import { defineConfig, devices } from "@playwright/test";

/**
 * AssetFlow E2E Test Configuration
 *
 * LOCAL:  npx playwright test --ui          → runs against http://localhost:3000
 * CI:     BASE_URL is set via GitHub Secret → runs against https://assetflow.vercel.app
 */
export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,

  reporter: [["html", { open: "never" }], ["list"]],

  use: {
    // In CI: BASE_URL is injected from GitHub Secrets (the live Vercel URL)
    // Locally: falls back to the Next.js dev server
    baseURL: process.env.BASE_URL ?? "http://localhost:3000",
    screenshot: "only-on-failure",
    trace: "on-first-retry",
    // Give extra time on production (Render cold starts can be slow)
    actionTimeout: process.env.CI ? 20_000 : 10_000,
    navigationTimeout: process.env.CI ? 30_000 : 15_000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
    {
      name: "firefox",
      use: { ...devices["Desktop Firefox"] },
    },
    {
      name: "webkit",
      use: { ...devices["Desktop Safari"] },
    },
  ],
});

