import { expect, type Page } from "@playwright/test";

/** Opens the Active project listbox and picks `id` (e.g. "AT-002"). The selector must be enabled on the current route. */
export async function selectProject(page: Page, id: string): Promise<void> {
  const trigger = page.getByTestId("project-selector");
  await expect(trigger).toBeEnabled();
  const option = page.getByRole("option", { name: new RegExp(id) });
  // Retry the open: a click that lands before hydration does nothing.
  await expect(async () => {
    if (!(await option.isVisible())) await trigger.click();
    await expect(option).toBeVisible({ timeout: 1500 });
  }).toPass({ timeout: 15_000 });
  await option.click();
  await expect(page.getByRole("listbox")).toBeHidden();
  await expect(page.getByTestId("active-project-label")).toContainText(id);
}

/** Waits until React has hydrated the shell (screenshots or clicks before this can race hydration). */
export async function waitHydrated(page: Page): Promise<void> {
  await page.waitForFunction(() => {
    const els = Array.from(document.querySelectorAll("button, input, textarea, select, [role=combobox]"));
    return els.length > 0 && els.every((el) => Object.keys(el).some((k) => k.startsWith("__reactProps")));
  });
}
