import { test, expect } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";

const BD = "/ai-solutions/business-development";
const DOCS = "/ai-solutions/document-intelligence";

test("R5-1: BD bell opens a notifications panel listing inbound leads and activity", async ({ page }) => {
  await page.goto(BD);
  await waitHydrated(page);
  const bell = page.getByTestId("bd-bell");
  await expect(bell).toBeVisible();
  await expect(page.getByTestId("bd-bell-badge")).toHaveText("4");
  await expect(page.getByTestId("bd-notifications")).toHaveCount(0);
  await bell.click();
  const panel = page.getByTestId("bd-notifications");
  await expect(panel).toBeVisible();
  await expect(panel.locator('[data-testid^="bd-notification-lead-"]')).toHaveCount(4);
  await expect(panel).toContainText("Restaurant owner");
  await expect(page.getByTestId("bd-notification-activity")).toContainText("Fit scores refreshed");
  await page.keyboard.press("Escape");
  await expect(panel).toHaveCount(0);
});

test("R5-2: notice stepper is a what-if and the draft never contradicts the clause", async ({ page }) => {
  await page.goto(DOCS);
  await waitHydrated(page);
  await selectProject(page, "AT-003");
  await expect(page.getByTestId("notice-days-input")).toHaveValue("3");
  await page.getByTestId("notice-draft-button").click();
  const draft = page.getByTestId("notice-draft");
  await expect(draft).toContainText("within 3 business days");
  await page.getByTestId("notice-days-inc").click();
  await expect(page.getByTestId("notice-days-input")).toHaveValue("4");
  await expect(page.getByTestId("notice-days-label")).toContainText("What if notice were 4 business days");
  await expect(draft).toContainText("within 3 business days");
  await expect(draft).toContainText("Contract: 3 business days · What-if: 4 business days");
  await expect(draft).not.toContainText("within 4 business days");
});

test("R5-3: BD filters clear when the active project changes", async ({ page }) => {
  await page.goto(BD);
  await waitHydrated(page);
  await expect(async () => {
    await page.getByTestId("bd-filter-type").selectOption("residential");
    await expect(page.getByTestId("bd-filter-type")).toHaveValue("residential", { timeout: 1500 });
  }).toPass();
  await expect(async () => {
    await page.getByTestId("bd-filter-location").selectOption("Brooklyn");
    await expect(page.getByTestId("bd-filter-location")).toHaveValue("Brooklyn", { timeout: 1500 });
  }).toPass();
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("bd-filter-type")).toHaveValue("");
  await expect(page.getByTestId("bd-filter-location")).toHaveValue("");
});

test("R5-4: reset toast appears once and does not return after navigation", async ({ page }) => {
  await page.goto(BD);
  await waitHydrated(page);
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-toast")).toHaveText("Demo reset to initial state");
  await expect(page.getByTestId("reset-toast")).toHaveText("", { timeout: 7000 });
  await page.goto("/ai-solutions");
  await expect(page.getByTestId("reset-toast")).toHaveText("");
  await page.goto("/ai-solutions/estimation");
  await expect(page.getByTestId("reset-toast")).toHaveText("");
  await page.goto(BD);
  await expect(page.getByTestId("reset-toast")).toHaveText("");
});
