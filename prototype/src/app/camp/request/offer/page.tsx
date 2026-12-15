"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Empty, KV } from "@/components/ui.tsx";
import { getRequest, getSlot, slotLabel } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function Offer() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const req = getRequest(state, useParam("ref"));
  const offered = req?.lines.filter((l) => l.slotState === "offered") ?? [];
  if (!req || !offered.length) {
    return <PhoneApp title="Offer" back="/camp/requests"><Empty>No slot offer waiting. Pick the &quot;Slots sent&quot; moment in the demo bar to see one.</Empty></PhoneApp>;
  }
  return (
    <PhoneApp title={req.ref} back={`/camp/request?ref=${req.ref}`}>
      <Banner tone="warning" title="AB assigned a different slot" icon="clock">Respond by {req.respondBy}, or this slot will be confirmed automatically.</Banner>
      {offered.map((l) => (
        <div key={l.code} className="cx-card">
          <KV rows={[["Container", l.code], ["AB assigned", <b key="a">{slotLabel(getSlot(state, l.slotId))}</b>], ["You asked for", req.anySlot ? "Any slot" : slotLabel(getSlot(state, l.preferredSlotId))]]} />
        </div>
      ))}
      <div className="cx-card"><span className="cx-label">AB&apos;s reason</span><p>{req.offerReason || "Your requested slot was full. This was the closest available."}</p></div>
      <Btn block onClick={() => { dispatch({ type: "ACCEPT_OFFER", ref: req.ref }); toast("Slot confirmed. Email sent (N11)."); go(`/camp/request?ref=${req.ref}`); }}>Accept this slot</Btn>
      <Btn variant="secondary" block href={`/camp/request/change?ref=${req.ref}&slot=1`}>Ask for a different slot</Btn>
    </PhoneApp>
  );
}
