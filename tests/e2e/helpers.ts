import { test as base, expect, type Page } from "@playwright/test";

export const ROUTES = [
  { path: "/", title: "BMTech Client Showcase", nav: "overview" },
  { path: "/ai-solutions", title: "Construction AI Command Center", nav: "applications" },
  { path: "/ai-solutions/business-development", title: "Opportunity pipeline", nav: "opportunities" },
  { path: "/ai-solutions/estimation", title: "Estimate workspace", nav: "estimation" },
  { path: "/ai-solutions/project-management", title: "Project command center", nav: "projects" },
  { path: "/ai-solutions/document-intelligence", title: "Contract intelligence", nav: "documents" },
  { path: "/ai-solutions/executive-assistant", title: "Receptionist workspace", nav: "assistant" },
  { path: "/roi-calculator", title: "Business ROI calculator", nav: "roi" },
  { path: "/status", title: "Feature status", nav: "status" },
];

/** Fixture: clears storage, collects console errors, blocks off-origin requests, checks overflow at test end. */
export const test = base.extend<{ guard: void }>({
  guard: [
    async ({ page, baseURL }, use) => {
      const errors: string[] = [];
      const offOrigin: string[] = [];
      const origin = new URL(baseURL ?? "http://localhost:3100").origin;
      page.on("console", (m) => {
        if (m.type() === "error") errors.push(m.text());
      });
      page.on("pageerror", (e) => errors.push(String(e)));
      await page.route("**/*", (route) => {
        const u = route.request().url();
        if (u.startsWith("data:") || u.startsWith("blob:") || u.startsWith(origin)) return route.continue();
        offOrigin.push(u);
        return route.abort();
      });
      const basePath = process.env.PW_BASE_PATH ?? "";
      if (basePath) {
        const goto = page.goto.bind(page);
        page.goto = ((url: string, opts?: Parameters<Page["goto"]>[1]) =>
          goto(url.startsWith("/") && !url.startsWith(basePath + "/") ? basePath + url : url, opts)) as Page["goto"];
      }
      await page.addInitScript(() => {
        if (!sessionStorage.getItem("acd-test-init")) {
          localStorage.clear();
          sessionStorage.setItem("acd-test-init", "1");
        }
      });
      // Smooth scrolling makes Playwright's scroll-into-view race with layout; keep tests deterministic.
      await page.addInitScript(() => {
        document.addEventListener("DOMContentLoaded", () => {
          const st = document.createElement("style");
          st.textContent = "html{scroll-behavior:auto !important}";
          document.head.appendChild(st);
        });
      });
      await use();
      const allow404 = test.info().title.includes("unknown route");
      expect(errors.filter((e) => !(allow404 && /404/.test(e))), "console errors").toEqual([]);
      expect(offOrigin, "off-origin requests").toEqual([]);
      if (!page.isClosed() && page.url().startsWith("http")) {
        expect(await hasNoOverflow(page), "horizontal overflow").toBe(true);
      }
    },
    { auto: true },
  ],
});
export { expect };

/** Compares against the configured viewport width: on emulated mobile, innerWidth grows with overflowing content. */
export const hasNoOverflow = (page: Page) => {
  const w = page.viewportSize()?.width ?? 390;
  return page.evaluate((vw) => document.documentElement.scrollWidth <= vw, w);
};

/** Build a path under the Pages base path when running against the static export. */
export const p = (path: string) => (process.env.PW_BASE_PATH ?? "") + path;
