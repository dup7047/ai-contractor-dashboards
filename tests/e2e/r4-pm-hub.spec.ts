import { test, expect } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";

const PM = "/ai-solutions/project-management";
const HUB = "/ai-solutions";
const IDS = ["AT-001", "AT-002", "AT-003"] as const;
const AT2_KEYS = ["demolition", "framing", "windows", "plumbing", "electrical", "insulation", "millwork", "punch"];

async function pct(page: import("@playwright/test").Page, testId: string) {
  return (await page.getByTestId(testId).innerText()).match(/(\d+(?:\.\d+)?)%/)![1];
}

async function goPm(page: import("@playwright/test").Page, id: string) {
  await page.goto(PM);
  await waitHydrated(page);
  await page.getByTestId("pm-project-select").selectOption(id);
  await expect(page.getByTestId("pm-project-name")).toBeVisible();
}

async function hubPct(page: import("@playwright/test").Page, id: string) {
  await page.goto(HUB);
  await waitHydrated(page);
  await expect(page.getByTestId("active-project-label")).toContainText(id);
  const m = page.getByTestId("launch-metric-pm");
  await expect(m).toContainText(id);
  return (await m.innerText()).match(new RegExp(`${id} (\\d+(?:\\.\\d+)?)%`))![1];
}

test("overall progress equals portfolio row and hub for every featured project", async ({ page }) => {
  for (const id of IDS) {
    await goPm(page, id);
    const overall = await pct(page, "pm-progress-overall");
    expect(await pct(page, `portfolio-pct-${id}`)).toBe(overall);
    expect(await hubPct(page, id)).toBe(overall);
  }
});

test("editing AT-002 tasks updates overall, portfolio, hub, phase and schedule", async ({ page }) => {
  await goPm(page, "AT-002");
  const before = await pct(page, "pm-progress-overall");
  await page.getByTestId("pm-progress-inc-framing").click();
  await expect(page.getByTestId("pm-progress-overall")).not.toHaveText(`${before}%`);
  const after = await pct(page, "pm-progress-overall");
  expect(after).toBe("28.1");
  expect(await pct(page, "portfolio-pct-AT-002")).toBe(after);
  expect(await hubPct(page, "AT-002")).toBe(after);

  await goPm(page, "AT-002");
  await expect(page.getByTestId("pm-progress-overall")).toHaveText(`${after}%`);
  for (const key of AT2_KEYS) await page.getByTestId(`pm-progress-input-${key}`).fill("100");
  await expect(page.getByTestId("pm-progress-overall")).toHaveText("100%");
  await expect(page.getByTestId("portfolio-pct-AT-002")).toHaveText("100%");
  await expect(page.getByTestId("pm-phase")).not.toHaveText(/Framing/);
  await expect(page.getByTestId("portfolio-phase-AT-002")).not.toHaveText(/Framing/);
  await expect(page.getByTestId("pm-finding")).toContainText("no longer blocked");
  // Schedule: nothing delayed, insulation not blocked
  await expect(page.getByTestId("gantt")).not.toContainText("+2d");
  await page.getByTestId("gantt-list-toggle").click();
  await expect(page.getByText(/Delayed \d+ days/)).toHaveCount(0);
  await expect(page.getByText("no longer blocking")).toBeVisible();
  expect(await hubPct(page, "AT-002")).toBe("100");
});

test("landing is firm-wide; hub and BD qualified are project-scoped", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toContainText(/7 qualified firm-wide/);

  await page.goto(HUB);
  await waitHydrated(page);
  await expect(page.getByTestId("launch-metric-bd")).toContainText("4 qualified");
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4");

  await page.goto(HUB);
  await waitHydrated(page);
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("launch-metric-bd")).toContainText("1 qualified");
  await expect(page.getByTestId("launch-metric-bd")).not.toContainText("7 qualified");
  await expect(page.getByTestId("hero-command-center")).toContainText("Qualified on AT-002");
  await page.goto("/ai-solutions/business-development");
  await expect(page.getByTestId("kpi-qualified")).toContainText("1");
});

test("R4 A/D/E/H/I: labeled counts, no 'deterministic', hub names, no tagline, PM panels", async ({ page }) => {
  // A: landing figures are labeled firm-wide
  await page.goto("/");
  await expect(page.getByTestId("solution-kpi-bd")).toContainText("28 opportunities found firm-wide");
  await expect(page.getByTestId("solution-kpi-bd")).toContainText("7 qualified firm-wide");

  // A + H: hub risk/qualified labels name their scope; no colored tagline line
  await page.goto(HUB);
  await waitHydrated(page);
  await expect(page.getByTestId("hero-command-center")).toContainText("Site risks on AT-001");
  await expect(page.getByTestId("launch-metric-documents")).toContainText("3 portfolio risks · 1 on AT-001");
  await expect(page.getByTestId("hero-command-center")).toContainText("Qualified on AT-001");
  await expect(page.locator("[data-testid^='launch-tagline-']")).toHaveCount(0);
  await expect(page.getByTestId("launch-tile-bd")).not.toContainText("Win more contracts");
  await expect(page.getByTestId("launch-tile-estimation")).not.toContainText("Protect profit margins");
  // D: no "deterministic" on module pages
  await expect(page.locator("body")).not.toContainText(/deterministic/i);

  // E: sidebar and h1 use hub card names
  await page.goto(PM);
  await waitHydrated(page);
  await expect(page.getByTestId("module-title")).toHaveText("Project Management");
  await expect(page.getByTestId("nav-link-projects")).toHaveText("Project Management");
  await expect(page.locator("body")).not.toContainText(/deterministic/i);

  // I: findings panel lists the project's risk alerts; KPI cards are white
  await expect(page.getByTestId("pm-finding-risks").locator("li").first()).toBeVisible();
  await expect(page.getByTestId("kpi-risks")).toHaveClass(/bg-white/);
});
