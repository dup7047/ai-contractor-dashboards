import Link from "next/link";
import { Icon, type IconName } from "./icons";

export interface TileStyle {
  icon: IconName;
  iconClass: string;
  metricClass: string;
  subtitle: string;
}

export function LaunchTile({ id, name, metric, href, style }: { id: string; name: string; metric: string; href: string; style: TileStyle }) {
  return (
    <div
      data-testid={`launch-tile-${id}`}
      className="card-lift enter flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
    >
      <span className={style.iconClass}>
        <Icon name={style.icon} />
      </span>
      <h2 className="mt-3 text-lg font-medium text-slate-500">{name}</h2>
      <p className="mt-1 text-sm text-slate-700">{style.subtitle}</p>
      <p data-testid={`launch-metric-${id}`} className={`mt-3 text-base font-medium tabular-nums ${style.metricClass}`}>
        {metric}
      </p>
      <Link
        href={href}
        className="mt-4 w-fit rounded text-sm text-[#6b7280] underline-offset-4 hover:text-teal-800 hover:underline"
      >
        Launch application<span className="sr-only"> {name}</span>
      </Link>
    </div>
  );
}
