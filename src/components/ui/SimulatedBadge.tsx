export function SimulatedBadge({ label = "Simulated AI · deterministic demo output" }: { label?: string }) {
  return (
    <span
      data-testid="simulated-badge"
      className="inline-block rounded-full border border-teal-700 bg-teal-50 px-2 py-0.5 text-xs font-semibold text-teal-800"
    >
      {label}
    </span>
  );
}
