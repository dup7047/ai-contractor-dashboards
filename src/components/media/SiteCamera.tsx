"use client";

import { useEffect, useState } from "react";
import { photosByProject } from "@/data/photos";
import { useDemo } from "@/state/DemoStateProvider";
import { PauseIcon, PlayIcon } from "@/components/projects/icons";
import { asset } from "./assetPath";

export function SiteCamera() {
  const { state } = useDemo();
  const list = photosByProject[state.activeProjectId];
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [idx, setIdx] = useState(0);
  const [pid, setPid] = useState(state.activeProjectId);
  if (pid !== state.activeProjectId) { setPid(state.activeProjectId); setIdx(0); }
  const n = list.length;
  const cur = list[idx % n];

  useEffect(() => {
    if (!playing) return;
    const t = setInterval(() => setIdx((i) => (i + 1) % n), 3000 / speed);
    return () => clearInterval(t);
  }, [playing, speed, n]);

  return (
    <figure className="overflow-hidden rounded-xl border border-[#e5e7eb] bg-black shadow-sm" data-testid="site-camera">
      <div className="relative">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={asset(cur.src)} alt={`Simulated camera still: ${cur.alt}`} width={cur.width} height={cur.height} loading="lazy" decoding="async" sizes="(min-width: 1024px) 320px, 100vw" className="aspect-video w-full object-cover" />
        <span className="absolute left-2 top-2 rounded bg-black/70 px-1.5 py-0.5 font-mono text-[10px] text-slate-100">CAM {(idx % n) + 1} · {playing ? "STILL REPLAY" : "PAUSED"} · {speed}x</span>
      </div>
      <div className="flex items-center gap-2 bg-[#14181f] px-2 py-1.5 text-white">
        <button type="button" onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pause camera replay (simulated)" : "Play camera replay (simulated)"} className="pm-focus rounded p-1 hover:bg-white/15">
          {playing ? <PauseIcon width={14} height={14} /> : <PlayIcon width={14} height={14} />}
        </button>
        <input type="range" min={0} max={n - 1} value={idx % n} onChange={(e) => setIdx(Number(e.target.value))} aria-label="Camera replay position" className="pm-focus h-1 flex-1 accent-amber-400" />
        <button type="button" onClick={() => setSpeed((s) => (s === 1 ? 2 : s === 2 ? 4 : 1))} aria-label={`Playback speed ${speed}x, change`} className="pm-focus rounded px-1.5 py-0.5 text-[11px] font-semibold tabular-nums hover:bg-white/15">{speed}x</button>
      </div>
      <figcaption className="bg-[#14181f] px-3 pb-2 text-[10px] text-slate-300">{cur.caption} · stock stills, simulated, no live feed</figcaption>
    </figure>
  );
}
