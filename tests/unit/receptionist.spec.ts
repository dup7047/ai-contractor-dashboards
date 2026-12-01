import { test, expect } from "@playwright/test";
import { seedState } from "../../src/state/seeds";
import { buildBriefing } from "../../src/lib/briefing";
import { sessionToLead, startSession, step, stepOptions } from "../../src/lib/receptionist";

test("default chip path creates L-105", () => {
  let s = startSession("L-105");
  const answers = ["Jordan Lee, commercial property manager", "About a 5,000 sq. ft. office renovation", "Midtown Manhattan", "February, ideally", "Around $550k to $600k", "212-555-0142"];
  for (const a of answers) {
    expect(stepOptions(s)[0]).toBe(a);
    s = step(s, a);
  }
  expect(s.step).toBe("slots");
  s = step(s, stepOptions(s)[0]);
  expect(s.done).toBe(true);
  const lead = sessionToLead(s, "L-105");
  expect(lead).toMatchObject({ id: "L-105", scope: "5,000 sq. ft. office", location: "Midtown Manhattan", timeline: "February", budget: "$550k to $600k", contact: "212-555-0142", source: "simulated-call" });
  expect(lead.caller).toBe("Jordan Lee (Commercial property manager)");
  expect(lead.nextStep).toBe("Consultation booked (mock): Mon, Dec 7 · 10:00 AM");
});

test("unparseable free text becomes Unknown and the dialog continues", () => {
  let s = startSession();
  for (const a of ["zzz", "hmm", "no idea", "whenever", "Not sure yet", "nothing"]) s = step(s, a);
  expect(s.step).toBe("slots");
  s = step(s, "whatever");
  expect(s.done).toBe(false); // not a time: the caller is asked to pick one
  expect(s.turns.at(-1)!.text).toContain("couldn't tell which time");
  s = step(s, "skip");
  expect(s.done).toBe(true);
  const lead = sessionToLead(s, "L-105");
  for (const k of ["caller", "scope", "location", "timeline", "budget", "contact"] as const) expect(lead[k]).toBe("Unknown");
  expect(lead.nextStep).toBe("Consultation requested");
});

test("busy slot is refused", () => {
  let s = startSession();
  for (let i = 0; i < 6; i++) s = step(s, "x");
  s = step(s, "S2");
  expect(s.done).toBe(false);
  expect(s.turns.at(-1)!.text).toContain("not available");
});

test("briefing reflects state", () => {
  const st = seedState();
  const b = buildBriefing(st);
  expect(b.date).toBe("Tue, Dec 1, 2026");
  expect(b.bullets.find((x) => x.id === "risks")!.text).toContain("drywall");
  expect(b.bullets.find((x) => x.id === "contract")!.text).toContain("July 3, 2027");
  st.projects["AT-001"].assistant.followUps[0].status = "approved";
  expect(buildBriefing(st).bullets.find((x) => x.id === "followups")!.text).toContain("2 follow-up");
});
