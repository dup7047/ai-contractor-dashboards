import { test, expect, type Page } from "@playwright/test";

const ROUTES: [string, string][] = [
  ["home", "/"],
  ["business-development", "/ai-solutions/business-development"],
  ["estimation", "/ai-solutions/estimation"],
  ["project-management", "/ai-solutions/project-management"],
  ["document-intelligence", "/ai-solutions/document-intelligence"],
  ["executive-assistant", "/ai-solutions/executive-assistant"],
  ["roi-calculator", "/roi-calculator"],
  ["status", "/status"],
];

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("acd-test-init")) {
      localStorage.clear();
      sessionStorage.setItem("acd-test-init", "1");
    }
  });
});

async function settle(page: Page) {
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(400);
}

for (const [name, path] of ROUTES) {
  test(`route ${name}`, async ({ page }) => {
    await page.goto(path);
    await settle(page);
    await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
  });
}

const STATES: [string, string, (p: Page) => Promise<void>][] = [
  ["business-development-outreach", "/ai-solutions/business-development", async (p) => { await p.getByTestId("primary-action").click(); await p.getByTestId("outreach-draft").waitFor(); }],
  ["estimation-proposal", "/ai-solutions/estimation", async (p) => { await p.getByTestId("primary-action").click(); await p.getByTestId("proposal-preview").waitFor(); }],
  ["project-management-report", "/ai-solutions/project-management", async (p) => { await p.getByTestId("primary-action").click(); await p.getByTestId("report-field-workforce").waitFor(); }],
  ["document-intelligence-analysis", "/ai-solutions/document-intelligence", async (p) => { await p.getByTestId("primary-action").click(); await p.getByTestId("finding-F-LD").waitFor(); }],
  ["executive-assistant-call", "/ai-solutions/executive-assistant", async (p) => { await p.getByTestId("primary-action").click(); for (let i = 0; i < 7; i++) await p.getByTestId("call-option-1").click(); await p.getByTestId("call-status").getByText(/L-105/).waitFor(); }],
];

for (const [name, path, act] of STATES) {
  test(`state ${name}`, async ({ page }) => {
    await page.goto(path);
    await act(page);
    await settle(page);
    await expect(page).toHaveScreenshot(`state-${name}.png`, { fullPage: true });
  });
}
