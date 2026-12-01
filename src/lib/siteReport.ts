import { DEMO_TODAY, formatDate } from "@/lib/demoDate";
import { NUMBER_TOKEN, parseNumberWord } from "@/lib/numberWords";
import type { SiteReport } from "@/state/types";

export const REPORT_FIELD_KEYS = ["workforce", "electrical", "plumbing", "materialDelivery", "scheduleRisk", "recommendedAction"] as const;
export type ReportFieldKey = (typeof REPORT_FIELD_KEYS)[number];

export const REPORT_FIELD_LABELS: Record<ReportFieldKey, string> = {
  workforce: "Workforce",
  electrical: "Electrical",
  plumbing: "Plumbing",
  materialDelivery: "Material delivery",
  scheduleRisk: "Schedule risk",
  recommendedAction: "Recommended action",
};

const DEPENDENCY: Record<string, string> = {
  drywall: "Interior finishing",
  flooring: "Final finishes",
  hvac: "Mechanical rough-in",
  glass: "Envelope closeout",
  windows: "Envelope closeout",
  window: "Envelope closeout",
};

const ORDINALS: Record<string, string> = { first: "First", second: "Second", third: "Third", fourth: "Fourth", fifth: "Fifth" };

function cap(s: string): string {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function splitSentences(text: string): string[] {
  return text
    .replace(/\s+/g, " ")
    .trim()
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

function trade(sentence: string, word: string): string | null {
  if (!new RegExp(`\\b${word}\\b`, "i").test(sentence)) return null;
  const ord = sentence.match(/\b(first|second|third|fourth|fifth)\s+floor\b/i);
  if (ord && /complete/i.test(sentence)) return `${ORDINALS[ord[1].toLowerCase()]} floor complete`;
  const pct = sentence.match(new RegExp(`(${NUMBER_TOKEN})\\s*(?:percent|%)`, "i"));
  if (pct) {
    const n = parseNumberWord(pct[1]);
    if (n !== null) return `${Math.max(0, Math.min(100, n))}% complete`;
  }
  return null;
}

/** Rules-based parser: any field with no match stays "Unknown"; unmapped sentences are kept verbatim. */
export function parseSiteNote(text: string): SiteReport {
  const sentences = splitSentences(text);
  const fields: SiteReport["fields"] = {};
  const additionalNotes: string[] = [];
  const set = (key: ReportFieldKey, value: string, source: string): boolean => {
    if (fields[key]) return false;
    fields[key] = { value, source };
    return true;
  };
  let delayedMaterial: string | null = null;
  let deliveredOk = false;

  for (const s of sentences) {
    let used = false;
    const w = s.match(new RegExp(`(${NUMBER_TOKEN})\\s+(?:workers|crew members|laborers|people)`, "i"));
    if (w) {
      const n = parseNumberWord(w[1]);
      if (n !== null) used = set("workforce", `${n} workers`, s) || used;
    }
    const el = trade(s, "electrical");
    if (el) used = set("electrical", el, s) || used;
    const pl = trade(s, "plumbing");
    if (pl) used = set("plumbing", pl, s) || used;

    const delay = s.match(new RegExp(`\\b(\\w+)\\s+delivery\\b[^.]*?\\bdelayed\\b[^.]*?\\bby\\s+(${NUMBER_TOKEN})\\s+(days?|weeks?)`, "i"));
    const ok = s.match(/\b(\w+)\s+delivery\b[^.]*?\b(arrived|delivered|on time|received)\b/i);
    if (delay) {
      const n = parseNumberWord(delay[2]);
      if (n !== null && !fields.materialDelivery) {
        const mat = delay[1].toLowerCase();
        used = set("materialDelivery", `${cap(mat)} delayed ${n} ${/week/i.test(delay[3]) ? (n === 1 ? "week" : "weeks") : n === 1 ? "day" : "days"}`, s) || used;
        delayedMaterial = mat;
      }
    } else if (ok && !fields.materialDelivery) {
      used = set("materialDelivery", `${cap(ok[1])} delivered`, s) || used;
      deliveredOk = true;
    }
    if (!used) additionalNotes.push(s);
  }

  if (delayedMaterial) {
    const dep = DEPENDENCY[delayedMaterial];
    if (dep) fields.scheduleRisk = { value: dep, source: fields.materialDelivery?.source };
    fields.recommendedAction = {
      value: `Contact ${delayedMaterial} supplier to confirm revised delivery date and evaluate schedule impact.`,
      source: fields.materialDelivery?.source,
    };
  } else if (deliveredOk) {
    fields.scheduleRisk = { value: "None identified in this note", source: fields.materialDelivery?.source };
  }

  for (const k of REPORT_FIELD_KEYS) if (!fields[k]) fields[k] = { value: "Unknown" };
  return { fields, additionalNotes };
}

/** Overlay workspace trade sliders onto a parsed site report so the generated % matches the workspace. */
export function applyProgressToReport(report: SiteReport, progress: { key: string; percent: number }[]): SiteReport {
  const fields = { ...report.fields };
  for (const key of ["electrical", "plumbing"] as const) {
    const item = progress.find((p) => p.key === key);
    if (item) fields[key] = { value: `${item.percent}% complete`, source: fields[key]?.source };
  }
  return { ...report, fields };
}

export function reportToText(report: SiteReport, projectId: string, projectName: string): string {
  const lines = [
    `DAILY SITE REPORT: ${projectId} ${projectName}`,
    `Date: ${formatDate(DEMO_TODAY, "weekday")}`,
    "Simulated AI",
    "",
  ];
  for (const k of REPORT_FIELD_KEYS) lines.push(`${REPORT_FIELD_LABELS[k]}: ${report.fields[k]?.value ?? "Unknown"}`);
  lines.push("", "Additional notes:");
  if (report.additionalNotes.length === 0) lines.push("- None");
  for (const n of report.additionalNotes) lines.push(`- ${n}`);
  const sources = REPORT_FIELD_KEYS.map((k) => report.fields[k]?.source).filter((x): x is string => !!x);
  lines.push("", "Source sentences from the site note:");
  for (const s of Array.from(new Set(sources))) lines.push(`- ${s}`);
  return lines.join("\n") + "\n";
}
