import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";

type Case = { name: string; path: string; setup?: (page: import("@playwright/test").Page) => Promise<void>; marker: string };

const cases: Case[] = [
  { name: "hub", path: "/ai-solutions", marker: "launch-metric-estimation" },
  { name: "BD", path: "/ai-solutions/business-development", marker: "kpi-pipeline" },
  { name: "Estimation", path: "/ai-solutions/estimation", marker: "est-bid" },
  {
    name: "PM",
    path: "/ai-solutions/project-management",
    setup: async (page) => {
      await page.getByTestId("primary-action").click();
      await expect(page.getByTestId("report-field-workforce")).toBeVisible();
    },
    marker: "report-field-workforce",
  },
  { name: "Doc & Risk", path: "/ai-solutions/document-intelligence", marker: "docs-project-note" },
  { name: "EA", path: "/ai-solutions/executive-assistant", marker: "kpi-leads" },
];

for (const c of cases) {
  test(`dropdown changes visible data on ${c.name}`, async ({ page }) => {
    await page.goto(c.path);
    await expect(page.getByTestId("project-selector")).toBeEnabled();
    await selectProject(page, "AT-001");
    if (c.setup) await c.setup(page);
    const v1 = (await page.getByTestId(c.marker).innerText()).trim();
    await selectProject(page, "AT-002");
    if (c.setup) await c.setup(page);
    const v2 = (await page.getByTestId(c.marker).innerText()).trim();
    expect(v2, `${c.name} AT-002 should differ from AT-001`).not.toBe(v1);
    await selectProject(page, "AT-003");
    if (c.setup) await c.setup(page);
    const v3 = (await page.getByTestId(c.marker).innerText()).trim();
    expect(v3, `${c.name} AT-003 should differ from AT-002`).not.toBe(v2);
    expect(new Set([v1, v2, v3]).size).toBe(3);
  });
}
