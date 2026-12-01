import type { Page } from "@playwright/test";
import { test, expect } from "./helpers";

const EA = "/ai-solutions/executive-assistant";

const say = async (page: Page, text: string) => {
  await page.getByTestId("call-input").fill(text);
  await page.getByTestId("call-send").click();
};

test("Assistant: seed state, history transcripts, follow-ups and briefing", async ({ page }) => {
  await page.goto(EA);
  await expect(page.getByTestId("kpi-leads")).toContainText("4");
  await expect(page.getByTestId("kpi-calls")).toContainText("8");
  await expect(page.getByTestId("kpi-followups")).toContainText("3");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Commercial property manager");
  await expect(page.getByTestId("lead-field-scope")).toContainText("5,000 sq. ft. office");
  await expect(page.getByTestId("lead-field-location")).toContainText("Manhattan");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation requested");
  await expect(page.getByTestId("call-panel")).toHaveCount(0);
  await expect(page.getByTestId("leads-table").locator("tbody tr")).toHaveCount(4);
  await expect(page.getByTestId("booking-status")).toContainText("No appointment booked yet (mock)");

  // call history rows and transcript disclosure
  await expect(page.locator('[data-testid^="call-history-row-"]')).toHaveCount(8);
  const row = page.getByTestId("call-history-row-C-001");
  await expect(row).toContainText("Restaurant owner");
  await expect(row).toContainText("Lead L-101 created");
  await expect(row.getByText("Thanks for calling Atlas Construction. Who am I speaking with")).toBeHidden();
  await row.getByText("View transcript for C-001").click();
  await expect(row.getByText("Thanks for calling Atlas Construction. Who am I speaking with")).toBeVisible();
  await expect(row).toContainText("2,400 sq. ft. restaurant build-out in Hoboken");
  await expect(row).toContainText("00:12");
  await page.getByTestId("call-history-row-C-003").getByText("View transcript for C-003").click();
  await expect(page.getByTestId("call-history-row-C-003")).toContainText("Routed to accounting");

  // briefing at seed state
  const b = page.getByTestId("exec-briefing");
  await expect(b).toContainText("Tue, Dec 1, 2026");
  await expect(page.getByTestId("briefing-opps")).toContainText("7 qualified opportunities");
  await expect(page.getByTestId("briefing-opps")).toContainText("Midtown office fit-out at 96%");
  await expect(page.getByTestId("briefing-bid")).toContainText("$575,000");
  await expect(page.getByTestId("briefing-bid")).toContainText("proposal not yet generated");
  await expect(page.getByTestId("briefing-risks")).toContainText("3 project risks awaiting review: drywall delay on AT-001");
  await expect(page.getByTestId("briefing-contract")).toContainText("July 3, 2027");
  await expect(page.getByTestId("briefing-contract")).toContainText("5 business days");
  await expect(page.getByTestId("briefing-leads")).toContainText("4 leads on file (0 from simulated calls); 0 consultations booked");
  await expect(page.getByTestId("briefing-followups")).toContainText("3 follow-up drafts awaiting approval");

  // approve seed follow-ups
  await expect(page.getByTestId("followup-FU-1")).toContainText("Draft, awaiting approval");
  await page.getByTestId("followup-approve-FU-1").click();
  await expect(page.getByTestId("followup-FU-1")).toContainText("Approved (demo, not sent)");
  await expect(page.getByTestId("followup-approve-FU-1")).toBeDisabled();
  await expect(page.getByTestId("kpi-followups")).toContainText("2");
  await expect(page.getByTestId("briefing-followups")).toContainText("2 follow-up drafts");
  await page.getByTestId("followup-approve-FU-2").click();
  await page.getByTestId("followup-approve-FU-3").click();
  await expect(page.getByTestId("kpi-followups")).toContainText("0");
  await expect(page.getByTestId("briefing-followups")).toContainText("0 follow-up drafts");
});

