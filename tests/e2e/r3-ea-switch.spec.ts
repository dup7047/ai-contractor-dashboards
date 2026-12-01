import { test, expect } from "./helpers";
import { selectProject } from "./selectProject";
import type { Page } from "@playwright/test";

const EA = "/ai-solutions/executive-assistant";

async function say(page: Page, text: string) {
  await page.getByTestId("call-input").fill(text);
  await page.getByTestId("call-send").click();
}

async function callToSlots(page: Page) {
  await page.getByTestId("primary-action").click();
  for (const t of ["Jordan Lee, property manager", "A 5,000 sq ft office renovation", "Midtown Manhattan", "February", "Around $500k", "212-555-0142"]) await say(page, t);
  await expect(page.getByTestId("call-status")).toContainText("question 7 of 7");
}

test("switching project changes visible EA content (KPIs, leads, briefing, calendar)", async ({ page }) => {
  await page.goto(EA);
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await expect(page.getByTestId("briefing-project")).toContainText("AT-001");

  await selectProject(page, "AT-002");
  await expect(page.getByTestId("kpi-leads")).toContainText("3");
  await expect(page.getByTestId("kpi-calls")).toContainText("5");
  await expect(page.getByTestId("kpi-followups")).toContainText("2");
  await expect(page.getByTestId("briefing-project")).toContainText("AT-002 · Brooklyn brownstone renovation: 5 calls logged, 3 leads, first lead Marisol Quintero");
  await expect(page.getByTestId("briefing-leads")).toContainText("1 consultation booked (mock): Tue, Dec 8 · 11:30 AM");
  await expect(page.getByTestId("call-history-row-C-201")).toBeVisible();
  await expect(page.getByTestId("call-history-row-C-001")).toHaveCount(0);
  await expect(page.getByText("Theodore Ashgrove").first()).toBeVisible();
  await expect(page.getByTestId("slot-S5")).toContainText("Booked (mock)");
  await expect(page.getByTestId("slot-S1")).toContainText("9:00 AM");

  await selectProject(page, "AT-003");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("kpi-calls")).toContainText("10");
  await expect(page.getByTestId("kpi-followups")).toContainText("4");
  await expect(page.getByTestId("briefing-project")).toContainText("AT-003 · Long Island City showroom refresh: 10 calls logged, 5 leads, first lead Priya Nandakumar");
  await expect(page.getByTestId("briefing-leads")).toContainText("2 consultations booked (mock)");
  await expect(page.getByText("Desmond Okafor").first()).toBeVisible();

  await selectProject(page, "AT-001");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await expect(page.getByTestId("call-history-row-C-001")).toBeVisible();
});

test("analytics and dashboard match header KPIs and bookings per project", async ({ page }) => {
  await page.goto(EA);
  for (const [id, calls, leads, booked] of [["AT-001", 8, 4, 0], ["AT-002", 5, 3, 1], ["AT-003", 10, 5, 2]] as const) {
    if (id !== "AT-001") await selectProject(page, id);
    await expect(page.getByTestId("kpi-calls")).toContainText(String(calls));
    await page.getByTestId("ea-nav-analytics").click();
    await expect(page.getByTestId("ea-analytics-calls-answered")).toContainText(`Calls answered${calls}`);
    await expect(page.getByTestId("ea-analytics-leads-created")).toContainText(`Leads created${leads}`);
    await expect(page.getByTestId("ea-analytics-consultations-booked")).toContainText(`Consultations booked${booked}`);
    await page.getByTestId("ea-nav-dashboard").click();
    await expect(page.getByTestId("ea-dash-calls-handled")).toContainText(String(calls));
    await expect(page.getByTestId("ea-dash-consultations-booked")).toContainText(String(booked));
    await page.getByTestId("ea-nav-calls").click();
  }
});

test("idle Incoming Call panel shows no past transcript", async ({ page }) => {
  await page.goto(EA);
  const live = page.getByTestId("live-transcript");
  await expect(live).toContainText("No call in progress");
  await expect(live).not.toContainText("C-001");
  await expect(live).not.toContainText("Thanks for calling Atlas");
  // past transcripts stay available in the call history view
  await page.getByTestId("call-history-row-C-001").getByText("View transcript for C-001").click();
  await expect(page.getByTestId("call-history-row-C-001")).toContainText("Thanks for calling Atlas Construction");
});

test("typed time books the matching slot; unparseable time re-prompts", async ({ page }) => {
  await page.goto(EA);
  await callToSlots(page);
  await say(page, "banana");
  await expect(page.getByTestId("call-transcript")).toContainText("couldn't tell which time");
  await expect(page.getByTestId("call-transcript")).not.toContainText("No time selected");
  await expect(page.getByTestId("call-status")).toContainText("question 7 of 7");
  await say(page, "Thursday 10am");
  await expect(page.getByTestId("call-status")).toContainText("Call complete");
  await expect(page.getByTestId("call-transcript")).toContainText("Booked (mock): Thu, Dec 10 · 10:00 AM");
  await expect(page.getByTestId("call-transcript")).not.toContainText("No time selected");
  await expect(page.getByTestId("slot-S10")).toContainText("Booked (mock)");
});

test("typed time books nearest open slot on another project", async ({ page }) => {
  await page.goto(EA);
  await selectProject(page, "AT-002");
  await callToSlots(page);
  await say(page, "Thursday 10am");
  await expect(page.getByTestId("call-status")).toContainText("Call complete · Lead L-204");
  await expect(page.getByTestId("call-transcript")).toContainText("Booked (mock): Thu, Dec 10 · 11:30 AM");
});

test("settings toggles flip aria-pressed and show a status line", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("ea-nav-settings").click();
  for (const k of ["greeting", "draft", "voicemail", "sms"]) {
    const t = page.getByTestId(`ea-setting-${k}`);
    const before = await t.getAttribute("aria-pressed");
    await t.click();
    await expect(t).toHaveAttribute("aria-pressed", before === "true" ? "false" : "true");
    await expect(page.getByTestId("ea-settings-status")).toContainText("turned");
  }
  await expect(page.getByTestId("ea-setting-voicemail")).toHaveText("On");
  await expect(page.getByTestId("ea-setting-voicemail-state")).toContainText("On:");
  await expect(page.getByTestId("ea-settings-status")).toContainText("2 of 4 settings on");
});
