"use client";

import { useRouter } from "next/navigation";
import { runState } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Banner, Card, Chip, Empty, Q, TextLink } from "@/components/ui.tsx";
import { plural } from "@/lib/format.ts";
import { getContainer, units } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function DriverRuns() {
  const { state } = useStore();
  const router = useRouter();
  const d = state.devices.driver;
  const runs = state.runs.filter((r) => r.driverId === "jabu");
  const boxes = runs.reduce((a, r) => a + r.codes.length, 0);
  return (
    <SiteApp device="driver" title="Your runs">
      {d.online ? (
        <Banner tone="success" title="Saved for offline use ✓" icon="check">{plural(runs.length, "run")}, {plural(boxes, "container")}, site map. <Q code="P" text="two days" /></Banner>
      ) : <p className="cx-hint">Offline. You see your runs as they were at your last sync. Taps wait on this phone.</p>}
      {!runs.length ? <Empty>No runs yet. They appear once the coordinator starts build week. Pick the &quot;Build week&quot; moment in the demo bar.</Empty> : null}
      {runs.map((r) => {
        const st = runState(state, r, runs);
        const u = r.codes.reduce((a, c) => a + units(getContainer(state, c)?.size ?? 6), 0);
        return (
          <Card key={r.id} onClick={() => router.push(`/driver/run?id=${r.id}`)}
            style={st === "current" ? { border: "3px solid var(--primary)" } : st === "done" ? { opacity: 0.7 } : undefined}>
            <div className="cx-spread"><b>{r.label}</b><Chip tone={st === "done" ? "success" : st === "current" ? "info" : "outline"}>{st === "done" ? "Done" : st === "current" ? "Current" : "Upcoming"}</Chip></div>
            <div className={st === "current" ? "" : "cx-hint"}>{r.date} · {r.window} · {plural(u, "unit")}</div>
          </Card>
        );
      })}
      <p>Carry your printed manifest too.</p>
      <div className="cx-row" style={{ justifyContent: "space-between" }}>
        <TextLink href="/driver/sync">Sync status{d.queue.length ? ` (${d.queue.length} waiting)` : ""}</TextLink>
        {runs[0] ? <TextLink href={`/coordinator/manifest?run=${runs.find((r) => runState(state, r, runs) === "current")?.id ?? runs[0].id}`}>Printed manifest</TextLink> : null}
      </div>
    </SiteApp>
  );
}
