import { asset } from "./assetPath";

const FILES: Record<string, { file: string; alt: string }> = {
  "Maya Chen": { file: "maya", alt: "Portrait of Maya Chen (sample person)" },
  "Luis Ortega": { file: "luis", alt: "Portrait of Luis Ortega (sample person)" },
  "Dana Reyes": { file: "dana", alt: "Portrait of Dana Reyes (sample person)" },
  "Sam Patel": { file: "sam", alt: "Portrait of Sam Patel (sample person)" },
};

/** Round photo avatar for the named sample owners; falls back to initials for anyone else. */
export function Avatar({ name, title, size = 24, className = "" }: { name: string; title?: string; size?: number; className?: string }) {
  const hit = FILES[name];
  const base = `shrink-0 rounded-full ring-2 ring-[#16233f] ${className}`;
  if (hit) {
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img src={asset(`/images/avatars/${hit.file}.webp`)} alt={hit.alt} title={title} width={size} height={size} loading="lazy" decoding="async" className={`${base} object-cover`} style={{ width: size, height: size }} />
    );
  }
  const initials = name.replace(/^Dr\.\s*/, "").split(/\s+/).filter((w) => /^[A-Za-z]/.test(w)).slice(0, 2).map((w) => w[0].toUpperCase()).join("");
  return (
    <span title={title} role="img" aria-label={name} className={`${base} grid place-items-center bg-slate-700 text-[9px] font-bold text-white`} style={{ width: size, height: size }}>
      {initials}
    </span>
  );
}
