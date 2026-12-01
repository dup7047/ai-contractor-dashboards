import { test, expect } from "./helpers";

const EST = "/ai-solutions/estimation";

test("Estimation: defaults, edits, quotes, proposal, extraction", async ({ page }) => {
  await page.goto(EST);
  await expect(page.getByTestId("kpi-cost")).toContainText("$500,000");
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
  await expect(page.getByTestId("est-margin")).toContainText("13.0%");
  await page.getByTestId("est-line-materials").fill("180000");
  await expect(page.getByTestId("est-total-cost")).toContainText("$505,000");
  await page.getByTestId("est-line-reset-materials").click();
  await expect(page.getByTestId("est-total-cost")).toContainText("$500,000");
  await page.getByTestId("est-sqft").fill("3000");
  await expect(page.getByTestId("kpi-bid")).toContainText("$345,000");
  await page.getByTestId("est-finish-premium").check({ force: true });
  await expect(page.getByTestId("est-line-materials")).toHaveValue("147000");
  await expect(page.getByTestId("quote-recommendation")).toContainText("Supplier C: $17,100 / 3 days");
  await page.getByTestId("quote-select-C").click();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toContainText("DRAFT: requires approval");
  const dl = page.waitForEvent("download");
  await page.getByTestId("proposal-download").click();
  expect((await dl).suggestedFilename()).toBe("atlas-AT-001-proposal-draft.txt");
  await page.getByTestId("proposal-approve").click();
  await expect(page.getByTestId("proposal-status")).toContainText("demo, not sent");
  await page.getByTestId("scope-sample-load").click();
  await page.getByTestId("scope-extract").click();
  await expect(page.getByTestId("scope-extracted")).toContainText("5,000");
  await page.getByTestId("scope-apply").click();
  await expect(page.getByTestId("est-sqft")).toHaveValue("5000");
});
