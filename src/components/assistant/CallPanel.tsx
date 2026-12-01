"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/ui/Field";
import { SolidButton } from "@/components/ui/PrimaryAction";
import { StatusPill } from "@/components/ui/StatusPill";
import { stepOptions, STEPS } from "@/lib/receptionist";
import type { CallSession } from "@/state/types";
import { QuickReplies } from "./QuickReplies";
import { Transcript } from "./Transcript";

export function CallPanel({ session, booked, onSend }: { session: CallSession; booked: string[]; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const idx = STEPS.indexOf(session.step as (typeof STEPS)[number]);
  const send = (v: string) => {
    onSend(v);
    setText("");
  };
  return (
    <section data-testid="call-panel" aria-label="Simulated call" className="flex flex-col gap-3 rounded-lg border border-teal-700 bg-card p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-bold text-teal-700">Simulated call · text only · no telephony</h3>
        <span data-testid="call-status" role="status" aria-live="polite">
          <StatusPill tone={session.done ? "ok" : "info"}>{session.done ? `Call complete · Lead ${session.leadId} created (mock)` : `Call in progress · question ${idx + 1} of ${STEPS.length - 1}`}</StatusPill>
        </span>
      </div>
      <Transcript turns={session.turns} />
      {!session.done && (
        <>
          <QuickReplies options={stepOptions(session, booked)} onPick={send} />
          <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(text); }}>
            <Field id="call-input" label="Or type the caller's reply" className="min-w-[200px] flex-1">
              <input id="call-input" data-testid="call-input" className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
            <SolidButton type="submit" data-testid="call-send">Send</SolidButton>
          </form>
        </>
      )}
    </section>
  );
}
