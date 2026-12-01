import { test, expect } from "@playwright/test";
import { computeRoi } from "../../src/lib/roi";

test("defaults", () => {
  const r = computeRoi({ staff: 10, hours: 5, rate: 45, fee: 1500 });
  expect(r.hoursPerYear).toBe(2400);
  expect(r.annualValue).toBe(108000);
  expect(r.annualFee).toBe(18000);
  expect(r.annualNet).toBe(90000);
  expect(r.negative).toBe(false);
});

test("negative net and clamping", () => {
  const r = computeRoi({ staff: 1, hours: 1, rate: 10, fee: 1500 });
  expect(r.negative).toBe(true);
  const z = computeRoi({ staff: -3, hours: NaN, rate: 45, fee: 0 });
  expect(z.hoursPerYear).toBe(0);
  expect(z.annualNet).toBe(0);
});
