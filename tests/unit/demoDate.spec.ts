import { test, expect } from "@playwright/test";
import { addBusinessDays, addDays, daysBetween, DEMO_TODAY, formatDate } from "../../src/lib/demoDate";

test("demo today and arithmetic", () => {
  expect(DEMO_TODAY).toBe("2026-12-01");
  expect(addDays("2027-01-04", 180)).toBe("2027-07-03");
  expect(addDays(DEMO_TODAY, 2)).toBe("2026-12-03");
  expect(daysBetween(DEMO_TODAY, "2026-12-18")).toBe(17);
  expect(daysBetween("2026-12-18", DEMO_TODAY)).toBe(-17);
});
test("business days skip weekends", () => {
  expect(addBusinessDays("2026-12-04", 5)).toBe("2026-12-11");
  expect(addBusinessDays("2026-12-01", 1)).toBe("2026-12-02");
});
test("formatDate", () => {
  expect(formatDate(DEMO_TODAY, "weekday")).toBe("Tue, Dec 1, 2026");
  expect(formatDate("2027-07-03")).toBe("Jul 3, 2027");
  expect(formatDate("2027-07-03", "long")).toBe("July 3, 2027");
  expect(formatDate("2026-12-18", "monthDay")).toBe("Dec 18");
});
