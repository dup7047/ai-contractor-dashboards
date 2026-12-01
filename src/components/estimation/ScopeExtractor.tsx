"use client";

import { useState } from "react";
import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { sampleScope } from "@/data/sampleScope";
import { FINISH_LABELS } from "@/data/rates";
import { extractScope, type ExtractedScope } from "@/lib/scopeExtract";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";

export function ScopeExtractor({ onApply }: { onApply: (s: ExtractedScope) => void }) {
  const [text, setText] = useState("");
  const [out, setOut] = useState<ExtractedScope | null>(null);
  const [applied, setApplied] = useState(false);
  return (
    <section aria-label="Scope extraction" className="rounded-2xl border border-[#e5e7eb] bg-card p-5 shadow-[0_1px_2px_rgba(16,24,40,0.04),0_4px_14px_rgba(16,24,40,0.06)]">
      <h2 className="mb-2 text-sm font-bold text-teal-700">Optional: extract scope from a document</h2>
      <div className="flex flex-col gap-2">
        <label htmlFor="scope-text" className="text-xs font-semibold text-ink">Scope of work text</label>
        <textarea id="scope-text" rows={6} value={text} onChange={(e) => { setText(e.target.value); setOut(null); setApplied(false); }} className="rounded-lg border border-slate-400 bg-card p-2 text-sm" />
        <div className="flex flex-wrap gap-2">
          <SecondaryButton data-testid="scope-sample-load" onClick={() => { setText(sampleScope); setOut(null); setApplied(false); }}>
            Load sample scope of work
          </SecondaryButton>
          <SolidButton data-testid="scope-extract" disabled={!text.trim()} onClick={() => setOut(extractScope(text))}>
            Extract scope
          </SolidButton>
        </div>
        <div aria-live="polite">
          {out && (
            <div data-testid="scope-extracted" className="rounded-lg border border-border bg-surface p-3 text-sm">
              <SimulatedBadge />
              <dl className="mt-2 grid grid-cols-[8rem_1fr] gap-1">
                <dt className="font-semibold">Square footage</dt>
                <dd>{out.sqft ? `${out.sqft.toLocaleString("en-US")} sq. ft.` : "Unknown"}</dd>
                <dt className="font-semibold">Project type</dt>
                <dd>{out.projectType ?? "Unknown"}</dd>
                <dt className="font-semibold">Finish</dt>
                <dd>{out.finish ? FINISH_LABELS[out.finish] : "Unknown"}</dd>
              </dl>
              <SolidButton data-testid="scope-apply" className="mt-2" onClick={() => { onApply(out); setApplied(true); }}>
                Apply to estimate
              </SolidButton>
              {applied && <p role="status" className="mt-1 text-xs font-semibold text-teal-800">Applied to estimate</p>}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
