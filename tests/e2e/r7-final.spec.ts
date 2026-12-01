import { test, expect } from "./helpers";
import type { Page } from "@playwright/test";
import { selectProject, waitHydrated } from "./selectProject";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const PROOF = resolve("reports/proof-round7");
mkdirSync(PROOF, { recursive: true });

const vpName = (page: { viewportSize: () => { width: number } | null }) =>
  (page.viewportSize()?.width ?? 0) >= 1000 ? "1440" : "390";

const TRADE_META = new Set(["workforce", "materialDelivery", "scheduleRisk", "recommendedAction"]);

async function sliderMap(page: Page): Promise<{ key: string; pct: string }[]> {
  const sliders = page.locator('[data-testid^="pm-progress-input-"]');
  const n = await sliders.count();
  const out: { key: string; pct: string }[] = [];
  for (let i = 0; i < n; i++) {
    const id = await sliders.nth(i).getAttribute("data-testid");
    const key = (id ?? "").replace("pm-progress-input-", "");
    out.push({ key, pct: (await sliders.nth(i).inputValue()).trim() });
  }
  return out;
}

async function reportTradeKeys(page: Page): Promise<string[]> {
  const rows = page.locator('[data-testid^="report-field-"]');
  const n = await rows.count();
  const keys: string[] = [];
  for (let i = 0; i < n; i++) {
    const id = await rows.nth(i).getAttribute("data-testid");
    const key = (id ?? "").replace("report-field-", "");
    if (!TRADE_META.has(key)) keys.push(key);
  }
  return keys;
}

async function assertReportMatchesSliders(page: Page) {
  const sliders = await sliderMap(page);
  const trades = await reportTradeKeys(page);
  expect(trades.sort()).toEqual(sliders.map((s) => s.key).sort());
  for (const s of sliders) {
    await expect(page.getByTestId(`report-field-${s.key}`)).toContainText(`${s.pct}% complete`);
  }
  if (!sliders.some((s) => s.key === "plumbing")) {
    await expect(page.getByTestId("report-field-plumbing")).toHaveCount(0);
  }
}

function money(text: string): string {
  const m = text.replace(/,/g, "").match(/\$?\d+/);
  return m ? m[0].replace("$", "") : "";
}

test("R7-1: daily report trades come from the active project's sliders", async ({ page }) => {
  const PM = "/ai-solutions/project-management";
  for (const id of ["AT-001", "AT-003"] as const) {
    await page.goto(PM);
    await waitHydrated(page);
    await selectProject(page, id);
    if ((await page.getByTestId("report-field-workforce").count()) === 0) {
      await page.getByTestId("primary-action").click();
    }
    await expect(page.getByTestId("report-field-workforce")).toBeVisible();
    await assertReportMatchesSliders(page);

    const moveKey = id === "AT-001" ? "plumbing" : "paint";
    const slider = page.getByTestId(`pm-progress-input-${moveKey}`);
    await slider.fill("63");
    await slider.blur();
    await expect(slider).toHaveValue("63");
    await expect(page.getByTestId(`report-field-${moveKey}`)).toContainText("63% complete");
    await assertReportMatchesSliders(page);

    const beforeCrew = Number((await page.getByTestId("report-field-workforce").innerText()).match(/\d+/)?.[0] ?? "0");
    await page.getByTestId("site-note-sample-quiet").click();
    const afterCrew = Number((await page.getByTestId("report-field-workforce").innerText()).match(/\d+/)?.[0] ?? "0");
    expect(afterCrew).toBeLessThan(beforeCrew);
    await expect(page.getByTestId("report-field-materialDelivery")).toContainText("No deliveries");
    await assertReportMatchesSliders(page);
    await page.screenshot({ path: `${PROOF}/r7-1-${id}-quiet-${vpName(page)}.png`, fullPage: false });
  }
});

test("R7-2: landing Estimation tile matches the hub for the active project and after an edit", async ({ page }) => {
  for (const id of ["AT-001", "AT-003"] as const) {
    await page.goto("/ai-solutions");
    await waitHydrated(page);
    await selectProject(page, id);
    const hub = money(await page.getByTestId("launch-metric-estimation").innerText());
    expect(hub).toMatch(/^\d+$/);
    await page.goto("/");
    const landing = money(await page.getByTestId("solution-kpi-estimation").innerText());
    expect(landing).toBe(hub);
    await page.screenshot({ path: `${PROOF}/r7-2-${id}-match-${vpName(page)}.png`, fullPage: false });
  }

  await page.goto("/ai-solutions/estimation");
  await waitHydrated(page);
  await selectProject(page, "AT-003");
  const before = money(await page.getByTestId("kpi-bid").innerText());
  const slider = page.getByTestId("est-markup-slider");
  await slider.fill("22");
  await slider.blur();
  await expect.poll(async () => money(await page.getByTestId("kpi-bid").innerText())).not.toBe(before);
  const edited = money(await page.getByTestId("kpi-bid").innerText());
  await page.goto("/ai-solutions");
  await waitHydrated(page);
  expect(money(await page.getByTestId("launch-metric-estimation").innerText())).toBe(edited);
  await page.goto("/");
  expect(money(await page.getByTestId("solution-kpi-estimation").innerText())).toBe(edited);
  await page.screenshot({ path: `${PROOF}/r7-2-AT-003-edited-${vpName(page)}.png`, fullPage: false });
});

test("R7-3: BD Companies, Activities and Tasks headings match the tab and hide pipeline chrome", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  await waitHydrated(page);
  for (const tab of ["Companies", "Activities", "Tasks"] as const) {
    await page.getByTestId(`crm-tab-${tab.toLowerCase()}`).click();
    await expect(page.getByTestId("crm-panel-title")).toHaveText(tab);
    await expect(page.getByTestId("crm-view-heading")).toHaveText(tab);
    await expect(page.getByTestId("bd-filter-type")).toHaveCount(0);
    await expect(page.getByTestId("kpi-pipeline")).toHaveCount(0);
    await expect(page.getByTestId("bd-results-count")).toHaveCount(0);
  }
  await page.getByTestId("crm-tab-pipeline").click();
  await expect(page.getByTestId("crm-panel-title")).toHaveText("Opportunity Pipeline");
  await expect(page.getByTestId("bd-filter-type")).toBeVisible();
  await expect(page.getByTestId("kpi-pipeline")).toBeVisible();
  await page.screenshot({ path: `${PROOF}/r7-3-tasks-${vpName(page)}.png`, fullPage: false });
});

test("R7-4: Draft change-notice reminder keeps the what-if stepper at 7", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  await waitHydrated(page);
  await selectProject(page, "AT-003");
  const input = page.getByTestId("notice-days-input");
  await input.fill("7");
  await input.blur();
  await expect(input).toHaveValue("7");
  await page.getByTestId("notice-draft-button").click();
  await expect(input).toHaveValue("7");
  const draft = page.getByTestId("notice-draft");
  await expect(draft).toBeVisible();
  await expect(draft).toContainText("What-if: 7 business days");
  await page.screenshot({ path: `${PROOF}/r7-4-notice-7-${vpName(page)}.png`, fullPage: false });
});

test("R7-5: Re-analyzed chip appears on the first re-click of Analyze", async ({ page }) => {
  await page.goto("/ai-solutions/document-intelligence");
  await waitHydrated(page);
  await expect(page.getByTestId("docs-reanalyze-status")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("docs-reanalyze-status")).toContainText("Re-analyzed");
  await page.screenshot({ path: `${PROOF}/r7-5-reanalyzed-${vpName(page)}.png`, fullPage: false });
});
