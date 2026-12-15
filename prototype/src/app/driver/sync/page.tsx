"use client";

import { SiteApp } from "@/components/frames.tsx";
import { Btn, Icon } from "@/components/ui.tsx";
import { plural, shortStamp } from "@/lib/format.ts";
import { useStore } from "@/lib/store.tsx";
import type { QueuedAction } from "@/lib/types.ts";

function describe(a: QueuedAction): string {
  const t = a.deviceTime.split(", ")[1];
  switch (a.kind) {
    case "stage": return `${a.code} ${a.stage.replace(/_/g, " ")} ${t}${a.proof ? ` · ${[a.proof.photo && "photo", a.proof.signature && "signature"].filter(Boolean).join(", ")}` : ""}`;
    case "issue": return `${a.code} issue flagged ${t}`;
    default: return `${a.kind} ${t}`;
  }
}

export default function Sync() {
  const { state, dispatch, toast } = useStore();
  const d = state.devices.driver;
  return (
    <SiteApp device="driver" title="Sync" back="/driver">
      <div className="cx-card cx-stack">
        <div className="cx-spread"><b>{d.queue.length ? `${plural(d.queue.length, "update")} waiting to send` : "Nothing waiting"}</b><Icon name="clock" size={24} /></div>
        {d.queue.length ? <ul style={{ margin: 0, paddingLeft: 20, fontSize: 16 }}>{d.queue.slice(0, 6).map((a) => <li key={a.id}>{describe(a)}</li>)}{d.queue.length > 6 ? <li>…{d.queue.length - 6} more</li> : null}</ul> : null}
        <span className="cx-asof">Last sync {shortStamp(d.lastSync ?? undefined, state.clock.day) || "never"}</span>
      </div>
      <Btn block big disabled={!d.queue.length && d.online} onClick={() => { dispatch({ type: "DEVICE_ONLINE", device: "driver", online: true }); toast(d.queue.length ? `Sent ${plural(d.queue.length, "update")}.` : "Up to date."); }}>
        {d.online ? "Send now" : "At the gate: send now"}
      </Btn>
      <p className="cx-hint">They send by themselves when you pass the gate wifi. Closing the app or restarting the phone doesn&apos;t lose them.</p>
    </SiteApp>
  );
}
