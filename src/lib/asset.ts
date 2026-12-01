/** Prefix a public-folder path (e.g. "/img/x.svg") with the deploy base path (empty locally). */
export function asset(path: string): string {
  const base = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
  if (!path.startsWith("/") || (base && path.startsWith(base + "/"))) return path;
  return base + path;
}
