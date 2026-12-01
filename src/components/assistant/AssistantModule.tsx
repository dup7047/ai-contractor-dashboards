"use client";

import { useState } from "react";
import { moduleByKey } from "@/data/modules";
import { KpiCard } from "@/components/ui/KpiCard";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { SimulatedBadge } from "@/components/ui/SimulatedBadge";
import { Panel } from "@/components/ui/Panel";
import { slots } from "@/data/slots";
import type { Slot } from "@/data/types";
import { buildBriefing } from "@/lib/briefing";
import { DEMO_TODAY } from "@/lib/demoDate";
import { leadPreview, sessionToLead, startSession, step } from "@/lib/receptionist";
import { useDemo } from "@/state/DemoStateProvider";
import { followUpsAwaiting } from "@/state/selectors";
import { CallHistory } from "./CallHistory";
import { CallPanel } from "./CallPanel";
import { ExecBriefing } from "./ExecBriefing";
import { FollowUps } from "./FollowUps";
import { LeadCard } from "./LeadCard";
import { LeadsTable } from "./LeadsTable";
import { AppNav } from "./AppNav";
import { BookingCard } from "./BookingCard";
import { CallCard } from "./CallCard";
import "./assistant.css";

export function AssistantModule() {
  const { state, dispatch } = useDemo();
  const a = state.global.assistant;
  const [bookingMsg, setBookingMsg] = useState("No appointment booked yet (mock).");
  const patch = (p: Partial<typeof a>) => dispatch({ type: "ASSISTANT_PATCH", patch: p });
  const nextLeadId = () => `L-${101 + a.leads.length}`;
  const latest = a.leads[a.leads.length - 1];
  const call = a.call;
  const inProgress = !!call && !call.done;

  const start = () => {
    patch({ call: startSession(nextLeadId()) });
    setBookingMsg("Call started. A time can be picked at the end of the call.");
  };

  const advance = (input: string) => {
    if (!call || call.done) return;
    const next = step(call, input, { booked: a.bookings });
    if (!next.done) {
      patch({ call: next });
      return;
    }
    const lead = sessionToLead(next, next.leadId ?? nextLeadId());
    const n = a.calls.length + 1;
    const slotId = next.fields.slotId;
    patch({
      call: next,
      leads: [...a.leads, lead],
      bookings: slotId ? [...a.bookings, slotId] : a.bookings,
      calls: [
        ...a.calls,
        {
          id: `C-${String(n).padStart(3, "0")}`,
          date: DEMO_TODAY,
          caller: lead.caller,
          summary: `${lead.scope} in ${lead.location}`,
          outcome: `Lead ${lead.id} created (mock)`,
          duration: "2:05",
          transcript: next.turns,
        },
      ],
      followUps: [
        ...a.followUps,
        {
          id: `FU-${a.followUps.length + 1}`,
          title: `Reply to ${lead.id} consultation request`,
          message: `Hello, thank you for contacting Atlas Construction about your ${lead.scope} project (${lead.location}). ${lead.nextStep.startsWith("Consultation booked") ? "Your site consultation is booked (mock)." : "We would like to schedule a site consultation."} (Draft)`,
          status: "draft",
        },
      ],
    });
    setBookingMsg(slotId ? `Booked (mock): ${next.fields.booking}` : "No appointment booked.");
  };

  const pickSlot = (s: Slot) => {
    if (inProgress) {
      if (call!.step === "slots") advance(s.id);
      else setBookingMsg("Answer the call questions first, then pick a time.");
      return;
    }
    if (!latest) return;
    const label = slots.find((x) => x.id === s.id)!.label;
    patch({
      bookings: [...a.bookings, s.id],
      leads: a.leads.map((l) => (l.id === latest.id ? { ...l, nextStep: `Consultation booked (mock): ${label}` } : l)),
    });
    setBookingMsg(`Booked (mock): ${label} for ${latest.id}`);
  };

  const shown = inProgress ? leadPreview(call!) : latest;
  const briefing = buildBriefing(state);

  const end = () => {
    if (!inProgress) return;
    patch({ call: null });
    setBookingMsg("Call ended before completion. No lead created (mock).");
  };
  const meta = moduleByKey("assistant");
  const sample = a.calls.find((c) => c.id === "C-001");
  const sampleLine = sample ? sample.transcript[sample.transcript.length - 1] : undefined;
  const lastText = call && call.turns.length
    ? call.turns[call.turns.length - 1].text
    : sampleLine
      ? `Sample past call ${sample!.id} (simulated transcript): ${sampleLine.speaker === "AI" ? "AI receptionist" : "Caller"}: "${sampleLine.text}"`
      : "Start a simulated call to see the live transcript.";

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold text-ink">{meta.title}</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <KpiCard testId="kpi-leads" value={a.leads.length} label="new leads" />
        <KpiCard testId="kpi-calls" value={a.calls.length} label="sample calls" />
        <KpiCard testId="kpi-followups" value={followUpsAwaiting(state)} label="follow-ups" />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <section data-testid="panel-workspace" aria-label="Workspace" className={`ea-hero rounded-2xl p-3 sm:p-6 lg:p-8`}>
        <div className={`ea-app grid gap-4 rounded-2xl p-3 sm:p-4 lg:grid-cols-[150px_minmax(0,1.15fr)_minmax(0,1fr)]`}>
          <AppNav />
          <CallCard active={inProgress} done={!!call?.done} leadId={call?.leadId} lastText={lastText} onEnd={end}>
            {call && <CallPanel session={call} booked={a.bookings} onSend={advance} />}
          </CallCard>
          <div className="flex min-w-0 flex-col gap-4">
            <BookingCard slots={slots} booked={a.bookings} status={bookingMsg} onPick={pickSlot} />
            <LeadCard lead={shown} live={inProgress} />
          </div>
        </div>
      </section>
        <Panel title="AI findings" testId="panel-findings" live>
          <div className="mb-2"><SimulatedBadge /></div>
          <ul className="flex list-disc flex-col gap-2 pl-5 text-sm">
            <li>Capture contact details and project timing on every call.</li>
            <li>Confirm a mock site-consultation appointment before ending.</li>
            <li>{a.leads.length} lead{a.leads.length === 1 ? "" : "s"} captured; {followUpsAwaiting(state)} follow-up{followUpsAwaiting(state) === 1 ? "" : "s"} awaiting approval.</li>
          </ul>
        </Panel>
      </div>
      <PrimaryAction onClick={start}>Start simulated call</PrimaryAction>
      <Panel title="Call history">
        <CallHistory calls={a.calls} />
      </Panel>
      <Panel title="Leads">
        <LeadsTable leads={a.leads} />
      </Panel>
      <Panel title="Follow-up tasks">
        <FollowUps items={a.followUps} onApprove={(id) => patch({ followUps: a.followUps.map((f) => (f.id === id ? { ...f, status: "approved" } : f)) })} />
      </Panel>
      <Panel title="Daily executive briefing">
        <ExecBriefing briefing={briefing} />
      </Panel>
      <footer className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-3">
        <p data-testid="agent-workflow" className="text-sm text-muted"><span className="font-semibold text-ink">Agent workflow:</span> {meta.workflow}</p>
        <NextStepLink href={meta.nextStep.href} label={meta.nextStep.label} />
      </footer>
    </div>
  );
}
