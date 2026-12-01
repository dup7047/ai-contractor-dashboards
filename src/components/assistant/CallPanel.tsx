"use client";

import { useState } from "react";
import { Field, inputClass } from "@/components/ui/Field";

import type { Slot } from "@/data/types";
import { StatusPill } from "@/components/ui/StatusPill";
import { stepOptions, STEPS } from "@/lib/receptionist";
import type { CallSession } from "@/state/types";
import { QuickReplies } from "./QuickReplies";
import { Transcript } from "./Transcript";

export function CallPanel({ session, booked, slots, onSend }: { session: CallSession; booked: string[]; slots: Slot[]; onSend: (text: string) => void }) {
  const [text, setText] = useState("");
  const [hint, setHint] = useState(false);
  const idx = STEPS.indexOf(session.step as (typeof STEPS)[number]);
  const send = (v: string) => {
    onSend(v);
    setText("");
    setHint(false);
  };
  return (
    <section data-testid="call-panel" aria-label="Simulated call" className="flex flex-col gap-3 border-t border-slate-200 pt-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-xs font-bold text-violet-800">Simulated call · text only · no telephony</h3>
        <span data-testid="call-status" role="status" aria-live="polite">
          <StatusPill tone={session.done ? "ok" : "info"}>{session.done ? `Call complete · Lead ${session.leadId} created (mock)` : `Call in progress · question ${idx + 1} of ${STEPS.length - 1}`}</StatusPill>
        </span>
      </div>
      <Transcript turns={session.turns} />
      {!session.done && (
        <>
          <QuickReplies options={stepOptions(session, booked, slots)} onPick={send} />
          <form className="flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (text.trim()) send(text); else setHint(true); }}>
            <Field id="call-input" label={session.step === "slots" ? "Or type a time (e.g. Thursday 10am)" : "Or type the caller's reply"} className="min-w-[200px] flex-1">
              <input id="call-input" data-testid="call-input" className={inputClass} value={text} onChange={(e) => setText(e.target.value)} />
            </Field>
            <button type="submit" data-testid="call-send" className="rounded-lg bg-violet-700 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700">Send</button>
          </form>
          {hint && <p role="status" data-testid="call-input-hint" className="text-xs font-medium text-slate-800">Type the caller&apos;s reply or pick a quick reply first.</p>}
        </>
      )}
    </section>
  );
}
