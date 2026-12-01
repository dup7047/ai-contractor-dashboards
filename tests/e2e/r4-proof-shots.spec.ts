import { test } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";
import path from "node:path";

const OUT = process.env.PROOF_OUT ?? path.resolve("..", "ai-dashboards-notes", "proof-round4");
const routes: { id: string; path: string }[] = [
  { id: "landing", path: "/" },
  { id: "hub", path: "/ai-solutions" },
  { id: "bd", path: "/ai-solutions/business-development" },
  { id: "est", path: "/ai-solutions/estimation" },
  { id: "pm", path: "/ai-solutions/project-management" },
  { id: "docs", path: "/ai-solutions/document-intelligence" },
  { id: "ea", path: "/ai-solutions/executive-assistant" },
  { id: "roi", path: "/roi-calculator" },
];

async function ready(page: import("@playwright/test").Page) {
  await Promise.race([waitHydrated(page), page.waitForTimeout(4_000)]).catch(() => {});
}

test("r4 proof screenshots", async ({ page }) => {
  test.setTimeout(180_000);
  const w = page.viewportSize()?.width ?? 1440;
  const shot = async (name: string) => {
    await page.screenshot({ path: path.join(OUT, `${name}-${w}.png`), animations: "disabled", timeout: 8_000 });
  };
  for (const r of routes) {
    await page.goto(r.path, { waitUntil: "domcontentloaded" });
    await ready(page);
    await shot(`route-${r.id}`);
  }
  if (w <= 400) return;
  await page.goto("/ai-solutions");
  await ready(page);
  await selectProject(page, "AT-001");
  await shot("hub-AT-001");
  await selectProject(page, "AT-002");
  await shot("hub-AT-002");
  await page.goto("/ai-solutions/project-management");
  await ready(page);
  await selectProject(page, "AT-002");
  await shot("pm-AT-002");
  await page.goto("/ai-solutions/business-development");
  await ready(page);
  await selectProject(page, "AT-001");
  await shot("bd-AT-001-inbound");
  await selectProject(page, "AT-002");
  await page.getByTestId("bd-sample-query").click();
  await ready(page);
  await shot("bd-AT-002-sample");
  await page.goto("/ai-solutions/executive-assistant");
  await ready(page);
  await shot("ea-ready");
  await page.goto("/ai-solutions/document-intelligence");
  await ready(page);
  await selectProject(page, "AT-003");
  await shot("docs-AT-003");
  await page.goto("/ai-solutions/estimation");
  await ready(page);
  await shot("est-currency");
});
