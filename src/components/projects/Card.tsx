import type { ReactNode } from "react";

export function Card({ title, testId, id, children, live, className = "", actions, icon, delay = 0 }: { title: string; testId?: string; id?: string; children: ReactNode; live?: boolean; className?: string; actions?: ReactNode; icon?: ReactNode; delay?: number }) {
  return (
    <section
      id={id}
      data-testid={testId}
      aria-live={live ? "polite" : undefined}
      style={{ animationDelay: `${delay}ms` }}
      className={`pm-card pm-rise min-w-0 scroll-mt-4 rounded-2xl border border-[#e5e7eb] bg-white p-5 shadow-[0_1px_2px_rgba(15,23,42,.04),0_6px_20px_-12px_rgba(15,23,42,.14)] ${className}`}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <h2 className="flex items-center gap-2 text-[15px] font-bold tracking-tight text-slate-900">{icon}{title}</h2>
        {actions}
      </div>
      {children}
    </section>
  );
}
