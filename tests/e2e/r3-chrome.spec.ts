import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

test("selector hidden on landing, enabled on hub", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("project-selector")).toHaveCount(0);
  await page.goto("/ai-solutions");
  await expect(page.getByTestId("project-selector")).toBeVisible();
  await expect(page.getByTestId("project-selector")).toBeEnabled();
  await expect(page.getByTestId("reset-demo")).toBeVisible();
  await expect(page.locator("aside, [data-testid=sidebar]")).toHaveCount(0);
});

test("hub metrics change with the active project", async ({ page }) => {
  await page.goto("/ai-solutions");
  const read = async () => ({
    label: await page.getByTestId("hub-active-project").innerText(),
    est: await page.getByTestId("launch-metric-estimation").innerText(),
    pm: await page.getByTestId("launch-metric-pm").innerText(),
    docs: await page.getByTestId("launch-metric-documents").innerText(),
  });
  const a = await read();
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("hub-active-project")).toContainText("AT-002");
  const b = await read();
  await selectProject(page, "AT-003");
  const c = await read();
  expect(new Set([a.label, b.label, c.label]).size).toBe(3);
  expect(new Set([a.est, b.est, c.est]).size).toBe(3);
  expect(new Set([a.pm, b.pm, c.pm]).size).toBe(3);
});

// Compatibility: showcase.spec reads the first number of solution-kpi-bd as the discovered count (28); it stays first.
test("landing BD KPI shows found and qualified", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("solution-kpi-bd")).toHaveText("Firm-wide: 28 found · 7 qualified");
});

test("reset shows a visible toast", async ({ page }) => {
  await page.goto("/ai-solutions");
  await page.getByTestId("reset-demo").click();
  const t = page.getByTestId("reset-status");
  await expect(t).toBeVisible();
  await expect(t).toContainText("Demo reset to initial state");
  await expect(t).toHaveAttribute("aria-live", "polite");
  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-toast")).toBeVisible();
});

test("selector trigger does not wrap or clip at 1440 and 390", async ({ page }) => {
  for (const w of [1440, 390]) {
    await page.setViewportSize({ width: w, height: 800 });
    await page.goto("/ai-solutions/estimation");
    await selectProject(page, "AT-002");
    const m = await page.getByTestId("project-selector").evaluate((el) => {
      const r = el.getBoundingClientRect();
      const chev = el.querySelector(".ps-chevron")!.getBoundingClientRect();
      const label = el.querySelector(".ps-label") as HTMLElement | null;
      return { h: r.height, right: r.right, chevRight: chev.right, chevLeft: chev.left, sw: el.scrollWidth, cw: el.clientWidth, labelH: label ? label.getBoundingClientRect().height : 0 };
    });
    expect(m.h).toBe(40);
    expect(m.chevRight).toBeLessThanOrEqual(m.right);
    expect(m.sw).toBeLessThanOrEqual(m.cw + 1);
    if (w >= 640) expect(m.labelH).toBeLessThan(30);
  }
});

test("ROI rejects negative staff and headings are tightened", async ({ page }) => {
  await page.goto("/roi-calculator");
  const staff = page.getByTestId("roi-staff");
  await staff.fill("-5");
  await expect(staff).toHaveValue("0");
  await expect(page.getByTestId("roi-staff-hint")).toContainText("0 or more");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("roi-hours-year")).toHaveText("0");
  await expect(page.getByTestId("roi-annual-value")).toHaveText("$0");
  await expect(page.getByTestId("roi-annual-net")).toContainText("-$18,000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("Net negative");
  await staff.fill("");
  await staff.press("-");
  // The "-" keystroke is blocked with a visible hint rather than silently turning -5 into 5 unnoticed.
  await expect(page.getByTestId("roi-staff-hint")).toContainText("0 or more");
  const fs = await page.getByTestId("roi-annual-value").evaluate((e) => parseFloat(getComputedStyle(e).fontSize));
  expect(fs).toBeLessThan(18);
});
