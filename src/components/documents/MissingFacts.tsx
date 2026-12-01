export function MissingFacts({ facts }: { facts: string[] }) {
  return (
    <div data-testid="missing-facts">
      {facts.length === 0 ? (
        <p className="text-sm text-muted">No missing facts flagged.</p>
      ) : (
        <ul className="list-disc pl-5 text-sm">{facts.map((f) => <li key={f}>{f}</li>)}</ul>
      )}
    </div>
  );
}
