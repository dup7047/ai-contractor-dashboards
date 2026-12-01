import { photos } from "@/data/photos";
import { formatDate } from "@/lib/demoDate";
import { SitePhoto } from "./SitePhoto";

export function PhotoGrid() {
  return (
    <div>
      <p className="mb-2 text-xs font-semibold text-muted">Illustration: placeholder for site photo</p>
      <ul className="grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:grid-cols-4">
        {photos.map((p) => (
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
