#!/usr/bin/env node
// Capture the landing state of every step in proof-<rc>/steps.json.
// Usage: BASE_URL=http://127.0.0.1:3000 node scripts/walkthrough-shots.mjs proof-<rc>
// Actions are performed by a human/agent; this only captures the landing state.
import { chromium } from "playwright";
import { readFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const proof = process.argv[2];
const base = process.env.BASE_URL;
if (!proof || !base) {
  console.error("usage: BASE_URL=<url> node scripts/walkthrough-shots.mjs <proof-dir>");
  process.exit(2);
}
const steps = JSON.parse(readFileSync(join(proof, "steps.json"), "utf8"));
const outDir = join(proof, "steps");
mkdirSync(outDir, { recursive: true });

const viewports = [
  { tag: "1440", width: 1440, height: 900 },
  { tag: "390", width: 390, height: 844 },
];

const browser = await chromium.launch();
try {
  for (const s of steps) {
    const nn = String(s.step).padStart(2, "0");
    for (const v of viewports) {
      const ctx = await browser.newContext({ viewport: { width: v.width, height: v.height } });
      const page = await ctx.newPage();
      await page.goto(base.replace(/\/$/, "") + s.route, { waitUntil: "networkidle" });
      const file = join(outDir, `${nn}-${s.slug}-${v.tag}.png`);
      await page.screenshot({ path: file, fullPage: false });
      console.log(file);
      await ctx.close();
    }
  }
} finally {
  await browser.close();
}
