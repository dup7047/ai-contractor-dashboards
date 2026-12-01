// Generic 390px layout sweep. Copy to tests/sweep/layout-390.spec.ts.
// Env: ROUTES_FILE (JSON array of paths; default: routes[].path of oracle/controls-inventory.json),
//      TAP_ALLOW_FILE (JSON array of strings; a tap-target violation whose "route hint" contains
//      an entry is exempt, e.g. an inline text link in a paragraph).
import { readFileSync } from "node:fs";
import { test, expect } from "../e2e/helpers";

const W = 390;
const routes: string[] = process.env.ROUTES_FILE
  ? JSON.parse(readFileSync(process.env.ROUTES_FILE, "utf8"))
  : (JSON.parse(readFileSync("oracle/controls-inventory.json", "utf8")).routes as { path: string }[]).map((r) => r.path);
const tapAllow: string[] = process.env.TAP_ALLOW_FILE ? JSON.parse(readFileSync(process.env.TAP_ALLOW_FILE, "utf8")) : [];

test.use({ viewport: { width: W, height: 844 } });

for (const route of routes) {
  test(`layout 390 ${route}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "desktop project only (viewport set in spec)");
    await page.goto(route);
    await page.waitForLoadState("networkidle");

    const found = await page.evaluate((vw) => {
      const out: { kind: string; hint: string; detail: string }[] = [];
      const visible = (el: Element) => {
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") return false;
        // visually-hidden patterns (sr-only, skip links until focused): clip rect(0...) or clip-path inset(50%)
        if (/rect\(0(px)?,? 0(px)?,? 0(px)?,? 0(px)?\)/.test(cs.clip) || /inset\(50%\)/.test(cs.clipPath)) return false;
        return r.width > 1 && r.height > 1; // drops sr-only / empty boxes
      };
      const hint = (el: Element) => {
        const tid = el.getAttribute("data-testid");
        const txt = (el.textContent ?? el.getAttribute("aria-label") ?? "").replace(/\s+/g, " ").trim().slice(0, 40);
        return el.tagName.toLowerCase() + (tid ? `[${tid}]` : "") + (txt ? ` "${txt}"` : "");
      };
      const inScroller = (el: Element) => {
        for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
          const o = getComputedStyle(p).overflowX;
          if ((o === "auto" || o === "scroll") && p.scrollWidth > p.clientWidth) return true;
        }
        return false;
      };

      const sw = document.documentElement.scrollWidth;
      if (sw > vw) out.push({ kind: "overflow", hint: "html", detail: `scrollWidth ${sw} > ${vw}` });

      for (const el of Array.from(document.body.querySelectorAll("*"))) {
        const hasText = Array.from(el.childNodes).some((n) => n.nodeType === 3 && (n.textContent ?? "").trim());
        if (!hasText || !visible(el)) continue;
        const cs = getComputedStyle(el);
        const r = el.getBoundingClientRect();
        const clipped = /hidden|clip/.test(cs.overflowX) && el.scrollWidth > el.clientWidth + 1;
        const past = r.right > vw + 0.5 && !inScroller(el);
        if (clipped) out.push({ kind: "clip", hint: hint(el), detail: `scrollWidth ${el.scrollWidth} > clientWidth ${el.clientWidth}` });
        else if (past) out.push({ kind: "clip", hint: hint(el), detail: `right edge ${Math.round(r.right)} > ${vw}` });
      }

      const sel = 'button, a[href], input:not([type=hidden]), select, textarea, [role=button], [role=tab], [role=checkbox], [role=radio], [role=switch]';
      for (const el of Array.from(document.querySelectorAll(sel))) {
        if (!visible(el) || (el as HTMLButtonElement).disabled || el.getAttribute("aria-disabled") === "true") continue;
        const r = el.getBoundingClientRect();
        if (r.width < 44 || r.height < 44) out.push({ kind: "tap", hint: hint(el), detail: `${Math.round(r.width)}x${Math.round(r.height)}` });
      }
      return out;
    }, W);

    const violations = found.filter((v) => !(v.kind === "tap" && tapAllow.some((a) => `${route} ${v.hint}`.includes(a))));
    const lines = violations.map((v) => `  ${v.kind.padEnd(8)} ${route}  ${v.hint}  (${v.detail})`);
    expect(lines, `${violations.length} layout violation(s) on ${route}:\n${lines.join("\n")}\n`).toEqual([]);
  });
}
