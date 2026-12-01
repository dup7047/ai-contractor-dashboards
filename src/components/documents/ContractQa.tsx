"use client";

import { useState } from "react";
import { SecondaryButton, SolidButton } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { inputClass, Field } from "@/components/ui/Field";
import { QA_SUGGESTIONS } from "@/lib/contractQa";
import type { QaAnswer } from "@/state/types";

export function ContractQa({ history, onAsk }: { history: { question: string; answer: QaAnswer }[]; onAsk: (q: string) => void }) {
  const [q, setQ] = useState("");
  const ask = (text: string) => {
    if (!text.trim()) return;
    onAsk(text.trim());
    setQ("");
  };
  const latest = history[history.length - 1];
  return (
    <div className="flex flex-col gap-3">
      <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); ask(q); }}>
        <Field id="qa-input" label="Ask about the agreement" className="min-w-[220px] flex-1">
          <input id="qa-input" data-testid="qa-input" className={inputClass} value={q} onChange={(e) => setQ(e.target.value)} />
        </Field>
        <SolidButton type="submit" data-testid="qa-submit">Ask</SolidButton>
      </form>
      <div className="flex flex-wrap gap-2">
        {QA_SUGGESTIONS.map((s, i) => (
          <SecondaryButton key={s} data-testid={`qa-suggestion-${i + 1}`} onClick={() => ask(s)}>{s}</SecondaryButton>
        ))}
      </div>
      <div aria-live="polite" className="text-sm">
        {latest ? (
          <div className="rounded-lg border border-border bg-card p-3">
            <p className="text-xs font-semibold text-muted">Q: {latest.question}</p>
            <p data-testid="qa-answer" className="mt-1 font-medium text-ink">{latest.answer.text}</p>
            {latest.answer.citations.length > 0 && (
              <ul data-testid="qa-citation" className="mt-2 space-y-1 text-xs text-muted">
                {latest.answer.citations.map((c) => <li key={c.clauseId}>§{c.clauseId}: “{c.quote}”</li>)}
              </ul>
            )}
            <div className="mt-2"><SimulatedBadge /></div>
          </div>
        ) : (
          <p className="text-muted">Answers are built only from clause text, with citations.</p>
        )}
        {history.length > 1 && (
          <details className="mt-2">
            <summary className="cursor-pointer text-xs font-semibold text-teal-700">Earlier questions ({history.length - 1})</summary>
            <ul className="mt-1 space-y-1 text-xs">
              {history.slice(0, -1).reverse().map((h, i) => <li key={i}><strong>{h.question}</strong> {h.answer.text}</li>)}
            </ul>
          </details>
        )}
      </div>
    </div>
  );
}
