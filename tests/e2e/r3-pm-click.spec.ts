import { test, expect } from "./helpers";

const PM = "/ai-solutions/project-management";

const NAV = [
  { id: "site-cameras", hash: "#site-photos", heading: "Site photos" },
  { id: "schedule", hash: "#schedule", heading: "Schedule" },
  { id: "daily-report", hash: "#daily-report", heading: "Daily Site Reporting Assistant" },
  { id: "reports", hash: "#alerts", heading: "AI alerts and risks" },
  { id: "settings", hash: "#task-queue", heading: "Task queue" },
];

test("PM inner nav: each item targets a unique, visible section", async ({ page }) => {
  await page.goto(PM);
  expect(new Set(NAV.map((n) => n.hash)).size).toBe(NAV.length);
  for (const n of [...NAV, ...NAV.slice().reverse()]) {
    const link = page.getByTestId(`pm-nav-${n.id}`);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${n.hash}$`));
    await expect(link).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("heading", { name: n.heading, exact: true }).first()).toBeInViewport();
    for (const o of NAV.filter((x) => x !== n)) await expect(page.getByTestId(`pm-nav-${o.id}`)).not.toHaveAttribute("aria-current", "page");
  }
});

test("PM quiet day: recommended action is neutral, not a green Unknown", async ({ page }) => {
  await page.goto(PM);
  await page.getByTestId("site-note-sample-quiet").click();
  await page.getByTestId("primary-action").click();
  const rec = page.getByTestId("report-field-recommendedAction");
  await expect(rec).toHaveAttribute("data-state", "none");
  await expect(rec).toContainText("No action recommended");
  await expect(rec).not.toHaveClass(/teal|green/);
  await expect(rec.locator("[class*='teal'], [class*='green'], [class*='emerald']")).toHaveCount(0);
});

test("PM print: compact print stylesheet hook is present", async ({ page }) => {
  await page.goto(PM);
  await expect(page.locator(".pm-print")).toHaveCount(1);
  await page.emulateMedia({ media: "print" });
  // chrome is removed from layout, not just hidden, so no blank leading page
  await expect(page.getByTestId("sidebar")).toBeHidden();
  const h = await page.evaluate(() => document.documentElement.scrollHeight);
  expect(h).toBeLessThan(2400);
});
