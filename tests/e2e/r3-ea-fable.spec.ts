import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";
import type { Page } from "@playwright/test";

const EA = "/ai-solutions/executive-assistant";

async function say(page: Page, text: string) {
  await page.getByTestId("call-input").fill(text);
  await page.getByTestId("call-send").click();
}

test("M2: case-insensitive name parse ('This is Maria Gomez, I own a bakery')", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  await say(page, "This is Maria Gomez, I own a bakery");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Maria Gomez");
});

test("M2: lowercase intro and non-name phrases", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  await say(page, "hi, my name is jordan lee and I'm a property manager");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Jordan Lee");
});

test("M8: contact card does not clip at 390px", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto(EA);
  const card = page.getByTestId("lead-card");
  await card.scrollIntoViewIfNeeded();
  const name = card.locator("p.font-semibold").first();
  await expect(name).toBeVisible();
  const clipped = await name.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  expect(clipped).toBe(false);
  expect(await name.innerText()).not.toMatch(/…|\.\.\./);
  const overflow = await card.evaluate((el) => el.scrollWidth > el.clientWidth + 1);
  expect(overflow).toBe(false);
});

test("briefing proposal line follows real proposal state", async ({ page }) => {
  await page.goto(EA);
  await expect(page.getByTestId("briefing-bid")).toContainText("proposal");
  await page.goto("/ai-solutions/estimation");
  await page.getByRole("button", { name: "Generate proposal" }).click();
  await page.goto(EA);
  await expect(page.getByTestId("briefing-bid")).toContainText("proposal drafted, awaiting approval");
  await expect(page.getByTestId("briefing-bid")).not.toContainText("not yet generated");
});

test("calendar week header spans months and future weeks are bookable", async ({ page }) => {
  await page.goto(EA);
  const card = page.getByTestId("booking-card");
  await expect(card).toContainText("Week of Dec 7–11, 2026");
  await page.getByTestId("ea-cal-prev").click();
  await expect(card).toContainText("Week of Nov 30–Dec 4, 2026");
  await page.getByTestId("ea-cal-prev").isDisabled();
  await page.getByTestId("ea-cal-next").click();
  await page.getByTestId("ea-cal-next").click();
  await expect(card).toContainText("Week of Dec 14–18, 2026");
  // need a lead on file; AT-001 has seeded leads, so a future slot books
  const free = card.locator("button[data-testid^='slot-']:not([disabled])").first();
  await free.click();
  await expect(page.getByTestId("booking-status")).toContainText("Booked (mock): ");
  await expect(page.getByTestId("booking-status")).toContainText("Dec 1");
  await expect(card.getByText("Booked (mock)").first()).toBeVisible();
});

test("project switch still changes visible EA strings", async ({ page }) => {
  await page.goto(EA);
  await expect(page.getByTestId("briefing-project")).toContainText("AT-001");
  await selectProject(page, "AT-002");
  await expect(page.getByTestId("briefing-project")).toContainText("Marisol Quintero");
  await selectProject(page, "AT-003");
  await expect(page.getByTestId("briefing-project")).toContainText("Priya Nandakumar");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
});

test("click-all: inner nav, settings toggles, and calendar controls all do something", async ({ page }) => {
  await page.goto(EA);
  const views: [string, string][] = [["dashboard", "ea-dash-calls-handled"], ["contacts", ""], ["analytics", "ea-analytics-calls-answered"], ["settings", "ea-settings-status"], ["calendar", "booking-card"], ["calls", "call-history-row-C-001"]];
  for (const [v, probe] of views) {
    const btn = page.getByTestId(`ea-nav-${v}`);
    await btn.click();
    await expect(btn).toHaveAttribute("aria-current", /.+/);
    if (v === "contacts") await expect(page.getByText("Priya").or(page.getByText("Restaurant owner")).first()).toBeVisible();
    else if (v === "settings") await expect(page.getByTestId("ea-setting-greeting")).toBeVisible();
    else await expect(page.getByTestId(probe)).toBeVisible();
  }
  await page.getByTestId("ea-nav-settings").click();
  for (const k of ["greeting", "draft", "voicemail", "sms"]) {
    const t = page.getByTestId(`ea-setting-${k}`);
    const before = await t.getAttribute("aria-pressed");
    await t.click();
    await expect(t).not.toHaveAttribute("aria-pressed", before!);
    await expect(page.getByTestId("ea-settings-status")).toContainText("turned");
  }
  await page.getByTestId("ea-nav-calendar").click();
  const month = page.getByTestId("ea-cal-month");
  await page.getByTestId("ea-cal-next").click();
  await expect(page.getByTestId("booking-card")).toContainText("Dec 14–18");
  await page.getByTestId("ea-cal-prev").click();
  await expect(page.getByTestId("booking-card")).toContainText("Dec 7–11");
  await expect(month).toContainText("December 2026");
});