test("Assistant: simulated call with free-text answers fills the structured lead", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  await expect(page.getByTestId("call-panel")).toContainText("Simulated call · text only · no telephony");
  await expect(page.getByTestId("call-status")).toContainText("Call in progress · question 1 of 7");
  await expect(page.getByTestId("call-message-1")).toContainText("Who am I speaking with");
  // fields are Pending until asked, and the lead card is "being captured"
  await expect(page.getByTestId("lead-card")).toContainText("Lead being captured · L-105");
  await expect(page.getByTestId("lead-field-scope")).toContainText("Pending");

  await say(page, "Priya Natarajan, building owner");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Priya Natarajan");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Building owner");
  await expect(page.getByTestId("call-message-2")).toContainText("Priya Natarajan, building owner");
  await expect(page.getByTestId("call-message-3")).toContainText("Thanks, Priya.");
  await expect(page.getByTestId("lead-field-scope")).toContainText("Pending");
  await say(page, "A 12,500 sq ft warehouse conversion");
  await expect(page.getByTestId("lead-field-scope")).toContainText("12,500 sq. ft. warehouse");
  await say(page, "It's in Hoboken");
  await expect(page.getByTestId("lead-field-location")).toContainText("Hoboken");
  await say(page, "We want to start in September");
  await expect(page.getByTestId("lead-field-timeline")).toContainText("September");
  await say(page, "Our budget is $1.2M");
  await expect(page.getByTestId("lead-field-budget")).toContainText("$1.2M");
  await say(page, "Email priya.n@example.com");
  await expect(page.getByTestId("lead-field-contact")).toContainText("priya.n@example.com");
  await expect(page.getByTestId("call-status")).toContainText("question 7 of 7");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("In progress");
  // a busy slot typed in is refused; the call stays on the slots step
  await say(page, "Mon, Dec 7 · 1:00 PM");
  await expect(page.getByTestId("call-transcript")).toContainText("is not available");
  await expect(page.getByTestId("call-status")).toContainText("question 7 of 7");
  // pick a free slot from the calendar (not the chips)
  await expect(page.getByTestId("slot-S2")).toBeDisabled();
  await page.getByTestId("slot-S5").click();
  await expect(page.getByTestId("call-status")).toContainText("Call complete · Lead L-105 created (mock)");
  await expect(page.getByTestId("call-input")).toHaveCount(0);

  const label = "Tue, Dec 8 · 1:00 PM";
  await expect(page.getByTestId("lead-card")).toContainText("Latest lead · L-105");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Priya Natarajan (Building owner)");
  await expect(page.getByTestId("lead-field-scope")).toContainText("12,500 sq. ft. warehouse");
  await expect(page.getByTestId("lead-field-location")).toContainText("Hoboken");
  await expect(page.getByTestId("lead-field-timeline")).toContainText("September");
  await expect(page.getByTestId("lead-field-budget")).toContainText("$1.2M");
  await expect(page.getByTestId("lead-field-contact")).toContainText("priya.n@example.com");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText(`Consultation booked (mock): ${label}`);
  await expect(page.getByTestId("call-transcript")).toContainText("Booked (mock)");
  await expect(page.getByTestId("slot-S5")).toContainText("Booked (mock)");
  await expect(page.getByTestId("slot-S5")).toBeDisabled();
  await expect(page.getByTestId("booking-status")).toContainText(`Booked (mock): ${label}`);

  // KPIs, tables, history, follow-up, briefing
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("kpi-calls")).toContainText("9");
  await expect(page.getByTestId("kpi-followups")).toContainText("4");
  const leads = page.getByTestId("leads-table");
  await expect(leads.locator("tbody tr")).toHaveCount(5);
  await expect(leads).toContainText("12,500 sq. ft. warehouse");
  await expect(leads).toContainText("priya.n@example.com");
  const hist = page.getByTestId("call-history-row-C-009");
  await expect(hist).toContainText("Priya Natarajan");
  await expect(hist).toContainText("Lead L-105 created (mock)");
  await hist.getByText("View transcript for C-009").click();
  await expect(hist).toContainText("Our budget is $1.2M");
  await expect(hist).toContainText("It's in Hoboken");
  await expect(page.getByTestId("followup-FU-4")).toContainText("L-105");
  await expect(page.getByTestId("followup-FU-4")).toContainText("Draft, awaiting approval");
  await expect(page.getByTestId("briefing-leads")).toContainText("5 leads on file (1 from simulated calls); 1 consultation booked (mock)");
  await expect(page.getByTestId("briefing-leads")).toContainText(label);
  await expect(page.getByTestId("briefing-followups")).toContainText("4 follow-up drafts");
  await page.getByTestId("followup-approve-FU-4").click();
  await expect(page.getByTestId("followup-FU-4")).toContainText("Approved (demo, not sent)");
  await expect(page.getByTestId("kpi-followups")).toContainText("3");

  // persisted across reload
  await page.reload();
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("slot-S5")).toContainText("Booked (mock)");
});

