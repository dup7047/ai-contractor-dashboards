import { test, expect } from "../e2e/helpers";
import { controlLocator, desktopOnly, loadControls, loadRoutes, visit } from "./_util";

const routes = loadRoutes();
const inventory = loadControls();
const CAP = 40;

const FOCUS_PROPS = ["outlineStyle", "outlineWidth", "outlineColor", "boxShadow", "backgroundColor", "borderColor"] as const;
const HOVER_PROPS = ["backgroundColor", "color", "textDecorationLine", "boxShadow", "borderColor"] as const;

type Snap = Record<string, string>;
const snap = (el: Element, props: readonly string[]): Snap => {
  const cs = getComputedStyle(el);
  const out: Snap = {};
  for (const p of props) out[p] = String((cs as unknown as Record<string, string>)[p]);
  return out;
};
const differs = (a: Snap, b: Snap) => Object.keys(a).some((k) => a[k] !== b[k]);

test.describe("polish: hover and focus styles", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  for (const route of routes) {
    test(`controls on ${route} have focus and hover styles`, async ({ page }, testInfo) => {
      desktopOnly(testInfo, test);
      await visit(page, route);
      const controls = (inventory[route] ?? []).slice();
      const noFocus: string[] = [];
      const noHover: string[] = [];
      let checked = 0;
      for (const c of controls) {
        if (checked >= CAP) break;
        const loc = controlLocator(page, c);
        if (!loc) continue;
        const label = c.testid ?? c.selector ?? "?";
        if (!(await loc.isVisible().catch(() => false))) continue;
        // skip visually hidden controls (sr-only / skip links until focused)
        const hidden = await loc.evaluate((el) => { const cs = getComputedStyle(el); return /rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(cs.clip) || /inset\(50%\)/.test(cs.clipPath); }).catch(() => false);
        if (hidden) continue;
        checked++;
        await loc.scrollIntoViewIfNeeded().catch(() => undefined);

        // Focus: blur first so the "before" state is unfocused, then el.focus().
        await loc.evaluate((el) => (el as HTMLElement).blur());
        await page.mouse.move(0, 0);
        const beforeF = await loc.evaluate(snap, FOCUS_PROPS);
        await loc.evaluate((el) => (el as HTMLElement).focus());
        const afterF = await loc.evaluate(snap, FOCUS_PROPS);
        // A no-op focus (non-focusable element) is also "no focus style".
        if (!differs(beforeF, afterF)) noFocus.push(label);
        await loc.evaluate((el) => (el as HTMLElement).blur());

        // Hover: compare against the pointer parked away from the control.
        await page.mouse.move(0, 0);
        const beforeH = await loc.evaluate(snap, HOVER_PROPS);
        await loc.hover({ timeout: 2000 }).catch(() => undefined);
        const afterH = await loc.evaluate(snap, HOVER_PROPS);
        if (!differs(beforeH, afterH)) noHover.push(label);
        await page.mouse.move(0, 0);
      }
      const report =
        `${route}: ${checked} visible control(s) checked\n` +
        `NO FOCUS STYLE (${noFocus.length}):\n  ${noFocus.join("\n  ")}\n` +
        `NO HOVER STYLE (${noHover.length}):\n  ${noHover.join("\n  ")}`;
      expect.soft(noFocus, `${report}\n-- focus list`).toEqual([]);
      expect.soft(noHover, `${report}\n-- hover list`).toEqual([]);
    });
  }
});
