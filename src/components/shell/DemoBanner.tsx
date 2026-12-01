export function DemoBanner() {
  return (
    <div
      data-testid="demo-banner"
      role="note"
      className="mt-3 flex items-start gap-2 rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-slate-700"
    >
      <span aria-hidden="true" className="mt-1 h-2 w-2 shrink-0 rounded-full bg-teal-700" />
      <p>
        <strong className="text-ink">Demo mode</strong> · Fictional sample data for Atlas Construction · No messages, calls, bookings or purchases are made.
      </p>
    </div>
  );
}
