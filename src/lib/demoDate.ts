/** Fixed demo date: displayed content never calls `new Date()`. */
export const DEMO_TODAY = "2026-12-01";

const MS_DAY = 86_400_000;

function parse(iso: string): number {
  const [y, m, d] = iso.split("-").map(Number);
  return Date.UTC(y, m - 1, d);
}

function toIso(ms: number): string {
  const dt = new Date(ms);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${dt.getUTCFullYear()}-${p(dt.getUTCMonth() + 1)}-${p(dt.getUTCDate())}`;
}

export function addDays(iso: string, days: number): string {
  return toIso(parse(iso) + days * MS_DAY);
}

/** Adds business days (Mon-Fri), skipping weekends. */
export function addBusinessDays(iso: string, days: number): string {
  let ms = parse(iso);
  let left = days;
  while (left > 0) {
    ms += MS_DAY;
    const dow = new Date(ms).getUTCDay();
    if (dow !== 0 && dow !== 6) left -= 1;
  }
  return toIso(ms);
}

/** Whole days from `from` to `to` (positive when `to` is later). */
export function daysBetween(from: string, to: string): number {
  return Math.round((parse(to) - parse(from)) / MS_DAY);
}

export function dayOfWeek(iso: string): number {
  return new Date(parse(iso)).getUTCDay();
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const MONTHS_LONG = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export type DateStyle = "short" | "long" | "weekday" | "monthDay";

/** short: "Dec 18, 2026"; long: "December 18, 2026"; weekday: "Tue, Dec 1, 2026"; monthDay: "Dec 18". */
export function formatDate(iso: string, style: DateStyle = "short"): string {
  const [y, m, d] = iso.split("-").map(Number);
  switch (style) {
    case "long":
      return `${MONTHS_LONG[m - 1]} ${d}, ${y}`;
    case "weekday":
      return `${DAYS[dayOfWeek(iso)]}, ${MONTHS[m - 1]} ${d}, ${y}`;
    case "monthDay":
      return `${MONTHS[m - 1]} ${d}`;
    default:
      return `${MONTHS[m - 1]} ${d}, ${y}`;
  }
}
