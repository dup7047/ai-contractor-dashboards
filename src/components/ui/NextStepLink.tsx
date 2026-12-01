import Link from "next/link";

export function NextStepLink({ href, label }: { href: string; label: string }) {
  return (
    <Link
      href={href}
      data-testid="next-step-link"
      className="inline-flex items-center rounded-lg border border-teal-700 bg-card px-4 py-2 text-sm font-semibold text-teal-700 hover:bg-surface"
    >
      Next step: {label} →
    </Link>
  );
}
