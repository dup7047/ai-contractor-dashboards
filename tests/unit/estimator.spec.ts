import { test, expect } from "@playwright/test";
import { computeEstimate, markupToMargin } from "../../src/lib/estimator";

test("C1 / C4 reference values", () => {
  const a = computeEstimate(5000, "standard", 15);
  expect(a.lines).toEqual({ materials: 175000, labor: 200000, subcontractors: 100000, other: 25000 });
  expect([a.cost, a.bid, a.profit]).toEqual([500000, 575000, 75000]);
  const b = computeEstimate(3000, "standard", 15);
  expect(b.lines).toEqual({ materials: 105000, labor: 120000, subcontractors: 60000, other: 15000 });
  expect([b.cost, b.bid, b.profit]).toEqual([300000, 345000, 45000]);
});

test("premium and luxury", () => {
  const p = computeEstimate(5000, "premium", 15);
  expect(p.lines).toEqual({ materials: 245000, labor: 230000, subcontractors: 125000, other: 30000 });
  const l = computeEstimate(5000, "luxury", 15);
  expect(l.lines).toEqual({ materials: 350000, labor: 280000, subcontractors: 160000, other: 35000 });
});

test("override reconciliation and margin", () => {
  const e = computeEstimate(5000, "standard", 15, { materials: 180000 });
  expect(e.cost).toBe(505000);
  expect(e.cost).toBe(Object.values(e.lines).reduce((a, b) => a + b, 0));
  expect(markupToMargin(15).toFixed(2)).toBe("13.04");
});
