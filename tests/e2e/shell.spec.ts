import type { Page } from "@playwright/test";
import { test, expect, ROUTES } from "./helpers";
import { selectProject } from "./selectProject";

const NAV_LABELS = ["Overview", "AI Applications", "Business Development", "Estimation & Procurement", "Project Management", "Document & Risk", "Executive Assistant", "Business Analytics (ROI)"];

/** The hub page lands from another worker; hub-dependent checks skip until it exists. */
async function hubUp(page: Page): Promise<boolean> {
  return (await page.request.get((process.env.PW_BASE_PATH ?? "") + "/ai-solutions")).ok();
}

const MODULES = ROUTES.filter((r) => r.path.startsWith("/ai-solutions/"));

for (const r of ROUTES) {
  const module = r.path.startsWith("/ai-solutions/");
  test(`route ${r.path}: title, banner, chrome`, async ({ page }, info) => {
    await page.goto(r.path);
    await expect(page.getByTestId("app-shell")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(r.title);
    await expect(page.getByTestId("demo-banner")).toBeVisible();
    if (!module) {
      await expect(page.getByTestId("showcase-top-bar")).toBeVisible();
      await expect(page.getByTestId("sidebar")).toHaveCount(0);
      const hub = r.path === "/ai-solutions"; // the hub carries the Active project selector and Reset
      await expect(page.getByTestId("project-selector")).toHaveCount(hub ? 1 : 0);
      await expect(page.getByTestId("reset-demo")).toHaveCount(hub ? 1 : 0);
      if (!hub) await expect(page.getByText(/Project AT-00\d/)).toHaveCount(0);
      await expect(page.getByTestId("back-to-showcase")).toHaveCount(r.path === "/" ? 0 : 1);
      return;
    }
    await expect(page.getByTestId("active-project-label")).toContainText("AT-001");
    await expect(page.getByTestId("showcase-top-bar")).toHaveCount(0);
    if (info.project.name !== "desktop") await page.getByTestId("mobile-nav-toggle").click();
    await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
    await expect(page.getByTestId("sidebar-back-to-showcase")).toBeVisible();
  });
}

test("module sidebar lists all items in order, led by Back to showcase", async ({ page }, info) => {
  await page.goto("/ai-solutions/estimation");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  const labels = await page.getByTestId("sidebar").locator("a").allTextContents();
  expect(labels.map((l) => l.trim())).toEqual(["Back to showcase", ...NAV_LABELS]);
});

test("Back to showcase returns to landing from hub, sidebar and standalone pages", async ({ page }, info) => {
  if (await hubUp(page)) {
    await page.goto("/ai-solutions");
    await page.getByTestId("back-to-showcase").click();
    await expect(page).toHaveURL(/\/$/);
  }
  await page.goto("/roi-calculator");
  await page.getByTestId("back-to-showcase").click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/ai-solutions/estimation");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  await page.getByTestId("sidebar-back-to-showcase").click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByTestId("sidebar")).toHaveCount(0);
});

test("mobile drawer opens, closes on Esc, backdrop and navigation", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "mobile only");
  await page.goto("/ai-solutions/business-development");
  const toggle = page.getByTestId("mobile-nav-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByTestId("nav-link-status")).toHaveCount(0);
  await expect(page.getByTestId("nav-link-estimation")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByTestId("mobile-nav-backdrop").click({ position: { x: 360, y: 400 } });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.getByTestId("nav-link-estimation").click();
  await expect(page.getByTestId("module-title")).toContainText("Estimation & Procurement");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});

test("project selector persists across routes and reload", async ({ page }) => {
  await page.goto("/ai-solutions/estimation");
  await selectProject(page, "AT-003");
  await expect(page.getByTestId("active-project-label")).toContainText("AT-003");
  await expect(page.getByTestId("est-sqft")).toHaveValue("3000");
  await page.goto("/ai-solutions/project-management");
  await expect(page.getByTestId("active-project-label")).toContainText("AT-003");
  await page.reload();
  await expect(page.getByTestId("active-project-label")).toContainText("AT-003");
  await page.goto("/ai-solutions/document-intelligence");
  await expect(page.getByTestId("docs-project-note")).toHaveText("Agreement on file for AT-003");
  await expect(page.getByText("Only sample agreement on file is for AT-001.")).toHaveCount(0);
});

test("all internal links resolve", async ({ page, request, baseURL }) => {
  const base = process.env.PW_BASE_PATH ?? "";
  const hrefs = new Set<string>();
  for (const r of ROUTES) {
    await page.goto(r.path);
    for (const h of await page.locator("a[href^='/']").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!))) hrefs.add(h);
  }
  expect(hrefs.size).toBeGreaterThanOrEqual(8);
  for (const h of hrefs) {
    const url = new URL(h.startsWith(base + "/") || !base ? h : base + h, baseURL).toString();
    const res = await request.get(url);
    expect(res.status(), h).toBeLessThan(400);
  }
});

test("unknown route shows not-found with link back", async ({ page }) => {
  await page.goto("/does-not-exist");
  await page.getByRole("link", { name: /overview/i }).first().click();
  // Worker L moves the Command Center hub off "/" (landing becomes the p10 page); assert only what exists on both.
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("module sidebar reaches every module (drawer on mobile)", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  await page.goto(MODULES[0].path);
  const toggle = page.getByTestId("mobile-nav-toggle");
  for (const r of [...MODULES, MODULES[0]]) {
    if (mobile) await toggle.click();
    await page.getByTestId(`nav-link-${r.nav}`).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(r.title);
    if (mobile) await expect(toggle).toHaveAttribute("aria-expanded", "false");
    else await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
  }
});

test("sidebar Overview opens the landing showcase (AI Applications opens the hub), which has no sidebar", async ({ page }, info) => {
  await page.goto("/ai-solutions/estimation");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  const overview = page.getByTestId("nav-link-overview");
  await expect(overview).toHaveAttribute("href", /\/$/);
  test.skip(!(await hubUp(page)), "hub page not present in this branch yet");
  await page.goto("/ai-solutions/estimation");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  await overview.click();
  await expect(page.getByTestId("showcase-top-bar")).toBeVisible();
  await expect(page.getByTestId("sidebar")).toHaveCount(0);
});
