import { test, expect } from "./helpers";

const EA = "/ai-solutions/executive-assistant";

test("Assistant: default call, free text, booking, follow-up", async ({ page }) => {
  await page.goto(EA);
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await expect(page.getByTestId("kpi-followups")).toContainText("3");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation requested");
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 6; i++) await page.getByTestId("call-option-1").click();
  await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("kpi-calls")).toContainText("9");
  await expect(page.getByTestId("kpi-followups")).toContainText("4");
  await expect(page.getByTestId("lead-field-location")).toContainText("Midtown Manhattan");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation booked (mock)");
  await expect(page.getByTestId("slot-S1")).toContainText("Booked (mock)");
  await expect(page.getByTestId("exec-briefing")).toContainText("6 leads".replace("6", "5"));
  await page.getByTestId("call-history-row-C-009").getByText("View transcript").click();
  await page.getByTestId("followup-approve-FU-4").click();
  await expect(page.getByTestId("kpi-followups")).toContainText("3");
  await page.getByTestId("slot-S4").click();
  await expect(page.getByTestId("booking-status")).toContainText("Booked (mock)");
  // free-text unknown path
  await page.getByTestId("primary-action").click();
  await page.getByTestId("call-input").fill("zzz");
  await page.getByTestId("call-send").click();
  await expect(page.getByTestId("lead-field-scope")).toContainText("Pending");
  await page.getByTestId("call-input").fill("???");
  await page.getByTestId("call-send").click();
  await expect(page.getByTestId("lead-field-scope")).toContainText("Unknown");
});
