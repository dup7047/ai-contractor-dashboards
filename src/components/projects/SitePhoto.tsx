import type { Photo } from "@/data/types";

const BG: Record<Photo["scene"], string> = { demolition: "#cbd5e1", electrical: "#dbe4ee", plumbing: "#d9e8ee", drywall: "#e6e2d8" };

export function SitePhoto({ photo }: { photo: Photo }) {
  const s = photo.scene;
  return (
    <svg viewBox="0 0 240 150" role="img" aria-label={`Illustration: ${photo.caption}`} className="h-auto w-full rounded-xl border border-[#e5e7eb] shadow-sm">
      <rect width="240" height="150" fill={BG[s]} />
      <rect y="112" width="240" height="38" fill="#94a3b8" />
      {s === "demolition" && (
        <g>
          <rect x="20" y="30" width="60" height="82" fill="#64748b" />
          <polygon points="90,112 120,70 150,112" fill="#475569" />
          <polygon points="140,112 170,84 200,112" fill="#64748b" />
          <rect x="170" y="40" width="40" height="20" fill="#f59e0b" />
        </g>
      )}
      {s === "electrical" && (
        <g stroke="#13233a" strokeWidth="3" fill="none">
          <rect x="20" y="20" width="48" height="60" fill="#475569" />
          <path d="M68 40 H120 V90 H190" />
          <path d="M68 60 H150 V30 H210" stroke="#b45309" />
          <circle cx="190" cy="90" r="6" fill="#13233a" />
        </g>
      )}
      {s === "plumbing" && (
        <g fill="none" strokeWidth="8" stroke="#0f766e">
          <path d="M30 20 V100 H120 V50 H210" />
          <path d="M60 100 V60" stroke="#24405e" />
          <circle cx="120" cy="100" r="8" fill="#13233a" stroke="none" />
        </g>
      )}
      {s === "drywall" && (
        <g>
          <rect x="30" y="50" width="70" height="62" fill="#f1f5f9" stroke="#64748b" strokeDasharray="5 3" />
          <rect x="110" y="50" width="70" height="62" fill="#f1f5f9" stroke="#64748b" strokeDasharray="5 3" />
          <path d="M20 40 H190" stroke="#475569" strokeWidth="4" />
          <text x="40" y="86" fontSize="11" fill="#4a5b70">awaiting delivery</text>
        </g>
      )}
    </svg>
  );
}
