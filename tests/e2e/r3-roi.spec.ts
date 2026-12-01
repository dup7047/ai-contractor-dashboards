import { test, expect } from "./helpers";

test.describe("R3 ROI", () => {
  test("results hidden until Calculate, then live-update; reset restores", async ({ page }) => {
    await page.goto("/roi-calculator");
    await expect(page.getByTestId("roi-results")).toHaveCount(0);
    await expect(page.getByTestId("kpi-net")).toContainText("—");
    await page.getByTestId("primary-action").click();
    await expect(page.getByTestId("roi-results")).toBeVisible();
    await expect(page.getByTestId("roi-annual-value")).toHaveText("$108,000");

    await page.getByTestId("roi-staff").fill("20");
    await expect(page.getByTestId("roi-annual-value")).toHaveText("$216,000");
    await page.getByTestId("roi-rate").fill("50");
    await expect(page.getByTestId("roi-annual-value")).toHaveText("$240,000");

    // steppers
    await page.getByTestId("roi-staff-inc").click();
    await expect(page.getByTestId("roi-staff")).toHaveValue("21");
    await page.getByTestId("roi-staff-dec").click();
    await expect(page.getByTestId("roi-staff")).toHaveValue("20");

    // negatives clamp to 0 (not abs)
    await page.getByTestId("roi-hours").fill("-5");
    await expect(page.getByTestId("roi-hours")).toHaveValue("0");
    await expect(page.getByTestId("roi-annual-value")).toHaveText("$0");
    await page.getByTestId("roi-hours-dec").click();
    await expect(page.getByTestId("roi-hours")).toHaveValue("0");

    // persists across reload
    await page.reload();
    await expect(page.getByTestId("roi-staff")).toHaveValue("20");
    await expect(page.getByTestId("roi-rate")).toHaveValue("50");
    await expect(page.getByTestId("roi-results")).toHaveCount(0);

    await page.getByTestId("roi-reset").click();
    for (const [k, v] of [["staff", "10"], ["hours", "5"], ["rate", "45"], ["fee", "1500"]]) {
      await expect(page.getByTestId(`roi-${k}`)).toHaveValue(v);
    }
    await expect(page.getByTestId("roi-results")).toHaveCount(0);
  });

  test("pluralization and zero wording", async ({ page }) => {
    await page.goto("/roi-calculator");
    await page.getByTestId("roi-staff").fill("1");
    await page.getByTestId("roi-hours").fill("1");
    await page.getByTestId("primary-action").click();
    await expect(page.getByTestId("panel-findings")).toContainText("1 person saving 1 hour a week recovers 48 hours");
    for (const k of ["staff", "hours", "rate", "fee"]) await page.getByTestId(`roi-${k}`).fill("0");
    await expect(page.getByTestId("panel-findings")).not.toContainText("exceeds the annual fee by $0");
  });

  test("shell Reset demo restores defaults when present", async ({ page }) => {
    await page.goto("/roi-calculator");
    await page.getByTestId("roi-fee").fill("4000");
    const reset = page.getByTestId("reset-demo");
    test.skip((await reset.count()) === 0, "no shell reset on this page");
    await reset.click();
    await expect(page.getByTestId("roi-fee")).toHaveValue("1500");
  });
});
