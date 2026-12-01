import { test, expect, ROUTES } from "./helpers";
import { selectProject } from "./selectProject";

const NAV_LABELS = ["Overview", "Opportunities", "Estimation", "Projects", "Documents", "Assistant", "ROI calculator", "Status"];

for (const r of ROUTES) {
  test(`route ${r.path}: title, banner, sidebar active`, async ({ page }, info) => {
    await page.goto(r.path);
    await expect(page.getByTestId("app-shell")).toBeVisible();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(r.title);
    await expect(page.getByTestId("demo-banner")).toBeVisible();
    await expect(page.getByTestId("active-project-label")).toContainText("AT-001");
    if (info.project.name === "desktop") {
      await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
    } else {
      await page.getByTestId("mobile-nav-toggle").click();
      await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
    }
  });
}

test("sidebar lists all items in order", async ({ page }, info) => {
  await page.goto("/");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  const labels = await page.getByTestId("sidebar").locator("a").allTextContents();
  expect(labels.map((l) => l.trim())).toEqual(["Overview", "Opportunities", "Estimation", "Projects", "Documents", "Assistant", "ROI calculator", "Status"]);
});

test("mobile drawer opens, closes on Esc, backdrop and navigation", async ({ page }, info) => {
  test.skip(info.project.name !== "mobile", "mobile only");
  await page.goto("/");
  const toggle = page.getByTestId("mobile-nav-toggle");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByTestId("nav-link-status")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await expect(toggle).toBeFocused();
  await toggle.click();
  await page.getByTestId("mobile-nav-backdrop").click({ position: { x: 360, y: 400 } });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await page.getByTestId("nav-link-estimation").click();
  await expect(page.getByTestId("module-title")).toContainText("Estimate workspace");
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

test("navigation reaches every route from every other (drawer on mobile, sidebar on desktop)", async ({ page }, info) => {
  const mobile = info.project.name === "mobile";
  await page.goto("/");
  const toggle = page.getByTestId("mobile-nav-toggle");
  for (const r of [...ROUTES, ROUTES[0]]) {
    if (mobile) {
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await toggle.click();
      await expect(toggle).toHaveAttribute("aria-expanded", "true");
      await expect(page.getByTestId("mobile-nav-drawer")).toBeVisible();
    }
    await page.getByTestId(`nav-link-${r.nav}`).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText(r.title);
    await expect(page.getByTestId("app-shell")).toBeVisible();
    if (mobile) {
      // drawer closes after navigating, and the current page is marked when reopened
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
      await expect(page.getByTestId("mobile-nav-drawer")).toBeHidden();
      await toggle.click();
      await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
      await expect(page.getByTestId("sidebar").locator("a")).toHaveCount(NAV_LABELS.length);
      await page.keyboard.press("Escape");
      await expect(toggle).toHaveAttribute("aria-expanded", "false");
    } else {
      await expect(page.getByTestId(`nav-link-${r.nav}`)).toHaveAttribute("aria-current", "page");
    }
  }
});
