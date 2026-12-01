import { test, expect } from "../e2e/helpers";
import { desktopOnly, loadRoutes, visit } from "./_util";

const routes = loadRoutes();

test.describe("polish: links and images", () => {
  for (const route of routes) {
    test(`links resolve and images are well-formed on ${route}`, async ({ page }, testInfo) => {
      desktopOnly(testInfo, test);
      await visit(page, route);
      const pageUrl = new URL(page.url());
      const problems: string[] = [];
      const warnings: string[] = [];

      // Same-origin links, resolved against the current URL (handles base paths and relative hrefs).
      const hrefs = await page.locator("a[href]").evaluateAll((els) => els.map((e) => e.getAttribute("href") ?? ""));
      const targets = new Set<string>();
      for (const h of hrefs) {
        if (!h || /^(mailto:|tel:|javascript:)/i.test(h)) continue;
        let u: URL;
        try {
          u = new URL(h, pageUrl);
        } catch {
          problems.push(`unparseable href: ${h}`);
          continue;
        }
        if (u.origin !== pageUrl.origin) continue;
        u.hash = "";
        targets.add(u.toString());
      }
      for (const t of targets) {
        let res = await page.request.head(t).catch(() => null);
        // Some servers reject HEAD; confirm with GET before reporting.
        if (!res || res.status() >= 400) res = await page.request.get(t).catch(() => null);
        if (!res) problems.push(`link failed: ${t}`);
        else if (res.status() >= 400) problems.push(`link ${res.status()}: ${t}`);
      }

      const imgs = await page.locator("img").evaluateAll((els) =>
        els.map((e) => {
          const img = e as HTMLImageElement;
          const cs = getComputedStyle(img);
          return {
            src: img.getAttribute("src") ?? img.currentSrc ?? "",
            alt: img.getAttribute("alt"),
            decorative: img.getAttribute("role") === "presentation" || img.getAttribute("role") === "none" || img.getAttribute("aria-hidden") === "true",
            hasW: img.hasAttribute("width"),
            hasH: img.hasAttribute("height"),
            aspect: cs.aspectRatio !== "auto",
            absolute: cs.position === "absolute",
          };
        }),
      );
      for (const i of imgs) {
        const name = i.src.slice(0, 80);
        if (i.alt === null) problems.push(`img missing alt attribute: ${name}`);
        // alt="" is valid for decorative images (WCAG H67); only a missing alt attribute fails.
        if (!(i.hasW && i.hasH)) {
          const msg = `img lacks explicit width/height attributes: ${name}`;
          if (i.aspect || i.absolute) warnings.push(`${msg} (has CSS aspect-ratio or fills parent; warning only)`);
          else problems.push(msg);
        }
      }
      if (warnings.length) testInfo.annotations.push({ type: "warning", description: warnings.join("\n") });
      expect(problems, `${route}: ${targets.size} link(s), ${imgs.length} img(s)\n${problems.join("\n")}`).toEqual([]);
    });
  }
});
