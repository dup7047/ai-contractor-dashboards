import { test, expect } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const PROOF = resolve("reports/proof-round6");
mkdirSync(PROOF, { recursive: true });

const vpName = (page: { viewportSize: () => { width: number } | null }) =>
  (page.viewportSize()?.width ?? 0) >= 1000 ? "1440" : "390";

async function expectLeadModel(
  page: import("@playwright/test").Page,
  id: string,
  leads: number,
  calls: number,
) {
  await page.goto("/");
  await expect(page.getByTestId("solution-kpi-assistant")).toHaveText(`${leads} new customer leads for ${id}`);

  await page.goto("/ai-solutions");
  await waitHydrated(page);
  await expect(page.getByTestId("launch-metric-assistant")).toHaveText(`${leads} new customer leads for ${id}`);
  await expect(page.getByTestId("launch-metric-bd")).toContainText(`${leads} inbound for ${id}`);

  await page.goto("/ai-solutions/executive-assistant");
  await waitHydrated(page);
  await expect(page.getByTestId("kpi-leads")).toContainText(String(leads));
  await expect(page.getByTestId("kpi-leads")).toContainText(`for ${id}`);
  await expect(page.getByTestId("kpi-calls")).toContainText(String(calls));
  await expect(page.getByTestId("kpi-calls")).toContainText(`for ${id}`);

  await page.goto("/ai-solutions/business-development");
  await waitHydrated(page);
  await expect(page.getByTestId("bd-inbound-count")).toContainText(`${leads} inbound from EA for ${id}`);
}

test("R6-1: BD bell panel stays fully on screen", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  await waitHydrated(page);
  await page.getByTestId("bd-bell").click();
  const panel = page.getByTestId("bd-notifications");
  await expect(panel).toBeVisible();
  await expect(panel).toContainText("Inbound leads");
  const box = await panel.boundingBox();
  const vp = page.viewportSize()!;
  expect(box, "panel has a bounding box").toBeTruthy();
  expect(box!.x, "left").toBeGreaterThanOrEqual(-0.5);
  expect(box!.y, "top").toBeGreaterThanOrEqual(-0.5);
  expect(box!.x + box!.width, "right").toBeLessThanOrEqual(vp.width + 0.5);
  expect(box!.y + box!.height, "bottom").toBeLessThanOrEqual(vp.height + 0.5);
  await panel.screenshot({ path: `${PROOF}/bell-panel-${vpName(page)}.png` });
  await page.keyboard.press("Escape");
});

test("R6-4: bell badge equals inbound lead items in the panel", async ({ page }) => {
  await page.goto("/ai-solutions/business-development");
  await waitHydrated(page);
  const badge = page.getByTestId("bd-bell-badge");
  await expect(badge).toBeVisible();
  await page.getByTestId("bd-bell").click();
  const items = page.locator('[data-testid^="bd-notification-lead-"]');
  await expect(items).toHaveCount(Number(await badge.innerText()));
  await page.keyboard.press("Escape");
});

test("R6-2/3: lead and call counts stay consistent and labeled per project", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/ai-solutions");
  await waitHydrated(page);
  await expectLeadModel(page, "AT-001", 4, 8);

  await page.goto("/ai-solutions");
  await waitHydrated(page);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-toast")).toContainText("Demo reset to initial state");
  await expectLeadModel(page, "AT-001", 4, 8);

  await page.goto("/");
  await page.screenshot({ path: `${PROOF}/landing-counts-${vpName(page)}.png`, fullPage: false });
  await page.goto("/ai-solutions");
  await page.screenshot({ path: `${PROOF}/hub-counts-${vpName(page)}.png`, fullPage: false });
  await page.goto("/ai-solutions/executive-assistant");
  await page.screenshot({ path: `${PROOF}/ea-counts-${vpName(page)}.png`, fullPage: false });

  await selectProject(page, "AT-003");
  await expectLeadModel(page, "AT-003", 5, 10);
});

test("R6-5: Mute, Keypad and Hold stay disabled until a call starts", async ({ page }) => {
  await page.goto("/ai-solutions/executive-assistant");
  await waitHydrated(page);
  for (const id of ["call-mute", "call-keypad-btn", "call-hold"] as const) {
    const btn = page.getByTestId(id);
    await expect(btn).toBeDisabled();
    await expect(btn).toHaveAttribute("title", "Start a call first");
  }
  await page.screenshot({ path: `${PROOF}/call-controls-idle-${vpName(page)}.png` });
  await page.getByTestId("call-start").click();
  await expect(page.getByTestId("call-pill")).toContainText("LIVE CALL");
  for (const id of ["call-mute", "call-keypad-btn", "call-hold"] as const) {
    const btn = page.getByTestId(id);
    await expect(btn).toBeEnabled();
    await expect(btn).not.toHaveAttribute("title", "Start a call first");
  }
  await page.screenshot({ path: `${PROOF}/call-controls-live-${vpName(page)}.png` });
});

test("R6-6: Quiet day auto-regenerates and plumbing % tracks the workspace slider", async ({ page }) => {
  await page.goto("/ai-solutions/project-management");
  await waitHydrated(page);
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  const slider = page.getByTestId("pm-progress-input-plumbing");
  const sliderPct = (await slider.inputValue()).trim();
  await expect(page.getByTestId("report-field-plumbing")).toContainText(`${sliderPct}% complete`);

  await page.getByTestId("site-note-sample-quiet").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("9 workers");
  await page.screenshot({ path: `${PROOF}/quiet-day-regen-${vpName(page)}.png`, fullPage: false });

  await slider.fill("55");
  await slider.blur();
  await expect(slider).toHaveValue("55");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("55% complete");
  await page.screenshot({ path: `${PROOF}/quiet-day-plumbing-slider-${vpName(page)}.png`, fullPage: false });
});
