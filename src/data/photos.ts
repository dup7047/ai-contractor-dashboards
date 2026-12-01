import type { Photo } from "./types";
import type { ProjectId } from "./types";

export interface SitePhotoData extends Photo {
  src: string;
  alt: string;
  width: number;
  height: number;
}

const W = 1200;
const H = 900;
const p = (id: number, caption: string, date: string, scene: Photo["scene"], file: string, alt: string): SitePhotoData => ({
  id, caption, date, scene, src: `/images/site/${file}.webp`, alt, width: W, height: H,
});

const at001: SitePhotoData[] = [
  p(1, "Floor 2 demolition complete", "2026-11-20", "demolition", "at001-1", "Stripped concrete office floor with exposed ceiling and window wall after demolition"),
  p(2, "Electrical rough-in, floor 2", "2026-11-30", "electrical", "at001-2", "Exposed ductwork, conduit and ceiling services in an unfinished commercial interior"),
  p(3, "Plumbing risers, pantry area", "2026-11-27", "plumbing", "at001-3", "Gloved hands fitting a metal pipe connection beside blue supply lines"),
  p(4, "Drywall staging area awaiting delivery", "2026-11-30", "drywall", "at001-4", "Metal stud partitions and stacked boards in a gutted corridor with temporary lighting"),
];

const at002: SitePhotoData[] = [
  p(1, "Stair hall opened to framing", "2026-11-19", "demolition", "at002-1", "Brownstone interior stripped to framing with a rough stair and skylight"),
  p(2, "Front room: window and wall cavity", "2026-11-24", "electrical", "at002-2", "Bare room with exposed insulation, an old window and an open wall cavity"),
  p(3, "Partition framing, second floor", "2026-11-28", "drywall", "at002-3", "Wood stud partition framing with sheathing on an upper floor"),
  p(4, "Ground floor debris cleared for hauling", "2026-11-30", "demolition", "at002-4", "Open ground-floor space with demolition debris awaiting removal"),
];

const at003: SitePhotoData[] = [
  p(1, "Storefront glazing protected for finishes", "2026-11-22", "drywall", "at003-1", "Modern storefront with large frosted glass windows and a brick pavement"),
  p(2, "Display zone reference: finished retail floor", "2026-11-26", "drywall", "at003-2", "Retail showroom with track lighting, display shelving and seating"),
  p(3, "Old ceiling grid and tile floor awaiting flooring", "2026-11-30", "demolition", "at003-3", "Empty hall with suspended ceiling grid and tile floor ready for new flooring"),
];

export const photosByProject: Record<ProjectId, SitePhotoData[]> = {
  "AT-001": at001,
  "AT-002": at002,
  "AT-003": at003,
};

/** AT-001 list, kept for existing consumers. */
export const photos: SitePhotoData[] = at001;
