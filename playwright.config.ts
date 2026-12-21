import { defineConfig, devices } from "@playwright/test";

/** E2E runs against the dev server (dev mocks for votes/brief, never production services). */
export default defineConfig({
  testDir: "tests/e2e",
  timeout: 60_000,
  use: { baseURL: "http://localhost:3100", viewport: { width: 1440, height: 900 } },
  webServer: { command: "npm run dev -- --port 3100", url: "http://localhost:3100", reuseExistingServer: true, timeout: 120_000 },
  // Needs a browser once: `npx playwright install chromium`.
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } }],
});
