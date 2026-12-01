import type { ReactNode } from "react";

const T = {
  neutral: "bg-slate-500/25 text-slate-100 border-slate-400/40",
  ok: "bg-emerald-500/20 text-emerald-200 border-emerald-400/40",
  warn: "bg-amber-500/20 text-amber-200 border-amber-400/40",
  danger: "bg-red-500/20 text-red-200 border-red-400/40",
  info: "bg-sky-500/20 text-sky-200 border-sky-400/40",
} as const;

export function Pill({ tone = "neutral", children }: { tone?: keyof typeof T; children: ReactNode }) {
  return <span className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-[11px] font-semibold ${T[tone]}`}>{children}</span>;
}
