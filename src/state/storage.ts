import { PROJECT_IDS } from "@/data/projects";
import { seedState } from "./seeds";
import type { DemoState, ProjectId } from "./types";

export const PREFIX = "acd:";
export const KEYS = {
  active: "acd:v1:active-project",
  global: "acd:v1:global",
  project: (id: ProjectId) => `acd:v1:project:${id}`,
};

function ls(): Storage | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null;
  }
}

function read<T>(key: string): T | undefined {
  try {
    const raw = ls()?.getItem(key);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw) as { v: number; data: T };
    return parsed.v === 1 ? parsed.data : undefined; // unknown version -> discard
  } catch {
    return undefined;
  }
}

function write(key: string, data: unknown): void {
  try {
    ls()?.setItem(key, JSON.stringify({ v: 1, data }));
  } catch {
    /* private mode / quota: ignore */
  }
}

/** Merge stored state over seeds (so missing keys fall back to seeds). */
export function loadState(): DemoState {
  const seeds = seedState();
  const active = read<ProjectId>(KEYS.active);
  const global = read<DemoState["global"]>(KEYS.global);
  const projects = { ...seeds.projects };
  for (const id of PROJECT_IDS) {
    const p = read<DemoState["projects"][ProjectId]>(KEYS.project(id));
    if (p) {
      const seed = seeds.projects[id];
      projects[id] = { ...seed, ...p, docs: { ...seed.docs, ...(p.docs ?? {}), riskStatus: { ...seed.docs.riskStatus, ...(p.docs?.riskStatus ?? {}) } }, assistant: { ...seed.assistant, ...(p.assistant ?? {}), settings: { ...seed.assistant.settings, ...(p.assistant?.settings ?? {}) } } };
    }
  }
  return {
    activeProjectId: active && PROJECT_IDS.includes(active) ? active : seeds.activeProjectId,
    global: global ? { ...seeds.global, ...global } : seeds.global,
    projects,
  };
}

export function saveState(s: DemoState): void {
  write(KEYS.active, s.activeProjectId);
  write(KEYS.global, s.global);
  for (const id of PROJECT_IDS) write(KEYS.project(id), s.projects[id]);
}

export function clearAll(): void {
  try {
    const store = ls();
    if (!store) return;
    const keys: string[] = [];
    for (let i = 0; i < store.length; i++) {
      const k = store.key(i);
      if (k && k.startsWith(PREFIX)) keys.push(k);
    }
    keys.forEach((k) => store.removeItem(k));
  } catch {
    /* ignore */
  }
}
