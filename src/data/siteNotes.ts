import type { ProjectId } from "./types";

export const DEFAULT_SITE_NOTE =
  "Electrical team completed the second floor today. Plumbing is 80 percent complete. We have 12 workers on site. Drywall delivery has been delayed by three days.";

export const QUIET_SITE_NOTE =
  "We had 9 workers on site. Plumbing is 95 percent complete. Flooring delivery arrived this morning.";

export const siteNoteSeeds: Record<ProjectId, string> = {
  "AT-001": DEFAULT_SITE_NOTE,
  "AT-002": DEFAULT_SITE_NOTE,
  "AT-003": DEFAULT_SITE_NOTE,
};
