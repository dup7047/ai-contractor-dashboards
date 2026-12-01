import type { OppStage } from "@/data/types";

const STAGES: { key: OppStage; label: string }[] = [
  { key: "discovery", label: "Discovery" },
  { key: "qualification", label: "Qualification" },
  { key: "proposal", label: "Proposal" },
  { key: "approval", label: "Approval" },
];

export function StageStrip({ counts, selected }: { counts: Record<OppStage, number>; selected: OppStage | null }) {
  return (
    <ol aria-label="Pipeline stages" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {STAGES.map((s, i) => {
        const on = selected === s.key;
        return (
          <li
            key={s.key}
            data-testid={`bd-stage-${s.key}`}
            aria-current={on ? "step" : undefined}
            className={`rounded-lg border px-3 py-2 text-sm ${on ? "border-teal-700 bg-teal-700 text-white" : "border-border bg-card text-ink"}`}
          >
            <span className="block text-xs opacity-90">
              {i + 1}. {s.label}
              {on ? " (selected)" : ""}
            </span>
            <span className="text-lg font-bold">{counts[s.key]}</span>
          </li>
        );
      })}
    </ol>
  );
}
