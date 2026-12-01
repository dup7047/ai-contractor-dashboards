import { readFile } from "node:fs/promises";
import type { Page } from "@playwright/test";
import { test, expect } from "./helpers";

const EST = "/ai-solutions/estimation";
const LINES = ["materials", "labor", "subcontractors", "other"] as const;
const money = (s: string) => Number(s.replace(/[^0-9.-]/g, ""));
const lineValues = async (page: Page) => {
  const out: number[] = [];
  for (const l of LINES) out.push(Number(await page.getByTestId(`est-line-${l}`).inputValue()));
  return out;
};

async function expectLines(page: Page, vals: [number, number, number, number]) {
  for (const [i, l] of LINES.entries()) await expect(page.getByTestId(`est-line-${l}`)).toHaveValue(String(vals[i]));
}

test("Estimation: workspace summary rows and early primary button", async ({ page }) => {
  await page.goto(EST);
  const ws = page.getByTestId("panel-workspace");
  await expect(page.getByTestId("est-summary-materials")).toContainText("Materials");
  await expect(page.getByTestId("est-summary-materials")).toContainText("$175,000");
  await expect(page.getByTestId("est-summary-labor")).toContainText("$200,000");
  await expect(page.getByTestId("est-summary-subcontractors")).toContainText("$100,000");
  await expect(page.getByTestId("est-summary-other")).toContainText("$25,000");
  await expect(ws.getByTestId("est-summary-rows")).toBeVisible();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  await page.getByTestId("est-sqft").fill("3000");
  await expect(page.getByTestId("est-summary-materials")).toContainText("$105,000");
  const b = await page.getByTestId("primary-action").boundingBox();
  const t = await page.getByTestId("est-total-cost").boundingBox();
  expect(b!.y).toBeLessThan(t!.y);
});

test("Estimation: defaults and illustrative-rates label", async ({ page }) => {
  await page.goto(EST);
  await expect(page.getByTestId("kpi-cost")).toContainText("$500,000");
  await expect(page.getByTestId("kpi-markup")).toContainText("15%");
  await expect(page.getByTestId("kpi-bid")).toContainText("$575,000");
  await expect(page.getByTestId("est-rates-note")).toContainText("Illustrative rates, not a quote");
  await expectLines(page, [175000, 200000, 100000, 25000]);
  await expect(page.getByTestId("est-profit")).toContainText("$75,000");
  await expect(page.getByTestId("est-margin")).toContainText("13.0%");
  await expect(page.getByTestId("est-chart")).toBeVisible();
  await expect(page.getByTestId("est-chart")).toContainText("Direct cost (excl. Other)");
  await expect(page.getByTestId("est-chart")).toContainText("Other + profit");
  await expect(page.getByTestId("est-chart")).toContainText("Total cost");
  await expect(page.getByTestId("est-chart")).toContainText("$500,000");
  await expect(page.getByTestId("est-chart")).not.toContainText("Total Cost: $475,000");
  await expect(page.getByTestId("est-finish-standard")).toBeChecked();
});

test("Estimation: square footage drives every line (3,000 sf reference)", async ({ page }) => {
  await page.goto(EST);
  await page.getByTestId("est-sqft").fill("3000");
  await expectLines(page, [105000, 120000, 60000, 15000]);
  await expect(page.getByTestId("est-total-cost")).toContainText("$300,000");
  await expect(page.getByTestId("kpi-cost")).toContainText("$300,000");
  await expect(page.getByTestId("est-bid")).toContainText("$345,000");
  await expect(page.getByTestId("kpi-bid")).toContainText("$345,000");
  await expect(page.getByTestId("est-profit")).toContainText("$45,000");
  await expect(page.getByTestId("est-margin")).toContainText("13.0%");
  // out-of-range input is flagged and does not change the estimate
  await page.getByTestId("est-sqft").fill("100");
  await expect(page.getByText("Enter a value from 500 to 50000.")).toBeVisible();
  await expect(page.getByTestId("est-bid")).toContainText("$345,000");
  await page.getByTestId("est-sqft").fill("10000");
  await expect(page.getByTestId("est-total-cost")).toContainText("$1,000,000");
  await expect(page.getByTestId("est-bid")).toContainText("$1,150,000");
});

