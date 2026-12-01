import { clauseDomId, type ParsedAgreement } from "@/lib/contract";
import { ScrollRegion } from "@/components/ui/ScrollRegion";

export function DocumentViewer({ parsed, title, activeClauseId }: { parsed: ParsedAgreement; title: string; activeClauseId: string | null }) {
  return (
    <ScrollRegion label="Agreement document (scrollable)" testId="doc-viewer" className="max-h-[60vh] rounded-lg border border-slate-400 bg-white p-5 shadow-inner lg:max-h-[640px] overflow-y-auto">
      <article className="font-serif text-sm leading-relaxed text-ink">
        <h3 className="mb-3 text-center text-base font-bold">{title}</h3>
        {parsed.sections.length === 0 && <pre className="whitespace-pre-wrap font-serif">{parsed.raw}</pre>}
        {parsed.sections.map((s) => (
          <section key={s.n} className="mb-3">
            <h4 className="mb-1 font-bold uppercase tracking-wide">Section {s.n} — {s.title}</h4>
            {s.clauses.map((c) => {
              const active = activeClauseId === c.id;
              return (
                <p
                  key={c.id}
                  id={clauseDomId(c.id)}
                  data-testid={clauseDomId(c.id)}
                  tabIndex={-1}
                  aria-current={active ? "true" : undefined}
                  className={`mb-1 rounded px-1 ${active ? "outline outline-2 outline-amber-700" : ""}`}
                >
                  <span className="mr-2 font-sans text-xs font-bold text-teal-700">§{c.id}</span>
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
