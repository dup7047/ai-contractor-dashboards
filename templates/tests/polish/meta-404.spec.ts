import { test, expect } from "../e2e/helpers";
import { desktopOnly, loadRoutes, visit } from "./_util";

const routes = loadRoutes();

test.describe("polish: title, favicon, 404", () => {
  for (const route of routes) {
    test(`title and favicon on ${route}`, async ({ page }, testInfo) => {
      desktopOnly(testInfo, test);
      await visit(page, route);
      const problems: string[] = [];
      const title = (await page.title()).trim();
      if (!title) problems.push("empty <title>");
      const hrefs = await page.locator("link[rel~=icon]").evaluateAll((els) =>
        els.map((e) => (e as HTMLLinkElement).href).filter(Boolean),
      );
      if (hrefs.length === 0) problems.push("no link[rel~=icon]");
      for (const href of hrefs) {
        const res = await page.request.get(href).catch((e: Error) => e);
        if (res instanceof Error) problems.push(`favicon ${href} failed: ${res.message}`);
        else if (res.status() !== 200) problems.push(`favicon ${href} returned ${res.status()}`);
      }
      expect(problems, `${route}: ${problems.join("; ")}`).toEqual([]);
    });
  }

  test("unknown route returns a real 404 page with a link home", async ({ page }, testInfo) => {
    desktopOnly(testInfo, test);
    const res = await page.goto("/__polish-404-check", { waitUntil: "load" });
    const problems: string[] = [];
    if (res?.status() !== 404) problems.push(`status ${res?.status()} instead of 404`);
    const bodyText = ((await page.evaluate(() => document.body.innerText)) ?? "").trim();
    if (!bodyText) problems.push("404 page has no visible content");
    const homeHref = await page.locator("a[href]").evaluateAll((els) =>
      els.map((e) => (e as HTMLAnchorElement).pathname),
    );
    const base = process.env.PW_BASE_PATH ?? "";
    const homePaths = new Set([base + "/", base || "/"]);
    if (!homeHref.some((h) => homePaths.has(h))) problems.push("no link back home");
    expect(problems, problems.join("; ")).toEqual([]);
  });
});
