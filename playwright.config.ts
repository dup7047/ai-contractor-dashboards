import { defineConfig } from "@playwright/test";

const baseURL = process.env.PW_BASE_URL ?? "http://localhost:3100";
const isStatic = process.env.PW_STATIC === "1";

export default defineConfig({
  testDir: "tests",
  testIgnore: ["unit/**", "visual/**"],
  workers: 4,
  timeout: 60_000,
  expect: { timeout: 7_000 },
  reporter: [["list"], ["json", { outputFile: "reports/playwright-results.json" }]],
  use: { baseURL, headless: true, browserName: "chromium" },
  // Assumes `npm run build` was run first.
  webServer: {
    command: isStatic ? "node scripts/serve-pages.mjs" : "npm run start -- -p 3100",
    url: isStatic ? `${baseURL}${process.env.PW_BASE_PATH ?? ""}/` : baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 900 } } },
    {
      name: "mobile",
      use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 },
    },
  ],
});
