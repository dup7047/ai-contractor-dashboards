import { test, expect } from "@playwright/test";
import { opportunities } from "../../src/data/opportunities";
import { projects } from "../../src/data/projects";
import { portfolioDeadlines } from "../../src/data/schedule";
import { risks } from "../../src/data/risks";
import { slots } from "../../src/data/slots";
import { websites } from "../../src/data/websites";
import { agreementText } from "../../src/data/agreement";
import { leads } from "../../src/data/leads";
import { calls } from "../../src/data/calls";
import { subcontractors } from "../../src/data/subcontractors";
import { photos } from "../../src/data/photos";
import { quotes } from "../../src/data/quotes";
import { rateFor } from "../../src/data/rates";
import { computeEstimate, markupToMargin } from "../../src/lib/estimator";
import { addDays, daysBetween, DEMO_TODAY } from "../../src/lib/demoDate";

test("28 opportunities, $12.4M, 7 with fit >= 85", () => {
  expect(opportunities).toHaveLength(28);
  expect(opportunities.reduce((s, o) => s + o.value, 0)).toBe(12_604_456); // AT-002 deal value aligned to $624,456 bid
  expect(opportunities.filter((o) => o.fitScore >= 85)).toHaveLength(7);
  const top = [...opportunities].sort((a, b) => b.fitScore - a.fitScore).slice(0, 3).map((o) => o.id);
  expect(top).toEqual(["OPP-001", "OPP-002", "OPP-003"]);
});

test("fit factors sum to score and respect maxima", () => {
  for (const o of opportunities) {
    const f = o.fitFactors;
    expect(f.sector + f.location + f.size + f.timeline).toBe(o.fitScore);
    expect(f.sector).toBeLessThanOrEqual(40);
    expect(f.location).toBeLessThanOrEqual(25);
    expect(f.size).toBeLessThanOrEqual(20);
    expect(f.timeline).toBeLessThanOrEqual(15);
  }
});

test("fictional contact details", () => {
  for (const o of opportunities) {
    expect(o.customer.email).toMatch(/^[a-z.]+@example\.com$/);
    expect(o.customer.phone).toMatch(/^\d{3}-555-01\d\d$/);
  }
  for (const l of leads) expect(l.contact).toMatch(/555-01\d\d/);
});

test("OPP-001 deadline is 17 days out", () => {
  const o = opportunities[0];
  expect(o.title).toBe("Midtown office fit-out");
  expect(daysBetween(DEMO_TODAY, o.deadline)).toBe(17);
});

test("projects, risks, deadlines, slots, websites", () => {
  expect(projects).toHaveLength(8);
  expect(projects.filter((p) => p.selectable).map((p) => p.id)).toEqual(["AT-001", "AT-002", "AT-003"]);
  expect(risks).toHaveLength(3);
  expect(portfolioDeadlines).toHaveLength(12);
  for (const d of portfolioDeadlines) {
    const n = daysBetween(DEMO_TODAY, d.date);
    expect(n).toBeGreaterThanOrEqual(0);
    expect(n).toBeLessThanOrEqual(14);
  }
  expect(subcontractors).toHaveLength(6);
  expect(photos).toHaveLength(4);
  expect(calls).toHaveLength(8);
  expect(leads.map((l) => l.id)).toEqual(["L-101", "L-102", "L-103", "L-104"]);
  expect(slots.every((s) => s.date >= "2026-12-07" && s.date <= "2026-12-11")).toBe(true);
  expect(slots.some((s) => s.busy)).toBe(true);
  expect(websites.map((w) => w.href)).toEqual(
    ["portfolio", "commercial", "luxury", "ai", "portal"].map((s) => `https://dup7047.github.io/bmtech-contractor-demos/${s}/`),
  );
});

test("agreement key clauses and completion date", () => {
  expect(agreementText).toContain('The Contract Sum is $575,000.');
  expect(agreementText).toContain("Liquidated damages of $2,500 per day");
  expect(addDays("2026-11-02", 180)).toBe("2027-05-01");
});

test("quotes and rates", () => {
  expect(quotes).toHaveLength(3);
  expect(quotes[1].price + quotes[1].missing[0].cost).toBe(17650);
  expect(rateFor("materials", "premium")).toBe(49);
  expect(rateFor("labor", "luxury")).toBe(56);
});

test("estimator reference values", () => {
  const a = computeEstimate(3000, "standard", 15);
  expect(a.lines).toEqual({ materials: 105000, labor: 120000, subcontractors: 60000, other: 15000 });
  expect([a.cost, a.bid, a.profit]).toEqual([300000, 345000, 45000]);
  const b = computeEstimate(5000, "standard", 15);
  expect([b.cost, b.bid, b.profit]).toEqual([500000, 575000, 75000]);
  expect(b.margin * 100).toBeCloseTo(13.04, 2);
  expect(markupToMargin(15)).toBeCloseTo(13.04, 2);
  expect(computeEstimate(5000, "standard", 15, { labor: 250000 }).cost).toBe(550000);
});
