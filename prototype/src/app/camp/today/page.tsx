"use client";

import { activeCamp, routeStops } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Chip, Code, Empty, KV, Q, RouteStrip } from "@/components/ui.tsx";
import { shortStamp, STORAGE_SHORT } from "@/lib/format.ts";
import { campRequests, campStatus, getContainer, getSlot, slotLabel } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function Today() {
  const { state } = useStore();
  const camp = activeCamp(state);
  const today = state.clock.day;
  const lines = campRequests(state, camp.id).flatMap((req) => req.lines.filter((l) => l.slotState === "confirmed").map((line) => ({ req, line })));
  const ready = state.ready[camp.id];
  const issues = state.issues.filter((i) => lines.some(({ line }) => line.code === i.code) && i.status !== "resolved");
  if (!lines.length) return <PhoneApp title="Today" tab="containers"><Empty>No confirmed deliveries for {camp.name}. Pick the &quot;Build week&quot; moment in the demo bar.</Empty></PhoneApp>;
  const first = lines[0];
  const slot = getSlot(state, first.line.slotId);
  return (
    <PhoneApp title="Today" tab="containers">
      <div><Q code="P" text="replaces live alert" /></div>
      <div className="cx-card cx-stack">
        <h3>Delivery {slot?.day === today ? "today" : "on"} · {slot?.day}</h3>
        <KV rows={[
          ["Slot", [...new Set(lines.map(({ line }) => slotLabel(getSlot(state, line.slotId), false)))].join(", ")],
          ["ERF", camp.erf ?? "Pending placement"],
          ["Collection person", <>{first.req.cp.name} · {ready ? <Chip tone="success">Ready</Chip> : <Chip tone="outline">Not ready yet</Chip>}</>],
        ]} />
        {ready ? <span className="cx-asof">Ready signal as of {shortStamp(ready.syncedAt, today)}{ready.byHand ? ", marked by AB" : ""}</span> : <span className="cx-asof">The collection person sends &quot;ready&quot; from the wifi box.</span>}
      </div>
      {lines.map(({ line }) => {
        const c = getContainer(state, line.code)!;
        const st = campStatus(state, c);
        const stops = routeStops(c, line.stage, line.postStorage !== c.storage ? STORAGE_SHORT[line.postStorage] : undefined);
        const by = line.override ? "Recorded by AB" : line.stage === "delivered" ? "Confirmed by driver" : null;
        return (
          <div key={line.code} className="cx-card">
            <div className="cx-spread"><b>{c.name}</b><Code code={c.code} /></div>
            <div style={{ margin: "6px 0 10px" }}><Chip tone={st.tone}>{st.text}</Chip></div>
            <RouteStrip stops={stops} label={`Route for ${c.code}`} />
            <span className="cx-asof">{by ? `${by} · ` : ""}As of {shortStamp(line.stageSyncedAt, today) || "now"}{line.stage !== "delivered" ? " · the next update comes when the driver passes the gate" : ""}</span>
          </div>
        );
      })}
      {issues.map((i) => (
        <div key={i.id} className="cx-card" style={{ borderColor: "var(--danger)" }}>
          <div className="cx-spread"><b>Issue on {i.code}</b><Chip tone="danger">{i.status === "open" ? "Open" : "AB is on it"}</Chip></div>
          <p className="cx-hint">{i.type}. AB is on it.</p>
        </div>
      ))}
      <p className="cx-hint">Updates only reach the app when a driver passes the gate or someone uses the wifi box, so every stage shows when it was last known.</p>
    </PhoneApp>
  );
}
