import type { Page } from "@playwright/test";
import { test, expect, ROUTES } from "./helpers";

/**
 * Crawls every route at the configured viewport (desktop 1440 and mobile 390 projects), clicks every visible, enabled
 * button / link / role=tab, and requires a visible reaction: DOM/value change, navigation, hash/scroll change, dialog,
 * download, or an aria-pressed/selected/expanded/current change.
 *
 * Documented exceptions (see docs/CONTROLS-INVENTORY.md):
 *  - external / target=_blank links and mailto/tel links
 *  - Reset demo (resets state; skipped so later clicks keep their seed state)
 *  - Print / Save as PDF (window.print() is not observable in headless Chromium)
 *  - re-clicking a control that is already in its selected state (aria-pressed/selected/current = true) may be idempotent
 *  - follow-up assign (duplicate draft of the same title is a no-op) and extra calendar slots after one is booked
 */
const SEL = 'button:visible:not([disabled]), a[href]:visible, [role="tab"]:visible:not([disabled])';
const SKIP_TESTID = [/^reset-demo/, /^report-print$/, /^followup-assign$/, /^slot-/];

async function snapshot(page: Page) {
  return page.evaluate(() => {
    const c = document.body.cloneNode(true) as HTMLElement;
    c.querySelectorAll("script,style,nextjs-portal,[data-testid=call-timer]").forEach((n) => n.remove());
    const vals = [...document.querySelectorAll("input,select,textarea")].map((e) => (e as HTMLInputElement).value + (e as HTMLInputElement).checked).join(",");
    return `${location.href}|${Math.round(scrollY)}|${vals}|${c.outerHTML}`;
  });
}

async function describe(page: Page, i: number) {
  return page.locator(SEL).nth(i).evaluate((el) => {
    const a = el as HTMLAnchorElement;
    const href = el.getAttribute("href") ?? "";
    const label = (el.getAttribute("data-testid") ? `[${el.getAttribute("data-testid")}] ` : "") + (el.getAttribute("aria-label") || el.textContent || "").trim().replace(/\s+/g, " ").slice(0, 60);
    const external = el.tagName === "A" && (a.target === "_blank" || /^(https?:|mailto:|tel:)/.test(href) && !href.startsWith(location.origin));
    const portal = !!el.closest("nextjs-portal") || /Next\.js Dev Tools|Skip to main content/.test(el.getAttribute("aria-label") ?? el.textContent ?? "");
    const state = ["aria-pressed", "aria-selected", "aria-current", "aria-expanded"].some((k) => ["true", "page"].includes(el.getAttribute(k) ?? ""));
    return { label, testid: el.getAttribute("data-testid") ?? "", external, portal, selectedAlready: state && el.getAttribute("aria-expanded") !== "true" };
  });
}

for (const route of ROUTES.map((r) => r.path)) {
  test(`no dead controls: ${route}`, async ({ page }, info) => {
    test.setTimeout(240_000);
    const dead: string[] = [];
    let reacted = false;
    page.on("dialog", (d) => { reacted = true; void d.dismiss(); });
    page.on("download", () => { reacted = true; });
    page.context().on("page", (np) => { if (np !== page) { reacted = true; void np.close(); } });
    await page.goto(route);
    await page.waitForLoadState("networkidle");
    const start = new URL(page.url());
    let clicked = 0;
    for (let i = 0; i < 400; i++) {
      if (page.url().split("#")[0] !== start.href.split("#")[0]) {
        await page.goto(route);
        await page.waitForLoadState("networkidle");
      }
      const n = await page.locator(SEL).count();
      if (i >= n) break;
      const d = await describe(page, i).catch(() => null);
      if (!d || d.external || d.portal || SKIP_TESTID.some((r) => r.test(d.testid))) continue;
      reacted = false;
      const before = await snapshot(page);
      try {
        await page.locator(SEL).nth(i).click({ timeout: 3000 });
      } catch {
        await page.keyboard.press("Escape");
        try { await page.locator(SEL).nth(i).click({ timeout: 3000 }); } catch { dead.push(`${d.label} @ ${route}: not clickable`); continue; }
      }
      clicked++;
      await page.waitForTimeout(150);
      const after = await snapshot(page).catch(() => before + "navigated");
      if (after === before && !reacted && !d.selectedAlready) dead.push(`${d.label} @ ${route}`);
      await page.keyboard.press("Escape");
    }
    console.log(`${route} [${info.project.name}]: clicked ${clicked} controls, ${dead.length} dead`);
    expect(dead, `dead controls on ${route}:\n${dead.join("\n")}`).toEqual([]);
  });
}
