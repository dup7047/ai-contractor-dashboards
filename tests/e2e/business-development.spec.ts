import type { Page, TestInfo } from "@playwright/test";
import { test, expect } from "./helpers";
import { opportunities } from "../../src/data/opportunities";
import { EMPTY_FILTERS, filterOpportunities, parseOpportunityQuery, rankOpportunities, summarizeOpportunities } from "../../src/lib/opportunities";
import { formatCompactCurrency, formatCurrency } from "../../src/lib/format";

const BD = "/ai-solutions/business-development";
const byId = (id: string) => opportunities.find((o) => o.id === id)!;

/** Desktop shows a table (opp-row-*), mobile shows cards (opp-card-*). */
const prefix = (info: TestInfo) => (info.project.name === "mobile" ? "opp-card-" : "opp-row-");
const rowIds = async (page: Page, info: TestInfo) =>
  (await page.locator(`[data-testid^="${prefix(info)}"]`).evaluateAll((els) => els.map((e) => e.getAttribute("data-testid")!))).map((t) => t.slice(prefix(info).length));
const selectOpp = (page: Page, info: TestInfo, id: string) => page.getByTestId(`${prefix(info)}${id}`).getByRole("button").first().click();

async function expectResults(page: Page, info: TestInfo, expected: typeof opportunities) {
  const s = summarizeOpportunities(expected, {});
  await expect(page.getByTestId("kpi-discovered")).toContainText(String(s.discovered));
  await expect(page.getByTestId("kpi-qualified")).toContainText(String(s.qualified));
  await expect(page.getByTestId("kpi-pipeline")).toContainText(formatCompactCurrency(s.pipeline));
  await expect(page.getByTestId("bd-results-count")).toContainText(`Showing ${expected.length} of 28`);
  expect(await rowIds(page, info)).toEqual(rankOpportunities(expected).map((o) => o.id));
}

test("BD: defaults and sample search", async ({ page }, info) => {
  await page.goto(BD, { waitUntil: "networkidle" });
  await expect(page.getByTestId("kpi-qualified")).toContainText("7");
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$12.4M");
  await expect(page.getByTestId("opp-detail")).toContainText("Midtown office fit-out");
  // Retry the click until hydration has attached the handler (an early click is a no-op).
  await expect(async () => {
    await page.getByTestId("bd-sample-query").click();
    await expect(page.getByTestId("bd-filter-location")).toHaveValue("Manhattan", { timeout: 1500 });
  }).toPass({ timeout: 15000 });
  await expect(page.getByTestId("kpi-discovered")).toContainText("8");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$4.5M");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("Manhattan");
  await expect(page.getByTestId("bd-filter-type")).toHaveValue("commercial");
  await expect(page.getByTestId("bd-filter-min")).toHaveValue("250000");
  await expect(page.getByTestId("bd-filter-max")).toHaveValue("5000000");
  await expect(page.getByTestId("bd-query-input")).toHaveValue(/commercial renovations in Manhattan/);
  expect((await rowIds(page, info)).length).toBe(8);
  await page.getByTestId("bd-filter-clear").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("");
  await expect(page.getByTestId("bd-filter-min")).toHaveValue("");
  await expect(page.getByTestId("bd-query-input")).toHaveValue("");
});

test("BD: free-text query fills filters and changes rows/KPIs", async ({ page }, info) => {
  await page.goto(BD, { waitUntil: "networkidle" });
  const q = "Residential renovations in Brooklyn over $400k";
  await page.getByTestId("bd-query-input").fill(q);
  await page.getByTestId("bd-query-submit").click();
  const p = parseOpportunityQuery(q);
  expect(p.type).toBe("residential");
  expect(p.location).toBe("Brooklyn");
  expect(p.min).toBe(400000);
  await expect(page.getByTestId("bd-filter-type")).toHaveValue("residential");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("Brooklyn");
  await expect(page.getByTestId("bd-filter-min")).toHaveValue("400000");
  const expected = filterOpportunities(opportunities, { type: p.type, location: p.location, min: p.min, max: p.max, keywords: p.keywords });
  expect(expected.length).toBeGreaterThan(0);
  expect(expected.length).toBeLessThan(28);
  await expectResults(page, info, expected);
  // a query with no matches shows the empty state
  await page.getByTestId("bd-query-input").fill("Industrial in Manhattan over $9M");
  await page.getByTestId("bd-query-submit").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("0");
  await expect(page.getByText("No opportunities match these filters")).toBeVisible();
  await page.getByTestId("bd-filter-clear").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
});

