import type { ReactNode } from "react";

const TONES = {
  neutral: "bg-slate-100 text-slate-800 border-slate-300",
  ok: "bg-teal-50 text-teal-800 border-teal-700",
  warn: "bg-amber-50 text-amber-800 border-amber-700",
  orange: "bg-orange-50 text-orange-800 border-orange-600",
  danger: "bg-red-50 text-red-800 border-red-700",
  info: "bg-sky-50 text-sky-900 border-sky-700",
} as const;

export type PillTone = keyof typeof TONES;

export function StatusPill({ tone = "neutral", children, testId }: { tone?: PillTone; children: ReactNode; testId?: string }) {
  return (
    <span data-testid={testId} className={`inline-block whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-semibold ${TONES[tone]}`}>
      {children}
    </span>
  );
}
