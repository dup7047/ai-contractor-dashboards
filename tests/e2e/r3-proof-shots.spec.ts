import { test } from "./helpers";
import { selectProject, waitHydrated } from "./selectProject";
import path from "node:path";

const OUT = "/workspace/ai-dashboards-notes/proof-round3";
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

test("proof screenshots: routes and dropdown before/after", async ({ page }, info) => {
  const w = page.viewportSize()?.width ?? 1440;
  const shot = async (name: string) => {
    await page.screenshot({ path: path.join(OUT, `${name}-${w}.png`), fullPage: true });
  };
  for (const r of routes) {
    await page.goto(r.path);
    await waitHydrated(page).catch(() => {});
    await shot(`route-${r.id}`);
  }
  if (w <= 400) return; // landing 390 is enough extra; dropdown set is desktop-first plus 390 landing already taken
  for (const r of dropdownRoutes) {
    await page.goto(r.path);
    await waitHydrated(page).catch(() => {});
    await selectProject(page, "AT-001");
    if (r.id === "pm") await page.getByTestId("primary-action").click().catch(() => {});
    await shot(`dropdown-${r.id}-AT-001`);
    await selectProject(page, "AT-002");
    if (r.id === "pm") await page.getByTestId("primary-action").click().catch(() => {});
    await shot(`dropdown-${r.id}-AT-002`);
  }
  // keep a named 390 estimation already captured earlier
  void info;
});
