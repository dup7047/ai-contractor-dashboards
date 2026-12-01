
export function QuickReplies({ options, onPick }: { options: string[]; onPick: (o: string) => void }) {
  if (options.length === 0) return null;
  return (
    <div role="group" aria-label="Quick replies" className="flex flex-wrap gap-2">
      {options.map((o, i) => (
        <button type="button" key={o} data-testid={`call-option-${i + 1}`} onClick={() => onPick(o)} className="rounded-full border border-violet-300 bg-white px-3 py-1.5 text-xs font-semibold text-violet-800 transition hover:bg-violet-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700">{o}</button>
      ))}
    </div>
  );
}
