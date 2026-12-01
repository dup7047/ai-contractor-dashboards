import { test, expect } from "../e2e/helpers";
import { desktopOnly, isIgnored, loadIgnore, loadRoutes, visit } from "./_util";

const routes = loadRoutes();
const ignore = loadIgnore();

test.describe("polish: console and network", () => {
  for (const route of routes) {
    test(`no console errors or failed requests on ${route}`, async ({ page, baseURL }, testInfo) => {
      desktopOnly(testInfo, test);
      const origin = new URL(baseURL ?? "http://localhost:3100").origin;
      const problems: string[] = [];
      const add = (s: string) => {
        if (!isIgnored(s, ignore)) problems.push(s);
      };
      page.on("console", (m) => {
        if (m.type() === "error") add(`console error: ${m.text()}`);
      });
      page.on("pageerror", (e) => add(`page error: ${e.message}`));
      page.on("requestfailed", (r) => {
        // Off-origin requests are blocked on purpose by the e2e guard fixture; not an app defect.
        if (!r.url().startsWith(origin)) return;
        add(`request failed: ${r.method()} ${r.url()} (${r.failure()?.errorText ?? "unknown"})`);
      });
      page.on("response", (r) => {
        if (r.status() >= 400) add(`HTTP ${r.status()}: ${r.request().method()} ${r.url()}`);
      });
      await visit(page, route);
      expect(problems, `${route}: ${problems.length} problem(s)\n${problems.join("\n")}`).toEqual([]);
    });
  }
});
