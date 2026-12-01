import { DEFAULT_SITE_NOTE, QUIET_SITE_NOTE } from "@/data/siteNotes";

const chip = "pm-focus rounded-full border border-[#e5e7eb] bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 shadow-sm transition hover:border-teal-700 hover:text-teal-800";

export function SiteNoteForm({ value, onChange, quietNote }: { value: string; onChange: (v: string) => void; quietNote?: string }) {
  return (
    <div className="flex flex-col gap-2.5">
      <label htmlFor="site-note" className="text-sm text-slate-600">Example of a transcribed site supervisor update</label>
      <textarea
        id="site-note"
        data-testid="site-note-input"
        aria-describedby="site-note-hint"
        rows={5}
        className="min-h-[132px] w-full resize-y rounded-xl border border-[#e5e7eb] bg-slate-50/60 px-4 py-3 text-[15px] leading-relaxed text-slate-900 shadow-inner transition focus:border-teal-700 focus:bg-white focus:outline-none focus:ring-2 focus:ring-teal-700/30"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
      <p id="site-note-hint" className="text-xs text-muted">Plain sentences. Fields that are not stated stay Unknown.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={chip} data-testid="site-note-sample-default" onClick={() => onChange(DEFAULT_SITE_NOTE)}>Supervisor update (default)</button>
        <button type="button" className={chip} data-testid="site-note-sample-quiet" onClick={() => onChange(quietNote ?? QUIET_SITE_NOTE)}>Quiet day</button>
      </div>
    </div>
  );
}
