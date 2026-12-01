"use client";

import { useState } from "react";
import { SecondaryButton } from "@/components/ui/PrimaryAction";
import { AGREEMENT_TITLE } from "@/data/agreement";

export function SourcePicker({ source, uploadName, onSample, onUpload }: { source: "sample" | "upload"; uploadName?: string; onSample: () => void; onUpload: (name: string, text: string) => void }) {
  const [status, setStatus] = useState("");
  const handle = (file: File | undefined) => {
    if (!file) return;
    if (/\.pdf$/i.test(file.name)) {
      setStatus("PDF parsing is a future feature; open the sample or upload a .txt.");
      return;
    }
    if (!/\.txt$/i.test(file.name)) {
      setStatus("Only .txt files are supported. Open the sample or upload a .txt.");
      return;
    }
    const r = new FileReader();
    r.onload = () => {
      onUpload(file.name, String(r.result ?? ""));
      setStatus(`Loaded ${file.name} locally (never uploaded).`);
    };
    r.onerror = () => setStatus("Could not read that file.");
    r.readAsText(file);
  };
  return (
    <div className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-2">
        <SecondaryButton data-testid="doc-open-sample" aria-pressed={source === "sample"} onClick={onSample}>
          Open sample: {AGREEMENT_TITLE} (fictional)
        </SecondaryButton>
        <label htmlFor="doc-upload" className="text-xs font-semibold text-ink">Upload .txt agreement</label>
        <input id="doc-upload" data-testid="doc-upload" type="file" accept=".txt,text/plain,.pdf" className="max-w-full text-sm" onChange={(e) => handle(e.target.files?.[0])} />
      </div>
      <p className="text-sm text-muted">
        Showing: <strong className="text-ink">{source === "upload" ? uploadName : `${AGREEMENT_TITLE} (fictional sample)`}</strong>
      </p>
      <p data-testid="doc-upload-status" role="status" aria-live="polite" className="text-sm text-ink">{status}</p>
    </div>
  );
}
