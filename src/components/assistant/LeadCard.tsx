import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import type { Lead } from "@/data/types";
import s from "./assistant.module.css";
import { IconMail, IconPhone } from "./icons";

const FIELDS: { key: keyof Lead; label: string; testKey: string }[] = [
  { key: "caller", label: "Caller", testKey: "caller" },
  { key: "scope", label: "Scope", testKey: "scope" },
  { key: "location", label: "Location", testKey: "location" },
  { key: "timeline", label: "Timeline", testKey: "timeline" },
  { key: "budget", label: "Budget", testKey: "budget" },
  { key: "contact", label: "Contact", testKey: "contact" },
  { key: "nextStep", label: "Next step", testKey: "nextStep" },
];

const initials = (name: string) => {
  const w = name.replace(/\(.*\)/, "").trim().split(/\s+/).filter((x) => /^[A-Za-z]/.test(x));
  return w.length ? (w[0][0] + (w[1]?.[0] ?? "")).toUpperCase() : "?";
};

export function LeadCard({ lead, live }: { lead: Lead; live?: boolean }) {
  const pending = (v: string) => v === "Unknown" || v === "Pending";
  const phone = lead.contact.match(/\d{3}-\d{3}-\d{4}/)?.[0];
  const email = lead.contact.match(/[\w.+-]+@[\w.-]+\.\w+/)?.[0];
  const name = lead.caller.split(" (")[0];
  return (
    <section data-testid="lead-card" aria-live="polite" aria-label="Structured lead" className={`${s.card} ${s.card3} min-w-0 p-5`}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-slate-900">Contact <span className="font-medium text-slate-600">(Auto-populated)</span></h2>
        <p className="text-[11px] font-semibold text-slate-700">{live ? "Lead being captured" : "Latest lead"} · {lead.id}</p>
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-4">
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-violet-100 text-base font-bold text-violet-800 ring-4 ring-violet-50" aria-hidden="true">{pending(name) ? "?" : initials(name)}</div>
        <div className="min-w-0 flex-1 text-sm">
          <p className="truncate font-semibold text-slate-900">{pending(name) ? "Caller pending" : name}</p>
          <p className="flex items-center gap-1.5 text-xs tabular-nums text-slate-600"><IconPhone size={13} />{phone ?? "Phone pending"}</p>
          <p className="flex items-center gap-1.5 break-all text-xs text-slate-600"><IconMail size={13} />{email ?? "Email pending"}</p>
          <span className="mt-1.5 inline-block rounded-md bg-violet-100 px-2 py-0.5 text-[11px] font-semibold text-violet-800">New Lead</span>
        </div>
        <dl className="grid min-w-[140px] gap-1.5 text-xs">
          <div><dt className="text-slate-600">Status</dt><dd><span className="rounded-md bg-emerald-100 px-1.5 py-0.5 font-semibold text-emerald-800">{live ? "Live Call" : "Lead on file"}</span></dd></div>
          <div><dt className="text-slate-600">Source</dt><dd className="font-medium text-slate-900">AI Receptionist</dd></div>
          <div><dt className="text-slate-600">First Contact</dt><dd className="font-medium tabular-nums text-slate-900">Dec 1, 2026 10:42 AM</dd></div>
        </dl>
      </div>
      {lead.source === "simulated-call" && <div className="mt-3"><SimulatedBadge label="Created from simulated call (mock)" /></div>}
      <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 border-t border-slate-200 pt-3 text-sm">
        {FIELDS.map((f) => {
          const v = String(lead[f.key]);
          return (
            <div key={f.key} data-testid={`lead-field-${f.testKey}`} className="contents">
              <dt className="text-xs font-semibold text-slate-700">{f.label}</dt>
              <dd className={`text-xs ${pending(v) ? "text-slate-600 italic" : "text-slate-900"}`}>{v}</dd>
            </div>
          );
        })}
      </dl>
    </section>
  );
}
