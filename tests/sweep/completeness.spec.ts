import { test, expect } from "../e2e/helpers";
import type { Page, Locator } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface Control {
  testid: string;
  expectedChange: string;
}
interface Inventory {
  viewports: number[];
  routes: { path: string; controls: Control[] }[];
}

const readJson = <T>(file: string): T => JSON.parse(readFileSync(join(process.cwd(), "oracle", file), "utf8")) as T;
const inventory = readJson<Inventory>("controls-inventory.json");
const allowlist = readJson<{ entries: { testid: string; route: string; reason: string }[] }>("allowlist.json").entries;
const editable = readJson<{ fields: { testid: string; route: string }[] }>("editable-fields.json").fields;

const locFor = (page: Page, id: string): Locator =>
  id.startsWith("css=") || id.startsWith("role=") ? page.locator(id) : page.locator(`[data-testid="${id}"]`);

/** data-testid values an inventory selector refers to (plain id, or ids inside css/role selectors). */
function idsOf(testid: string): string[] {
  if (!testid.startsWith("css=") && !testid.startsWith("role=")) return [testid];
  return Array.from(testid.matchAll(/data-testid=["']?([\w-]+)/g)).map((m) => m[1]);
}

interface Entry {
  testid: string;
  note: string;
}

/** Union of controls + allowlist + editable fields for one route. */
function entriesFor(route: string): Entry[] {
  const out: Entry[] = [];
  const ctl = inventory.routes.find((r) => r.path === route)?.controls ?? [];
  for (const c of ctl) out.push({ testid: c.testid, note: c.expectedChange });
  for (const a of allowlist) if (a.route === route) out.push({ testid: a.testid, note: a.reason });
  for (const f of editable) {
    if (f.route !== route) continue;
    const match = ctl.find((c) => c.testid === f.testid);
    out.push({ testid: f.testid, note: match?.expectedChange ?? "" });
  }
  return out;
}

/** Conditional = only exists after a precondition (requires/project) or only at another viewport. */
function isConditional(note: string, vp: number): boolean {
  const tags = Array.from(note.matchAll(/\[(\w+):([^\]]+)\]/g)).map((m) => ({ k: m[1], v: m[2] }));
  return tags.some((t) => t.k === "requires" || t.k === "project" || (t.k === "viewport" && Number(t.v) !== vp));
}

const CRAWL =
  "button,a[href],[role=button],[role=link],[role=tab],[role=combobox],[role=textbox],[role=spinbutton],[role=slider],[role=checkbox],[role=radio],input:not([type=hidden]),select,textarea";

test.beforeEach(({}, info) => {
  if (info.project.name !== "desktop") test.skip(true, "viewports are set in this spec");
});

for (const vp of inventory.viewports) {
  test.describe(`completeness @${vp}`, () => {
    test.use({ viewport: { width: vp, height: vp === 390 ? 844 : 900 } });
    for (const route of inventory.routes) {
      test(`${route.path}`, async ({ page }) => {
        await page.goto(route.path);
        await page.locator("#main, main").first().waitFor();
        // At mobile widths nav lives in a drawer; open it so those controls are in the DOM.
        const toggle = page.locator('[data-testid="mobile-nav-toggle"]');
        if (await toggle.isVisible().catch(() => false)) await toggle.click();

        const crawled = await page.evaluate((sel) => {
          const seen = new Set<string>();
          for (const e of Array.from(document.querySelectorAll(sel))) {
            const id = e.getAttribute("data-testid");
            if (id) seen.add(id);
          }
          return Array.from(seen);
        }, CRAWL);

        const entries = entriesFor(route.path);
        const known = new Set(entries.flatMap((e) => idsOf(e.testid)));
        const unlisted = crawled.filter((id) => !known.has(id));
        expect(unlisted, `crawled controls with data-testid missing from the inventory on ${route.path} @${vp}`).toEqual([]);

        const absent: string[] = [];
        for (const e of entries) {
          if (isConditional(e.note, vp)) continue;
          if ((await locFor(page, e.testid).count()) === 0) absent.push(e.testid);
        }
        expect(Array.from(new Set(absent)), `inventory testids missing from the DOM on ${route.path} @${vp}`).toEqual([]);
      });
    }
  });
}
