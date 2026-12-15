"use client";

/* The three kinds of screen: the project lead's phone app, the on-site phone (offline first,
   high-contrast) and the coordinator's console (desktop, dense). */

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { shortStamp } from "@/lib/format.ts";
import { getCamp, PHASES, phaseIndex } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { DeviceId } from "@/lib/types.ts";
import { Icon } from "./ui.tsx";

function themeClass(theme: "light" | "dark"): string {
  return theme === "dark" ? "t-dark" : "t-light";
}

export function PhoneApp({ title, back, camp = true, tab, children, bare }: {
  title?: string; back?: string; camp?: boolean; tab?: "containers" | "requests" | "camp"; children: ReactNode; bare?: boolean;
}) {
  const { state } = useStore();
  const active = getCamp(state, state.activeCampId);
  return (
    <div className={`phone-col ${themeClass(state.demo.theme)}`}>
      <div className="cx app">
        {!bare && (
          <header className="cx-appbar">
            {back ? (
              <Link className="back" href={back} aria-label="Back"><Icon name="back" size={24} /></Link>
            ) : (
              <span className="cx-emblem">AB</span>
            )}
            <span className="ttl">{title}</span>
            {camp && active ? <Link className="camp" href="/camp/projects">{active.name} ▾</Link> : null}
          </header>
        )}
        <div className="body">{children}</div>
        {tab ? (
          <nav className="cx-tabbar" aria-label="App">
            {([["containers", "Containers", "box", "/camp"], ["requests", "Requests", "list", "/camp/requests"], ["camp", "Camp", "users", "/camp/members"]] as const).map(([k, l, i, to]) => (
              <Link key={k} href={to} aria-current={tab === k}><Icon name={i} />{l}</Link>
            ))}
          </nav>
        ) : null}
      </div>
    </div>
  );
}

const WALK: Record<DeviceId, [string, string]> = {
  cp: ["Walk to the wifi box", "Leave the wifi box"],
  lead: ["Walk to the wifi box", "Leave the wifi box"],
  driver: ["Drive past the gate", "Drive on to site"],
};

export function SiteApp({ device, title, back, children }: { device: DeviceId; title: string; back?: string; children: ReactNode }) {
  const { state, dispatch, toast } = useStore();
  const d = state.devices[device];
  const today = state.clock.day;
  const last = d.lastSync ? shortStamp(d.lastSync, today) : "never";
  const queued = d.queue.length;
  return (
    <div className="phone-col t-onsite">
      <div className="cx app">
        <header className="cx-appbar">
          {back ? <Link className="back" href={back} aria-label="Back"><Icon name="back" size={26} /></Link> : <span className="cx-emblem">AB</span>}
          <span className="ttl" style={{ fontSize: 17 }}>{title}</span>
        </header>
        <div className={`cx-sync${d.online ? " cx-sync--online" : ""}`}>
          <Icon name={d.online ? "wifi" : "wifioff"} />
          <span>{d.online ? "Online · updated " : "Offline · last updated "}{last}</span>
          {queued ? <span className="q">{queued} waiting to send</span> : null}
        </div>
        <div className="demo-net">
          <span>Demo:</span>
          <button type="button" onClick={() => {
            dispatch({ type: "DEVICE_ONLINE", device, online: !d.online });
            toast(d.online ? "No signal now. Taps wait on this phone." : queued ? `Sent ${queued} waiting ${queued === 1 ? "update" : "updates"}.` : "Online. Nothing was waiting.");
          }}>
            <Icon name={d.online ? "wifioff" : "wifi"} size={16} />{d.online ? WALK[device][1] : WALK[device][0]}
          </button>
        </div>
        <div className="body" style={{ fontSize: 18, lineHeight: "26px" }}>{children}</div>
      </div>
    </div>
  );
}

const RAIL: [string, [string, string][]][] = [
  ["Plan", [["Setup", "/coordinator/setup"], ["Requests", "/coordinator/requests"], ["Assignment", "/coordinator/assignment"], ["Staging", "/coordinator/staging"]]],
  ["Run", [["Build week", "/coordinator/build-week"], ["Post-event", "/coordinator/post-event"]]],
  ["Records", [["Registry", "/coordinator/registry"], ["Payments", "/coordinator/payments"], ["Migration", "/coordinator/migration"], ["Reports", "/coordinator/reports"], ["Access", "/coordinator/access"]]],
];

export function Console({ tab, children, action, dialog }: { tab: string; children: ReactNode; action?: ReactNode; dialog?: ReactNode }) {
  const { state } = useStore();
  const pathname = usePathname();
  const pi = phaseIndex(state.phase);
  return (
    <div className={`console-col ${themeClass(state.demo.theme)}`}>
      <div className="cx cx-dense cx-dash rel">
        <nav className="cx-rail" aria-label="Console">
          <span className="cx-wordmark"><span className="cx-emblem">AB</span>Containers</span>
          {RAIL.map(([g, items]) => (
            <div key={g} className="rail-grp">
              <span className="grp">{g}</span>
              {items.map(([l, to]) => <Link key={l} href={to} className="rail-link" aria-current={l === tab || pathname?.replace(/\/$/, "").endsWith(to)}>{l}</Link>)}
            </div>
          ))}
          <span className="foot">{state.edition.year} edition<br />Kim van Zyl, coordinator</span>
        </nav>
        <div className="main">
          <header className="cx-cbar">
            <span className="ttl">{tab}</span>
            <span className="cx-search"><Icon name="search" />Find a container, camp or person</span>
            <span style={{ marginLeft: "auto" }} className="cx-row"><Link className="cx-link" href="/coordinator/payments?message=all">Message camps</Link></span>
          </header>
          <div className="cx-phases">
            {PHASES.map((p, i) => (
              <span key={p.id} className={`cx-phase ${i < pi ? "done" : i === pi ? "now" : ""}`}><i>{i < pi ? "✓" : i + 1}</i>{p.label}</span>
            ))}
            {action}
          </div>
          <div className="cbody">{children}</div>
        </div>
        {dialog}
      </div>
    </div>
  );
}
