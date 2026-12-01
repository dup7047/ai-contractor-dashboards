import { test, expect } from "@playwright/test";
import { DEFAULT_SITE_NOTE, QUIET_SITE_NOTE, quietSiteNoteFrom, siteNoteSeeds } from "../../src/data/siteNotes";
import { progressByProject } from "../../src/data/schedule";
import { parseSiteNote, buildDailyReport, reportToText, splitSentences } from "../../src/lib/siteReport";

test("default note yields the six exact fields", () => {
  const f = parseSiteNote(DEFAULT_SITE_NOTE).fields;
  expect(f.workforce.value).toBe("12 workers");
  expect(f.electrical.value).toBe("Second floor complete");
  expect(f.plumbing.value).toBe("80% complete");
  expect(f.materialDelivery.value).toBe("Drywall delayed 3 days");
  expect(f.scheduleRisk.value).toBe("Interior finishing");
  expect(f.recommendedAction.value).toBe("Contact drywall supplier to confirm revised delivery date and evaluate schedule impact.");
});

test("quiet-day note has a lower crew and no deliveries", () => {
  const f = parseSiteNote(QUIET_SITE_NOTE).fields;
  expect(f.electrical.value).toBe("Unknown");
  expect(f.workforce.value).toBe("9 workers");
  expect(f.plumbing.value).toBe("Unknown");
  expect(f.materialDelivery.value).toBe("No deliveries");
  expect(f.scheduleRisk.value).toBe("None identified in this note");
});

test("every input sentence is preserved", () => {
  const note = `${DEFAULT_SITE_NOTE} The inspector visited at noon. Parking was tight.`;
  const r = parseSiteNote(note);
  const text = reportToText(r, "AT-001", "Midtown");
  for (const s of splitSentences(note)) expect(text).toContain(s);
  expect(r.additionalNotes).toEqual(["The inspector visited at noon.", "Parking was tight."]);
});

test("empty note is all Unknown", () => {
  const r = parseSiteNote("");
  for (const v of Object.values(r.fields)) expect(v.value).toBe("Unknown");
});

test("AT-002 and AT-003 seeded notes parse to their distinctive fields", () => {
  const a = parseSiteNote(siteNoteSeeds["AT-002"]).fields;
  expect(a.workforce.value).toBe("14 workers");
  expect(a.plumbing.value).toBe("40% complete");
  expect(a.materialDelivery.value).toMatch(/window/i);
  const c = parseSiteNote(siteNoteSeeds["AT-003"]).fields;
  expect(c.workforce.value).toBe("8 workers");
});

test("buildDailyReport uses sliders and only that project's trades", () => {
  const a1 = progressByProject["AT-001"];
  const r1 = buildDailyReport(DEFAULT_SITE_NOTE, a1);
  expect(r1.fields.workforce.value).toBe("12 workers");
  expect(r1.fields.electrical.value).toBe("50% complete");
  expect(r1.fields.plumbing.value).toBe("80% complete");
  expect(r1.trades?.map((t) => t.key)).toEqual(a1.map((t) => t.key));
  expect(r1.trades?.some((t) => t.key === "plumbing")).toBe(true);

  const a3 = progressByProject["AT-003"];
  const r3 = buildDailyReport(siteNoteSeeds["AT-003"], a3);
  expect(r3.fields.workforce.value).toBe("8 workers");
  expect(r3.fields.electrical.value).toBe("100% complete");
  expect(r3.fields.paint.value).toBe("85% complete");
  expect(r3.fields.plumbing).toBeUndefined();
  expect(r3.trades?.map((t) => t.key)).toEqual(a3.map((t) => t.key));
  expect(r3.trades?.some((t) => t.key === "plumbing")).toBe(false);
  const text = reportToText(r3, "AT-003", "Showroom");
  expect(text).not.toMatch(/Plumbing/);
  expect(text).toContain("Paint: 85% complete");
});

test("quietSiteNoteFrom drops crew and says no deliveries", () => {
  expect(quietSiteNoteFrom(siteNoteSeeds["AT-001"])).toBe("We had 9 workers on site. No deliveries today.");
  expect(quietSiteNoteFrom(siteNoteSeeds["AT-003"])).toBe("We had 5 workers on site. No deliveries today.");
});
