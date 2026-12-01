import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

const DOC = "/ai-solutions/document-intelligence";
const status = (page: import("@playwright/test").Page, id: string) => page.getByTestId(`risk-status-${id}`);

test("risk accept/flag persist across reload, reset, and project switch", async ({ page }) => {
  await page.goto(DOC);
  await page.getByRole("button", { name: "Analyze agreement" }).click();
  await expect(page.getByTestId("risk-register")).toBeVisible();
  const rows = page.locator('[data-testid^="risk-flag-"]');
  expect(await rows.count()).toBeGreaterThanOrEqual(2);
  const ids = (await rows.evaluateAll((els) => els.map((e) => (e.getAttribute("data-testid") ?? "").replace("risk-flag-", ""))));
  const [a, b] = ids;
  await expect(status(page, a)).toHaveText(/open/i);
  await page.getByTestId(`risk-flag-${a}`).click();
  await page.getByTestId(`risk-accept-${b}`).click();
  await expect(status(page, a)).toHaveText(/flagged/i);
  await expect(status(page, b)).toHaveText(/accepted/i);

  await page.reload();
  await expect(status(page, a)).toHaveText(/flagged/i);
  await expect(status(page, b)).toHaveText(/accepted/i);

  await selectProject(page, "AT-002");
  await expect(status(page, a)).toHaveText(/open/i);
  await page.getByTestId(`risk-accept-${a}`).click();
  await expect(status(page, a)).toHaveText(/accepted/i);
  await selectProject(page, "AT-001");
  await expect(status(page, a)).toHaveText(/flagged/i);
  await expect(status(page, b)).toHaveText(/accepted/i);
  await selectProject(page, "AT-003");
  await expect(status(page, a)).toHaveText(/open/i);
  await selectProject(page, "AT-001");

  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toContainText(/reset/i);
  await page.goto(DOC);
  await page.getByRole("button", { name: "Analyze agreement" }).click();
  await expect(status(page, a)).toHaveText(/open/i);
  await expect(status(page, b)).toHaveText(/open/i);
  await selectProject(page, "AT-002");
  await expect(status(page, a)).toHaveText(/open/i);
});
