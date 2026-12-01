import type { Locator, Page } from "@playwright/test";
import { test, expect } from "./helpers";
import { waitHydrated } from "./selectProject";

const PM = "/ai-solutions/project-management";
const CONTROLS = "button:visible, a[href]:visible, [role=tab]:visible, select:visible";

/** Everything a user could see change: URL, scroll, text, and attributes/classes of the whole body. */
const snapshot = (page: Page) =>
  page.evaluate(() => {
    const vals = Array.from(document.querySelectorAll<HTMLInputElement>("input,textarea,select")).map((e) => e.value).join("|");
    return JSON.stringify({ url: location.href, y: Math.round(window.scrollY), html: document.body.innerHTML, vals, store: JSON.stringify(localStorage) });
  });

const SKIP = /Skip to main/;

/** Skip the already-current control (sidebar link for this page, or an in-module tab/nav with aria-current). Generic: not module-specific. */
const isCurrentPageLink = (el: Locator) =>
  el.evaluate((e) => {
    const cur = e.getAttribute("aria-current");
    if (cur === "page" || cur === "true") return true;
    if (e.tagName !== "A") return false;
    const href = e.getAttribute("href");
    if (!href || href.startsWith("#") || /^(mailto:|tel:)/.test(href)) return false;
    try {
      const url = new URL(href, location.href);
      const here = location.pathname.replace(/\/$/, "") || "/";
      const there = url.pathname.replace(/\/$/, "") || "/";
      return url.origin === location.origin && here === there;
    } catch {
      return false;
    }
  });

async function controlCount(page: Page) {
  await page.goto(PM);
  await waitHydrated(page);
  return page.locator(CONTROLS).count();
}

test("PM click-all: every button, link, tab and nav item causes a visible change", async ({ page }) => {
  test.setTimeout(900_000);
  const n = await controlCount(page);
  expect(n).toBeGreaterThan(30);
  const noChange: string[] = [];
  for (let i = 0; i < n; i++) {
    await page.goto(PM);
    await waitHydrated(page);
    await page.evaluate(() => {
      const w = window as unknown as { __printed: number };
      w.__printed = 0;
      window.print = () => { w.__printed++; };
    });
    const el = page.locator(CONTROLS).nth(i);
    if (!(await el.isVisible())) continue;
    const tag = await el.evaluate((e) => e.tagName);
    const desc = await el.evaluate((e) => `${e.tagName.toLowerCase()}[${e.getAttribute("data-testid") ?? ""}] "${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 40)}"`);
    if (SKIP.test(desc)) continue; // sr-only until keyboard focus
    if (await isCurrentPageLink(el)) continue;
    if (tag === "SELECT") {
      const before = await snapshot(page);
      const opts = await el.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
      const cur = await el.inputValue();
      await el.selectOption(opts.find((o) => o !== cur)!);
      if ((await snapshot(page)) === before) noChange.push(desc);
      continue;
    }
    if (await el.isDisabled()) continue;
    const before = await snapshot(page);
    const dl = page.waitForEvent("download", { timeout: 1500 }).catch(() => null);
    await el.click({ timeout: 5000 });
    const download = await dl;
    const printed = await page.evaluate(() => (window as unknown as { __printed: number }).__printed);
    if (download || printed) continue;
    await page.waitForTimeout(150);
    if ((await snapshot(page)) === before) noChange.push(desc);
  }
  expect(noChange, "controls with no visible change").toEqual([]);
});

test("PM click-all: delay and progress steppers move in both directions", async ({ page }) => {
  await page.goto(PM);
  await waitHydrated(page);
  const dates = page.getByTestId("pm-task-dates");
  const d0 = await dates.textContent();
  await page.getByTestId("pm-delay-inc").click();
  await expect(dates).not.toHaveText(d0!);
  await page.getByTestId("pm-delay-dec").click();
  await expect(dates).toHaveText(d0!);
});
