import { test, expect } from "../e2e/helpers";
import { desktopOnly, loadRoutes, visit } from "./_util";

const routes = loadRoutes();

const PATTERNS: [string, RegExp][] = [
  ["lorem ipsum", /\blorem\s+ipsum\b/i],
  ["TODO", /\bTODO\b/i],
  ["TBD", /\bTBD\b/i],
  ["FIXME", /\bFIXME\b/i],
  ["placeholder", /\bplaceholder\b/i],
  ["coming soon", /\bcoming\s+soon\b/i],
  ["xxx", /\bx{3,}\b/i],
  ["{{", /\{\{/],
];

test.describe("polish: placeholder text", () => {
  for (const route of routes) {
    test(`no placeholder text on ${route}`, async ({ page }, testInfo) => {
      desktopOnly(testInfo, test);
      await visit(page, route);
      // innerText = rendered, visible text only (excludes display:none, scripts, styles).
      const text = await page.evaluate(() => document.body.innerText);
      const problems: string[] = [];
      for (const [label, re] of PATTERNS) {
        const g = new RegExp(re.source, "gi");
        for (const m of text.matchAll(g)) {
          const i = m.index ?? 0;
          const ctx = text.slice(Math.max(0, i - 30), i + m[0].length + 30).replace(/\s+/g, " ");
          problems.push(`"${label}" near: ...${ctx}...`);
        }
      }
      expect(problems, `${route}: ${problems.length} placeholder hit(s)\n${problems.join("\n")}`).toEqual([]);
    });
  }
});
