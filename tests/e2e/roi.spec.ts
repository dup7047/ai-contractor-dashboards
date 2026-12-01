import { test, expect } from "./helpers";

test("ROI defaults, edits, negative net, disclaimer", async ({ page }) => {
  await page.goto("/roi-calculator");
  await expect(page.getByTestId("roi-hours-year")).toContainText("2,400");
  await expect(page.getByTestId("roi-annual-value")).toContainText("$108,000");
  await expect(page.getByTestId("roi-annual-fee")).toContainText("$18,000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("$90,000");
  await page.getByTestId("roi-staff").fill("20");
  await page.getByTestId("roi-hours").fill("2");
  await page.getByTestId("roi-rate").fill("50");
  await page.getByTestId("roi-fee").fill("2000");
  await expect(page.getByTestId("roi-hours-year")).toContainText("1,920");
  await expect(page.getByTestId("roi-annual-value")).toContainText("$96,000");
  await expect(page.getByTestId("roi-annual-fee")).toContainText("$24,000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("$72,000");
  await page.getByTestId("roi-fee").fill("10000");
  await expect(page.getByTestId("roi-annual-net")).toContainText("Net negative");
  const d = page.getByTestId("roi-disclaimer");
  await expect(d).toContainText(/setup/i);
  await expect(d).toContainText(/not guaranteed/i);
});
