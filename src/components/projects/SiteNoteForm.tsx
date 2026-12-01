import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { Field, inputClass } from "@/components/ui/Field";
import { DEFAULT_SITE_NOTE, QUIET_SITE_NOTE } from "@/data/siteNotes";

export function SiteNoteForm({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-col gap-2">
      <Field id="site-note" label="Site note from the supervisor" hint="Plain sentences. Fields that are not stated stay Unknown. Use the primary button above to generate the report.">
        <textarea
          id="site-note"
          data-testid="site-note-input"
          aria-describedby="site-note-hint"
          rows={4}
          className={inputClass}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </Field>
      <div className="flex flex-wrap gap-2">
        <SecondaryButton data-testid="site-note-sample-default" onClick={() => onChange(DEFAULT_SITE_NOTE)}>Supervisor update (default)</SecondaryButton>
        <SecondaryButton data-testid="site-note-sample-quiet" onClick={() => onChange(QUIET_SITE_NOTE)}>Quiet day</SecondaryButton>
      </div>
    </div>
  );
}
