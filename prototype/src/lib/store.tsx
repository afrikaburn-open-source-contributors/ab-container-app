"use client";

/* The demo's memory. It lives in this browser only (localStorage), so two tabs can play two people:
   a driver in one and the coordinator in the other. Reset brings back the chosen moment. */

import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState, type ReactNode } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { reducer, type Action } from "./reducer.ts";
import { buildScenario } from "./scenarios.ts";
import { STORAGE_KEY } from "./seed.ts";
import type { State } from "./types.ts";

const DEFAULT_SCENARIO = "requests_open";

interface Store {
  state: State;
  dispatch: (a: Action) => void;
  loadScenario: (id: string) => void;
  toast: (text: string) => void;
  hydrated: boolean;
}

const Ctx = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, rawDispatch] = useReducer(reducer, undefined, () => buildScenario(DEFAULT_SCENARIO));
  const [hydrated, setHydrated] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const fromOtherTab = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as State;
        if (parsed.version === 1) rawDispatch({ type: "REPLACE", state: parsed });
      }
    } catch {
      /* a broken save just means a fresh start */
    }
    setHydrated(true);
    const onStorage = (e: StorageEvent) => {
      if (e.key !== STORAGE_KEY || !e.newValue) return;
      try {
        const next = JSON.parse(e.newValue) as State;
        if (next.version !== 1) return;
        fromOtherTab.current = true;
        rawDispatch({ type: "REPLACE", state: next });
      } catch {
        /* another tab wrote something unreadable: keep this tab as it is */
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    if (fromOtherTab.current) {
      fromOtherTab.current = false;
      return;
    }
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state, hydrated]);

  useEffect(() => {
    document.documentElement.dataset.theme = state.demo.theme;
  }, [state.demo.theme]);

  const toast = useCallback((text: string) => {
    setMessage(text);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(null), 3200);
  }, []);

  const value = useMemo<Store>(() => ({
    state,
    dispatch: rawDispatch,
    loadScenario: (id: string) => rawDispatch({ type: "REPLACE", state: { ...buildScenario(id), demo: state.demo } }),
    toast,
    hydrated,
  }), [state, toast, hydrated]);

  return (
    <Ctx.Provider value={value}>
      {children}
      {message && <div className="demo-toast" role="status">{message}</div>}
    </Ctx.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(Ctx);
  if (!s) throw new Error("useStore outside StoreProvider");
  return s;
}

/** Navigate inside the demo. Paths are written without the base path; Next adds it. */
export function useGo(): (href: string) => void {
  const router = useRouter();
  return useCallback((href: string) => {
    router.push(href);
    window.scrollTo(0, 0);
  }, [router]);
}

export function useParam(name: string): string {
  return useSearchParams().get(name) ?? "";
}
