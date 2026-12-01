/** Routes where the Active project selection changes what is shown. Everything else is firm-wide. */
export const PROJECT_SCOPED_ROUTES = [
  "/ai-solutions/estimation",
  "/ai-solutions/project-management",
  "/ai-solutions/document-intelligence",
  "/ai-solutions/executive-assistant",
  "/ai-solutions/business-development",
] as const;

export const PROJECT_NOTE =
  "Project selection applies to Business Development, Estimation, Projects, Documents and the Assistant briefing.";

function normalize(p: string): string {
  return p.length > 1 ? p.replace(/\/+$/, "") : p;
}

/** `/` and `/ai-solutions` (hub and landing pages) are deliberately not scoped. */
export function isProjectScoped(pathname: string | null | undefined): boolean {
  const p = normalize(pathname ?? "/");
  return (PROJECT_SCOPED_ROUTES as readonly string[]).includes(p);
}