test("Estimation: finish Premium and Luxury", async ({ page }) => {
  await page.goto(EST);
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("est-finish-premium").check({ force: true });
  await expectLines(page, [147000, 138000, 75000, 18000]);
  await expect(page.getByTestId("est-total-cost")).toContainText("$378,000");
  await expect(page.getByTestId("est-bid")).toContainText("$434,700");
  await expect(page.getByTestId("est-profit")).toContainText("$56,700");
  await expect(page.getByTestId("est-rates-note")).toContainText("Illustrative rates");
  await page.getByTestId("est-finish-luxury").check({ force: true });
  await expectLines(page, [210000, 168000, 96000, 21000]);
  await expect(page.getByTestId("est-total-cost")).toContainText("$495,000");
  await expect(page.getByTestId("est-bid")).toContainText("$569,250");
  await page.getByTestId("est-finish-standard").check({ force: true });
  await expect(page.getByTestId("est-total-cost")).toContainText("$300,000");
});

test("Estimation: markup slider and number field; margin differs from markup", async ({ page }) => {
  await page.goto(EST);
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("est-markup-slider").fill("25");
  await expect(page.getByTestId("est-markup")).toHaveValue("25");
  await expect(page.getByTestId("kpi-markup")).toContainText("25%");
  await expect(page.getByTestId("est-bid")).toContainText("$375,000");
  await expect(page.getByTestId("kpi-bid")).toContainText("$375,000");
  await expect(page.getByTestId("est-profit")).toContainText("$75,000");
  await expect(page.getByTestId("est-margin")).toContainText("20.0%");
  await expect(page.getByText("25% markup on cost = 20.0% margin on bid price")).toBeVisible();
  await page.getByTestId("est-markup").fill("0");
  await expect(page.getByTestId("est-bid")).toContainText("$300,000");
  await expect(page.getByTestId("est-margin")).toContainText("0.0%");
  await page.getByTestId("est-markup").fill("40");
  await expect(page.getByTestId("est-bid")).toContainText("$420,000");
  await expect(page.getByTestId("est-margin")).toContainText("28.6%");
  // markup (40%) and margin (28.6%) are shown as different numbers
  await expect(page.getByTestId("kpi-markup")).toContainText("40%");
  await expect(page.getByTestId("kpi-markup")).not.toContainText("28.6");
  await expect(page.getByTestId("panel-findings")).toContainText("Margin on bid: 28.6% at 40% markup");
});

test("Estimation: editing a cost line reconciles totals", async ({ page }) => {
  await page.goto(EST);
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("est-line-materials").fill("120000");
  await page.getByTestId("est-line-labor").fill("100000");
  const vals = await lineValues(page);
  expect(vals).toEqual([120000, 100000, 60000, 15000]);
  const cost = vals.reduce((a, b) => a + b, 0);
  expect(cost).toBe(295000);
  expect(money(await page.getByTestId("est-total-cost").innerText())).toBe(cost);
  expect(money(await page.getByTestId("kpi-cost").innerText())).toBe(cost);
  const bid = Math.round(cost * 1.15);
  expect(money(await page.getByTestId("est-bid").innerText())).toBe(bid);
  expect(money(await page.getByTestId("est-profit").innerText())).toBe(bid - cost);
  await expect(page.getByTestId("est-margin")).toContainText(`${(((bid - cost) / bid) * 100).toFixed(1)}%`);
  await expect(page.getByText("Edited")).toHaveCount(2);
  // changing markup keeps overrides and still reconciles
  await page.getByTestId("est-markup").fill("20");
  expect(money(await page.getByTestId("est-bid").innerText())).toBe(Math.round(cost * 1.2));
  expect(await lineValues(page)).toEqual([120000, 100000, 60000, 15000]);
  // reset one line
  await page.getByTestId("est-line-reset-labor").click();
  await expect(page.getByTestId("est-line-labor")).toHaveValue("120000");
  await expect(page.getByTestId("est-total-cost")).toContainText("$315,000");
  await expect(page.getByText("Edited")).toHaveCount(1);
  // changing scope clears overrides and says so
  await page.getByTestId("est-finish-premium").check({ force: true });
  await expect(page.getByText("Scope changed: lines recalculated")).toBeVisible();
  await expect(page.getByText("Edited")).toHaveCount(0);
  await expectLines(page, [147000, 138000, 75000, 18000]);
});