test("BD: each structured filter changes rows and KPIs, ranked by fit", async ({ page }, info) => {
  await page.goto(BD, { waitUntil: "networkidle" });
  await expectResults(page, info, opportunities);

  // Type
  await page.getByTestId("bd-filter-type").selectOption("residential");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, type: "residential" }));
  await page.getByTestId("bd-filter-type").selectOption("Healthcare");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, type: "Healthcare" }));
  await page.getByTestId("bd-filter-type").selectOption("commercial");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, type: "commercial" }));
  await page.getByTestId("bd-filter-type").selectOption("");

  // Location
  await page.getByTestId("bd-filter-location").selectOption("Brooklyn");
  const brooklyn = filterOpportunities(opportunities, { ...EMPTY_FILTERS, location: "Brooklyn" });
  await expectResults(page, info, brooklyn);
  expect((await rowIds(page, info))[0]).toBe("OPP-002"); // top Brooklyn fit (91)
  await page.getByTestId("bd-filter-location").selectOption("");

  // Value range: min, max, both
  await page.getByTestId("bd-filter-min").fill("1000000");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, min: 1_000_000 }));
  await page.getByTestId("bd-filter-min").fill("");
  await page.getByTestId("bd-filter-max").fill("200000");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, max: 200_000 }));
  await page.getByTestId("bd-filter-min").fill("250000");
  await page.getByTestId("bd-filter-max").fill("600000");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, min: 250_000, max: 600_000 }));

  // Combined with type and location, then Clear
  await page.getByTestId("bd-filter-type").selectOption("commercial");
  await page.getByTestId("bd-filter-location").selectOption("Manhattan");
  await expectResults(page, info, filterOpportunities(opportunities, { ...EMPTY_FILTERS, type: "commercial", location: "Manhattan", min: 250_000, max: 600_000 }));
  await page.getByTestId("bd-filter-clear").click();
  await expectResults(page, info, opportunities);
  // ranking order across all 28: fit descending
  const fits = (await rowIds(page, info)).map((id) => byId(id).fitScore);
  expect(fits).toEqual([...fits].sort((a, b) => b - a));
  expect((await rowIds(page, info))[0]).toBe("OPP-001");
});

test("BD: min-fit threshold drives the qualified KPI", async ({ page }) => {
  // The UI has no min-fit control; "qualified" is the fit >= 85 threshold. Narrow filters so only sub-85 rows remain.
  await page.goto(BD, { waitUntil: "networkidle" });
  const low = filterOpportunities(opportunities, { ...EMPTY_FILTERS, max: 300_000 });
  expect(low.every((o) => o.fitScore < 85)).toBe(true);
  await page.getByTestId("bd-filter-max").fill("300000");
  await expect(page.getByTestId("kpi-qualified")).toContainText("0");
  await page.getByTestId("bd-filter-max").fill("");
  await page.getByTestId("bd-filter-min").fill("1100000");
  await expect(page.getByTestId("kpi-qualified")).toContainText(String(summarizeOpportunities(filterOpportunities(opportunities, { ...EMPTY_FILTERS, min: 1_100_000 }), {}).qualified));
});

