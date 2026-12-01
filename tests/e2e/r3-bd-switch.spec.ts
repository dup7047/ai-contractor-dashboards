import { expect, test } from "@playwright/test";
import { selectProject } from "./selectProject";

const BD = "/ai-solutions/business-development";

test("selector is enabled on BD and switching project changes the pipeline", async ({ page }) => {
  await page.goto(BD);
  await expect(page.getByTestId("project-selector")).toBeEnabled();
  await expect(page.getByTestId("project-selector-note")).toHaveCount(0);
  await selectProject(page, "AT-001");
  await expect(page.getByTestId("opp-row-OPP-001")).toHaveCount(1);
  const kpi1 = await page.getByTestId("kpi-pipeline").innerText();
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("opp-row-OPP-002")).toHaveCount(1);
  await expect(page.getByTestId("opp-row-OPP-001")).toHaveCount(0);
  expect(await page.getByTestId("kpi-pipeline").innerText()).not.toBe(kpi1);
  await selectProject(page, "AT-003");
  await expect(page.getByTestId("opp-row-OPP-003")).toHaveCount(1);
  await expect(page.getByTestId("opp-row-OPP-002")).toHaveCount(0);
});

test("Draft outreach result is brought into view", async ({ page }) => {
  await page.goto(BD);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("outreach-draft")).toBeInViewport();
  await page.getByRole("button", { name: /Add opportunity/ }).click();
  await expect(page.getByTestId("bd-toast")).toBeInViewport();
});

test("only one CRM tab is current at a time", async ({ page }) => {
  await page.goto(BD);
  for (const t of ["pipeline", "opportunities", "companies", "activities", "tasks", "insights"]) {
    await page.getByTestId(`crm-tab-${t}`).click();
    await expect(page.getByTestId(`crm-tab-${t}`)).toHaveAttribute("aria-current", "page");
    await expect(page.locator('[data-testid^="crm-tab-"][aria-current="page"]')).toHaveCount(1);
    await expect(page.locator('[data-testid^="crm-tab-"].bg-blue-600')).toHaveCount(1);
  }
});
