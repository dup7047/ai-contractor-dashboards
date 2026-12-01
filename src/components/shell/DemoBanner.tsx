export function DemoBanner() {
  return (
    <div
      data-testid="demo-banner"
      role="note"
      className="mt-4 rounded-lg border border-border bg-card px-4 py-2 text-xs text-muted"
    >
      <strong className="text-ink">Demo mode</strong> · Fictional sample data for Atlas Construction · No messages, calls, bookings or purchases are made.
    </div>
  );
}
