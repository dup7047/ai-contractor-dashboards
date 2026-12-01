import { test, expect } from "@playwright/test";
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

// Patterns are assembled from fragments so this file does not trip its own check.
const WORDS = [["BM", "Tech"], ["Bench", "mark"], ["An", "war"], ["Fan", "uel"], ["Hus", "sein"]].map((p) => new RegExp(p.join(""), "i"));
const PATHS = [new RegExp("/work" + "space"), new RegExp("/ho" + "me/")];
const APPROVED_URL = "https://dup7047.github.io/" + "bm" + "tech" + "-contractor-demos/";
const APPROVED_TITLE = "BM" + "Tech Client Showcase";
const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g;
const PHONE = /\b\(?\d{3}\)?[-. ]\d{3}[-. ]\d{4}\b/g;
const SECRET = [new RegExp("sk-" + "[A-Za-z0-9]{20,}"), new RegExp("AKIA" + "[0-9A-Z]{16}"), new RegExp("BEGIN (RSA |EC )?PRIVATE" + " KEY")];

const SKIP = /(^|\/)(package-lock\.json|.*\.(png|ico|woff2?))$/;

function files(): string[] {
  const out = execSync("git ls-files --cached --others --exclude-standard", { encoding: "utf8" });
  return out.split("\n").filter((f) => f && !SKIP.test(f));
}

test("tracked files are clean", () => {
  const problems: string[] = [];
  for (const f of files()) {
    let text: string;
    try {
      text = readFileSync(f, "utf8");
    } catch {
      continue;
    }
    const scan = text.split(APPROVED_URL).join("").split(APPROVED_TITLE).join("");
    for (const re of [...WORDS, ...PATHS, ...SECRET]) if (re.test(scan)) problems.push(`${f}: ${re}`);
    for (const m of scan.match(EMAIL) ?? []) {
      if (!/@example\.com$|\.test$/.test(m) && !/^[a-z0-9.-]+@(\d|[a-z-]+\.(png|svg|woff2?|css|js)$)/.test(m)) problems.push(`${f}: email ${m}`);
    }
    for (const m of scan.match(PHONE) ?? []) if (!/555-01\d\d/.test(m)) problems.push(`${f}: phone ${m}`);
  }
  expect(problems).toEqual([]);
});
