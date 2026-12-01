import { test, expect } from "./helpers";

/**
 * EA lead -> BD inbound row -> hub BD KPI increments.
 * Seed AT-001 already has 4 EA leads (shown as inbound). Creating L-105 makes 5.
 */
test("creating an EA lead appears as an inbound BD opportunity and increments the hub count", async ({ page }) => {
  await page.goto("/ai-solutions");
  const metric = page.getByTestId("launch-metric-bd");
  await expect(metric).toBeVisible();
  const before = await metric.innerText();
  expect(before).toMatch(/4 inbound/);

  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 6; i++) await page.getByTestId("call-option-1").click();
  await page.getByTestId("call-option-1").click(); // book first free slot
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");

  await page.goto("/ai-solutions/business-development");
  const inbound = page.getByTestId("opp-row-INBOUND-L-105");
  await expect(inbound).toBeVisible();
  await expect(inbound).toContainText("Jordan Lee");
  await expect(inbound.getByTestId("inbound-badge-INBOUND-L-105")).toBeVisible();
  await expect(page.getByTestId("bd-inbound-count")).toContainText("5 inbound");

  await page.goto("/ai-solutions");
  await expect(page.getByTestId("launch-metric-bd")).toContainText("5 inbound");
  const after = await page.getByTestId("launch-metric-bd").innerText();
  expect(after).not.toBe(before);
});
