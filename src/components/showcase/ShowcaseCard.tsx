import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function ShowcaseCard({ icon, iconClass, title, subtitle, children, testId }: { icon: IconName; iconClass: string; title: string; subtitle: string; children: ReactNode; testId?: string }) {
  return (
    <section data-testid={testId} aria-label={title} className="min-w-0 card-lift rounded-2xl border border-border bg-card p-4 shadow-card sm:p-8">
      <div className="flex flex-col items-center text-center">
        <span className={`grid h-12 w-12 place-items-center rounded-2xl bg-slate-50 ${iconClass}`}><Icon name={icon} /></span>
        <h3 className="mt-2 text-lg font-semibold text-ink">{title}</h3>
        <p className="text-sm text-slate-600">{subtitle}</p>
      </div>
      <ul className="mt-6 flex flex-col gap-3">{children}</ul>
    </section>
  );
}
