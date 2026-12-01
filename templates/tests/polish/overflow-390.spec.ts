import { test, expect } from "../e2e/helpers";
import { desktopOnly, loadRoutes, visit } from "./_util";

const routes = loadRoutes();

test.describe("polish: no horizontal overflow at 390", () => {
  test.use({ viewport: { width: 390, height: 844 } });

  for (const route of routes) {
    test(`no horizontal overflow on ${route}`, async ({ page }, testInfo) => {
      desktopOnly(testInfo, test);
      await visit(page, route);
      const { scrollWidth, offenders } = await page.evaluate(() => {
        const sw = document.documentElement.scrollWidth;
        const bad: string[] = [];
        for (const el of Array.from(document.body.querySelectorAll("*"))) {
          const r = el.getBoundingClientRect();
          if (r.width > 0 && r.right > 390.5) {
            const id = el.id ? `#${el.id}` : "";
            const cls = typeof el.className === "string" && el.className ? "." + el.className.trim().split(/\s+/).slice(0, 2).join(".") : "";
            bad.push(`${el.tagName.toLowerCase()}${id}${cls} right=${Math.round(r.right)}`);
            if (bad.length >= 8) break;
          }
        }
        return { scrollWidth: sw, offenders: bad };
      });
      expect(scrollWidth, `${route}: scrollWidth ${scrollWidth} > 390. Wide elements:\n${offenders.join("\n")}`).toBeLessThanOrEqual(390);
    });
  }
});
