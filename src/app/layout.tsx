import type { Metadata } from "next";
import type { ReactNode } from "react";
import "@fontsource/inter/400.css";
import "@fontsource/inter/500.css";
import "@fontsource/inter/600.css";
import "@fontsource/inter/700.css";
import "./globals.css";
import { AppShell } from "@/components/shell/AppShell";
import { DemoStateProvider } from "@/state/DemoStateProvider";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export const metadata: Metadata = {
  title: { default: "BMTech Client Showcase", template: "%s · Construction AI" },
  description: "Fictional demo: five AI application modules and an ROI calculator for Atlas Construction. Simulated AI, sample data only.",
  icons: {
    icon: [{ url: `${basePath}/favicon.svg`, type: "image/svg+xml" }],
  },
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a
          href="#main"
          className="sr-only-focusable fixed left-2 top-2 z-50 rounded-md bg-teal-700 px-3 py-2 font-semibold text-white"
        >
          Skip to main content
        </a>
        <DemoStateProvider>
          <AppShell>{children}</AppShell>
        </DemoStateProvider>
      </body>
    </html>
  );
}
