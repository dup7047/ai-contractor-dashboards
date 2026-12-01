// Usage: node scripts/lighthouse.mjs  (server on BASE_URL, default http://localhost:3100)
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3100";
import { chromium } from "@playwright/test";
const CHROME = process.env.CHROME_PATH || chromium.executablePath();
const ROUTES = ["/", "/ai-solutions/business-development", "/ai-solutions/estimation", "/ai-solutions/project-management", "/ai-solutions/document-intelligence", "/ai-solutions/executive-assistant", "/roi-calculator", "/status"];
const FFS = ["mobile", "desktop"];
const name = (r) => (r === "/" ? "home" : r.replace(/^\//, "").replace(/\//g, "-"));

fs.mkdirSync("reports/lighthouse", { recursive: true });
const results = {};
for (const route of ROUTES) {
  for (const ff of FFS) {
    const out = `reports/lighthouse/${name(route)}-${ff}.json`;
    const args = [
      BASE + route,
      "--only-categories=performance,accessibility,best-practices,seo",
      "--chrome-flags=--headless=new --no-sandbox",
      "--output=json",
      `--output-path=${out}`,
      "--quiet",
    ];
    if (ff === "desktop") args.push("--preset=desktop");
    console.log(`lighthouse ${route} (${ff})`);
    const r = spawnSync("node_modules/.bin/lighthouse", args, {
      stdio: ["ignore", "inherit", "inherit"],
      env: { ...process.env, CHROME_PATH: CHROME },
    });
    if (r.status !== 0 || !fs.existsSync(out)) {
      console.error(`  FAILED (${r.status})`);
      continue;
    }
    const j = JSON.parse(fs.readFileSync(out, "utf8"));
    const sc = (k) => Math.round((j.categories[k]?.score ?? 0) * 100);
    const failing = (j.categories.accessibility.auditRefs || [])
      .map((a) => j.audits[a.id])
      .filter((a) => a && a.score !== null && a.score < 1)
      .map((a) => a.title);
    results[`${route}|${ff}`] = { perf: sc("performance"), a11y: sc("accessibility"), bp: sc("best-practices"), seo: sc("seo"), failing };
  }
}

let md = "# Lighthouse summary\n\n| Route | Form factor | Performance | Accessibility | Best Practices | SEO |\n|---|---|---|---|---|---|\n";
for (const route of ROUTES)
  for (const ff of FFS) {
    const s = results[`${route}|${ff}`];
    md += s ? `| ${route} | ${ff} | ${s.perf} | ${s.a11y} | ${s.bp} | ${s.seo} |\n` : `| ${route} | ${ff} | n/a | n/a | n/a | n/a |\n`;
  }
md += "\n## Failing accessibility audits\n\n";
let any = false;
for (const route of ROUTES)
  for (const ff of FFS) {
    const s = results[`${route}|${ff}`];
    if (s?.failing.length) {
      any = true;
      md += `- **${route}** (${ff}):\n${s.failing.map((t) => `  - ${t}`).join("\n")}\n`;
    }
  }
if (!any) md += "None.\n";
fs.writeFileSync("reports/lighthouse-summary.md", md);
console.log("\n" + md);
