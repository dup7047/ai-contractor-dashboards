import { test, expect } from "./helpers";

const PM = "/ai-solutions/project-management";

test("PM daily report is hidden until Generate, updates on re-click, hidden after reset", async ({ page }) => {
  await page.goto(PM);
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await expect(page.getByTestId("report-output")).toContainText("No report yet");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("12 workers");
  await page.getByTestId("site-note-input").fill("We have 7 workers on site. Plumbing is 120 percent complete. Drywall delivery has been delayed by 3 weeks.");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toContainText("7 workers");
  await expect(page.getByTestId("report-field-plumbing")).toContainText("100% complete");
  await expect(page.getByTestId("report-field-plumbing")).not.toContainText("120");
  await expect(page.getByTestId("report-field-materialDelivery")).toContainText("Drywall delayed 3 weeks");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(page.getByTestId("report-field-workforce")).toHaveCount(0);
  await expect(page.getByTestId("report-output")).toContainText("No report yet");
});

test("PM double-click follow-up creates one task; photo credits note gone; nav labels match", async ({ page }) => {
  await page.goto(PM);
  const before = await page.locator("[data-testid^='task-T-']").count();
  await page.getByTestId("followup-assign").dblclick();
  await expect(page.locator("[data-testid^='task-T-']")).toHaveCount(before + 1);
  await expect(page.getByText("PHOTO-CREDITS")).toHaveCount(0);
  const labels = { "site-cameras": "Site photos", schedule: "Schedule", "daily-report": "Daily report", reports: "AI alerts", settings: "Task queue" };
  for (const [id, l] of Object.entries(labels)) await expect(page.getByTestId(`pm-nav-${id}`)).toHaveText(l);
});

for (const vp of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
  test(`PM project name readable at ${vp.width}`, async ({ page }) => {
    await page.setViewportSize(vp);
    await page.goto(PM);
    const name = page.getByTestId("pm-project-name");
    await name.scrollIntoViewIfNeeded();
    await expect(name).toBeVisible();
    const clipped = await name.evaluate((e) => e.scrollWidth > e.clientWidth + 1);
    expect(clipped).toBe(false);
  });
}
