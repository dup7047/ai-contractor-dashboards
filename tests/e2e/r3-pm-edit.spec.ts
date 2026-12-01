import { test, expect } from "./helpers";

const PM = "/ai-solutions/project-management";

test("PM progress is editable and reset restores it", async ({ page }) => {
  await page.goto(PM);
  const overall = page.getByTestId("pm-progress-overall");
  const before = await overall.innerText();
  const input = page.getByTestId("pm-progress-input-demolition");
  await input.scrollIntoViewIfNeeded();
  const orig = await input.inputValue();
  await page.getByTestId("pm-progress-dec-demolition").click();
  await expect(input).toHaveValue(String(Number(orig) - 5));
  await expect(page.getByTestId("progress-demolition").getByRole("progressbar")).toHaveAttribute("aria-valuenow", String(Number(orig) - 5));
  await expect(overall).not.toHaveText(before);
  await input.fill("40");
  await expect(page.getByTestId("progress-demolition")).toContainText("40%");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(input).toHaveValue(orig);
  await expect(overall).toHaveText(before);
});

test("PM schedule delay is editable and reset restores it", async ({ page }) => {
  await page.goto(PM);
  const dates = page.getByTestId("pm-task-dates");
  await dates.scrollIntoViewIfNeeded();
  const delay = page.getByTestId("pm-delay-input");
  const origDelay = await delay.inputValue();
  const origDates = await dates.innerText();
  await page.getByTestId("pm-delay-inc").click();
  await expect(delay).toHaveValue(String(Number(origDelay) + 1));
  await expect(dates).not.toHaveText(origDates);
  await expect(dates).toContainText(`delayed ${Number(origDelay) + 1} days`);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
  await expect(delay).toHaveValue(origDelay);
  await expect(dates).toHaveText(origDates);
});
