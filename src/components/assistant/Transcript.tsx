import type { CallTurn } from "@/data/types";
import s from "./assistant.module.css";

export function Transcript({ turns }: { turns: CallTurn[] }) {
  return (
    <ol data-testid="call-transcript" role="log" aria-live="polite" aria-label="Call transcript" className="flex max-h-72 flex-col gap-2 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3">
      {turns.map((t, i) => (
        <li key={i} data-testid={`call-message-${i + 1}`} className={`${s.msg} max-w-[90%] rounded-2xl px-3 py-2 text-sm ${t.speaker === "AI" ? "self-start rounded-bl-sm bg-violet-100 text-slate-900" : "self-end rounded-br-sm bg-violet-700 text-white"}`}>
          <span className="block text-[11px] font-semibold opacity-90">{t.speaker === "AI" ? "AI receptionist" : "Caller"} · {t.offset}</span>
          {t.text}
        </li>
      ))}
    </ol>
  );
}
