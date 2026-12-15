"use client";

import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Empty, KV, Photo, Timeline } from "@/components/ui.tsx";
import { shortStamp } from "@/lib/format.ts";
import { STAGE_COORD, STAGE_TONE, getCamp, requestFor } from "@/lib/model.ts";
import { useParam, useStore } from "@/lib/store.tsx";
import type { Stage } from "@/lib/types.ts";

const ORDER: Stage[] = ["at_origin", "to_quagga", "at_quagga", "to_site", "at_drop_off", "delivered", "awaiting_collection", "to_storage", "returned"];

export default function Proof() {
  const { state } = useStore();
  const code = useParam("code");
  const found = requestFor(state, code);
  if (!found?.line.stage) return <Console tab="Build week"><Empty>Nothing to show for {code || "this container"} yet. Open a container from the day board.</Empty></Console>;
  const { req, line } = found;
  const camp = getCamp(state, req.campId);
  const p = line.proof;
  const now = ORDER.indexOf(line.stage!);
  const steps = ORDER.slice(ORDER.indexOf("at_quagga"), ORDER.indexOf("delivered") + 1);
  const day = state.clock.day;
  return (
    <Console tab="Build week">
      <Btn variant="ghost" href="/coordinator/build-week">← Day board</Btn>
      <div className="cols">
        <Card>
          <div className="cx-spread"><h2>{code} · {camp?.name}</h2><Chip tone={STAGE_TONE[line.stage!]}>{STAGE_COORD[line.stage!]}{line.stageAt ? ` · ${shortStamp(line.stageAt, day)}` : ""}</Chip></div>
          {p ? (
            <>
              {p.override ? <Banner tone="warning" title="Recorded by the coordinator" icon="flag">{p.override}</Banner> : null}
              <div className="cx-photos" style={{ gridTemplateColumns: "repeat(3,1fr)" }}>
                <Photo label="Drop-off photo" has={p.photo} />
                <Photo label="Condition" has={p.photo} />
                {p.signature ? <div className="cx-photo has" style={{ fontFamily: "cursive", fontSize: 20 }}>{p.signedBy}</div> : <Photo label="No signature" />}
              </div>
              <KV rows={[["Signed by", p.signedBy || "–"], ["Driver", "Jabu"], ["Device time", shortStamp(p.deviceTime, day)], ["Synced", `${shortStamp(p.syncedAt, day)}${p.syncedAt !== p.deviceTime ? " at the gate" : ""}`], ["GPS", p.override ? "–" : "Captured"]]} />
            </>
          ) : <p className="cx-hint">No proof yet. Proof is captured when the driver confirms delivery, and reaches you when the driver&apos;s phone syncs.</p>}
        </Card>
        <Card>
          <h3>History</h3>
          <Timeline items={steps.map((st, i) => {
            const idx = ORDER.indexOf(st);
            return { state: idx < now ? "done" : idx === now ? "now" : "todo", title: STAGE_COORD[st], small: idx === now && line.stageAt ? `${shortStamp(line.stageAt, day)}${line.stageSyncedAt && line.stageSyncedAt !== line.stageAt ? ` · synced ${shortStamp(line.stageSyncedAt, day)}` : ""}` : i === 0 && idx < now ? "Staged" : undefined };
          })} />
          {line.override ? <p className="cx-hint">Override: {line.override.reason}</p> : null}
          <Btn variant="secondary" href="/coordinator/build-week?view=issues">Issues</Btn>
        </Card>
      </div>
    </Console>
  );
}
