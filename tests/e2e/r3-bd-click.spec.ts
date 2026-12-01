import { test, expect } from "./helpers";

const BD = "/ai-solutions/business-development";

test("key BD controls cause a visible change; inert chrome is not clickable", async ({ page }) => {
  await page.goto(BD);
  await expect(page.getByTestId("module-title")).toBeVisible();
  const count = async () => {
    const t = await page.getByTestId("bd-results-count").innerText();
    return Number(/Showing (\d+) of (\d+)/.exec(t)![1]);
  };
  const base = await count();
  expect(base).toBeGreaterThan(3);
  await expect(async () => {
    await page.getByTestId("bd-filter-type").selectOption("Retail");
    expect(await count()).toBeLessThan(base);
  }).toPass();

  const firstRow = page.locator('[data-testid^="opp-row-"]:visible, [data-testid^="opp-card-"]:visible').first();
  await expect(firstRow).toBeVisible();
  await firstRow.locator("button").first().click();
  await expect(page.locator('[aria-pressed="true"]').first()).toBeVisible();

  for (const id of ["avatar", "user-menu"]) {
    const el = page.getByTestId(id);
    if (await el.count()) {
      const tag = await el.evaluate((e) => e.tagName);
      expect(["BUTTON", "A"]).not.toContain(tag);
    }
  }
});
