import { test, expect } from "@playwright/test";
import { formatCompactCurrency, formatCurrency, formatPercent } from "../../src/lib/format";

test("formatCurrency", () => {
  expect(formatCurrency(575000)).toBe("$575,000");
  expect(formatCurrency(0)).toBe("$0");
});
test("formatCompactCurrency", () => {
  expect(formatCompactCurrency(12_400_000)).toBe("$12.4M");
  expect(formatCompactCurrency(4_485_000)).toBe("$4.5M");
  expect(formatCompactCurrency(1_800_000)).toBe("$1.8M");
  expect(formatCompactCurrency(575_000)).toBe("$575K");
  expect(formatCompactCurrency(950)).toBe("$950");
  expect(formatCompactCurrency(2_000_000)).toBe("$2M");
});
test("formatPercent", () => {
  expect(formatPercent(15)).toBe("15%");
  expect(formatPercent(13.043, 1)).toBe("13.0%");
});
