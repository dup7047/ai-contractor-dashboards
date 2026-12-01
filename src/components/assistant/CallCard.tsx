"use client";

import { useEffect, useState, type ReactNode } from "react";
import "./assistant.css";
import type { CallRecord } from "@/data/types";
import { IconKeypad, IconMic, IconPause, IconPhone, IconPhoneOff, IconSparkle, IconUser } from "./icons";

const BARS = Array.from({ length: 44 }, (_, i) => {
  const env = Math.sin((i / 43) * Math.PI);
  const h = 14 + Math.abs(Math.sin(i * 1.7) * 0.6 + Math.cos(i * 0.6) * 0.4) * 70 * (0.35 + env * 0.65);
  return { h: Math.round(h), d: (i % 9) * 0.11 };
});

const mmss = (n: number) => `00:${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`.slice(3);

function Timer({ active }: { active: boolean }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!active) return;
    const id = setInterval(() => setSec((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [active]);
  return <span className="text-xs font-semibold tabular-nums text-violet-800" data-testid="call-timer">00:{mmss(sec)}</span>;
}

function Ctl({ label, testId, onClick, pressed, danger, disabled, title, children }: { label: string; testId?: string; onClick?: () => void; pressed?: boolean; danger?: boolean; disabled?: boolean; title?: string; children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-1.5">
      <button
        type="button"
        data-testid={testId}
        onClick={onClick}
        disabled={disabled}
        title={title}
        aria-pressed={pressed}
        aria-label={title ?? `${label} (simulated)`}
        className={`ea-ctl flex h-11 w-11 items-center justify-center rounded-full shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700 disabled:pointer-events-none disabled:opacity-40 disabled:grayscale ${danger ? "bg-red-700 text-white hover:bg-red-800" : pressed ? "bg-violet-700 text-white" : "border border-slate-200 bg-slate-100 text-slate-700 hover:bg-violet-100"}`}
      >
        {children}
      </button>
      <span className="text-[11px] font-medium text-slate-600">{label}</span>
    </div>
  );
}

export function CallCard({ active, done, leadId, lastText, onEnd, onStart, past, children }: { active: boolean; done: boolean; leadId?: string; lastText: string; onEnd: () => void; onStart?: () => void; past?: CallRecord; children?: ReactNode }) {
  const [muted, setMuted] = useState(false);
  const [hold, setHold] = useState(false);
  const [pad, setPad] = useState(false);
  const [dialed, setDialed] = useState("");
  return (
    <section data-testid="call-card" aria-label="Call" className={`ea-card flex min-w-0 flex-col gap-4 p-5`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <span data-testid="call-pill" className="inline-flex items-center gap-1.5 rounded-full bg-violet-100 px-2.5 py-1 text-[11px] font-bold tracking-wide text-violet-800">
              <span className={`h-1.5 w-1.5 rounded-full bg-violet-700 ${active ? "ea-pulse" : ""}`} aria-hidden="true" />
              {active ? "LIVE CALL" : done ? "CALL ENDED" : "Ready"}
            </span>
            <span className="rounded-full border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600">Simulated</span>
          </div>
          <h2 className="mt-3 text-xl font-bold text-slate-900">Incoming Call</h2>
          <p className="text-sm tabular-nums text-slate-600">(212) 555-0137</p>
        </div>
        <div className="flex shrink-0 flex-col items-center gap-1">
          <div className="flex h-16 w-16 items-center justify-center rounded-full bg-violet-100 text-violet-700 ring-4 ring-violet-50"><IconUser size={30} /></div>
          <Timer key={leadId ?? "idle"} active={active} />
        </div>
      </div>

      <div className="flex h-24 items-center justify-center gap-[3px]" role="img" aria-label={active ? "Call audio waveform, animated" : "Call audio waveform, idle"}>
        {BARS.map((b, i) => (
          <span key={i} className={`${active ? "ea-bar" : ""} w-[3px] rounded-full bg-gradient-to-b from-violet-500 to-violet-800`} style={{ height: active ? `${b.h}%` : `${Math.max(8, b.h / 3)}%`, animationDelay: `${b.d}s`, opacity: active ? 1 : 0.55 }} />
        ))}
      </div>

      <div>
        <p className="mb-2 flex items-center gap-1.5 text-xs font-semibold text-slate-800"><span className="text-violet-700"><IconSparkle size={14} /></span>Live Transcript</p>
        <div className="rounded-xl bg-violet-50 px-4 py-3 text-sm text-slate-800" data-testid="live-transcript">{lastText}</div>
      </div>

      {!active && onStart && (
        <button type="button" data-testid="call-start" onClick={onStart} className="flex w-full items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3.5 text-base font-bold text-white shadow-md hover:bg-violet-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-violet-700">
          <IconPhone size={18} /> Start simulated call
        </button>
      )}
      {!active && !done && past && (
        <div data-testid="past-transcript" className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-xs text-slate-700">
          <p className="mb-1.5 font-semibold text-slate-800">Past call · {past.id} · {past.caller} <span className="font-normal text-slate-500">({past.duration})</span></p>
          <ul className="space-y-1">
            {past.transcript.slice(0, 4).map((t, i) => (
              <li key={i}><strong>{t.speaker}</strong> <span className="text-slate-500">{t.offset}</span>: {t.text}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="flex items-start justify-center gap-5 pt-1">
        <Ctl label="Mute" testId="call-mute" pressed={muted} disabled={!active} title={!active ? "Start a call first" : undefined} onClick={() => setMuted(!muted)}><IconMic size={18} /></Ctl>
        <Ctl label="Keypad" testId="call-keypad-btn" pressed={pad} disabled={!active} title={!active ? "Start a call first" : undefined} onClick={() => setPad(!pad)}><IconKeypad size={18} /></Ctl>
        <Ctl label="Hold" testId="call-hold" pressed={hold} disabled={!active} title={!active ? "Start a call first" : undefined} onClick={() => setHold(!hold)}><IconPause size={18} /></Ctl>
        <Ctl label="End Call" testId="call-end" danger disabled={!active} title={!active ? "Start a call first" : undefined} onClick={onEnd}><IconPhoneOff size={18} /></Ctl>
      </div>
      {pad && active && (
        <div data-testid="call-keypad" role="group" aria-label="Keypad (simulated)" className="mx-auto flex w-full max-w-[220px] flex-col gap-2">
          <output data-testid="call-keypad-display" className="block h-7 rounded-lg bg-violet-50 px-3 py-1 text-center text-sm font-semibold tabular-nums text-slate-900">{dialed || "Tap digits (simulated)"}</output>
          <div className="grid grid-cols-3 gap-1.5">
            {["1", "2", "3", "4", "5", "6", "7", "8", "9", "*", "0", "#"].map((k) => (
              <button key={k} type="button" onClick={() => setDialed((d) => (d + k).slice(-12))} className="h-9 rounded-lg border border-slate-200 bg-white text-sm font-semibold text-slate-800 hover:bg-violet-100 focus-visible:outline-2 focus-visible:outline-violet-700">{k}</button>
            ))}
          </div>
        </div>
      )}
      <p data-testid="call-status-line" className="flex items-center justify-center gap-1.5 text-xs font-medium text-violet-800"><IconSparkle size={13} />{hold ? "Caller on hold (simulated)" : muted ? "Microphone muted (simulated)" : active ? "AI is listening..." : "AI is standing by · start a simulated call"}</p>
      {children}
    </section>
  );
}
