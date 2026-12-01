import { defineConfig } from "@playwright/test";

// Post-deploy smoke only: no webServer, runs against SMOKE_URL (set by scripts/smoke.sh).
export default defineConfig({
  testDir: "tests/smoke",
  timeout: 60_000,
  retries: 1,
  reporter: "line",
  use: { headless: true, browserName: "chromium", viewport: { width: 1440, height: 900 } },
});
