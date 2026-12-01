"use client";

import { useRef, useState } from "react";
import { ModuleTemplate } from "@/components/module/ModuleTemplate";
import { Panel } from "@/components/ui/Panel";
import { formatCurrency, formatNumber } from "@/lib/format";
import { computeRoi } from "@/lib/roi";
import { RoiField } from "./RoiField";
import { RoiChart } from "./RoiChart";

export function RoiCalculator() {
  const [staff, setStaff] = useState(10);
  const [hours, setHours] = useState(5);
  const [rate, setRate] = useState(45);
  const [fee, setFee] = useState(1500);
  const resultsRef = useRef<HTMLDivElement>(null);
  const r = computeRoi({ staff, hours, rate, fee });

  const workspace = (
    <div className="grid gap-4 sm:grid-cols-2">
      <RoiField id="roi-staff" testId="roi-staff" label="Staff using AI" value={staff} min={0} max={100} onChange={setStaff} />
      <RoiField id="roi-hours" testId="roi-hours" label="Hours saved per person per week" value={hours} min={0} max={40} onChange={setHours} />
      <RoiField id="roi-rate" testId="roi-rate" label="Hourly labor cost" unit="$" value={rate} min={0} max={250} onChange={setRate} />
      <RoiField id="roi-fee" testId="roi-fee" label="Monthly fee" unit="$" value={fee} min={0} max={20000} step={50} onChange={setFee} />
    </div>
  );

  const findings = (
    <div className="flex flex-col gap-2 text-sm">
      <p>
        {formatNumber(staff)} people saving {formatNumber(hours)} hours a week recover <strong>{formatNumber(r.hoursPerYear)} hours</strong> a year.
      </p>
      <p>
        {r.negative ? (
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
      kpis={[
        { key: "hours", value: formatNumber(r.hoursPerYear), label: "hours recovered / year" },
        { key: "value", value: formatCurrency(r.annualValue), label: "annual productivity value" },
        { key: "net", value: formatCurrency(r.annualNet), label: r.negative ? "annual net · Net negative" : "annual net productivity value", tone: r.negative ? "red" : "teal" },
      ]}
      workspace={workspace}
      findings={findings}
      primary={{ label: "Calculate ROI", onClick: () => resultsRef.current?.focus() }}
    >
      <div ref={resultsRef} tabIndex={-1} className="outline-none">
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
      </div>
    </ModuleTemplate>
  );
}
