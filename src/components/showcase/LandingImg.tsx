"use client";

import type { ImgHTMLAttributes } from "react";

const FALLBACK =
  "data:image/svg+xml," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="120" height="74" viewBox="0 0 120 74">
      <rect width="120" height="74" fill="#e5e8ee"/>
      <rect x="38" y="22" width="44" height="30" rx="4" fill="#c5cbd4"/>
    </svg>`,
  );

/** Landing thumbnails and the hero photo: eager load plus a solid fallback so a failed request never leaves a broken icon. */
export function LandingImg({ onError, loading, ...props }: ImgHTMLAttributes<HTMLImageElement>) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- static export; landing thumbs are not in the Next image optimizer
    <img
      {...props}
      alt={props.alt ?? ""}
      loading={loading ?? "eager"}
      onError={(e) => {
        const el = e.currentTarget;
        if (el.dataset.fallback) return;
        el.dataset.fallback = "1";
        el.removeAttribute("srcset");
        el.src = FALLBACK;
        onError?.(e);
      }}
    />
  );
}
