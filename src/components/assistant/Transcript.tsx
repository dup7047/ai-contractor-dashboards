import type { CallTurn } from "@/data/types";

export function Transcript({ turns }: { turns: CallTurn[] }) {
  return (
    <ol data-testid="call-transcript" role="log" aria-live="polite" aria-label="Call transcript" className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-lg border border-border bg-white p-3">
      {turns.map((t, i) => (
        <li key={i} data-testid={`call-message-${i + 1}`} className={`max-w-[90%] rounded-lg px-3 py-2 text-sm ${t.speaker === "AI" ? "self-start bg-slate-100 text-ink" : "self-end bg-teal-700 text-white"}`}>
          <span className="block text-xs font-semibold opacity-90">{t.speaker === "AI" ? "AI receptionist" : "Caller"} · {t.offset}</span>
          {t.text}
        </li>
      ))}
    </ol>
  );
}
