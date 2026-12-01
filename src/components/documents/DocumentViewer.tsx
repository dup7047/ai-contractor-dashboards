import { clauseDomId, type ParsedAgreement } from "@/lib/contract";
import { ScrollRegion } from "@/components/ui/ScrollRegion";
import type { ClauseMark, Tint } from "./insights";

const BOX: Record<Tint, string> = {
  high: "border-red-500 bg-red-50",
  med: "border-orange-500 bg-orange-50",
  low: "border-yellow-500 bg-yellow-50",
};
const TAGC: Record<Tint, string> = { high: "text-red-800 border-red-200", med: "text-orange-900 border-orange-200", low: "text-yellow-900 border-yellow-200" };

export function DocumentViewer({ parsed, title, activeClauseId, marks }: { parsed: ParsedAgreement; title: string; activeClauseId: string | null; marks: Map<string, ClauseMark> | null }) {
  return (
    <ScrollRegion label="Agreement document (scrollable)" testId="doc-viewer" className="max-h-[60vh] overflow-y-auto rounded-xl bg-slate-100 p-3 sm:p-5 lg:max-h-[720px]">
      <article className="mx-auto max-w-[640px] rounded-lg bg-white px-5 py-6 font-serif text-[13px] leading-relaxed text-ink shadow-[0_1px_2px_rgba(16,24,40,.08),0_8px_24px_rgba(16,24,40,.08)] sm:px-8">
        <h3 className="text-center text-sm font-bold uppercase tracking-wide">{title}</h3>
        <p className="mb-4 text-center text-xs text-slate-600">Atlas Construction LLC · New York, NY · fictional sample</p>
        {parsed.sections.length === 0 && <pre className="whitespace-pre-wrap font-serif">{parsed.raw}</pre>}
        {parsed.sections.map((s) => (
          <section key={s.n} className="mb-3">
            <h4 className="mb-1.5 text-xs font-bold uppercase tracking-wide">Section {s.n} — {s.title}</h4>
            {s.clauses.map((c) => {
              const active = activeClauseId === c.id;
              const m = marks?.get(c.id);
              return (
                <p
                  key={c.id}
                  id={clauseDomId(c.id)}
                  data-testid={clauseDomId(c.id)}
                  tabIndex={-1}
                  aria-current={active ? "true" : undefined}
                  className={`relative mb-1.5 rounded-md px-2 py-1.5 transition-shadow ${m ? `border-l-[3px] ${BOX[m.tint]} ${m.tag ? "mt-4" : ""}` : ""} ${active ? "outline outline-2 outline-offset-1 outline-ink" : ""}`}
                >
                  {m && <span className={`absolute -top-2.5 right-2 rounded border bg-white px-1.5 font-sans text-[10px] font-semibold leading-4 ${TAGC[m.tint]}`}>{m.tag}</span>}
                  <span className="mr-2 font-sans text-xs font-bold text-teal-800">§{c.id}</span>
                  {active ? <mark className="clause-mark">{c.text}</mark> : c.text}
                </p>
              );
            })}
          </section>
        ))}
      </article>
    </ScrollRegion>
  );
}
