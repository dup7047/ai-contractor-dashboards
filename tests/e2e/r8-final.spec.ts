import { test, expect } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";
import { mkdirSync } from "node:fs";
import { resolve } from "node:path";

const PROOF = resolve("reports/proof-round8");
mkdirSync(PROOF, { recursive: true });

const vpName = (page: { viewportSize: () => { width: number } | null }) =>
  (page.viewportSize()?.width ?? 0) >= 1000 ? "1440" : "390";

test("R8-1: daily report follows the project on switch and clears after Reset", async ({ page }) => {
  const PM = "/ai-solutions/project-management";
  await page.goto(PM);
  await waitHydrated(page);
  await selectProject(page, "AT-001");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  await expect(page.getByTestId("report-field-plumbing")).toBeVisible();

  await selectProject(page, "AT-003");
  const output = page.getByTestId("report-output");
  await expect(output).toBeVisible();
  await expect(page.getByTestId("report-field-plumbing")).toHaveCount(0);
  await expect(output).not.toContainText("Plumbing");
  await expect(output).not.toContainText("12 workers");
  await expect(output).not.toContainText("95%");
  // Either a fresh AT-003 report or an empty state — never AT-001 content.
  const hasWorkforce = (await page.getByTestId("report-field-workforce").count()) > 0;
  if (hasWorkforce) {
    await expect(page.getByTestId("report-field-workforce")).toContainText("8 workers");
    await expect(output).toContainText("AT-003");
  } else {
    await expect(output).toContainText("No report yet");
  }
  await page.screenshot({ path: `${PROOF}/r8-1-switch-AT-003-${vpName(page)}.png`, fullPage: false });

  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await expect(page.getByTestId("report-field-plumbing")).toHaveCount(0);
  await expect(page.getByTestId("report-output")).toContainText("No report yet");
  await expect(page.getByTestId("report-output")).not.toContainText("Plumbing");
  await page.screenshot({ path: `${PROOF}/r8-1-reset-${vpName(page)}.png`, fullPage: false });
});

test("R8-2: Quiet day crew is clearly lower than the default and matches the Workforce row", async ({ page }) => {
  await page.goto("/ai-solutions/project-management");
  await waitHydrated(page);
  await selectProject(page, "AT-001");
  const defaultNote = await page.getByTestId("site-note-input").inputValue();
  const defaultCrew = Number(defaultNote.match(/(\d+)\s+workers/)?.[1] ?? "0");
  expect(defaultCrew).toBeGreaterThan(0);

  await page.getByTestId("site-note-sample-quiet").click();
  await page.getByTestId("primary-action").click();
  const quietNote = await page.getByTestId("site-note-input").inputValue();
  const noteCrew = Number(quietNote.match(/(\d+)\s+workers/)?.[1] ?? "0");
  const rowCrew = Number((await page.getByTestId("report-field-workforce").innerText()).match(/\d+/)?.[0] ?? "0");
  expect(noteCrew).toBeLessThan(defaultCrew);
  expect(rowCrew).toBe(noteCrew);
  expect(rowCrew).toBeLessThan(defaultCrew);
  await expect(page.getByTestId("report-field-materialDelivery")).toContainText("No deliveries");
  await page.screenshot({ path: `${PROOF}/r8-2-quiet-${vpName(page)}.png`, fullPage: false });
});

test("R8-3: Re-analyzed chip clears on project switch and Reset", async ({ page }) => {
  const DOCS = "/ai-solutions/document-intelligence";
  await page.goto(DOCS);
  await waitHydrated(page);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("docs-reanalyze-status")).toContainText("Re-analyzed");
  await page.screenshot({ path: `${PROOF}/r8-3-chip-${vpName(page)}.png`, fullPage: false });

  await selectProject(page, "AT-003");
  await expect(page.getByTestId("docs-reanalyze-status")).toHaveCount(0);
  await page.screenshot({ path: `${PROOF}/r8-3-switch-${vpName(page)}.png`, fullPage: false });

  await selectProject(page, "AT-001");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("docs-reanalyze-status")).toContainText("Re-analyzed");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(page.getByTestId("docs-reanalyze-status")).toHaveCount(0);
  await page.screenshot({ path: `${PROOF}/r8-3-reset-${vpName(page)}.png`, fullPage: false });
});
