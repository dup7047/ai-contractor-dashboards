import { IconCalendar, IconChart, IconGrid, IconPhone, IconSettings, IconUsers, IconWave } from "./icons";

export type EaView = "dashboard" | "calls" | "calendar" | "contacts" | "analytics" | "settings";

const ITEMS: { key: EaView; label: string; Icon: typeof IconGrid }[] = [
  { key: "dashboard", label: "Dashboard", Icon: IconGrid },
  { key: "calls", label: "Calls", Icon: IconPhone },
  { key: "calendar", label: "Calendar", Icon: IconCalendar },
  { key: "contacts", label: "Contacts", Icon: IconUsers },
  { key: "analytics", label: "Analytics", Icon: IconChart },
  { key: "settings", label: "Settings", Icon: IconSettings },
];

export function AppNav({ view, onView }: { view: EaView; onView: (v: EaView) => void }) {
  return (
    <nav aria-label="Receptionist app sections" className="flex flex-row flex-wrap items-center gap-2 lg:flex-col lg:items-stretch lg:gap-1">
      <div className="mr-2 flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-600 to-violet-800 text-white shadow-md lg:mb-4"><IconWave size={18} /></div>
      <ul className="flex flex-1 flex-row flex-wrap gap-1 lg:flex-none lg:flex-col">
        {ITEMS.map(({ key, label, Icon }) => {
          const active = view === key;
          return (
            <li key={key}>
              <button
                type="button"
                data-testid={`ea-nav-${key}`}
                aria-current={active ? "page" : undefined}
                onClick={() => onView(key)}
                className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-violet-700 ${active ? "bg-violet-100 text-violet-800" : "text-slate-600 hover:bg-violet-50"}`}
              >
                <Icon size={16} />
                {label}
              </button>
            </li>
          );
        })}
      </ul>
      <div className="hidden pt-24 lg:block">
        <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-800"><span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />Online</p>
        <p className="pl-3.5 text-[11px] text-slate-600">AI Receptionist</p>
      </div>
      <p className="w-full text-[11px] text-slate-600 lg:hidden"><span className="mr-1 inline-block h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />Online · AI Receptionist</p>
    </nav>
  );
}
