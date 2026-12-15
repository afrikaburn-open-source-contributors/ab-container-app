"use client";

import { useRouter } from "next/navigation";
import { readyOnDevice, stopDone } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Card, Chip, Code, Empty, QBox } from "@/components/ui.tsx";
import { shortStamp, STORAGE_SHORT } from "@/lib/format.ts";
import { getCamp, getContainer, requestFor } from "@/lib/model.ts";
import { deviceStage } from "@/lib/reducer.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function Manifest() {
  const { state } = useStore();
  const router = useRouter();
  const run = state.runs.find((r) => r.id === useParam("id"));
  const d = state.devices.driver;
  const today = state.clock.day;
  if (!run) return <SiteApp device="driver" title="Run" back="/driver"><Empty>That run isn&apos;t in this moment of the demo.</Empty></SiteApp>;
  const firstOpen = run.codes.find((c) => !stopDone(state, run, c).done);
  const sync = shortStamp(d.lastSync ?? undefined, today);
  return (
    <SiteApp device="driver" title={`${run.label.split(" · ")[0]} · ${run.window.split("–")[0]}`} back="/driver">
      {run.kind === "staging" ? (
        <QBox code="S1"><p style={{ fontSize: 15 }}>The build-week contractor moves these, at least 2 days before the slot. The yard is open, with no keys, and someone from the camp meets you. Signal at the yards is still to confirm.</p></QBox>
      ) : run.kind === "collection" ? (
        <QBox code="Q2"><p style={{ fontSize: 15 }}>Nobody from the camp meets you. The camp lead marked each one packed and locked, with photos. Pickup order: Quaggafontein first, Dani&apos;s Yard second, Cape Town last.</p></QBox>
      ) : null}
      {run.codes.map((code, i) => {
        const c = getContainer(state, code);
        const found = requestFor(state, code);
        const camp = found ? getCamp(state, found.req.campId) : undefined;
        const done = stopDone(state, run, code);
        const now = code === firstOpen;
        const st = deviceStage(state, "driver", code);
        const ready = camp ? readyOnDevice(state, "driver", camp.id) : { pending: false };
        return (
          <Card key={code} onClick={() => router.push(`/driver/stop?run=${run.id}&code=${code}`)}
            style={now ? { border: "3px solid var(--primary)" } : done.done ? { opacity: 0.7 } : undefined}>
            <div className="cx-spread"><b style={{ fontSize: 20 }}>{i + 1}. <Code code={code} /></b>{done.done ? <Chip tone="success">Done {done.at?.split(", ")[1]}</Chip> : st.pending ? <Chip tone="warning">Waiting to send</Chip> : null}</div>
            <div>{camp?.name} · {c?.size} m</div>
            <div className="cx-spread">
              <b>{run.kind === "staging" ? `${STORAGE_SHORT[c?.storage ?? "danis"]} → Quagga` : run.kind === "collection" ? `ERF ${camp?.erf} → ${STORAGE_SHORT[found?.line.postStorage ?? "quagga"]}` : `ERF ${camp?.erf ?? "?"}`}</b>
              {run.kind === "delivery" ? <span className="cx-hint">{ready.at ? "Ready ✓" : "Not yet ✗"} · as of {sync || "never"}</span> : null}
            </div>
          </Card>
        );
      })}
      {run.kind === "delivery" ? <p className="cx-hint">Ready states are as of your last sync{sync ? ` at ${sync}` : ""}. If someone isn&apos;t marked ready, they may still be waiting at the ERF.</p> : null}
    </SiteApp>
  );
}
