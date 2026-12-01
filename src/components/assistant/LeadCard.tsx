import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Lead } from "@/data/types";

const FIELDS: { key: keyof Lead; label: string; testKey: string }[] = [
  { key: "caller", label: "Caller", testKey: "caller" },
  { key: "scope", label: "Scope", testKey: "scope" },
  { key: "location", label: "Location", testKey: "location" },
  { key: "timeline", label: "Timeline", testKey: "timeline" },
  { key: "budget", label: "Budget", testKey: "budget" },
  { key: "contact", label: "Contact", testKey: "contact" },
  { key: "nextStep", label: "Next step", testKey: "nextStep" },
];

export function LeadCard({ lead, live }: { lead: Lead; live?: boolean }) {
  return (
    <section data-testid="lead-card" aria-live="polite" aria-label="Structured lead" className="rounded-lg border border-border bg-surface p-3">
      <div className="mb-2 flex flex-wrap items-center gap-2">
        <h3 className="text-sm font-bold text-ink">{live ? "Lead being captured" : "Latest lead"} · {lead.id}</h3>
        {lead.source === "simulated-call" && <SimulatedBadge label="Created from simulated call (mock)" />}
      </div>
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        {FIELDS.map((f) => {
          const v = String(lead[f.key]);
          const muted = v === "Unknown" || v === "Pending";
          return (
            <div key={f.key} data-testid={`lead-field-${f.testKey}`} className="contents">
              <dt className="font-semibold text-ink">{f.label}</dt>
              <dd className={muted ? "text-muted" : ""}>{v}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