test("Assistant: quick-reply chips run the default call and book from the dialog", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  for (let i = 0; i < 6; i++) await page.getByTestId("call-option-1").click();
  // chips on the slots step are the free slots only (busy and booked excluded)
  await expect(page.locator('[data-testid^="call-option-"]')).toHaveCount(11);
  await expect(page.getByTestId("call-option-1")).toContainText("Mon, Dec 7 · 10:00 AM");
  await page.getByTestId("call-option-1").click();
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await expect(page.getByTestId("lead-field-caller")).toContainText("Jordan Lee (Commercial property manager)");
  await expect(page.getByTestId("lead-field-scope")).toContainText("5,000 sq. ft. office");
  await expect(page.getByTestId("lead-field-location")).toContainText("Midtown Manhattan");
  await expect(page.getByTestId("lead-field-timeline")).toContainText("February");
  await expect(page.getByTestId("lead-field-budget")).toContainText("$550k to $600k");
  await expect(page.getByTestId("lead-field-contact")).toContainText("212-555-0142");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation booked (mock): Mon, Dec 7 · 10:00 AM");
  await expect(page.getByTestId("slot-S1")).toContainText("Booked (mock)");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("kpi-calls")).toContainText("9");
  await expect(page.getByTestId("kpi-followups")).toContainText("4");
});

test("Assistant: no slot chosen, then book from the calendar updates lead and next step", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  // clicking the calendar before the slots step is refused
  await page.getByTestId("slot-S4").click();
  await expect(page.getByTestId("booking-status")).toContainText("Answer the call questions first");
  await expect(page.getByTestId("slot-S4")).not.toContainText("Booked (mock)");
  for (let i = 0; i < 5; i++) await page.getByTestId("call-option-1").click();
  await page.getByTestId("call-option-1").click(); // contact
  await say(page, "No thanks, I'll call back");
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation requested");
  await expect(page.getByTestId("booking-status")).toContainText("No appointment booked");
  await expect(page.getByTestId("briefing-leads")).toContainText("0 consultations booked");
  // now book from the calendar
  await page.getByTestId("slot-S4").click();
  await expect(page.getByTestId("booking-status")).toContainText("Booked (mock): Tue, Dec 8 · 10:00 AM for L-105");
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation booked (mock): Tue, Dec 8 · 10:00 AM");
  await expect(page.getByTestId("slot-S4")).toContainText("Booked (mock)");
  await expect(page.getByTestId("slot-S4")).toBeDisabled();
  await expect(page.getByTestId("leads-table")).toContainText("Consultation booked (mock): Tue, Dec 8 · 10:00 AM");
  await expect(page.getByTestId("briefing-leads")).toContainText("1 consultation booked (mock)");
  // busy slots can't be booked
  await expect(page.getByTestId("slot-S7")).toBeDisabled();
  await expect(page.getByTestId("slot-S7")).toContainText("Busy");
});

test("Assistant: unparseable answers stay Unknown, nothing invented", async ({ page }) => {
  await page.goto(EA);
  await page.getByTestId("primary-action").click();
  for (const reply of ["zzz", "???", "qqq", "hmm", "no idea", "none", "skip"]) await say(page, reply);
  await expect(page.getByTestId("call-status")).toContainText("Lead L-105 created");
  for (const k of ["caller", "scope", "location", "timeline", "budget", "contact"]) {
    await expect(page.getByTestId(`lead-field-${k}`)).toContainText("Unknown");
  }
  await expect(page.getByTestId("lead-field-nextStep")).toContainText("Consultation requested");
  await expect(page.getByTestId("call-transcript")).toContainText("I'll note that as unknown");
  await expect(page.getByTestId("kpi-leads")).toContainText("5");
  await expect(page.getByTestId("leads-table")).not.toContainText("Manhattan 5,000");
});
