"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Chip, Code, Empty, Icon, KV } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { getRequest, getSlot, isPaid, payable, slotLabel } from "@/lib/model.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function Submitted() {
  const { state } = useStore();
  const req = getRequest(state, useParam("ref"));
  if (!req) return <PhoneApp title="Submitted" back="/camp"><Empty>Nothing to show. The request may have come from another moment of the demo.</Empty></PhoneApp>;
  const paid = isPaid(req);
  const first = req.lines[0];
  return (
    <PhoneApp title="Submitted">
      <div style={{ textAlign: "center", padding: "20px 8px 0" }}>
        <Icon name="check" size={56} style={{ color: "var(--success)" }} />
        <h1 style={{ marginTop: 12 }}>Request submitted</h1>
        <p style={{ marginTop: 8 }}><Code code={req.ref} /></p>
      </div>
      <div className="cx-card">
        <KV rows={[
          ["Containers", req.lines.map((l) => l.code).join(", ")],
          ["Preferred slot", req.anySlot ? "Any slot" : slotLabel(getSlot(state, first.preferredSlotId))],
          ["Payment", paid ? <Chip key="p" tone="success">Paid</Chip> : <Chip key="p" tone="warning">Unpaid · {rand(payable(req))}</Chip>],
        ]} />
      </div>
      <p><b>What happens next:</b> AB assigns delivery slots after {state.edition.deadline}. We&apos;ll email you your slot.</p>
      {!paid && state.edition.paymentMode === "tracked" ? <p className="cx-hint">Pay AfrikaBurn NPC with reference {req.ref}. AB marks it paid.</p> : null}
      {!req.cp.self && req.cp.account === "invited" ? <Banner title={`${req.cp.name} will need the app on delivery day`} icon="mail">We&apos;ve sent them an invite.</Banner> : null}
      <Btn block href={`/camp/request?ref=${req.ref}`}>View request</Btn>
      <p className="cx-hint">The demo bar&apos;s Emails panel shows the confirmation (N7){!req.cp.self && req.cp.account === "invited" ? " and the invite (N4)" : ""}.</p>
    </PhoneApp>
  );
}
