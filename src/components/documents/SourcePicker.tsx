"use client";

import { useState } from "react";
import { DownloadIcon, FileIcon, UploadIcon, XIcon } from "./icons";

const txtName = (n: string) => (/\.txt$/i.test(n) ? n : `${n.replace(/\.pdf$/i, "")}.txt`);
const kb = (n: number) => `${(n / 1024).toFixed(2)} KB`;
const bytes = (s: string) => new TextEncoder().encode(s).length;

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = txtName(name);
  a.click();
  URL.revokeObjectURL(url);
}

export function SourcePicker({ source, sampleName, sampleText, uploadName, uploadText, onSample, onUpload }: { source: "sample" | "upload"; sampleName: string; sampleText: string; uploadName?: string; uploadText?: string; onSample: () => void; onUpload: (name: string, text: string) => void }) {
  const [status, setStatus] = useState("");
  const [over, setOver] = useState(false);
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
  const files = [
    { key: "sample", name: sampleName, text: sampleText, active: source === "sample" },
    ...(uploadName && uploadText != null ? [{ key: "upload", name: uploadName, text: uploadText, active: source === "upload" }] : []),
  ];
  const total = files.reduce((a, f) => a + bytes(f.text), 0);
  const iconBtn = "grid h-7 w-7 place-items-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-ink";
  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); handle(e.dataTransfer.files?.[0]); }}
        className={`relative rounded-xl border-2 border-dashed p-4 text-center transition-colors ${over ? "border-teal-700 bg-teal-50" : "border-sky-300 bg-sky-50/60"}`}
      >
        <input id="doc-upload" data-testid="doc-upload" type="file" accept=".txt,text/plain,.pdf" className="peer sr-only" onChange={(e) => { handle(e.target.files?.[0]); e.target.value = ""; }} />
        <label htmlFor="doc-upload" className="flex cursor-pointer flex-col items-center gap-1 rounded-lg text-sm text-ink peer-focus-visible:outline peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-teal-700">
          <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-teal-700 shadow-sm"><UploadIcon size={20} /></span>
          <span className="font-semibold">Upload .txt agreement</span>
          <span>Drop files here or <span className="font-semibold text-teal-700 underline">browse</span></span>
          <span className="text-xs text-slate-600">.txt only · read locally, never uploaded</span>
        </label>
      </div>
      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-700">
        <span>Total: <strong className="tabular-nums text-ink">{kb(total)}</strong></span>
        <span className="font-semibold">{files.length} file{files.length > 1 ? "s" : ""}</span>
      </div>
      <ul className="flex flex-col gap-2" aria-label="Documents">
        {files.map((f) => (
          <li key={f.key} className={`flex items-center gap-2 rounded-xl border bg-white p-2 shadow-sm transition-shadow hover:shadow-md ${f.active ? "border-teal-700 ring-1 ring-teal-700/30" : "border-[#e5e7eb]"}`}>
            {f.key === "sample" ? (
              <button type="button" data-testid="doc-open-sample" aria-pressed={f.active} onClick={onSample} className="flex min-w-0 flex-1 items-center gap-2 rounded-md text-left">
                <FileIcon /><span className="min-w-0"><span className="block truncate text-xs font-semibold text-ink">{f.name}</span><span className="block text-xs text-slate-600">Sample (fictional, text copy) · <span className="tabular-nums">{kb(bytes(f.text))}</span></span></span>
              </button>
            ) : (
              <span className="flex min-w-0 flex-1 items-center gap-2"><FileIcon /><span className="min-w-0"><span className="block truncate text-xs font-semibold text-ink">{f.name}</span><span className="block text-xs text-slate-600 tabular-nums">{kb(bytes(f.text))}</span></span></span>
            )}
            <button type="button" className={iconBtn} aria-label={`Download ${txtName(f.name)}`} title={`Download as ${txtName(f.name)}`} onClick={() => download(f.name, f.text)}><DownloadIcon /></button>
            {f.key === "upload" && <button type="button" className={iconBtn} aria-label={`Remove ${f.name}`} onClick={onSample}><XIcon /></button>}
          </li>
        ))}
      </ul>
      <p data-testid="doc-upload-status" role="status" aria-live="polite" className="text-xs text-ink">{status}</p>
    </div>
  );
}
