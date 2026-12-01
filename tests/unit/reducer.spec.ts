import { test, expect } from "@playwright/test";
import { reducer } from "../../src/state/reducer";
import { seedState } from "../../src/state/seeds";
import { qualifiedCount, storyFlags, estimateFor } from "../../src/state/selectors";

test("seeds", () => {
  const s = seedState();
  expect(s.activeProjectId).toBe("AT-001");
  expect(estimateFor(s, "AT-001").bid).toBe(575000);
  expect(estimateFor(s, "AT-003").bid).toBe(345000);
  expect(qualifiedCount(s)).toBe(7);
  expect(s.projects["AT-001"].assistant.leads).toHaveLength(4);
  expect(s.projects["AT-001"].assistant.calls).toHaveLength(8);
  expect(s.projects["AT-001"].assistant.followUps).toHaveLength(3);
});

test("project state is isolated", () => {
  let s = seedState();
  s = reducer(s, { type: "EST_PATCH", projectId: "AT-002", patch: { sqft: 9000 } });
  expect(s.projects["AT-002"].estimate.sqft).toBe(9000);
  expect(s.projects["AT-001"].estimate.sqft).toBe(5000);
  s = reducer(s, { type: "SET_ACTIVE_PROJECT", id: "AT-003" });
  expect(s.activeProjectId).toBe("AT-003");
});

test("story flags derive from state", () => {
  let s = seedState();
  expect(Object.values(storyFlags(s)).some(Boolean)).toBe(false);
  s = reducer(s, { type: "BD_DECIDE", oppId: "OPP-001", decision: "approved" });
  s = reducer(s, { type: "EST_PATCH", projectId: "AT-001", patch: { proposal: "draft" } });
  s = reducer(s, { type: "DOCS_PATCH", patch: { analyzed: true } });
  const f = storyFlags(s);
  expect([f.discovered, f.estimated, f.contractReviewed, f.tracked, f.commsHandled]).toEqual([true, true, true, false, false]);
});

test("reject lowers qualified count", () => {
  let s = seedState();
  s = reducer(s, { type: "BD_DECIDE", oppId: "OPP-001", decision: "rejected" });
  expect(qualifiedCount(s)).toBe(6);
});

test("RESET returns seeds", () => {
  let s = seedState();
  s = reducer(s, { type: "BD_DECIDE", oppId: "OPP-001", decision: "approved" });
  s = reducer(s, { type: "SET_ACTIVE_PROJECT", id: "AT-002" });
  s = reducer(s, { type: "PM_PATCH", projectId: "AT-001", patch: { reviewedRiskIds: ["R-1"] } });
  expect(reducer(s, { type: "RESET" })).toEqual(seedState());
});

test("docs state is per project and Reset clears it", () => {
  let s = seedState();
  s = reducer(s, { type: "SET_ACTIVE_PROJECT", id: "AT-002" });
  s = reducer(s, { type: "DOCS_PATCH", patch: { analyzed: true } });
  expect(s.projects["AT-002"].docs.analyzed).toBe(true);
  expect(s.projects["AT-001"].docs.analyzed).toBe(false);
  expect(storyFlags(s).contractReviewed).toBe(false);
  expect(reducer(s, { type: "RESET" }).projects["AT-002"].docs.analyzed).toBe(false);
});
