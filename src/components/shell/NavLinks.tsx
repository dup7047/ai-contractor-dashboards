"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/data/modules";

const P: Record<string, string> = {
  overview: "M3 11l9-8 9 8M5 10v10h14V10M10 20v-6h4v6",
  opportunities: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z",
  estimation: "M6 3h12v18H6zM9 7h6M9 12h1M14 12h1M9 16h1M14 16h1",
  projects: "M3 17h18M5 17a7 7 0 0114 0M12 6v4",
  documents: "M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6zM9 12l2 2 4-4",
  assistant: "M4 14v-2a8 8 0 0116 0v2M4 14h3v5H4zM17 14h3v5h-3z",
  roi: "M4 20V4M4 20h16M8 16l4-5 3 3 5-7",
  status: "M3 12h4l3-8 4 16 3-8h4",
};

function NavIcon({ k }: { k: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="shrink-0">
      <path d={P[k] ?? P.overview} />
    </svg>
  );
}

function normalize(p: string): string {
  return p.length > 1 ? p.replace(/\/$/, "") : p;
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = normalize(usePathname() ?? "/");
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const href = item.key === "overview" ? "/ai-solutions" : item.href;
        const active = pathname === href;
        return (
          <li key={item.key}>
            <Link
              href={href}
              data-testid={`nav-link-${item.key}`}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`relative flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors ${
                active ? "bg-[#2f4d73] text-white shadow-sm ring-1 ring-white/10" : "text-slate-200 hover:bg-white/10 hover:text-white"
              }`}
            >
              {active && <span aria-hidden="true" className="absolute inset-y-2 left-0 w-1 rounded-r bg-teal-300" />}
              <NavIcon k={item.key} />
              <span>{item.label}</span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
