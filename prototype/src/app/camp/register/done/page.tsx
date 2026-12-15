"use client";

import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Icon } from "@/components/ui.tsx";
import { getContainer } from "@/lib/model.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function Registered() {
  const { state } = useStore();
  const code = useParam("code");
  const c = getContainer(state, code);
  const camp = activeCamp(state);
  const canRequest = state.phase === "requests_open" && camp.registration === "Approved";
  return (
    <PhoneApp title="Registered">
      <div style={{ textAlign: "center", padding: "32px 8px 8px" }}>
        <Icon name="check" size={56} style={{ color: "var(--success)" }} />
        <h1 style={{ marginTop: 12 }}>{c ? `${c.name} (${c.code}) registered` : "Container registered"}</h1>
        <p className="muted" style={{ marginTop: 8 }}>AB may check the details. You don&apos;t need to wait for that.</p>
      </div>
      <Btn variant="secondary" block href="/camp/register">Register another</Btn>
      <Btn variant={canRequest ? "secondary" : undefined} block href="/camp">Back to containers</Btn>
      {canRequest ? <Btn block href="/camp/confirm">Confirm and request transport</Btn> : null}
      <p className="cx-hint">A new container starts as &quot;not confirmed&quot;. Confirm it for {state.edition.year} before you request transport.</p>
    </PhoneApp>
  );
}
