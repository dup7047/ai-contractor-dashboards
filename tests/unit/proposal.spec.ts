import { test, expect } from "@playwright/test";
import { projects } from "../../src/data/projects";
import { quotes } from "../../src/data/quotes";
import { computeEstimate } from "../../src/lib/estimator";
import { buildProposal } from "../../src/lib/proposal";
import { compareQuotes } from "../../src/lib/quotes";

test("proposal text", () => {
  const est = computeEstimate(5000, "standard", 15);
  const p = buildProposal({ project: projects[0], projectType: "Commercial office renovation", sqft: 5000, finish: "standard", markupPct: 15 }, est, compareQuotes(quotes).best);
  expect(p.text).toContain("BID PRICE: $575,000");
  expect(p.text).toContain("DRAFT: requires approval");
  expect(p.text).toContain("Illustrative rates");
  expect(p.text).toContain("Harborview Office Partners");
});
