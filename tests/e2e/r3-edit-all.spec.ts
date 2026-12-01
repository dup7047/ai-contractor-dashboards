import { test, expect } from "./helpers";

test("Estimation cost and markup steppers live-update totals; Reset restores", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  const bid = page.getByTestId("est-bid");
  const cost = page.getByTestId("est-total-cost");
  const beforeBid = await bid.innerText();
  const beforeCost = await cost.innerText();
  await page.getByTestId("est-summary-materials-inc").click();
  await expect(cost).not.toHaveText(beforeCost);
  await expect(bid).not.toHaveText(beforeBid);
  await page.getByTestId("est-summary-markup-inc").click();
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(bid).toHaveText(beforeBid);
  await expect(cost).toHaveText(beforeCost);
});

test("PM progress stepper changes the displayed percent", async ({ page }) => {
  await page.goto("/ai-solutions/project-management");
  const overall = page.getByTestId("pm-progress-overall");
  await expect(overall).toBeVisible();
  const before = await overall.innerText();
  const inputs = page.locator('[data-testid^="pm-progress-input-"]');
  const n = await inputs.count();
  let clicked = false;
  for (let i = 0; i < n; i++) {
    if (Number(await inputs.nth(i).inputValue()) < 100) {
      await page.locator('[data-testid^="pm-progress-inc-"]').nth(i).click();
      clicked = true;
      break;
    }
  }
  expect(clicked, "at least one in-progress line to increment").toBe(true);
  await expect(overall).not.toHaveText(before);
});

test("BD numeric filter edits the list; Reset restores", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  const textOf = async () => page.getByTestId("bd-results-count").innerText();
  const base = await textOf();
  await expect(async () => {
    await page.getByTestId("bd-filter-min").fill("500000");
    expect(await textOf()).not.toBe(base);
  }).toPass();
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(page.getByTestId("bd-results-count")).toHaveText(base);
});

test("Doc & Risk notice-day stepper changes the due date; Reset restores", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  const analyze = page.getByRole("button", { name: /Analyze/i });
  if (await analyze.count()) await analyze.first().click();
  const input = page.getByTestId("notice-days-input");
  await expect(input).toBeVisible();
  const before = await input.inputValue();
  const dueBefore = await page.getByTestId("notice-deadline").innerText();
  await page.getByTestId("notice-days-inc").click();
  await expect(input).not.toHaveValue(before);
  await expect(page.getByTestId("notice-deadline")).not.toHaveText(dueBefore);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(input).toHaveValue(before);
});

test("ROI steppers and Calculate update results", async ({ page }) => {
  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  const hours = page.getByTestId("roi-hours-year");
  await expect(hours).toBeVisible();
  const before = await hours.innerText();
  const inc = page.locator('[data-testid$="-inc"]').first();
  await inc.click();
  await page.getByTestId("primary-action").click();
  await expect(hours).not.toHaveText(before);
});
