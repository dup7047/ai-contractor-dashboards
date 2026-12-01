// Post-deploy core flow for this project (read + client-side write + persistence), run by scripts/smoke.sh.
// Read-only for the server: the app is static, the "write" lives in this browser's localStorage only.
import { test, expect } from "@playwright/test";

const base = (process.env.SMOKE_URL ?? "").replace(/\/$/, "");
const url = (path: string) => `${base}${path}`;

test("core flow: ROI edit recalculates and survives reload", async ({ page }) => {
  await page.goto(url("/roi-calculator/"));
  const staff = page.getByTestId("roi-staff");
  await expect(staff).toBeVisible();
  const before = Number(await staff.inputValue());
  const next = String(before + 1);
  await staff.fill(next);
  await page.getByRole("button", { name: /calculate roi/i }).first().click();
  await expect(page.getByTestId("roi-annual-value")).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("roi-staff")).toHaveValue(next);
  await page.getByTestId("roi-reset").click();
});

test("core flow: hub shows the active project", async ({ page }) => {
  await page.goto(url("/ai-solutions/"));
  await expect(page.getByTestId("hub-active-project")).toContainText(/AT-\d+/);
});
