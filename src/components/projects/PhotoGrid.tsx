"use client";

import { photosByProject } from "@/data/photos";
import { formatDate } from "@/lib/demoDate";
import { useDemo } from "@/state/DemoStateProvider";
import { SitePhoto } from "./SitePhoto";

export function PhotoGrid() {
  const { state } = useDemo();
  const list = photosByProject[state.activeProjectId];
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-muted">Sample photos for the active project · credits in PHOTO-CREDITS.md</p>
      <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {list.map((p) => (
          <li key={p.id}>
            <figure data-testid={`site-photo-${p.id}`}>
              <SitePhoto photo={p} />
              <figcaption className="mt-1 text-xs text-ink">
                {p.caption}
                <span className="block text-muted">{formatDate(p.date)}</span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
    </div>
  );
}
