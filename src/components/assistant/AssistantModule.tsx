"use client";

import { useState } from "react";
import { moduleByKey } from "@/data/modules";
import { NextStepLink } from "@/components/ui/NextStepLink";
import { PrimaryAction } from "@/components/ui/PrimaryAction";
import { Panel } from "@/components/ui/Panel";
import { slotById, slotsByProject } from "@/data/slots";
import { callBase } from "@/data/calls";
import { leadBase } from "@/data/leads";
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
import { AppNav, type EaView } from "./AppNav";
import { AnalyticsView, ContactsView, DashboardView, SettingsView } from "./EaViews";
import { BookingCard } from "./BookingCard";
import { CallCard } from "./CallCard";
import { IconPhone, IconUsers, IconCheck } from "./icons";
import "./assistant.css";

function EaKpi({ testId, value, label, tone, icon }: { testId: string; value: number; label: string; tone: string; icon: React.ReactNode }) {
  return (
    <div data-testid={testId} className="flex items-center gap-3 rounded-2xl border border-[#e5e7eb] bg-white px-4 py-3 shadow-[0_1px_2px_rgba(17,24,39,0.05),0_6px_16px_-8px_rgba(76,29,149,0.18)]">
      <span aria-hidden="true" className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tone}`}>{icon}</span>
      <div className="min-w-0 leading-tight">
        <div className="text-xl font-bold tabular-nums text-slate-900">{value}</div>
        <div className="text-xs font-medium text-slate-600">{label}</div>
      </div>
    </div>
  );
}

export function AssistantModule() {
  const { state, dispatch } = useDemo();
  const pid = state.activeProjectId;
  const a = state.projects[pid].assistant;
  const slots = slotsByProject[pid];
  const [view, setView] = useState<EaView>("calls");
  const [msgState, setMsgState] = useState<{ pid: string; text: string } | null>(null);
  const bookingMsg = msgState && msgState.pid === pid ? msgState.text : a.bookings.length ? `${a.bookings.length} consultation${a.bookings.length === 1 ? "" : "s"} already booked for ${pid} (mock).` : "No appointment booked yet (mock).";
  const setBookingMsg = (text: string) => setMsgState({ pid, text });
  const [settingNote, setSettingNote] = useState<{ pid: string; text: string } | null>(null);
  const patch = (p: Partial<typeof a>) => dispatch({ type: "ASSISTANT_PATCH", patch: p });
  const nextLeadId = () => `L-${leadBase[pid] + a.leads.length}`;
  const latest = a.leads[a.leads.length - 1];
  const call = a.call;
  const inProgress = !!call && !call.done;

  const start = () => {
    patch({ call: startSession(nextLeadId()) });
    setView("calls");
    setBookingMsg(inProgress ? "Call restarted. A time can be picked at the end of the call." : "Call started. A time can be picked at the end of the call.");
  };

  const advance = (input: string) => {
    if (!call || call.done) return;
    const next = step(call, input, { booked: a.bookings, slots });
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
          id: `C-${String(callBase[pid] + n).padStart(3, "0")}`,
          date: DEMO_TODAY,
          caller: lead.caller,
          summary: `${lead.scope} in ${lead.location}`,
          outcome: `Lead ${lead.id} created (mock)`,
          duration: "2:05",
          transcript: next.turns,
        },
      ],
      followUps: !a.settings.draft ? a.followUps : [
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
      if (call!.step === "slots" && /-w-?\d+$/.test(s.id)) setBookingMsg("During a call, pick a time from this week's open slots (or type one).");
      else if (call!.step === "slots") advance(s.id);
      else setBookingMsg("Answer the call questions first, then pick a time.");
      return;
    }
    if (!latest) return;
    const label = slotById(pid, s.id)?.label ?? s.label;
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
  const lastText = call && call.turns.length
    ? call.turns[call.turns.length - 1].text
    : "No call in progress. Live captions appear here once a simulated call starts. Past call transcripts are in Call history below.";

  return (
    <div className="flex flex-col gap-4">
      <header>
        <h1 data-testid="module-title" className="text-2xl font-bold text-ink">{meta.title}</h1>
        <p data-testid="module-subtitle" className="text-xs font-semibold tracking-wide text-muted">ATLAS CONSTRUCTION / SAMPLE DATA</p>
      </header>
      <div className="grid gap-3 sm:grid-cols-3">
        <EaKpi testId="kpi-leads" value={a.leads.length} label={`new leads for ${pid}`} tone="bg-violet-100 text-violet-700" icon={<IconUsers size={20} />} />
        <EaKpi testId="kpi-calls" value={a.calls.length} label={`sample calls for ${pid}`} tone="bg-sky-100 text-sky-700" icon={<IconPhone size={20} />} />
        <EaKpi testId="kpi-followups" value={followUpsAwaiting(state)} label="follow-ups" tone="bg-amber-100 text-amber-800" icon={<IconCheck size={20} />} />
      </div>
      <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_300px]">
      <section data-testid="panel-workspace" aria-label="Workspace" className={`ea-hero rounded-2xl p-2 sm:p-4 lg:p-5 self-start`}>
        <div className={`ea-app grid gap-4 rounded-2xl p-3 sm:p-4 lg:grid-cols-[128px_minmax(0,1fr)_minmax(0,1.3fr)]`}>
          <div className="lg:row-span-2"><AppNav view={view} onView={setView} /></div>
          {view === "dashboard" && <DashboardView projectId={pid} leads={a.leads} calls={a.calls} followUps={a.followUps} bookings={a.bookings} />}
          {view === "contacts" && <ContactsView leads={a.leads} />}
          {view === "analytics" && <AnalyticsView projectId={pid} leads={a.leads} calls={a.calls} bookings={a.bookings} />}
          {view === "settings" && <SettingsView settings={a.settings} note={settingNote && settingNote.pid === pid ? settingNote.text : null} onToggle={(k, label) => {
            const nextOn = !a.settings[k];
            patch({ settings: { ...a.settings, [k]: nextOn } });
            setSettingNote({ pid, text: `${label} turned ${nextOn ? "On" : "Off"} for ${pid} (demo only).` });
          }} />}
          {view === "calendar" && <div className="min-w-0 lg:col-span-2"><BookingCard key={pid} projectId={pid} slots={slots} booked={a.bookings} status={bookingMsg} onPick={pickSlot} /></div>}
          {view === "calls" && (
            <>
              <CallCard active={inProgress} done={!!call?.done} leadId={call?.leadId} lastText={lastText} onEnd={end} onStart={start} past={[...a.calls].reverse().find((c) => c.outcome.startsWith("Lead")) ?? a.calls[a.calls.length - 1]}>
                {call && <CallPanel session={call} booked={a.bookings} slots={slots} onSend={advance} />}
              </CallCard>
              <BookingCard key={pid} projectId={pid} slots={slots} booked={a.bookings} status={bookingMsg} onPick={pickSlot} />
              <div className="min-w-0 lg:col-span-2 lg:col-start-2">
                <LeadCard lead={shown} live={inProgress} />
              </div>
            </>
          )}
        </div>
      </section>
        <Panel title="AI findings" testId="panel-findings" live>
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
