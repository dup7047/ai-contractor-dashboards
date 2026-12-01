import Link from "next/link";
import { modules } from "@/data/modules";
import { asset } from "@/lib/asset";
import { Icon, type IconName } from "./icons";
import { SHOW_ROW } from "./rowStyle";
import { ShowcaseCard } from "./ShowcaseCard";

const ROWS: { thumb: string; icon: IconName; tone: string }[] = [
  { thumb: "01-bd", icon: "target", tone: "bg-teal-50 text-teal-700" },
  { thumb: "02-estimation", icon: "calculator", tone: "bg-sky-50 text-sky-700" },
  { thumb: "03-pm", icon: "hardhat", tone: "bg-amber-50 text-amber-800" },
  { thumb: "04-docs", icon: "shield", tone: "bg-indigo-50 text-indigo-700" },
  { thumb: "05-assistant", icon: "headset", tone: "bg-emerald-50 text-emerald-700" },
];

export function AiApplications() {
  return (
    <ShowcaseCard icon="brain" iconClass="text-emerald-600" title="AI Applications" subtitle="Business automation">
      {modules.slice(0, 5).map((m, i) => (
        <li key={m.key}>
          <Link href={m.route} data-testid={`ai-solution-card-0${i + 1}`} className={SHOW_ROW}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={asset(`/images/solutions/${ROWS[i].thumb}.webp`)}
              alt=""
              width={96}
              height={60}
              loading={i < 2 ? "eager" : "lazy"}
              decoding="async"
              data-testid={`solution-thumb-0${i + 1}`}
              className="h-[50px] w-20 shrink-0 sm:h-[66px] sm:w-[106px] rounded-lg border border-border object-cover object-top shadow-sm"
            />
            <span className="min-w-0 flex-1">
              <span className="block text-xs uppercase tracking-wide text-slate-600 whitespace-nowrap">AI SOLUTION 0{i + 1}</span>
              <span className="block text-sm font-medium text-ink">{m.name}</span>
              <span data-testid={`solution-outcome-0${i + 1}`} className="block text-xs text-slate-600">{m.tagline}</span>
            </span>
            <span aria-hidden="true" className={`grid h-7 w-7 shrink-0 sm:h-8 sm:w-8 place-items-center rounded-lg ${ROWS[i].tone}`}><Icon name={ROWS[i].icon} size={18} /></span>
            <span aria-hidden="true" className="hidden text-slate-500 transition-transform group-hover:translate-x-1 sm:block group-hover:text-teal-700">→</span>
          </Link>
        </li>
      ))}
    </ShowcaseCard>
  );
}
