import { test, expect } from "./helpers";

const money = (s: string) => Number(s.replace(/[^0-9.-]/g, ""));

test("Documents: viewer tabs follow click, one current, target visible", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  const nav = page.getByRole("navigation", { name: "Document sections" });
  const tabs = nav.getByRole("button");
  const n = await tabs.count();
  expect(n).toBeGreaterThanOrEqual(4);
  for (let i = 0; i < n; i++) {
    const t = tabs.nth(i);
    await t.click();
    await expect(t).toHaveAttribute("aria-current", "true");
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
  }
  for (const id of ["doc-pane", "doc-analysis", "doc-review", "doc-qa"]) {
    await page.getByTestId(`doc-tab-${id}`).click();
    await expect(page.getByTestId(`doc-tab-${id}`)).toHaveAttribute("aria-current", "true");
    await expect(nav.locator("[aria-current]")).toHaveCount(1);
    await expect(page.locator(`#${id}`)).toBeVisible();
  }
});

test("Estimation: Premium/Luxury selected style and numbers change", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const cost = () => page.getByTestId("est-total-cost").innerText().then(money);
  const std = await cost();
  await expect(page.getByTestId("est-finish-standard")).toBeChecked();
  await page.getByTestId("est-finish-premium").click({ force: true });
  await expect(page.getByTestId("est-finish-premium")).toBeChecked();
  await expect(page.getByTestId("est-finish-premium").locator("+ span")).toHaveAttribute("data-selected", "true");
  await expect(page.getByTestId("est-finish-standard").locator("+ span")).not.toHaveAttribute("data-selected", "true");
  await expect.poll(cost).toBeGreaterThan(std);
  const prem = await cost();
  await page.getByTestId("est-finish-luxury").click({ force: true });
  await expect(page.getByTestId("est-finish-luxury")).toBeChecked();
  await expect(page.getByTestId("est-finish-luxury").locator("+ span")).toHaveClass(/bg-teal-700/);
  await expect.poll(cost).toBeGreaterThan(prem);
});
