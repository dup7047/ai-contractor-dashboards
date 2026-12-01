"use client";

import Link from "next/link";
import { useDemo } from "@/state/DemoStateProvider";
import { storyFlags, storyProgress } from "@/state/selectors";

export function StoryStepper() {
  const { state } = useDemo();
  const f = storyFlags(state);
  const steps = [
    { key: "discover", label: "Discover", description: "Midtown opportunity approved.", done: f.discovered, href: "/ai-solutions/business-development" },
    { key: "estimate", label: "Estimate", description: "Proposal generated.", done: f.estimated, href: "/ai-solutions/estimation" },
    { key: "contract", label: "Review contract", description: "Agreement analyzed.", done: f.contractReviewed, href: "/ai-solutions/document-intelligence" },
    { key: "track", label: "Track construction", description: "Daily report generated.", done: f.tracked, href: "/ai-solutions/project-management" },
    { key: "comms", label: "Customer comms", description: "Lead created from a simulated call.", done: f.commsHandled, href: "/ai-solutions/executive-assistant" },
  ];
  return (
    <section data-testid="story-panel" aria-live="polite" aria-labelledby="story-title" className="min-w-0 rounded-2xl border border-border bg-card p-5 shadow-card">
      <h2 id="story-title" className="text-sm font-bold text-teal-700">{`Demo story · ${storyProgress(state)}/5 complete`}</h2>
      <ol data-testid="story-stepper" className="mt-4 grid gap-0 md:grid-cols-5">
        {steps.map((s, i) => (
          <li key={s.key} data-testid={`story-step-${s.key}`} className="relative flex gap-3 pb-5 md:flex-col md:gap-2 md:pb-0 md:pr-3">
            {i < steps.length - 1 && (
              <>
                <span aria-hidden="true" className={`absolute left-[15px] top-8 h-[calc(100%-2rem)] w-0.5 md:hidden ${s.done ? "bg-teal-600" : "bg-slate-200"}`} />
                <span aria-hidden="true" className={`absolute left-9 right-1 top-[15px] hidden h-0.5 md:block ${s.done ? "bg-teal-600" : "bg-slate-200"}`} />
              </>
            )}
            <span
              aria-hidden="true"
              className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border-2 text-xs font-bold ${
                s.done ? "border-teal-700 bg-teal-700 text-white" : "border-slate-300 bg-white text-slate-600"
              }`}
            >
              {s.done ? "✓" : i + 1}
            </span>
            <div className="min-w-0">
              <div className="sr-only">Step {i + 1}</div>
              <Link href={s.href} className="text-sm font-semibold text-ink hover:text-teal-800 hover:underline">
                {s.label}
              </Link>
              <p className="text-xs text-slate-600">{s.description}</p>
              <p className={`mt-0.5 text-xs font-semibold ${s.done ? "text-teal-700" : "text-slate-600"}`}>{s.done ? "✓ Done" : "Not started"}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
