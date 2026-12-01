import * as fs from "node:fs";
import * as path from "node:path";
import type { Locator, Page, TestInfo } from "@playwright/test";

export interface InventoryControl {
  testid?: string;
  selector?: string;
}

const readJson = (file: string): unknown => JSON.parse(fs.readFileSync(path.resolve(file), "utf8"));

/** Routes: env ROUTES_FILE (JSON array of strings or {path}) else oracle/controls-inventory.json routes[].path. */
export function loadRoutes(): string[] {
  const file = process.env.ROUTES_FILE;
  const raw = file ? readJson(file) : (readJson("oracle/controls-inventory.json") as { routes: { path: string }[] }).routes;
  if (!Array.isArray(raw)) throw new Error("routes source must be a JSON array");
  return raw.map((r) => (typeof r === "string" ? r : (r as { path: string }).path));
}

/** Inventory controls grouped by route path. */
export function loadControls(): Record<string, InventoryControl[]> {
  const inv = readJson("oracle/controls-inventory.json") as { routes: { path: string; controls?: InventoryControl[] }[] };
  const out: Record<string, InventoryControl[]> = {};
  for (const r of inv.routes) out[r.path] = r.controls ?? [];
  return out;
}

/** Substring ignore list from env POLISH_IGNORE_FILE (JSON array of strings). */
export function loadIgnore(): string[] {
  const file = process.env.POLISH_IGNORE_FILE;
  if (!file) return [];
  const raw = readJson(file);
  if (!Array.isArray(raw)) throw new Error("POLISH_IGNORE_FILE must be a JSON array of strings");
  return raw.map(String);
}

export const isIgnored = (text: string, ignore: string[]) => ignore.some((s) => text.includes(s));

/** Desktop-only gate. Call at the top of each test. */
export function desktopOnly(testInfo: TestInfo, test: { skip: (c: boolean, d: string) => void }) {
  test.skip(testInfo.project.name !== "desktop", "polish specs run on the desktop project only");
}

/** Navigate (helpers' fixture prefixes PW_BASE_PATH) and let the page settle. */
export async function visit(page: Page, route: string) {
  const res = await page.goto(route, { waitUntil: "load" });
  await page.waitForLoadState("networkidle").catch(() => undefined);
  return res;
}

/** Resolve an inventory control to a locator: "css=/text=/role=/xpath=" prefixes pass through, otherwise data-testid. */
export function controlLocator(page: Page, c: InventoryControl): Locator | null {
  const sel = c.testid ?? c.selector;
  if (!sel) return null;
  if (/^(css|text|role|xpath|id|data-testid)=/.test(sel) || sel.startsWith("//")) return page.locator(sel).first();
  return page.locator(`[data-testid="${sel}"]`).first();
}
