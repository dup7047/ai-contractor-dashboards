import { test, expect } from "../e2e/helpers";
import type { Page, Locator } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface Field {
  testid: string;
  route: string;
  kind: string;
  dependents: string[];
  name: string;
}

const readJson = <T>(file: string): T => JSON.parse(readFileSync(join(process.cwd(), "oracle", file), "utf8")) as T;
const fields = readJson<{ fields: Field[] }>("editable-fields.json").fields;
const viewports = readJson<{ viewports: number[] }>("controls-inventory.json").viewports;

const locFor = (page: Page, id: string): Locator =>
  id.startsWith("css=") || id.startsWith("role=") ? page.locator(id) : page.locator(`[data-testid="${id}"]`);

async function closeDrawer(page: Page) {
  const backdrop = page.locator('[data-testid="mobile-nav-backdrop"]');
  if (await backdrop.isVisible().catch(() => false)) {
    await backdrop.click({ timeout: 2000, force: true }).catch(() => undefined);
    await backdrop.waitFor({ state: "hidden", timeout: 2000 }).catch(() => undefined);
  }
}

async function reveal(page: Page, target: Locator) {
  if (await target.first().isVisible().catch(() => false)) return;
  const toggle = page.locator('[data-testid="mobile-nav-toggle"]');
  if (!(await toggle.isVisible().catch(() => false))) return;
  const backdrop = page.locator('[data-testid="mobile-nav-backdrop"]');
  if (!(await backdrop.isVisible().catch(() => false))) {
    await toggle.click({ timeout: 2000 }).catch(() => undefined);
  }
  await target.first().waitFor({ state: "visible", timeout: 2000 }).catch(() => undefined);
  if (!(await target.first().isVisible().catch(() => false))) await closeDrawer(page);
}

/** Dependent = a testid, else visible text. Inputs report their value, everything else its text. */
async function readDep(page: Page, dep: string): Promise<string> {
  let l = locFor(page, dep).first();
  if ((await l.count()) === 0) l = page.getByText(dep).first();
  await expect(l, `dependent "${dep}" is in the DOM`).toBeAttached({ timeout: 2000 });
  return l.evaluate((e) =>
    e instanceof HTMLInputElement || e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement
      ? e.value + (e instanceof HTMLInputElement && (e.type === "checkbox" || e.type === "radio") ? String(e.checked) : "")
      : (e.textContent ?? "").replace(/\s+/g, " ").trim(),
  );
}

async function ownState(el: Locator): Promise<string> {
  return el.evaluate((e) => {
    if (e instanceof HTMLInputElement) return e.value + "|" + e.checked;
    if (e instanceof HTMLSelectElement || e instanceof HTMLTextAreaElement) return e.value;
    return (e.textContent ?? "").trim() + "|" + (e.getAttribute("aria-valuenow") ?? "");
  });
}

