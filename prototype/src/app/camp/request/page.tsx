"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Chip, Empty, KV, Q, TextLink, Timeline } from "@/components/ui.tsx";
import { rand, STORAGE_SHORT } from "@/lib/format.ts";
import { getCamp, getContainer, getRequest, getSlot, isPaid, payable, PAYMENT_LABEL, paymentStatus, slotLabel, STAGE_LABEL } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";
import type { Line, State } from "@/lib/types.ts";

function lineTimeline(s: State, line: Line, paid: boolean, submitted: string) {
  const st = line.slotState;
  const stage = line.stage;
  const slotDone = st === "confirmed" || !!stage;
  const order = ["at_origin", "to_quagga", "at_quagga", "to_site", "at_drop_off", "delivered", "awaiting_collection", "to_storage", "returned"];
  const at = stage ? order.indexOf(stage) : -1;
  const slot = getSlot(s, line.slotId);
  type Item = { state: "done" | "now" | "todo"; title: string; small?: string };
  const items: Item[] = [
    { state: "done", title: `Confirmed for ${s.edition.year}` },
    { state: slotDone || st === "offered" || st === "change_requested" ? "done" : "now", title: `Requested · ${paid ? "paid" : "unpaid"}`, small: `Submitted ${submitted.split(",")[0]}` },
    {
      state: slotDone ? "done" : st === "offered" || st === "change_requested" || st === "unassigned" ? "now" : "todo",
      title: st === "offered" ? "Slot offered: respond" : st === "change_requested" ? "Change requested" : st === "unassigned" ? "Still working on your slot" : "Slot confirmed",
      small: slot ? slotLabel(slot) : undefined,
    },
    { state: at >= 3 ? (at === 3 || at === 4 ? "now" : "done") : "todo", title: "On its way to your ERF" },
    { state: at >= 5 ? (at === 5 ? "now" : "done") : "todo", title: "Delivered", small: at >= 5 && line.proof ? line.proof.deviceTime.split(", ")[1] : undefined },
    { state: at >= 6 ? (at === 8 ? "done" : "now") : "todo", title: at === 8 ? `Back in storage · ${STORAGE_SHORT[line.postStorage]}` : at === 7 ? "On its way to storage" : "Collected after the event" },
  ];
  return items;
}

export default function RequestDetail() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const req = getRequest(state, useParam("ref"));
  if (!req) return <PhoneApp title="Request" back="/camp/requests" tab="requests"><Empty>That request isn&apos;t in this moment of the demo.</Empty></PhoneApp>;
  const camp = getCamp(state, req.campId);
  const paid = isPaid(req);
  const ps = paymentStatus(req);
  const live = req.lines.filter((l) => l.slotState !== "cancelled");
  const offered = live.some((l) => l.slotState === "offered");
  const canWithdraw = state.phase === "requests_open" && ps === "unpaid";
  const changeOpen = req.change?.status === "open";
  const slots = [...new Set(live.map((l) => (req.anySlot && !l.slotId ? "Any slot" : slotLabel(getSlot(state, l.slotId ?? l.preferredSlotId)))))];
  const slotKey = live.some((l) => l.slotId) ? "Slot" : "Preferred slot";
  return (
    <PhoneApp title={req.ref} back="/camp/requests" tab="requests">
      <div className="cx-spread"><h2>Request {req.ref}</h2><Chip tone={paid ? "success" : "warning"}>{PAYMENT_LABEL[ps]}</Chip></div>
      {!live.length ? <Banner title="Withdrawn" icon="info">This request was withdrawn. Nothing was charged.</Banner> : null}
      {offered ? <Banner tone="warning" title="AB assigned a different slot" icon="clock">Respond by {req.respondBy}. <TextLink href={`/camp/request/offer?ref=${req.ref}`}>See the offer</TextLink></Banner> : null}
      {changeOpen ? <Banner title="Change requested" icon="clock">Your current arrangement stands until AB decides. We&apos;ll email you.</Banner> : null}
      {req.change && req.change.status !== "open" ? <Banner tone={req.change.status === "denied" ? "warning" : "success"} title={`Your change was ${req.change.status === "denied" ? "denied" : req.change.status === "offered" ? "answered with another option" : "approved"}`} icon="mail">The email explains why.</Banner> : null}
      <KV rows={[
        [slotKey, slots.join(" · ")],
        ["Drop-off", camp?.erf ? `ERF ${camp.erf}` : "Pending placement"],
        ["Collection", <>{req.cp.name}{req.cp.self ? " (you)" : ""} {req.cp.account === "invited" ? <span className="cx-hint">· invite not accepted yet</span> : null}</>],
        ["Total", rand(payable(req))],
      ]} />
      {!paid && live.length ? (
        state.edition.paymentMode === "gateway" ? (
          <div>
            <Btn block onClick={() => { dispatch({ type: "PAY_REQUEST", ref: req.ref }); toast(`Paid ${rand(payable(req))}. Receipt emailed (N8).`); }}>Pay {rand(payable(req))}</Btn>
            <span className="cx-btn-reason">Nothing is delivered until it&apos;s paid. <Q code="Q1" /></span>
          </div>
        ) : <p className="cx-hint">Pay AfrikaBurn NPC with reference <b>{req.ref}</b>. AB marks it paid. <Q code="Q1" /></p>
      ) : null}
      {live.map((l) => {
        const c = getContainer(state, l.code);
        return (
          <div key={l.code} className="cx-stack">
            <p className="sec">{l.code} {c?.name}{l.stage ? <span className="cx-hint"> · {STAGE_LABEL[l.stage]}</span> : null}</p>
            <Timeline items={lineTimeline(state, l, paid, req.submittedAt)} />
          </div>
        );
      })}
      {canWithdraw && live.length ? (
        <div className="cx-row">
          <Btn variant="ghost" onClick={() => { dispatch({ type: "WITHDRAW_REQUEST", ref: req.ref }); toast(`${req.ref} withdrawn.`); go("/camp/requests"); }}>Withdraw</Btn>
          <span className="cx-hint">While requests are open and nothing is paid, you can withdraw and request again. After that, ask for a change.</span>
        </div>
      ) : null}
      {live.length && !canWithdraw && !changeOpen && state.phase !== "post_event" && state.phase !== "closed" ? (
        <Btn variant="secondary" block href={`/camp/request/change?ref=${req.ref}`}>Request a change</Btn>
      ) : null}
    </PhoneApp>
  );
}
