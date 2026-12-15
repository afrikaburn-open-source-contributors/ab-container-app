"use client";

import { useRouter } from "next/navigation";
import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Card, Chip, Code, Empty } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { campRequests, getSlot, isPaid, payable, PAYMENT_LABEL, paymentStatus, slotShort } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function Requests() {
  const { state } = useStore();
  const router = useRouter();
  const camp = activeCamp(state);
  const reqs = campRequests(state, camp.id);
  const draft = state.draft?.campId === camp.id ? state.draft : null;
  return (
    <PhoneApp title="Requests" tab="requests">
      <h2>{state.edition.year} requests</h2>
      {draft ? (
        <Card className="cx-stack" onClick={() => router.push("/camp/request/new")}>
          <div className="cx-spread"><b>Draft request</b><Chip tone="outline">Step {draft.step} of 6</Chip></div>
          <span className="cx-hint">{draft.codes.join(", ") || "No containers picked yet"} · continue where you left off</span>
        </Card>
      ) : null}
      {reqs.map((r) => {
        const live = r.lines.filter((l) => l.slotState !== "cancelled");
        const slots = [...new Set(live.map((l) => slotShort(getSlot(state, l.slotId ?? l.preferredSlotId)) || "Any slot"))];
        const offered = live.some((l) => l.slotState === "offered");
        return (
          <Card key={r.ref} className="cx-stack" onClick={() => router.push(`/camp/request?ref=${r.ref}`)}>
            <div className="cx-spread"><Code code={r.ref} /><Chip tone={isPaid(r) ? "success" : "warning"}>{PAYMENT_LABEL[paymentStatus(r)]}</Chip></div>
            <div className="cx-meta"><span>{live.map((l) => l.code).join(", ")}</span><span>· {slots.join(", ")}</span></div>
            <div className="cx-spread"><span className="cx-hint">{rand(payable(r))}</span>{offered ? <Chip tone="warning">Slot offered</Chip> : r.change?.status === "open" ? <Chip tone="warning">Change requested</Chip> : null}</div>
          </Card>
        );
      })}
      {!reqs.length && !draft ? <Empty>No requests yet this year.</Empty> : null}
      {state.phase === "requests_open" && camp.registration === "Approved" && !draft ? <Btn variant="secondary" block href="/camp/request/new">New request</Btn> : null}
    </PhoneApp>
  );
}
