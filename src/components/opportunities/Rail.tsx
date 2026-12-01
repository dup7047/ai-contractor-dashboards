import { IconActivity, IconBuilding, IconCheckSquare, IconFolder, IconLayers, IconMail, IconSettings, IconTarget, IconTrend, IconUsers } from "./Icons";

const ITEMS = [IconLayers, IconTarget, IconBuilding, IconUsers, IconFolder, IconMail, IconCheckSquare, IconActivity, IconTrend, IconSettings];

/** Decorative left icon rail (not interactive in this demo). */
export function Rail() {
  return (
    <div aria-hidden="true" role="presentation" data-testid="bd-rail" className="pointer-events-none hidden cursor-default select-none w-12 shrink-0 flex-col items-center gap-1.5 border-r border-white/10 py-4 md:flex">
      {ITEMS.map((Icon, i) => (
        <span key={i} className={`grid h-8 w-8 place-items-center rounded-lg ${i === 0 ? "bg-blue-600/25 text-sky-300 ring-1 ring-sky-400/40" : "text-slate-400"}`}>
          <Icon size={16} />
        </span>
      ))}
    </div>
  );
}
