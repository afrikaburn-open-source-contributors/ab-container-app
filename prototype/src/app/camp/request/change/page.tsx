"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Choice, Chip, Empty, Field, KV, Q, QBox, Radio, RadioGroup } from "@/components/ui.tsx";
import { rand, STORAGE_NAMES } from "@/lib/format.ts";
import { getContainer, getRequest, getSlot, slotLabel, usedUnits } from "@/lib/model.ts";
import { linePrice } from "@/lib/price.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function Change() {
  const { state, dispatch, toast } = useStore();
  const req = getRequest(state, useParam("ref"));
  const startSlot = useParam("slot") === "1";
  const [slot, setSlot] = useState(startSlot);
  const [slotId, setSlotId] = useState<string | null>(null);
  const [cp, setCp] = useState(false);
  const [storage, setStorage] = useState(false);
  const [cancel, setCancel] = useState(false);
  const [other, setOther] = useState(false);
  const [note, setNote] = useState("");
  if (!req) return <PhoneApp title="Request a change" back="/camp/requests"><Empty>That request isn&apos;t in this moment of the demo.</Empty></PhoneApp>;
  const back = `/camp/request?ref=${req.ref}`;
  const live = req.lines.filter((l) => l.slotState !== "cancelled");
  const current = [...new Set(live.map((l) => slotLabel(getSlot(state, l.slotId ?? l.preferredSlotId))))].join(" · ");

  if (req.change?.status === "open") {
    const ch = req.change;
    return (
      <PhoneApp title={req.ref} back={back} tab="requests">
        <Banner title="Change requested" icon="clock">Your current slot stands until AB decides. We&apos;ll email you.</Banner>
        <div className="cx-card">
          <KV rows={[
            ["Asked for", [ch.slot ? `Slot: ${slotLabel(getSlot(state, ch.slot))}` : null, ch.collectionPerson ? "Collection person" : null, ch.storage ? "Post-event storage" : null, ch.cancel ? "Cancel" : null, ch.other ? "Other" : null].filter(Boolean).join(", ")],
            ["Current", current],
            ["Sent", ch.sentAt],
            ...(ch.note ? [["Note", ch.note] as [string, string]] : []),
          ]} />
        </div>
        <Chip tone="warning">Change requested</Chip>
        <p className="cx-hint"><Q code="P" /> Only one open change request per request. The coordinator decides it under Assignment or Build week.</p>
      </PhoneApp>
    );
  }

  // Slots that still have room for every container on the request.
  const need = live.reduce((a, l) => a + (getContainer(state, l.code)!.size === 12 ? 2 : 1), 0);
  const options = state.slots.filter((s) => !live.some((l) => l.slotId === s.id) && s.capacity - usedUnits(state, s.id) >= need).slice(0, 6);
  const any = slot || cp || storage || cancel || other;
  const ok = any && (!slot || slotId) && (!other || note.trim());
  return (
    <PhoneApp title="Request a change" back={back}>
      <span className="cx-label">What do you want to change?</span>
      <Choice label="Delivery slot" selected={slot} onToggle={() => setSlot(!slot)} />
      {slot ? (
        <div style={{ paddingLeft: 16 }} className="cx-stack">
          <RadioGroup label="New slot">{options.map((s) => <Radio key={s.id} label={slotLabel(s)} selected={slotId === s.id} onToggle={() => setSlotId(s.id)} />)}</RadioGroup>
          <p className="cx-hint">Only slots with room for your {live.length === 1 ? "container" : "containers"} show here.</p>
        </div>
      ) : null}
      <Choice label="Collection person" tag={<Q code="P" text="self-service" />} sub="Up to 3 days before your slot, this changes straight away" selected={cp} onToggle={() => setCp(!cp)} />
      <Choice label="Post-event storage" sub="Shows how the price would change" selected={storage} onToggle={() => setStorage(!storage)} />
      {storage ? (
        <div style={{ paddingLeft: 16 }} className="cx-stack">
          {live.map((l) => {
            const c = getContainer(state, l.code)!;
            const alt = l.postStorage === "danis" ? "capetown" : "danis";
            const diff = linePrice(c.size, c.storage, alt).total - linePrice(c.size, c.storage, l.postStorage).total;
            return <p key={l.code} className="cx-hint">{l.code}: {STORAGE_NAMES[l.postStorage]} → {STORAGE_NAMES[alt]} would {diff >= 0 ? "add" : "take off"} {rand(Math.abs(diff))}.</p>;
          })}
        </div>
      ) : null}
      <Choice label="Cancel" sub="The whole request or some containers" selected={cancel} onToggle={() => setCancel(!cancel)} />
      <QBox code="Q3"><p style={{ fontSize: 14 }}>What you get back depends on how close to build week you cancel, and costs AB has already committed can&apos;t be refunded. The cut-off dates are still to come.</p></QBox>
      <Choice label="Other" selected={other} onToggle={() => setOther(!other)} />
      <Field label="Note to AB" value={note} onChange={setNote} placeholder="Our build crew arrives Tue afternoon" error={other && !note.trim() ? "Tell AB what you need." : undefined} />
      <Btn block disabled={!ok} onClick={() => {
        dispatch({ type: "REQUEST_CHANGE", ref: req.ref, change: { slot: slot ? slotId : undefined, collectionPerson: cp, storage, cancel, other, note } });
        toast("Change requested. AB will decide.");
      }}>Send request</Btn>
    </PhoneApp>
  );
}
