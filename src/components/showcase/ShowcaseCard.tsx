import type { ReactNode } from "react";
import { Icon, type IconName } from "./icons";

export function ShowcaseCard({ icon, iconClass, title, subtitle, children, testId }: { icon: IconName; iconClass: string; title: string; subtitle: string; children: ReactNode; testId?: string }) {
  return (
    <section data-testid={testId} aria-label={title} className="min-w-0 rounded-[18px] border border-[#e5e8ee] bg-white p-4 shadow-[0_10px_30px_rgba(15,23,42,.06)] sm:p-7">
      <div className="flex flex-col items-center text-center">
        <span className={`grid h-11 w-11 place-items-center rounded-xl ${iconClass}`}><Icon name={icon} size={24} /></span>
        <h2 className="mt-2.5 text-xl font-semibold text-ink">{title}</h2>
        <p className="text-[13px] text-slate-600">{subtitle}</p>
      </div>
      <ul className="mt-5 flex flex-col gap-1.5">{children}</ul>
    </section>
  );
}
