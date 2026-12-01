"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV_ITEMS } from "@/data/modules";

function normalize(p: string): string {
  return p.length > 1 ? p.replace(/\/$/, "") : p;
}

export function NavLinks({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = normalize(usePathname() ?? "/");
  return (
    <ul className="flex flex-col gap-1">
      {NAV_ITEMS.map((item) => {
        const active = pathname === item.href;
        return (
          <li key={item.key}>
            <Link
              href={item.href}
              data-testid={`nav-link-${item.key}`}
              aria-current={active ? "page" : undefined}
              onClick={onNavigate}
              className={`block rounded-xl px-3 py-2 text-sm font-medium text-white transition-colors ${
                active ? "bg-[#2f4d73] shadow-sm" : "text-slate-200 hover:bg-white/10"
              }`}
            >
              {item.label}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
