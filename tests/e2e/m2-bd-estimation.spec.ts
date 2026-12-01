import { test, expect } from "@playwright/test";

const BD = "/ai-solutions/business-development";
const EST = "/ai-solutions/estimation";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => localStorage.clear());
});

test("BD: sample search, detail, outreach, approve", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  await page.goto(BD);
  await expect(page.getByTestId("kpi-qualified")).toContainText("7");
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$12.4M");
  await page.getByTestId("bd-sample-query").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("8");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$4.5M");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("Manhattan");
  await page.getByTestId("bd-filter-clear").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("outreach-draft")).toContainText("Midtown office fit-out");
  await page.getByTestId("outreach-approve").click();
  await expect(page.getByTestId("outreach-status")).toContainText("not sent");
  await page.getByTestId("opp-approve").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Approved for pursuit (demo)");
  await expect(page.getByTestId("bd-stage-approval")).toHaveAttribute("aria-current", "step");
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("kpi-qualified")).toContainText("6");
  if (info.project.name === "mobile") {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});

test("Estimation: defaults, edits, quotes, proposal, extraction", async ({ page }, info) => {
  const errors: string[] = [];
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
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
  if (info.project.name === "mobile") {
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
  }
  expect(errors).toEqual([]);
});
