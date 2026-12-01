import { test, expect } from "@playwright/test";
import { quotes } from "../../src/data/quotes";
import { compareQuotes } from "../../src/lib/quotes";

test("normalizes and ranks", () => {
  const c = compareQuotes(quotes);
  expect(c.ranked.map((q) => q.id)).toEqual(["C", "B", "A"]);
  const b = c.ranked.find((q) => q.id === "B")!;
  expect(b.normalized).toBe(17650);
  expect(b.scopeMismatch).toBe(true);
  expect(c.recommendation).toBe("Supplier C: $17,100 / 3 days; verify equivalent scope.");
});
