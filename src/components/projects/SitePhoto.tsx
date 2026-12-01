import type { SitePhotoData } from "@/data/photos";
import { asset } from "@/components/media/assetPath";

export function SitePhoto({ photo }: { photo: SitePhotoData }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={asset(photo.src)}
      alt={photo.alt}
      width={photo.width}
      height={photo.height}
      loading="lazy"
      decoding="async"
      sizes="(min-width: 1024px) 25vw, (min-width: 480px) 50vw, 100vw"
      className="aspect-[4/3] h-auto w-full rounded-xl border border-[#e5e7eb] object-cover shadow-sm"
    />
  );
}
