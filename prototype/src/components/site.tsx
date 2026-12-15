"use client";

/* Pieces shared by the two on-site phones. Both read what the phone last saved, plus their own
   queued taps, never the live server: that is the point of the offline design (06 §6.1). */

import { STORAGE_SHORT } from "@/lib/format.ts";
import { deviceStage } from "@/lib/reducer.ts";
import { PEOPLE } from "@/lib/seed.ts";
import type { DeviceId, Run, Stage, State } from "@/lib/types.ts";

export const SITE_MAP = (erf: string, wifi = true) => (
  <div className="map">
    <svg viewBox="0 0 320 220" role="img" aria-label={`Site map with ERF ${erf}${wifi ? " and the wifi box" : ""}`}>
      <circle cx="160" cy="110" r="95" fill="none" stroke="currentColor" strokeOpacity=".35" strokeWidth="10" />
      <circle cx="160" cy="110" r="55" fill="none" stroke="currentColor" strokeOpacity=".2" strokeWidth="6" />
      {wifi ? <><rect x="150" y="100" width="20" height="20" fill="currentColor" /><text x="176" y="98" fontSize="12" fontWeight="700" fill="currentColor">Wifi box</text></> : null}
      <circle cx="240" cy="60" r="8" fill="currentColor" />
      <text x="252" y="56" fontSize="12" fontWeight="700" fill="currentColor">{erf}</text>
      {wifi ? <path d="M240 60 L170 110" stroke="currentColor" strokeDasharray="4 4" /> : null}
      <text x="12" y="210" fontSize="11" fill="currentColor" opacity=".7">Gate</text>
    </svg>
  </div>
);

/** Ready signal as the phone knows it. */
export function readyOnDevice(s: State, device: DeviceId, campId: string): { at?: string; pending: boolean } {
  const d = s.devices[device];
  const queued = d.queue.find((a) => a.kind === "ready" && a.campId === campId);
  if (queued) return { at: queued.deviceTime, pending: true };
  if (d.online || !d.snapshot) return { at: s.ready[campId]?.syncedAt, pending: false };
  return { at: d.snapshot.ready[campId], pending: false };
}

/** The collection person's requests: the ones that name Ren (the demo's collection person). */
export function cpRequests(s: State) {
  return s.requests.filter((r) => r.cp.email === PEOPLE.ren.email && r.lines.some((l) => l.slotState === "confirmed"));
}

export const RUN_GOAL: Record<Run["kind"], Stage> = { staging: "at_quagga", delivery: "delivered", collection: "returned" };

export function stopDone(s: State, run: Run, code: string): { done: boolean; at?: string } {
  const st = deviceStage(s, "driver", code);
  const order: Stage[] = ["at_origin", "to_quagga", "at_quagga", "to_site", "at_drop_off", "delivered", "awaiting_collection", "to_storage", "returned"];
  const done = !!st.stage && order.indexOf(st.stage) >= order.indexOf(RUN_GOAL[run.kind]);
  return { done, at: st.at };
}

export function runState(s: State, run: Run, runs: Run[]): "done" | "current" | "upcoming" {
  const allDone = run.codes.every((c) => stopDone(s, run, c).done);
  if (allDone) return "done";
  const firstOpen = runs.find((r) => !r.codes.every((c) => stopDone(s, r, c).done));
  return firstOpen?.id === run.id ? "current" : "upcoming";
}

export interface Step { stage: Stage; label: string; tap: string }

/** The taps a driver makes for each kind of run (06 §6.3 screens 4–5). */
export function stepsFor(run: Run, postStorage: string): Step[] {
  if (run.kind === "staging") return [
    { stage: "to_quagga", label: `Picked up at ${STORAGE_SHORT.danis}`, tap: "Picked up" },
    { stage: "at_quagga", label: "At Quagga (photo)", tap: "At Quagga" },
  ];
  if (run.kind === "collection") return [
    { stage: "to_storage", label: "Picked up on site", tap: "Picked up" },
    { stage: "returned", label: `Confirm return at ${postStorage}`, tap: "Confirm return" },
  ];
  return [
    { stage: "to_site", label: "Picked up at Quagga, on the way", tap: "Picked up" },
    { stage: "at_drop_off", label: "At drop-off", tap: "At drop-off" },
    { stage: "delivered", label: "Confirm delivery", tap: "Confirm delivery" },
  ];
}
