import Link from "next/link";

export function LaunchTile({ id, name, tagline, metric, href }: { id: string; name: string; tagline: string; metric: string; href: string }) {
  return (
    <div data-testid={`launch-tile-${id}`} className="flex flex-col rounded-xl bg-navy-700 p-4">
      <h2 className="font-bold">{name}</h2>
      <p className="text-sm text-slate-200">{tagline}</p>
      <p data-testid={`launch-metric-${id}`} className="mt-2 text-lg font-semibold text-teal-200">{metric}</p>
      <Link href={href} className="mt-auto pt-3 text-sm font-semibold underline">
        Launch application<span className="sr-only"> {name}</span> →
      </Link>
    </div>
  );
}
