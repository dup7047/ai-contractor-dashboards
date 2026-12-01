export function DemoBanner() {
  return (
    <p
      data-testid="demo-banner"
      role="note"
      className="mt-1.5 flex items-center gap-1.5 px-0.5 text-xs leading-snug text-slate-700"
    >
      <span aria-hidden="true" className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700" />
      <span>
        <span className="font-semibold">Demo mode</span> · Fictional sample data for Atlas Construction · No messages, calls, bookings or purchases are made.
      </span>
    </p>
  );
}
