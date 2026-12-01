import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";
import type { Page } from "@playwright/test";

const BD = "/ai-solutions/business-development";
const EA = "/ai-solutions/executive-assistant";

const row = (page: Page, id: string) => page.locator(`[data-testid="opp-row-${id}"]:visible, [data-testid="opp-card-${id}"]:visible`).first();

for (const vp of [{ w: 1440, h: 900 }, { w: 390, h: 844 }]) {
  test.describe(`viewport ${vp.w}`, () => {
    test.use({ viewport: { width: vp.w, height: vp.h } });

    test("top recommendation follows the active project", async ({ page }) => {
      await page.goto(BD);
      await selectProject(page, "AT-002");
      const rec = page.getByTestId("panel-findings").first();
      await expect(rec).toContainText("Top recommendation");
      await expect(rec).not.toContainText("Midtown");
      await expect(rec).toContainText(/Brooklyn/);
      await selectProject(page, "AT-003");
      await expect(page.getByTestId("panel-findings").first()).not.toContainText("Midtown");
      await expect(page.getByTestId("panel-findings").first()).not.toContainText("Queens hotel");
      await expect(page.getByTestId("panel-findings").first()).toContainText(/Long Island City coworking|coworking floor/);
      await selectProject(page, "AT-001");
      await expect(page.getByTestId("panel-findings").first()).toContainText("Midtown");
    });

    for (const id of ["AT-001", "AT-002", "AT-003"]) {
      test(`sample search returns results on ${id} and keeps tabs usable`, async ({ page }) => {
        await page.goto(BD);
        if (id !== "AT-001") await selectProject(page, id);
        await page.getByTestId("bd-sample-query").click();
        await expect(page.getByTestId("bd-results-count")).not.toContainText("Showing 0 ");
        await expect(page.getByTestId("bd-results-count")).toContainText(/Showing [1-9]/);
        await expect(page.getByRole("tab", { name: /insights/i })).toBeVisible();
        await expect(page.getByRole("tab", { name: /activity/i })).toBeVisible();
        await page.getByRole("tab", { name: /activity/i }).click();
        await expect(page.getByRole("tab", { name: /activity/i })).toHaveAttribute("aria-selected", "true");
        await page.getByRole("tab", { name: /insights/i }).click();
        await expect(page.getByRole("tab", { name: /insights/i })).toHaveAttribute("aria-selected", "true");
      });
    }

    test("zero-result search keeps Insights and Activity usable", async ({ page }) => {
      await page.goto(BD);
      await page.getByTestId("bd-query-input").fill("hospital in Staten Island over $9M");
      await page.getByTestId("bd-query-submit").click();
      await expect(page.getByTestId("bd-results-count")).toContainText("Showing 0");
      await expect(page.getByRole("tab", { name: /activity/i })).toBeVisible();
      await page.getByRole("tab", { name: /activity/i }).click();
      await page.getByRole("tab", { name: /insights/i }).click();
      await expect(page.getByTestId("crm-tab-insights")).toBeVisible();
    });

    test("seeded inbound lead looks complete after Reset", async ({ page }) => {
      await page.goto(BD);
      await page.getByTestId("reset-demo").click();
      await expect(page.getByTestId("reset-status")).toContainText("Demo reset");
      await selectProject(page, "AT-002");
      const r = row(page, "INBOUND-L-203");
      await expect(r).toContainText("Wren Hollis");
      const txt = await r.innerText();
      expect(txt).not.toContain("$0");
      expect(txt).not.toMatch(/\b0% fit|\b0%\b/);
      expect(txt).not.toContain("Dec 31, 2026");
      expect(txt).not.toContain("Commercial office");
    });

    test("typed EA lead appears as residential inbound with fit, value and both contacts", async ({ page }) => {
      await page.goto(EA);
      await page.getByTestId("primary-action").click();
      const say = async (t: string) => {
        await page.getByTestId("call-input").fill(t);
        await page.getByTestId("call-send").click();
      };
      for (const t of ["Maria Lopez, homeowner", "kitchen and two bathrooms", "Brooklyn", "May", "Around $80k to $100k", "maria.lopez@example.com or 718-555-0199"]) await say(t);
      await page.getByTestId("call-option-1").click();
      await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
      const card = page.getByTestId("lead-card");
      await expect(card).toContainText("718-555-0199");
      await expect(card).toContainText("maria.lopez@example.com");
      await expect(card).not.toContainText("Phone pending");
      await expect(card).toContainText(/kitchen and two bathrooms/i);

      await page.goto(BD);
      const r = row(page, "INBOUND-L-105");
      await expect(r).toBeVisible();
      const txt = await r.innerText();
      expect(txt).toContain("Residential");
      expect(txt).not.toContain("Commercial office");
      expect(txt).toContain("$90,000");
      expect(txt).not.toContain("Dec 31, 2026");
      expect(txt).not.toMatch(/\b0%/);
    });
  });
}

test("approve then reject shows Rejected, not Bid", async ({ page }) => {
  await page.goto(BD);
  await page.getByTestId("opp-approve").click();
  await page.getByTestId("opp-reject").click();
  await expect(page.getByTestId("opp-decision-status")).toContainText("Rejected");
  await expect(page.getByTestId("opp-recommendation")).toContainText("Rejected");
  await expect(page.getByTestId("opp-recommendation")).not.toContainText(/Bid\/no-bid recommendation:\s*Bid/);
});

test("EA opens ready, not dead: Ready pill, big start button, one past transcript", async ({ page }) => {
  await page.goto(EA);
  const card = page.getByTestId("call-card");
  await expect(card.getByTestId("call-pill")).toHaveText(/Ready/);
  await expect(card).not.toContainText(/STANDBY/i);
  await expect(card.getByRole("button", { name: "Start simulated call" })).toBeVisible();
  await expect(card.getByTestId("past-transcript")).toHaveCount(1);
  await expect(page.getByTestId("live-transcript")).toContainText(/No call in progress/);
});

test("BD: no rail, no $0/0% placeholders, sample search is the one primary", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto(BD);
  await expect(page.getByTestId("bd-rail")).toHaveCount(0);
  await expect(page.getByTestId("bd-sample-query")).toHaveClass(/bg-teal-400/);
  await expect(page.getByTestId("primary-action")).not.toHaveClass(/bg-teal-400/);
  await expect(page.getByTestId("bd-query-submit")).not.toHaveClass(/bg-teal-400|bg-blue-600/);
  await expect(page.getByText(/deterministic/i)).toHaveCount(0);
  await expect(page.locator("body")).not.toContainText(/\$0 total|\$0\b.*\b0%/);
});
