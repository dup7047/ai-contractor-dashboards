"use client";

import { Panel } from "@/components/ui/Panel";
import { Stepper, type StepItem } from "@/components/ui/Stepper";
import { useDemo } from "@/state/DemoStateProvider";
import { storyFlags, storyProgress } from "@/state/selectors";

export function StoryStepper() {
  const { state } = useDemo();
  const f = storyFlags(state);
  const steps: StepItem[] = [
    { key: "discover", label: "Discover", description: "Midtown opportunity approved.", done: f.discovered, href: "/ai-solutions/business-development" },
    { key: "estimate", label: "Estimate", description: "Proposal generated.", done: f.estimated, href: "/ai-solutions/estimation" },
    { key: "contract", label: "Review contract", description: "Agreement analyzed.", done: f.contractReviewed, href: "/ai-solutions/document-intelligence" },
    { key: "track", label: "Track construction", description: "Daily report generated.", done: f.tracked, href: "/ai-solutions/project-management" },
    { key: "comms", label: "Customer comms", description: "Lead created from a simulated call.", done: f.commsHandled, href: "/ai-solutions/executive-assistant" },
  ];
  return (
    <Panel title={`Demo story · ${storyProgress(state)}/5 complete`} testId="story-panel" live>
      <Stepper steps={steps} testId="story-stepper" />
    </Panel>
  );
}
