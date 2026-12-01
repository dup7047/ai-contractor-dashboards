import { test, expect } from "@playwright/test";
import { reducer } from "@/state/reducer";
import { seedState } from "@/state/seeds";
import {
  acceptRisk,
  addLeadTo,
  approveEstimate,
  assignTaskTo,
  bookSlotTo,
  decideOpportunity,
  flagRisk,
  inboundOpportunityId,
  logCallTo,
  resetAction,
  setRiskStatus,
  setActiveProject,
  subscribeDemoStore,
  emitDemoStore,
  select,
} from "@/lib/demoStore";
import { loadState, saveState, clearAll, KEYS } from "@/state/storage";
import type { CallRecord, Lead } from "@/data/types";

function installMemoryStorage() {
  const mem = new Map<string, string>();
  const storage = {
    get length() {
      return mem.size;
    },
    clear() {
      mem.clear();
    },
    getItem(k: string) {
      return mem.has(k) ? mem.get(k)! : null;
    },
    key(i: number) {
      return [...mem.keys()][i] ?? null;
    },
    removeItem(k: string) {
      mem.delete(k);
    },
    setItem(k: string, v: string) {
      mem.set(k, v);
    },
  } as Storage;
  const g = globalThis as { window?: { localStorage?: Storage; dispatchEvent?: (e: Event) => boolean } };
  const prev = g.window;
  g.window = {
    ...(g.window ?? {}),
    localStorage: storage,
    dispatchEvent: g.window?.dispatchEvent ?? (() => true),
  };
  return () => {
    if (prev) g.window = prev;
    else delete g.window;
  };
}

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
  expect(select.riskStatus(s, "R-1", "AT-001")).toBe("flagged");
  expect(s.projects["AT-001"].docs.riskStatus["R-1"]).toBe("flagged");
  s = reducer(s, decideOpportunity("OPP-001", "approved"));
  expect(s.global.bd.decisions["OPP-001"]).toBe("approved");
});

test("docs risk status is per-project, persists, and Reset restores open", () => {
  const restore = installMemoryStorage();
  clearAll();
  let s = seedState();
  expect(select.riskStatus(s, "R-1", "AT-001")).toBe("open");
  s = reducer(s, flagRisk("AT-001", "R-1"));
  s = reducer(s, acceptRisk("AT-002", "R-2"));
  s = reducer(s, setRiskStatus("AT-001", "R-3", "open"));
  expect(select.riskStatus(s, "R-1", "AT-001")).toBe("flagged");
  expect(select.riskStatus(s, "R-2", "AT-002")).toBe("accepted");
  expect(select.riskStatus(s, "R-2", "AT-001")).toBe("open");
  expect(select.riskStatusMap(s, "AT-001")["R-3"]).toBe("open");
  saveState(s);
  const loaded = loadState();
  expect(select.riskStatus(loaded, "R-1", "AT-001")).toBe("flagged");
  expect(select.riskStatus(loaded, "R-2", "AT-002")).toBe("accepted");
  expect(KEYS.project("AT-001")).toMatch(/project:AT-001/);
  const reset = reducer(loaded, resetAction());
  expect(select.riskStatus(reset, "R-1", "AT-001")).toBe("open");
  expect(select.riskStatusMap(reset, "AT-001")).toEqual({});
  clearAll();
  restore();
});

test("addLead appears as an inbound opportunity and increments the hub BD KPI", () => {
  let s = seedState();
  const before = select.inboundLeadCount(s);
  const kpiBefore = select.bdHubKpi(s);
  const lead: Lead = {
    id: "L-PROP",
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
  const inbound = select.inboundOpportunities(s);
  expect(inbound.some((o) => o.id === inboundOpportunityId("L-PROP") && o.inbound && o.stage === "discovery")).toBe(true);
  expect(inbound.find((o) => o.leadId === "L-PROP")?.title).toContain("Maria Gomez");
  expect(select.inboundLeadCount(s)).toBe(before + 1);
  expect(select.bdHubKpi(s)).toContain(`${select.inboundLeadCount(s)} inbound`);
  expect(select.bdHubKpi(s)).not.toBe(kpiBefore);
});

test("event bus emits on emitDemoStore", () => {
  const seen: string[] = [];
  const off = subscribeDemoStore((d) => seen.push(d.action.type));
  emitDemoStore(setActiveProject("AT-003"));
  off();
  emitDemoStore(setActiveProject("AT-001"));
  expect(seen).toEqual(["SET_ACTIVE_PROJECT"]);
});
