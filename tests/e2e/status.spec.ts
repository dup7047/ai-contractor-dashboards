import { test, expect } from "./helpers";

test("status matrix rows, statuses, legend", async ({ page }) => {
  await page.goto("/status");
  const t = page.getByTestId("status-table");
  await expect(t.locator("thead th")).toHaveText(["Feature", "Module", "Status", "How it works"]);
  expect(await t.locator("tbody tr").count()).toBeGreaterThanOrEqual(15);
  await expect(page.getByTestId("status-row-llm")).toContainText("Future");
  await expect(page.getByTestId("status-row-opp-filters")).toContainText("Live");
  await expect(page.getByTestId("status-row-receptionist")).toContainText("Simulated");
  await expect(page.getByTestId("status-row-pdf-upload")).toContainText("Future");
  await expect(page.getByTestId("status-row-rfi")).toContainText("Simulated");
  await expect(page.getByText(/deterministic rules or a script/i)).toBeVisible();
});
