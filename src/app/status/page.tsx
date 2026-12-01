import type { Metadata } from "next";
import { StatusMatrix } from "@/components/status/StatusMatrix";

export const metadata: Metadata = { title: "Status" };

export default function Page() {
  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold">Feature status</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <StatusMatrix />
    </div>
  );
}
