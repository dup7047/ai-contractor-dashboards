"use client";

import { useEffect, useRef, useState } from "react";
import { useDemo } from "@/state/DemoStateProvider";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { Panel } from "@/components/ui/Panel";
import { formatCurrency, formatNumber } from "@/lib/format";
import { computeRoi } from "@/lib/roi";
import { RoiField } from "./RoiField";
import { RoiChart } from "./RoiChart";

const DEFAULTS = { staff: 10, hours: 5, rate: 45, fee: 1500 };
const KEY = "acd:v1:roi-inputs"; // acd: prefix so the shell Reset demo clears it too
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

export function RoiCalculator() {
  const [staff, setStaff] = useState(DEFAULTS.staff);
  const [hours, setHours] = useState(DEFAULTS.hours);
  const [rate, setRate] = useState(DEFAULTS.rate);
  const [fee, setFee] = useState(DEFAULTS.fee);
  const [calculated, setCalculated] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const resultsRef = useRef<HTMLDivElement>(null);
  const { resetMessage } = useDemo();
  const resetAll = () => {
    setStaff(DEFAULTS.staff); setHours(DEFAULTS.hours); setRate(DEFAULTS.rate); setFee(DEFAULTS.fee);
    setCalculated(false);
    try { localStorage.removeItem(KEY); } catch { /* ignore */ }
  };
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const v = JSON.parse(raw) as Partial<typeof DEFAULTS>;
        const ok = (n: unknown, d: number) => (typeof n === "number" && Number.isFinite(n) && n >= 0 ? n : d);
        setStaff(ok(v.staff, DEFAULTS.staff)); setHours(ok(v.hours, DEFAULTS.hours));
        setRate(ok(v.rate, DEFAULTS.rate)); setFee(ok(v.fee, DEFAULTS.fee));
      }
    } catch { /* ignore */ }
    setLoaded(true);
  }, []);
  useEffect(() => {
    if (!loaded) return;
    try { localStorage.setItem(KEY, JSON.stringify({ staff, hours, rate, fee })); } catch { /* ignore */ }
  }, [loaded, staff, hours, rate, fee]);
  // Shell "Reset demo" on this page also restores ROI defaults.
  useEffect(() => {
    if (resetMessage) resetAll();
  }, [resetMessage]); // eslint-disable-line react-hooks/exhaustive-deps
  const r = computeRoi({ staff, hours, rate, fee });

  const workspace = (
    <div className="grid gap-4 sm:grid-cols-2">
      <RoiField id="roi-staff" testId="roi-staff" label="Staff using AI" value={staff} min={0} max={100} onChange={setStaff} />
      <RoiField id="roi-hours" testId="roi-hours" label="Hours saved per person per week" value={hours} min={0} max={40} step={0.5} onChange={setHours} />
      <RoiField id="roi-rate" testId="roi-rate" label="Hourly labor cost" unit="$" value={rate} min={0} max={250} onChange={setRate} />
      <RoiField id="roi-fee" testId="roi-fee" label="Monthly fee" unit="$" value={fee} min={0} max={20000} step={50} onChange={setFee} />
      <div className="sm:col-span-2">
        <button type="button" data-testid="roi-reset" onClick={resetAll} className="rounded-lg border border-teal-700 bg-card px-3 py-2 text-sm font-semibold text-teal-700 hover:bg-surface max-sm:min-h-11">
          Reset inputs
        </button>
      </div>
    </div>
  );

  const findings = !calculated ? (
    <p data-testid="roi-findings-empty" className="text-sm text-muted">Enter your numbers, then choose Calculate ROI.</p>
  ) : (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        {formatNumber(staff)} {plural(staff, "person", "people")} saving {formatNumber(hours)} {plural(hours, "hour", "hours")} a week {plural(staff, "recovers", "recover")} <strong>{formatNumber(r.hoursPerYear)} {plural(r.hoursPerYear, "hour", "hours")}</strong> a year.
      </p>
      <p>
        {r.annualValue === 0 && r.annualFee === 0 ? (
          <>No productivity value or fee yet. Enter staff, hours, and a rate.</>
        ) : r.annualNet === 0 ? (
          <>Productivity value equals the annual fee (break-even).</>
        ) : r.negative ? (
          <strong className="text-red-700">Net negative: the annual fee exceeds the productivity value.</strong>
        ) : (
          <>Productivity value exceeds the annual fee by <strong>{formatCurrency(r.annualNet)}</strong>.</>
        )}
      </p>
    </div>
  );

  return (
    <ModuleTemplate
      moduleKey="roi"
      kpis={!calculated ? [
        { key: "hours", value: "—", label: "hours recovered / year" },
        { key: "value", value: "—", label: "annual productivity value" },
        { key: "net", value: "—", label: "annual net productivity value" },
      ] : [
        { key: "hours", value: formatNumber(r.hoursPerYear), label: "hours recovered / year" },
        { key: "value", value: formatCurrency(r.annualValue), label: "annual productivity value" },
        { key: "net", value: formatCurrency(r.annualNet), label: r.negative ? "annual net · Net negative" : "annual net productivity value", tone: r.negative ? "red" : "teal" },
      ]}
      primaryFirst
      workspace={workspace}
      findings={findings}
      primary={{ label: "Calculate ROI", onClick: () => { setCalculated(true); setTimeout(() => resultsRef.current?.focus(), 0); } }}
    >
      {calculated && <div ref={resultsRef} tabIndex={-1} className="outline-none">
        <Panel title="Results" testId="roi-results" live>
          <dl className="grid gap-3 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted">Hours recovered per year</dt>
              <dd data-testid="roi-hours-year" className="text-base font-bold tabular-nums text-ink">{formatNumber(r.hoursPerYear)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Annual productivity value</dt>
              <dd data-testid="roi-annual-value" className="text-base font-bold tabular-nums text-ink">{formatCurrency(r.annualValue)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Annual fee</dt>
              <dd data-testid="roi-annual-fee" className="text-base font-bold tabular-nums text-ink">{formatCurrency(r.annualFee)}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Annual net productivity value</dt>
              <dd data-testid="roi-annual-net" className={`text-base font-bold tabular-nums ${r.negative ? "text-red-700" : "text-teal-700"}`}>
                {formatCurrency(r.annualNet)}
                {r.negative && <span className="ml-2 text-sm">Net negative</span>}
              </dd>
            </div>
          </dl>
          <div className="mt-4">
            <RoiChart value={r.annualValue} fee={r.annualFee} />
          </div>
          <p data-testid="roi-disclaimer" className="mt-3 text-xs text-muted">
            Estimate excludes setup costs and is not guaranteed cash savings. Recovered time is productivity value, not reduced payroll.
          </p>
        </Panel>
      </div>}
    </ModuleTemplate>
  );
}
