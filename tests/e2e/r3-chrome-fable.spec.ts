import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

test("B1: landing SOLUTION 02 says markup, never margin", async ({ page }) => {
  await page.goto("/");
  const kpi = page.getByTestId("solution-kpi-estimation");
  await expect(kpi).toContainText("markup");
  await expect(kpi).not.toContainText(/margin/i);
  await expect(kpi).toContainText(/15% markup/);
});

test("hub project switch changes at least two visible figures incl. risks", async ({ page }) => {
  await page.goto("/ai-solutions");
  const snap = async () => ({
    bid: await page.getByTestId("launch-metric-estimation").innerText(),
    pm: await page.getByTestId("launch-metric-pm").innerText(),
    docs: await page.getByTestId("launch-metric-documents").innerText(),
    kpis: await page.getByTestId("hero-command-center").locator("dd").allInnerTexts(),
  });
  const seen = [] as Awaited<ReturnType<typeof snap>>[];
  for (const id of ["AT-001", "AT-002", "AT-003"]) {
    await selectProject(page, id);
    await expect(page.getByTestId("launch-metric-pm")).toContainText(id);
    await expect(page.getByTestId("launch-metric-documents")).toContainText(`on ${id}`);
    seen.push(await snap());
  }
  expect(new Set(seen.map((s) => s.bid)).size).toBe(3);
  expect(new Set(seen.map((s) => s.pm)).size).toBe(3);
  expect(new Set(seen.map((s) => s.docs)).size).toBeGreaterThan(1);
  expect(new Set(seen.map((s) => s.kpis.join("|"))).size).toBe(3);
});

test("hub document title is distinct", async ({ page }) => {
  await page.goto("/ai-solutions");
  await expect(page).toHaveTitle(/AI Command Center/);
  await page.goto("/");
  expect(await page.title()).not.toMatch(/AI Command Center/);
});

test("status wording and Overview vs AI Applications hrefs", async ({ page }, info) => {
  await page.goto("/status");
  await expect(page.locator("body")).toContainText(/stock\/illustrative/);
  await page.goto("/ai-solutions/estimation");
  if (info.project.name === "mobile") await page.getByTestId("mobile-nav-toggle").click();
  const nav = page.getByRole("navigation", { name: "Main navigation" });
  const ov = await nav.getByRole("link", { name: "Overview" }).getAttribute("href");
  const ap = await nav.getByRole("link", { name: "AI Applications" }).getAttribute("href");
  expect(ov).toMatch(/\/$/);
  expect(ap).toMatch(/\/ai-solutions\/?$/);
  expect(ov).not.toBe(ap);
});

test("click-all: landing and hub links/buttons are not no-ops", async ({ page }) => {
  await page.goto("/");
  // Landing logo is not a self-link.
  await expect(page.getByTestId("showcase-top-bar").locator("a[href='/']")).toHaveCount(0);
  for (const name of ["Feature status", "AI Command Center"]) {
    await page.goto("/");
    const before = page.url();
    await page.getByRole("link", { name }).first().click();
    await expect(page).not.toHaveURL(before);
  }
  await page.goto("/ai-solutions");
  const hrefs = await page.getByTestId("hero-command-center").locator("a[href]").evaluateAll((as) => as.map((a) => a.getAttribute("href")!));
  expect(hrefs.length).toBeGreaterThanOrEqual(6);
  for (const h of hrefs) {
    await page.goto("/ai-solutions");
    await page.locator(`[data-testid=hero-command-center] a[href='${h}']`).first().click();
    await expect(page).toHaveURL(new RegExp(h.replace(/\//g, "\\/") + "\\/?$"));
  }
  await page.goto("/ai-solutions");
  await page.getByTestId("reset-demo").click();
  await expect(page.getByTestId("reset-status")).toBeVisible();
  await page.getByTestId("back-to-showcase").click();
  await expect(page).toHaveURL(/\/$/);
});
