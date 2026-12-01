import { expect, type Page } from "@playwright/test";

/** Opens the Active project listbox and picks `id` (e.g. "AT-002"). The selector must be enabled on the current route. */
export async function selectProject(page: Page, id: string): Promise<void> {
  const trigger = page.getByTestId("project-selector");
  await expect(trigger).toBeEnabled();
  await trigger.click();
  await page.getByRole("option", { name: new RegExp(id) }).click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.getByTestId("active-project-label")).toContainText(id);
}
