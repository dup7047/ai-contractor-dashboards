// Generic cross-screen facts check. Copy to tests/sweep/facts.spec.ts.
// Config: env FACTS_FILE (default oracle/facts.json), shape:
// { "facts": [ { "id", "normalize": "money|percent|int|text",
//   "sources": [ { "route", "testid", "pattern"?: "regex, one capture group" } ] } ] }
import { readFileSync } from "node:fs";
import { test, expect } from "../e2e/helpers";

type Source = { route: string; testid: string; pattern?: string; setup?: string };
type Fact = { id: string; normalize: "money" | "percent" | "int" | "text"; sources: Source[] };

const file = process.env.FACTS_FILE ?? "oracle/facts.json";
const facts: Fact[] = (JSON.parse(readFileSync(file, "utf8")).facts ?? []) as Fact[];

function normalize(kind: Fact["normalize"], raw: string): string {
  const s = raw.replace(/\s+/g, " ").trim();
  if (kind === "text") return s.toLowerCase();
  const m = s.replace(/,/g, "").match(/-?\d+(\.\d+)?/);
  if (!m) throw new Error(`no number in "${raw}"`);
  return String(Number(m[0]));
}

for (const fact of facts) {
  test(`fact ${fact.id}`, async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop", "desktop project only");
    const problems: string[] = [];
    const values: { src: string; value: string }[] = [];
    for (const s of fact.sources) {
      const src = `${s.route} [data-testid=${s.testid}]`;
      await page.goto(s.route);
      const el = page.getByTestId(s.testid).first();
      try {
        await el.waitFor({ state: "attached", timeout: 5000 });
      } catch {
        problems.push(`MISSING ${src}`);
        continue;
      }
      const raw = ((await el.textContent()) ?? "").trim();
      let text = raw;
      if (s.pattern) {
        const m = raw.match(new RegExp(s.pattern));
        if (!m || m[1] === undefined) {
          problems.push(`NO MATCH ${src} pattern=${s.pattern} raw="${raw}"`);
          continue;
        }
        text = m[1];
      }
      try {
        values.push({ src: `${src} raw="${raw}"`, value: normalize(fact.normalize, text) });
      } catch (e) {
        problems.push(`BAD VALUE ${src} raw="${raw}": ${(e as Error).message}`);
      }
    }
    if (new Set(values.map((v) => v.value)).size > 1) {
      problems.push("DISAGREE:\n" + values.map((v) => `    ${v.value}  <- ${v.src}`).join("\n"));
    }
    expect(problems, `fact "${fact.id}" (${fact.normalize})`).toEqual([]);
  });
}