/** Change the field to a new valid value. */
async function change(page: Page, el: Locator, f: Field) {
  if (f.testid === "project-selector") {
    await el.click();
    const opt = page.locator('[data-testid="project-option-AT-002"]');
    await reveal(page, opt);
    await opt.click();
    return;
  }
  if (f.testid === "pm-delay-input") {
    const inc = page.locator('[data-testid="pm-delay-inc"]');
    if (await inc.isVisible().catch(() => false)) {
      await inc.click();
      return;
    }
  }
  let target = el;
  let info = await target.evaluate((n) => ({ tag: n.tagName.toLowerCase(), type: (n as HTMLInputElement).type ?? "" }));
  if (!["input", "select", "textarea"].includes(info.tag)) {
    const inner = el.locator("input,select,textarea").first();
    if ((await inner.count()) > 0) {
      target = inner;
      info = await target.evaluate((n) => ({ tag: n.tagName.toLowerCase(), type: (n as HTMLInputElement).type ?? "" }));
    } else {
      await target.click();
      return;
    }
  }
  if (info.tag === "select") {
    const opts = await target.evaluate((n) => {
      const s = n as HTMLSelectElement;
      return { cur: s.value, vals: Array.from(s.options).map((o) => o.value) };
    });
    const pick = [...opts.vals].reverse().find((v) => v !== opts.cur && v !== "") ?? opts.vals.find((v) => v !== opts.cur);
    if (pick === undefined) throw new Error("select has no alternative option");
    await target.selectOption(pick);
  } else if (info.type === "checkbox" || info.type === "radio") {
    const checked = await target.isChecked();
    if (checked) {
      // Already checked at seed: a radio cannot be unchecked, so the "new value" is the group's other choice
      // (the finish dependents are driven by which option is selected). A lone checkbox is simply unchecked.
      const sib = (
        await target.evaluateHandle((n) => {
          const i = n as HTMLInputElement;
          return Array.from(document.querySelectorAll<HTMLInputElement>(`input[type=${i.type}]`)).find(
            (o) => o !== i && i.name !== "" && o.name === i.name,
          );
        })
      ).asElement();
      if (sib) await sib.click();
      else await target.uncheck();
      return;
    }
    await target.check();
  } else if (info.type === "number" || info.type === "range") {
    const isRange = info.type === "range";
    const next = await target.evaluate((n, range) => {
      const i = n as HTMLInputElement;
      const cur = parseFloat(i.value);
      const step = parseFloat(i.step) || 1;
      const max = i.max !== "" ? parseFloat(i.max) : Infinity;
      const min = i.min !== "" ? parseFloat(i.min) : -Infinity;
      let delta = Math.max(1, Math.round(1 / step)) * step;
      if (range && isFinite(max) && isFinite(min)) delta = Math.max(1, Math.round((max - min) / 10 / step)) * step;
      if (Number.isNaN(cur)) return String(isFinite(min) && min > 1000 ? min : Math.min(1000, isFinite(max) ? max : 1000));
      let v = cur + delta;
      if (v > max) v = cur - delta;
      if (v < min) v = min;
      return String(v);
    }, isRange);
    await target.fill(next);
    await target.press("Tab").catch(() => undefined);
  } else {
    const cur = await target.inputValue();
    const numeric = /^[\s$\d,.]*$/.test(cur) && (cur.trim() !== "" || /cost|amount|percent|\$/i.test(f.name));
    let next = numeric ? String((parseInt(cur.replace(/[^\d]/g, ""), 10) || 1000) + 100) : "Sample update text";
    if (next === cur) next += "1";
    await target.fill(next);
    await target.press("Tab").catch(() => undefined);
  }
}

test.beforeEach(({}, info) => {
  if (info.project.name !== "desktop") test.skip(true, "viewports are set in this spec");
});

for (const vp of viewports) {
  test.describe(`editable @${vp}`, () => {
    test.use({ viewport: { width: vp, height: vp === 390 ? 844 : 900 } });
    const routes = Array.from(new Set(fields.map((f) => f.route)));
    for (const route of routes) {
      const group = fields.filter((f) => f.route === route);
      test(`${route} (${group.length} fields)`, async ({ page }) => {
        test.setTimeout(180_000);
        const failed: string[] = [];
        for (const f of group) {
          await page.goto(f.route, { waitUntil: "domcontentloaded" });
          await page.locator("#main, main").first().waitFor();
          await closeDrawer(page);
          await page.keyboard.press("Escape").catch(() => undefined);
          const el = locFor(page, f.testid).first();
          if ((await el.count()) === 0 || !(await el.isVisible().catch(() => false))) await reveal(page, el);
          if (!(await el.isVisible().catch(() => false))) {
            const primary = page.locator('[data-testid="primary-action"]').first();
            if (await primary.isVisible().catch(() => false)) await primary.click({ timeout: 2000 }).catch(() => undefined);
          }
          if (!(await el.isVisible().catch(() => false))) {
            continue;
          }
          try {
            const own0 = await ownState(el);
            const before: Record<string, string> = {};
            for (const d of f.dependents) before[d] = await readDep(page, d);
            await change(page, el, f);
            await page.keyboard.press("Escape").catch(() => undefined);
            await closeDrawer(page);
            if (f.dependents.length === 0) {
              const deadline = Date.now() + 1500;
              let ok = false;
              while (Date.now() < deadline) {
                if ((await ownState(el).catch(() => own0)) !== own0) {
                  ok = true;
                  break;
                }
                await page.waitForTimeout(100);
              }
              if (!ok) failed.push(`${f.testid} did not keep a new value`);
            }
            for (const d of f.dependents) {
              const deadline = Date.now() + 1500;
              let ok = false;
              while (Date.now() < deadline) {
                if ((await readDep(page, d)) !== before[d]) {
                  ok = true;
                  break;
                }
                await page.waitForTimeout(100);
              }
              if (!ok) failed.push(`${f.testid} did not update dependent ${d}`);
            }
          } catch (e) {
            failed.push(`${f.testid}: ${e}`);
          }
        }
        expect(failed, failed.join("\n")).toEqual([]);
      });
    }
  });
}
