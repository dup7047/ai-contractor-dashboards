import type { ProjectId } from "@/data/types";
import { photosByProject } from "@/data/photos";
import { asset } from "./assetPath";

const DOCS: Record<string, { idx: number; title: string; subtitle: string }> = {
  "AT-001": { idx: 0, title: "Office fit-out contract", subtitle: "Midtown office renovation · Harborview Office Partners (fictional)" },
  "AT-002": { idx: 0, title: "Brownstone renovation agreement", subtitle: "Park Slope, Brooklyn · Larkspur Family Trust (fictional)" },
  "AT-003": { idx: 1, title: "Showroom refresh agreement", subtitle: "Long Island City · Skyline Motors (fictional)" },
};

/** Document-style preview card with a real project photo header (AT-001/002/003). */
export function DocumentPreview({ projectId, className = "" }: { projectId: ProjectId; className?: string }) {
  const d = DOCS[projectId] ?? DOCS["AT-001"];
  const photo = photosByProject[DOCS[projectId] ? projectId : "AT-001"][d.idx];
  return (
    <figure className={`overflow-hidden rounded-lg border border-[#e5e7eb] bg-white shadow-sm ${className}`} data-testid="document-preview">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={asset(photo.src)} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" decoding="async" className="aspect-[16/7] w-full object-cover" />
      <figcaption className="space-y-1 p-3 text-xs text-slate-700">
        <p className="text-sm font-semibold text-slate-900">{d.title}</p>
        <p>{d.subtitle}</p>
        <div aria-hidden="true" className="space-y-1 pt-1"><div className="h-1.5 w-full rounded bg-slate-200" /><div className="h-1.5 w-5/6 rounded bg-slate-200" /><div className="h-1.5 w-2/3 rounded bg-slate-200" /></div>
        <p className="pt-1 text-[11px] text-slate-600">Sample document · fictional parties · stock photo</p>
      </figcaption>
    </figure>
  );
}
