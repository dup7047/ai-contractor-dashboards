import type { ProjectId } from "./types";

export const DEFAULT_SITE_NOTE =
  "Electrical team completed the second floor today. Plumbing is 80 percent complete. We have 12 workers on site. Drywall delivery has been delayed by three days.";

export const QUIET_SITE_NOTE =
  "We had 9 workers on site. No deliveries today.";

/** Quiet-day note with a lower crew than the given site note and an explicit no-deliveries line. */
export function quietSiteNoteFrom(note: string): string {
  const m = note.match(/(\d+)\s+(?:workers|crew members|laborers|people)/i);
  const n = m ? Math.max(1, Number(m[1]) - 3) : 1;
  return `We had ${n} workers on site. No deliveries today.`;
}

export const siteNoteSeeds: Record<ProjectId, string> = {
  "AT-001": DEFAULT_SITE_NOTE,
  "AT-002": "Framing crew completed the first floor today. Plumbing is 40 percent complete. We have 14 workers on site. Window delivery has been delayed by two days.",
  "AT-003": "Flooring prep is complete in the showroom. Paint is 85 percent complete. We have 8 workers on site. Flooring delivery arrived this morning.",
};
