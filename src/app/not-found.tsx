import Link from "next/link";

export default function NotFound() {
  return (
    <div className="rounded-xl border border-border bg-card p-8">
      <h1 className="text-2xl font-bold text-ink">Page not found</h1>
      <p className="mt-2 text-muted">That page does not exist in this demo.</p>
      <Link href="/" className="mt-4 inline-block font-semibold text-teal-700 underline">
        Back to Overview
      </Link>
    </div>
  );
}
