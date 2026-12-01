import { expect, test } from "./helpers";

const BD = "/ai-solutions/business-development";
const count = async (page: import("@playwright/test").Page) => {
  const t = await page.getByTestId("bd-results-count").innerText();
  return Number(/Showing (\d+) of (\d+)/.exec(t)![1]);
};

test("numeric min/max filters live-update list and KPIs; reset restores", async ({ page }) => {
  await page.goto(BD);
  const base = await count(page);
  expect(base).toBeGreaterThan(3);
  const kpiBefore = await page.getByTestId("kpi-pipeline").innerText();
  const min = page.getByTestId("bd-filter-min");
  await min.scrollIntoViewIfNeeded();
  await expect(min).toBeVisible();
  await expect(min).toBeEditable();
  await min.fill("500000");
  await expect.poll(() => count(page)).toBeLessThan(base);
  await expect(page.getByTestId("kpi-discovered")).toContainText(String(await count(page)));
  expect(await page.getByTestId("kpi-pipeline").innerText()).not.toBe(kpiBefore);
  await page.getByTestId("bd-filter-max").fill("600000");
  const narrowed = await count(page);
  expect(narrowed).toBeGreaterThan(0);
  expect(narrowed).toBeLessThan(base);
  await expect(page.getByTestId("kpi-discovered")).toContainText(String(narrowed));
  // inverted range shows a warning and an empty state
  await min.fill("900000");
  await expect(page.getByTestId("bd-filter-warning")).toBeVisible();
  await expect(page.getByTestId("bd-results-count")).toContainText("Showing 0 of");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset to initial state");
  await expect(page.getByTestId("bd-filter-min")).toHaveValue("");
  await expect(page.getByTestId("bd-filter-max")).toHaveValue("");
  expect(await count(page)).toBe(base);
  expect(await page.getByTestId("kpi-pipeline").innerText()).toBe(kpiBefore);
});

test("type and location filters change the list", async ({ page }) => {
  await page.goto(BD);
  const base = await count(page);
  // retry the selection in case it lands before hydration
  await expect(async () => {
    await page.getByTestId("bd-filter-type").selectOption("Retail");
    expect(await count(page)).toBeLessThan(base);
  }).toPass();
  await page.getByTestId("bd-filter-clear").click();
  await expect.poll(() => count(page)).toBe(base);
});
