import { test, expect } from "../e2e/helpers";

test("acceptance smoke: landing renders", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByTestId("module-title").or(page.locator("h1")).first()).toBeVisible();
});
