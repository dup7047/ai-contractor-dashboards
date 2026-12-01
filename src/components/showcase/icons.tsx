import type { ReactNode } from "react";

function Svg({ children, className = "", size = 28 }: { children: ReactNode; className?: string; size?: number }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      {children}
    </svg>
  );
}

export type IconName = "target" | "calculator" | "hardhat" | "shield" | "headset" | "chart" | "globe" | "brain";

export function Icon({ name, className, size }: { name: IconName; className?: string; size?: number }) {
  switch (name) {
    case "target":
      return (
        <Svg className={className} size={size}>
          <circle cx="12" cy="12" r="9" />
          <circle cx="12" cy="12" r="5" />
          <circle cx="12" cy="12" r="1.2" />
        </Svg>
      );
    case "calculator":
      return (
        <Svg className={className} size={size}>
          <rect x="5" y="3" width="14" height="18" rx="2" />
          <path d="M8 7h8M8 12h.01M12 12h.01M16 12h.01M8 16h.01M12 16h.01M16 16h.01" />
        </Svg>
      );
    case "hardhat":
      return (
        <Svg className={className} size={size}>
          <path d="M3 18h18v-2a3 3 0 0 0-3-3H6a3 3 0 0 0-3 3zM6 13a6 6 0 0 1 12 0M12 7v6M9.5 8.5v4.5M14.5 8.5V13" />
        </Svg>
      );
    case "shield":
      return (
        <Svg className={className} size={size}>
          <path d="M12 3l8 3v6c0 4.5-3.2 8-8 9-4.8-1-8-4.5-8-9V6z" />
          <path d="M8.5 12l2.5 2.5 4.5-5" />
        </Svg>
      );
    case "headset":
      return (
        <Svg className={className} size={size}>
          <path d="M4 14v-2a8 8 0 0 1 16 0v2" />
          <rect x="3" y="14" width="4" height="6" rx="1.5" />
          <rect x="17" y="14" width="4" height="6" rx="1.5" />
          <path d="M19 20c0 1.2-1.5 2-4 2h-2" />
        </Svg>
      );
    case "chart":
      return (
        <Svg className={className} size={size}>
          <path d="M4 20v-5M9 20v-8M14 20v-6M19 20v-9" />
          <path d="M4 10l5-4 4 3 7-6M16 3h4v4" />
        </Svg>
      );
    case "globe":
      return (
        <Svg className={className} size={size}>
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.500 5.600 12 3z" />
        </Svg>
      );
    case "brain":
      return (
        <Svg className={className} size={size}>
          <path d="M9 4a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3.5 3.5 0 0 0 2.500 5.500A3 3 0 0 0 12 19V5a3 3 0 0 0-3-1z" />
          <path d="M15 4a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3.500 3.500 0 0 1-2.500 5.500A3 3 0 0 1 12 19" />
          <path d="M9 9.500h1.500M13.500 9.500H15M9 14h1.500M13.500 14H15" />
        </Svg>
      );
  }
}
