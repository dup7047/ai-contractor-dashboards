import type { Opportunity } from "@/data/types";

export const OWNERS = ["Maya Chen", "Luis Ortega", "Dana Reyes", "Sam Patel"];
export const ownerOf = (o: Opportunity) => OWNERS[Number(o.id.replace(/\D/g, "")) % OWNERS.length];
export const initials = (s: string) =>
  s
    .replace(/^Dr\.\s*/, "")
    .split(/\s+/)
    .filter((w) => /^[A-Za-z]/.test(w))
    .slice(0, 2)
    .map((w) => w[0].toUpperCase())
    .join("");
export const tier = (v: number) => (v >= 1_500_000 ? { label: "High value", cls: "bg-blue-500/20 text-blue-200 border-blue-400/40" } : v >= 600_000 ? { label: "Mid value", cls: "bg-violet-500/20 text-violet-200 border-violet-400/40" } : { label: "Standard", cls: "bg-slate-500/20 text-slate-200 border-slate-400/40" });
const AV = ["bg-sky-800", "bg-indigo-800", "bg-emerald-800", "bg-fuchsia-800", "bg-amber-800"];
export const avatarBg = (s: string) => AV[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length];
export const fitTone = (f: number) => (f >= 85 ? "bg-emerald-400" : f >= 70 ? "bg-sky-400" : "bg-amber-400");

export const dark = {
  panel: "rounded-2xl border border-white/10 bg-[#101c34]/90 shadow-[0_1px_0_rgba(255,255,255,0.04)_inset,0_12px_32px_-12px_rgba(0,0,0,0.6),0_2px_6px_rgba(0,0,0,0.25)]",
  input: "rounded-full border border-white/15 bg-[#0c162b] px-3 py-1.5 text-xs text-slate-100 placeholder:text-slate-400 shadow-sm",
  ghost: "rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white hover:bg-white/15",
  solid: "rounded-full bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_6px_16px_-6px_rgba(37,99,235,0.8)] hover:bg-blue-500 disabled:opacity-50",
  muted: "text-slate-400",
};

/** Inbound/unscored rows carry $0 / 0%; show them as not yet valued or scored. */
export const valueLabel = (v: number, fmt: (n: number) => string) => (v > 0 ? fmt(v) : "Value TBD");
export const fitLabel = (f: number, suffix = "%") => (f > 0 ? `${f}${suffix}` : "Not scored");