test("Estimation: quote comparison, recommendation and selection", async ({ page }) => {
  await page.goto(EST);
  await expect(page.getByTestId("quote-recommendation")).toContainText("Supplier C: $17,100 / 3 days");
  await expect(page.getByTestId("quote-recommendation")).toContainText("verify equivalent scope");
  await expect(page.getByTestId("panel-findings")).toContainText("Supplier C: $17,100 / 3 days");
  const rows = page.locator('[data-testid^="quote-row-"]');
  await expect(rows).toHaveCount(3);
  // ranked by normalized price: C 17,100 < B 17,650 < A 18,450
  expect(await rows.evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")))).toEqual(["quote-row-C", "quote-row-B", "quote-row-A"]);
  await expect(page.getByTestId("quote-row-B")).toContainText("Eastside Building Materials");
  await expect(page.getByTestId("quote-row-B")).toContainText("$16,200");
  await expect(page.getByTestId("quote-row-B")).toContainText("$17,650");
  await expect(page.getByTestId("quote-row-B")).toContainText("Scope mismatch");
  await expect(page.getByTestId("quote-row-A")).toContainText("$18,450");
  await expect(page.getByTestId("quote-row-A")).toContainText("5 days");
  await expect(page.getByTestId("quote-row-C")).toContainText("3 days");
  await page.getByTestId("quote-select-A").click();
  await expect(page.getByTestId("quote-select-A")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByTestId("quote-select-C")).toHaveAttribute("aria-pressed", "false");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toContainText("Harbor Gypsum Supply");
  await page.getByTestId("quote-select-C").click();
  await expect(page.getByTestId("proposal-preview")).toContainText("Metro Wallboard Co.");
  await page.reload();
  await expect(page.getByTestId("quote-select-C")).toHaveAttribute("aria-pressed", "true");
});

test("Estimation: proposal preview, download content, approval", async ({ page }) => {
  await page.goto(EST);
  await page.getByTestId("est-sqft").fill("3000");
  await page.getByTestId("est-project-type").selectOption("Retail fit-out");
  await page.getByTestId("quote-select-C").click();
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();
  const prev = page.getByTestId("proposal-preview");
  await expect(prev).toContainText("Harborview Office Partners");
  await expect(prev).toContainText("AT-001");
  await expect(prev).toContainText("Retail fit-out of approximately 3,000 sq. ft.");
  await expect(prev).toContainText("Bid price: $345,000");
  await expect(prev).toContainText("$105,000");
  await expect(prev).toContainText("Illustrative rates, not a quote");
  await expect(prev).toContainText("DRAFT: requires approval");
  const dlp = page.waitForEvent("download");
  await page.getByTestId("proposal-download").click();
  const dl = await dlp;
  expect(dl.suggestedFilename()).toBe("atlas-AT-001-proposal-draft.txt");
  const text = await readFile((await dl.path())!, "utf8");
  expect(text).toContain("BID PRICE: $345,000");
  expect(text).toContain("Total cost: $300,000");
  expect(text).toContain("Retail fit-out of approximately 3,000 sq. ft.");
  expect(text).toContain("Metro Wallboard Co.");
  expect(text).toContain("DRAFT: requires approval");
  await expect(page.getByTestId("proposal-status")).toContainText("DRAFT: requires approval");
  await page.getByTestId("proposal-approve").click();
  await expect(page.getByTestId("proposal-status")).toContainText("Approved for AT-001 (demo, not sent)");
  await expect(page.getByTestId("proposal-approve")).toBeDisabled();
  // regenerating after approval keeps it approved; preview tracks later estimate edits
  await page.getByTestId("est-markup").fill("20");
  await expect(page.getByTestId("proposal-preview")).toContainText("Bid price: $360,000");
});

test("Estimation: scope extraction fills fields and applies", async ({ page }) => {
  await page.goto(EST);
  await expect(page.getByTestId("scope-extract")).toBeDisabled();
  await page.getByTestId("scope-sample-load").click();
  await expect(page.getByLabel("Scope of work text")).toHaveValue(/5,000 sq\. ft\./);
  await page.getByTestId("scope-extract").click();
  const ex = page.getByTestId("scope-extracted");
  await expect(ex).toContainText("5,000 sq. ft.");
  await expect(ex).toContainText("Commercial office renovation");
  await expect(ex).toContainText("Standard");
  // custom text with different values, then apply
  await page.getByLabel("Scope of work text").fill("Upscale retail showroom, approx 2,400 sq ft, premium finishes.");
  await expect(page.getByTestId("scope-extracted")).toHaveCount(0);
  await page.getByTestId("scope-extract").click();
  await expect(ex).toContainText("2,400 sq. ft.");
  await expect(ex).toContainText("Retail fit-out");
  await expect(ex).toContainText("Premium");
  await page.getByTestId("scope-apply").click();
  await expect(page.getByText("Applied to estimate")).toBeVisible();
  await expect(page.getByTestId("est-sqft")).toHaveValue("2400");
  await expect(page.getByTestId("est-finish-premium")).toBeChecked();
  await expect(page.getByTestId("est-project-type")).toHaveValue("Retail fit-out");
  await expect(page.getByTestId("est-line-materials")).toHaveValue(String(2400 * 49));
  // unparseable text shows Unknown
  await page.getByLabel("Scope of work text").fill("Please call me back about the thing.");
  await page.getByTestId("scope-extract").click();
  await expect(ex).toContainText("Unknown");
});
