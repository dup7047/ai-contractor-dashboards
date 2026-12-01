import { test, expect } from "@playwright/test";
import { opportunities } from "../../src/data/opportunities";
import { draftOutreach, filterOpportunities, parseOpportunityQuery, rankInsights, rankOpportunities, recommendBid, stageCounts, summarizeOpportunities } from "../../src/lib/opportunities";
import { projectTypeById } from "../../src/data/projects";
import { formatCompactCurrency } from "../../src/lib/format";

const SAMPLE = "Find commercial renovations in Manhattan, $250k–$5M";

test("sample search gives 8 / 4 / $4,485,000", () => {
  const q = parseOpportunityQuery(SAMPLE);
  expect(q).toMatchObject({ type: "commercial", location: "Manhattan", min: 250000, max: 5000000, keywords: [] });
  const res = filterOpportunities(opportunities, q);
  const s = summarizeOpportunities(res, {});
  expect(s).toEqual({ qualified: 4, discovered: 8, pipeline: 4485000 });
  expect(formatCompactCurrency(s.pipeline)).toBe("$4.5M");
});

test("verbal range parses", () => {
  const q = parseOpportunityQuery("residential in Brooklyn between $250,000 and $5 million");
  expect(q).toMatchObject({ type: "residential", location: "Brooklyn", min: 250000, max: 5000000 });
});

test("full set summary", () => {
  expect(summarizeOpportunities(opportunities, {})).toEqual({ qualified: 7, discovered: 28, pipeline: 12604456 });
  expect(summarizeOpportunities(opportunities, { "OPP-001": "rejected" }).qualified).toBe(6);
});

test("ranking", () => {
  const r = rankOpportunities(opportunities);
  expect(r[0].id).toBe("OPP-001");
  expect(r[1].id).toBe("OPP-002");
});

test("recommendBid boundaries", () => {
  const base = opportunities[0];
  expect(recommendBid(base, "2026-12-01").verdict).toBe("Bid");
  expect(recommendBid({ ...base, deadline: "2026-12-11" }, "2026-12-01").verdict).toBe("Bid"); // 10 days
  expect(recommendBid({ ...base, deadline: "2026-12-10" }, "2026-12-01").verdict).toBe("Review"); // 9 days
  expect(recommendBid({ ...base, fitScore: 70 }, "2026-12-01").verdict).toBe("Review");
  expect(recommendBid({ ...base, fitScore: 69 }, "2026-12-01").verdict).toBe("No-bid");
});

test("outreach and stages", () => {
  const d = draftOutreach(opportunities[0]);
  expect(d.body).toContain("Midtown office fit-out");
  expect(d.body).toContain("$575,000");
  const c = stageCounts(opportunities, { "OPP-002": "approved" });
  expect(c.approval).toBe(1);
  expect(Object.values(c).reduce((a, b) => a + b, 0)).toBe(28);
});

test("insights for a showroom project rank type fit above a higher-scoring hotel", () => {
  const list = opportunities.filter((o) => o.linkedProjectId === "AT-003");
  expect(rankOpportunities(list)[0].title).toBe("Queens hotel renovation");
  const ranked = rankInsights(list, projectTypeById["AT-003"]);
  expect(ranked[0].title).toBe("Long Island City coworking floor");
  expect(ranked.map((o) => o.title)).not.toContainEqual(undefined);
  expect(ranked[0].title).not.toBe("Queens hotel renovation");
});
