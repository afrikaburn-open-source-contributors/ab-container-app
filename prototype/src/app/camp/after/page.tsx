"use client";

import { activeCamp, ContainerCard } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Empty, QBox } from "@/components/ui.tsx";
import { campRequests, getContainer } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function After() {
  const { state } = useStore();
  const camp = activeCamp(state);
  const lines = campRequests(state, camp.id).flatMap((r) => r.lines.filter((l) => l.stage));
  const waiting = lines.filter((l) => l.stage === "awaiting_collection" && !getContainer(state, l.code)?.packed && !state.devices.lead.queue.some((a) => a.kind === "packed" && a.code === l.code));
  const runs = state.runs.filter((r) => r.kind === "collection" && r.codes.some((code) => lines.some((l) => l.code === code)));
  if (!lines.length) return <PhoneApp title="Containers" tab="containers"><Empty>Nothing delivered for {camp.name} this year. Pick the &quot;After the event&quot; moment in the demo bar.</Empty></PhoneApp>;
  return (
    <PhoneApp title="Containers" tab="containers">
      <QBox code="Q2">
        <p style={{ fontSize: 14 }}>Nobody needs to be there for pickup. Mark each container packed, with photos, and it goes on the pickup list.</p>
        {waiting.map((l) => (
          <div key={l.code} style={{ marginTop: 8 }}><Btn variant="secondary" block href={`/camp/packed?code=${l.code}`}>Mark {l.code} packed</Btn></div>
        ))}
      </QBox>
      {lines.map((l) => {
        const c = getContainer(state, l.code)!;
        return <ContainerCard key={l.code} s={state} c={c} href={`/camp/container?code=${c.code}`} />;
      })}
      {runs.map((r) => (
        <div key={r.id} className="cx-card"><b>Collection scheduled</b><p className="cx-hint">{r.codes.filter((code) => lines.some((l) => l.code === code)).join(", ")} · {r.date}, {r.window}</p></div>
      ))}
    </PhoneApp>
  );
}
