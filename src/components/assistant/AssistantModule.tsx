"use client";

import { useState } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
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
import { SlotCalendar } from "./SlotCalendar";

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

  return (
    <ModuleTemplate
      moduleKey="assistant"
      kpis={[
        { key: "leads", value: a.leads.length, label: "new leads" },
        { key: "calls", value: a.calls.length, label: "sample calls" },
        { key: "followups", value: followUpsAwaiting(state), label: "follow-ups" },
      ]}
      workspace={
        <div className="flex flex-col gap-3">
          <LeadCard lead={shown} live={inProgress} />
          {call && <CallPanel session={call} booked={a.bookings} onSend={advance} />}
        </div>
      }
      findings={<p className="text-sm">Capture contact and timing; confirm mock appointment.</p>}
      primary={{ label: "Start simulated call", onClick: start }}
    >
      <Panel title="Appointment calendar">
        <SlotCalendar slots={slots} booked={a.bookings} status={bookingMsg} onPick={pickSlot} />
      </Panel>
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
    </ModuleTemplate>
  );
}