test("BD: non-default opportunity detail, outreach for that project, reject flow", async ({ page }, info) => {
  await page.goto(BD, { waitUntil: "networkidle" });
  const o = byId("OPP-003");
  await selectOpp(page, info, "OPP-003");
  const detail = page.getByTestId("opp-detail");
  await expect(detail).toContainText("Queens hotel renovation");
  await expect(detail).toContainText(formatCurrency(o.value));
  await expect(page.getByTestId("opp-customer")).toContainText(o.customer.org);
  await expect(page.getByTestId("opp-customer")).toContainText(o.customer.contact);
  await expect(page.getByTestId("opp-customer")).toContainText(/@example\.com/);
  await expect(page.getByTestId("opp-customer")).toContainText(/555-01\d\d/);
  await expect(page.getByTestId("opp-deadline")).toContainText("January 12, 2027");
  await expect(page.getByTestId("opp-deadline")).toContainText("42 days remaining");
  await expect(page.getByTestId("opp-fit-score")).toContainText("88%");
  for (const r of o.rationale) await expect(page.getByTestId("opp-fit-rationale")).toContainText(r);
  await expect(page.getByTestId("opp-recommendation")).toContainText("Bid");
  await expect(page.getByTestId("bd-stage-qualification")).toHaveAttribute("aria-current", "step");
  await expect(page.getByTestId("panel-findings")).toContainText("Queens hotel renovation");

  // a low-fit opportunity gets a different verdict and fit
  await selectOpp(page, info, "OPP-028");
  await expect(page.getByTestId("opp-fit-score")).toContainText("41%");
  await expect(page.getByTestId("opp-recommendation")).toContainText("No-bid");
  await expect(page.getByTestId("opp-recommendation")).toContainText("Fit is below 70%");
  await selectOpp(page, info, "OPP-016");
  await expect(page.getByTestId("opp-recommendation")).toContainText("Review");

  // outreach references THAT project
  await selectOpp(page, info, "OPP-003");
  await page.getByTestId("primary-action").click();
  const draft = page.getByTestId("outreach-draft");
  await expect(draft).toContainText("Queens hotel renovation");
  await expect(draft).not.toContainText("Midtown office fit-out");
  await expect(draft).toContainText(o.customer.email);
  await expect(draft).toContainText(formatCurrency(o.value));
  await expect(draft).toContainText("January 12, 2027");
  await expect(draft).toContainText("Hello Priya");
  await expect(page.getByTestId("outreach-status")).toContainText("not sent");
  await page.getByTestId("outreach-approve").click();
  await expect(page.getByTestId("outreach-status")).toContainText("Approved (demo, not sent)");
  await expect(page.getByTestId("outreach-approve")).toBeDisabled();
  // draft belongs to OPP-003 only: hidden when another opportunity is selected
  await selectOpp(page, info, "OPP-004");
  await expect(page.getByTestId("outreach-draft")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("outreach-draft")).toContainText("Chelsea gallery retail build-out");
  await page.getByTestId("outreach-discard").click();
  await expect(page.getByTestId("outreach-status")).toContainText("Discarded (demo, not sent)");

  // reject flow: OPP-004 has fit 87, so it's qualified; rejecting drops the KPI
  await expect(page.getByTestId("kpi-qualified")).toContainText("7");
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Rejected (no-bid)");
  await expect(page.getByTestId("kpi-qualified")).toContainText("6");
  await expect(page.getByTestId("opp-reject")).toBeDisabled();
  await expect(page.getByTestId(`${prefix(info)}OPP-004`)).toContainText(/Rejected/);
  // rejected row stays in discovered/pipeline
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");

  // approve moves the stage to Approval
  await selectOpp(page, info, "OPP-003");
  await expect(page.getByTestId("opp-decision-status")).toContainText("Awaiting decision");
  await page.getByTestId("opp-approve").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Approved for pursuit (demo)");
  await expect(page.getByTestId("bd-stage-approval")).toHaveAttribute("aria-current", "step");
  await expect(page.getByTestId("kpi-qualified")).toContainText("6");
});
