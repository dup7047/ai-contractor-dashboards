import Link from "next/link";
import { Icon, type IconName } from "./icons";

export interface TileStyle {
  icon: IconName;
  iconClass: string;
  tintClass: string;
  metricClass: string;
  subtitle: string;
}

export function LaunchTile({ id, name, tagline, metric, href, style }: { id: string; name: string; tagline: string; metric: string; href: string; style: TileStyle }) {
  return (
    <div
      data-testid={`launch-tile-${id}`}
      className="card-lift enter flex flex-col rounded-2xl border border-border bg-card p-5 shadow-card"
    >
      <span className={`inline-flex ${style.iconClass}`}>
        <Icon name={style.icon} size={32} />
      </span>
      <h2 className="mt-3 text-lg font-medium tracking-tight text-slate-500">{name}</h2>
      <p className="mt-0.5 text-xs text-ink">{style.subtitle}</p>
      <p data-testid={`launch-tagline-${id}`} className={`mt-1 text-xs font-semibold ${style.metricClass}`}>{tagline}</p>
      <p data-testid={`launch-metric-${id}`} className={`mt-2 text-base font-semibold tabular-nums ${style.metricClass}`}>
        {metric}
      </p>
      <Link
        href={href}
        className="mt-auto inline-flex w-fit items-center gap-1 rounded pt-3 text-sm font-medium text-slate-500 underline-offset-4 hover:text-teal-800 hover:underline"
      >
        Launch application<span className="sr-only"> {name}</span><span aria-hidden="true">→</span>
      </Link>
    </div>
  );
}
