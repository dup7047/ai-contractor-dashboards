import Link from "next/link";
import { Icon, type IconName } from "./icons";

export interface TileStyle {
  icon: IconName;
  iconClass: string;
  tintClass: string;
  metricClass: string;
  subtitle: string;
}

export function LaunchTile({ id, name, metric, href, style }: { id: string; name: string; metric: string; href: string; style: TileStyle }) {
  return (
    <div
      data-testid={`launch-tile-${id}`}
      className="card-lift enter flex flex-col rounded-2xl border border-border bg-card p-6 shadow-card"
    >
      <span className={`grid h-14 w-14 place-items-center rounded-2xl ${style.tintClass} ${style.iconClass}`}>
        <Icon name={style.icon} size={32} />
      </span>
      <h2 className="mt-4 text-lg font-bold tracking-tight text-ink">{name}</h2>
      <p className="mt-0.5 text-sm text-slate-600">{style.subtitle}</p>
      <p data-testid={`launch-metric-${id}`} className={`mt-3 text-base font-semibold tabular-nums ${style.metricClass}`}>
        {metric}
      </p>
      <Link
        href={href}
        className="mt-auto inline-flex w-fit items-center gap-1 rounded pt-4 text-sm font-medium text-slate-600 underline-offset-4 hover:text-teal-800 hover:underline"
      >
        Launch application<span className="sr-only"> {name}</span><span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
