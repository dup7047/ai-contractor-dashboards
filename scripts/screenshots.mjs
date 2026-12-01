// Usage: node scripts/screenshots.mjs  (server on BASE_URL, default http://localhost:3100)
import { chromium } from "@playwright/test";
import fs from "node:fs";
import path from "node:path";

const BASE = process.env.BASE_URL || "http://localhost:3100";
const MODULES = [
  { slug: "overview", name: "Overview", routes: ["/"] },
  { slug: "business-development", name: "Business Development", routes: ["/ai-solutions/business-development"] },
  { slug: "estimation", name: "Estimation", routes: ["/ai-solutions/estimation"] },
  { slug: "project-management", name: "Project Management", routes: ["/ai-solutions/project-management"] },
  { slug: "document-intelligence", name: "Document Intelligence", routes: ["/ai-solutions/document-intelligence"] },
  { slug: "executive-assistant", name: "Executive Assistant", routes: ["/ai-solutions/executive-assistant"] },
  { slug: "roi", name: "ROI calculator", routes: ["/roi-calculator"] },
  { slug: "status", name: "Status", routes: ["/status"] },
];
const VIEWS = [
  { key: "desktop", opts: { viewport: { width: 1440, height: 900 }, deviceScaleFactor: 1 } },
  { key: "mobile", opts: { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true } },
];
const routeName = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "-"));

const browser = await chromium.launch();
let count = 0;
for (const view of VIEWS) {
  for (const mod of MODULES) {
    const ctx = await browser.newContext(view.opts);
    const page = await ctx.newPage();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const route of mod.routes) {
      try {
        await page.goto(BASE + route, { waitUntil: "networkidle" });
        await page.evaluate(() => document.fonts.ready);
        await page.waitForTimeout(400);
        const dir = path.join("screenshots", mod.slug);
        fs.mkdirSync(dir, { recursive: true });
        await page.screenshot({ path: path.join(dir, `${routeName(route)}-${view.key}.png`), fullPage: true });
        count++;
        console.log("ok", mod.slug, route, view.key);
      } catch (e) {
        console.error("FAIL", mod.slug, route, view.key, e.message.split("\n")[0]);
        process.exitCode = 1;
      }
    }
    await ctx.close();
  }
}
await browser.close();
console.log(`${count} screenshots written`);
