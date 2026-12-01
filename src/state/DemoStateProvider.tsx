"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { reducer, type Action } from "./reducer";
import { seedState } from "./seeds";
import { clearAll, loadState, saveState } from "./storage";
import type { DemoState } from "./types";

interface Ctx {
  state: DemoState;
  dispatch: (a: Action) => void;
  hydrated: boolean;
  resetDemo: () => void;
  resetMessage: string;
}

const DemoCtx = createContext<Ctx | null>(null);

export function DemoStateProvider({ children }: { children: ReactNode }) {
  // Server and first client render always use seeds; stored state loads in an effect.
  const [state, dispatch] = useReducer(reducer, undefined, seedState);
  const [hydrated, markHydrated] = useReducer((_: boolean, v: boolean) => v, false);
  const [resetMessage, setResetMessage] = useState("");
  const skipSave = useRef(false);
  const latest = useRef(state);

  useEffect(() => {
    latest.current = state;
  }, [state]);

  useEffect(() => {
    dispatch({ type: "HYDRATE", state: loadState() });
    markHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (skipSave.current) {
      skipSave.current = false;
      return;
    }
    const t = setTimeout(() => saveState(state), 150);
    return () => clearTimeout(t);
  }, [state, hydrated]);

  // Flush a pending debounced save when the page is left (reload / hard navigation).
  useEffect(() => {
    if (!hydrated) return;
    const flush = () => {
      if (!skipSave.current) saveState(latest.current);
    };
    window.addEventListener("pagehide", flush);
    return () => window.removeEventListener("pagehide", flush);
  }, [hydrated]);

  const resetDemo = useCallback(() => {
    clearAll();
    skipSave.current = true;
    dispatch({ type: "RESET" });
    setResetMessage("");
    // Re-announce even when pressed repeatedly.
    setTimeout(() => setResetMessage("Demo reset to initial state"), 30);
  }, []);

  const value = useMemo(() => ({ state, dispatch, hydrated, resetDemo, resetMessage }), [state, hydrated, resetDemo, resetMessage]);
  return <DemoCtx.Provider value={value}>{children}</DemoCtx.Provider>;
}

export function useDemo(): Ctx {
  const c = useContext(DemoCtx);
  if (!c) throw new Error("useDemo must be used inside DemoStateProvider");
  return c;
}
