import { test, expect } from "@playwright/test";
import { DEFAULT_SITE_NOTE, QUIET_SITE_NOTE } from "../../src/data/siteNotes";
import { parseSiteNote, reportToText, splitSentences } from "../../src/lib/siteReport";

test("default note yields the six exact fields", () => {
  const f = parseSiteNote(DEFAULT_SITE_NOTE).fields;
  expect(f.workforce.value).toBe("12 workers");
  expect(f.electrical.value).toBe("Second floor complete");
  expect(f.plumbing.value).toBe("80% complete");
  expect(f.materialDelivery.value).toBe("Drywall delayed 3 days");
  expect(f.scheduleRisk.value).toBe("Interior finishing");
  expect(f.recommendedAction.value).toBe("Contact drywall supplier to confirm revised delivery date and evaluate schedule impact.");
});

test("quiet-day note leaves Electrical Unknown", () => {
  const f = parseSiteNote(QUIET_SITE_NOTE).fields;
  expect(f.electrical.value).toBe("Unknown");
  expect(f.workforce.value).toBe("9 workers");
  expect(f.plumbing.value).toBe("95% complete");
  expect(f.materialDelivery.value).toBe("Flooring delivered");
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

test("AT-002 and AT-003 seeded notes parse to their distinctive fields", async () => {
  const { siteNoteSeeds } = await import("../../src/data/siteNotes");
  const a = parseSiteNote(siteNoteSeeds["AT-002"]).fields;
  expect(a.workforce.value).toBe("14 workers");
  expect(a.plumbing.value).toBe("40% complete");
  expect(a.materialDelivery.value).toMatch(/window/i);
  const c = parseSiteNote(siteNoteSeeds["AT-003"]).fields;
  expect(c.workforce.value).toBe("8 workers");
});
