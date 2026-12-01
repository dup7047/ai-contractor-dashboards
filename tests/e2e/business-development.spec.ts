import { test, expect } from "./helpers";

const BD = "/ai-solutions/business-development";

test("BD: sample search, detail, outreach, approve", async ({ page }) => {
  await page.goto(BD);
  await expect(page.getByTestId("kpi-qualified")).toContainText("7");
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$12.4M");
  await page.getByTestId("bd-sample-query").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("8");
  await expect(page.getByTestId("kpi-qualified")).toContainText("4");
  await expect(page.getByTestId("kpi-pipeline")).toContainText("$4.5M");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("Manhattan");
  await page.getByTestId("bd-filter-clear").click();
  await expect(page.getByTestId("kpi-discovered")).toContainText("28");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("outreach-draft")).toContainText("Midtown office fit-out");
  await page.getByTestId("outreach-approve").click();
  await expect(page.getByTestId("outreach-status")).toContainText("not sent");
  await page.getByTestId("opp-approve").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Approved for pursuit (demo)");
  await expect(page.getByTestId("bd-stage-approval")).toHaveAttribute("aria-current", "step");
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("kpi-qualified")).toContainText("6");
});

