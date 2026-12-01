import { test, expect } from "./helpers";

/** Bounded route click-all: known controls only (open-ended crawlers have hung). */
test("landing, hub, and each module expose working primary controls", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("module-title")).toBeVisible();
  await expect(page.locator("body")).toContainText(/markup/i);
  await expect(page.locator("body")).not.toContainText(/% margin/i);

  await page.goto("/ai-solutions");
  await expect(page.getByTestId("hero-command-center")).toBeVisible();
  await expect(page.getByTestId("project-selector")).toBeEnabled();
  await expect(page.getByTestId("launch-metric-bd")).toBeVisible();
  await page.getByTestId("launch-tile-bd").getByRole("link", { name: /Launch/i }).click();
  await expect(page).toHaveURL(/business-development/);

  await page.goto("/ai-solutions/business-development");
  await page.getByTestId("crm-tab-insights").click();
  await expect(page.getByTestId("crm-tab-insights")).toHaveAttribute("aria-current", "page");
  await page.getByTestId("crm-tab-pipeline").click();

  await page.goto("/ai-solutions/estimation");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("proposal-preview")).toBeVisible();

  await page.goto("/ai-solutions/project-management");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("report-field-workforce")).toBeVisible();

  await page.goto("/ai-solutions/document-intelligence");
  await page.getByTestId("doc-tab-doc-qa").click();
  await expect(page.getByTestId("doc-tab-doc-qa")).toHaveAttribute("aria-current", "true");

  await page.goto("/ai-solutions/executive-assistant");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("call-panel")).toBeVisible();

  await page.goto("/roi-calculator");
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("roi-hours-year")).toBeVisible();
});
