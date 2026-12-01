import { XIcon } from "./icons";

export function MissingFacts({ facts, testId = "missing-facts" }: { facts: string[]; testId?: string }) {
  return (
    <div data-testid={testId}>
      {facts.length === 0 ? (
        <p className="text-xs text-slate-700">No missing facts flagged.</p>
      ) : (
        <ul className="flex flex-col gap-1.5 text-xs text-ink">
          {facts.map((f) => <li key={f} className="flex items-start gap-1.5"><span className="mt-0.5 text-red-700"><XIcon /></span>{f}</li>)}
        </ul>
      )}
    </div>
  );
}
