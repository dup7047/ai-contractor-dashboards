import { test, expect } from "@playwright/test";
import { reducer } from "@/state/reducer";
import { seedState } from "@/state/seeds";
import {
  addLeadTo,
  approveEstimate,
  assignTaskTo,
  bookSlotTo,
  decideOpportunity,
  flagRisk,
  logCallTo,
  setActiveProject,
  subscribeDemoStore,
  emitDemoStore,
  select,
} from "@/lib/demoStore";
import type { CallRecord, Lead } from "@/data/types";

test("setActiveProject and approveEstimate reduce", () => {
  let s = seedState();
  s = reducer(s, setActiveProject("AT-002"));
  expect(s.activeProjectId).toBe("AT-002");
  s = reducer(s, approveEstimate("AT-002"));
  expect(s.projects["AT-002"].estimate.proposal).toBe("approved");
  expect(s.projects["AT-001"].estimate.proposal).toBe("none");
});

test("addLead, bookSlot, logCall append without duplicates", () => {
  let s = seedState();
  const lead: Lead = {
    id: "L-TEST",
    caller: "Maria Gomez",
    scope: "bakery kitchen",
    location: "Queens",
    timeline: "spring",
    budget: "120000",
    contact: "maria@example.com",
    nextStep: "Book a visit",
    source: "simulated-call",
  };
  s = reducer(s, addLeadTo(s, lead));
  s = reducer(s, addLeadTo(s, lead));
  expect(select.leads(s).filter((l) => l.id === "L-TEST")).toHaveLength(1);
  s = reducer(s, bookSlotTo(s, "slot-test"));
  s = reducer(s, bookSlotTo(s, "slot-test"));
  expect(select.bookings(s).filter((id) => id === "slot-test")).toHaveLength(1);
  const rec: CallRecord = {
    id: "C-TEST",
    date: "2026-12-01",
    caller: "Maria Gomez",
    summary: "Bakery inquiry",
    outcome: "Booked",
    duration: "2:05",
    transcript: [],
  };
  s = reducer(s, logCallTo(s, rec));
  expect(s.projects[s.activeProjectId].assistant.calls.some((c) => c.id === "C-TEST")).toBe(true);
});

test("assignTask, flagRisk, decideOpportunity", () => {
  let s = seedState();
  s = reducer(s, assignTaskTo(s, "AT-001", { title: "Draft follow-up", assignee: "Alex" }));
  expect(select.tasks(s, "AT-001").some((t) => t.title === "Draft follow-up")).toBe(true);
  s = reducer(s, flagRisk("AT-001", "R-1"));
  expect(s.projects["AT-001"].pm.inspectedRiskId).toBe("R-1");
  s = reducer(s, decideOpportunity("OPP-001", "approved"));
  expect(s.global.bd.decisions["OPP-001"]).toBe("approved");
});

test("event bus emits on emitDemoStore", () => {
  const seen: string[] = [];
  const off = subscribeDemoStore((d) => seen.push(d.action.type));
  emitDemoStore(setActiveProject("AT-003"));
  off();
  emitDemoStore(setActiveProject("AT-001"));
  expect(seen).toEqual(["SET_ACTIVE_PROJECT"]);
});
