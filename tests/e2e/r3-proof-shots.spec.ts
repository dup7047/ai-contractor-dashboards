import { test } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";
import path from "node:path";

const OUT = process.env.PROOF_OUT ?? path.resolve("..", "ai-dashboards-notes", "proof-round3");
const routes: { id: string; path: string }[] = [
  { id: "landing", path: "/" },
  { id: "hub", path: "/ai-solutions" },
  { id: "bd", path: "/ai-solutions/business-development" },
  { id: "est", path: "/ai-solutions/estimation" },
  { id: "pm", path: "/ai-solutions/project-management" },
  { id: "docs", path: "/ai-solutions/document-intelligence" },
  { id: "ea", path: "/ai-solutions/executive-assistant" },
  { id: "roi", path: "/roi-calculator" },
  { id: "status", path: "/status" },
];

const dropdownRoutes = routes.filter((r) => !["landing", "roi", "status"].includes(r.id));

async function ready(page: import("@playwright/test").Page) {
  await Promise.race([
    waitHydrated(page),
    page.waitForTimeout(4_000),
  ]).catch(() => {});
}

test("proof screenshots: routes and dropdown before/after", async ({ page }) => {
  test.setTimeout(180_000);
  const w = page.viewportSize()?.width ?? 1440;
  const shot = async (name: string) => {
    await page.screenshot({
      path: path.join(OUT, `${name}-${w}.png`),
      animations: "disabled",
      timeout: 8_000,
    });
  };
  for (const r of routes) {
    await page.goto(r.path, { waitUntil: "domcontentloaded" });
    await ready(page);
    await shot(`route-${r.id}`);
  }
  // Mobile: landing + estimation viewport is enough; dropdown set is desktop-first.
  if (w <= 400) return;
  for (const r of dropdownRoutes) {
    await page.goto(r.path, { waitUntil: "domcontentloaded" });
    await ready(page);
    await selectProject(page, "AT-001");
    if (r.id === "pm") await page.getByTestId("primary-action").click().catch(() => {});
    await shot(`dropdown-${r.id}-AT-001`);
    await selectProject(page, "AT-002");
    if (r.id === "pm") await page.getByTestId("primary-action").click().catch(() => {});
    await shot(`dropdown-${r.id}-AT-002`);
  }
});
