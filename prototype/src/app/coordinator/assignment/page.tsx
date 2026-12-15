"use client";

import { useState } from "react";
import { BoardCard, lineTags } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Cap, Card, Choice, Chip, Code, Dialog, Empty, Field, Q, Select, Stat, Table, TextLink } from "@/components/ui.tsx";
import { STORAGE_SHORT } from "@/lib/format.ts";
import { allLines, getCamp, getContainer, getSlot, priorityWeight, slotLabel, slotShort, units, usedUnits, weekMinutes } from "@/lib/model.ts";
import { DAYS } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Line, State, TransportRequest } from "@/lib/types.ts";

function slotOptions(s: State, need: number, except?: string) {
  return [...s.slots]
    .sort((a, b) => weekMinutes(a, DAYS) - weekMinutes(b, DAYS))
    .map((slot) => {
      const room = slot.capacity - usedUnits(s, slot.id, except);
      return { value: slot.id, label: `${slotShort(slot)} · ${room} units free`, ok: room >= need };
    })
    .filter((o) => o.ok)
    .map(({ value, label }) => ({ value, label }));
}

function changeSummary(s: State, req: TransportRequest): string {
  const ch = req.change!;
  const parts: string[] = [];
  if (ch.cancel) parts.push("Cancel");
  if (ch.slot) parts.push(`Slot: ${slotShort(getSlot(s, ch.slot))}`);
  if (ch.storage) parts.push("Post-event storage");
  if (ch.collectionPerson) parts.push("Collection person");
  if (ch.other) parts.push("Other");
  return parts.join(", ") || "Other";
}

export default function Assignment() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const [picked, setPicked] = useState<string | null>(null);
  const [day, setDay] = useState(DAYS[1]);
  const [onlyMoved, setOnlyMoved] = useState(false);
  const [notifying, setNotifying] = useState(false);
  const [message, setMessage] = useState("Your requested slot was full. This was the closest available.");
  const [ack, setAck] = useState(false);
  const [starting, setStarting] = useState(false);
  const [deciding, setDeciding] = useState<{ ref: string; decision: "approve" | "deny" | "offer" } | null>(null);
  const [decSlot, setDecSlot] = useState("");
  const [decReason, setDecReason] = useState("");
  const [placing, setPlacing] = useState<Record<string, string>>({});

  const e = state.edition;
  if (state.phase === "setup" || state.phase === "requests_open") {
    return <Console tab="Assignment"><Empty>Assignment starts once requests close on {e.deadline}. Pick the &quot;Requests closed&quot; moment in the demo bar.</Empty></Console>;
  }

  const lines = allLines(state).filter(({ line }) => line.slotState !== "cancelled");
  const units_ = (l: Line) => units(getContainer(state, l.code)!.size);
  const requested = lines.reduce((a, x) => a + units_(x.line), 0);
  const capacity = state.slots.reduce((a, s) => a + s.capacity, 0);
  const assigned = lines.filter((x) => x.line.slotId && x.line.slotState !== "unassigned");
  const unassigned = lines.filter((x) => !x.line.slotId || x.line.slotState === "unassigned");
  const moved = assigned.filter((x) => x.line.moved);
  const preRun = !e.confirmedAndNotified && lines.every((x) => x.line.slotState === "requested");
  const locked = e.confirmedAndNotified;
  const after = state.phase !== "assignment";

  /* ---------- before auto-assign ---------- */
  if (preRun) {
    return (
      <Console tab="Assignment">
        <div className="cx-tally">
          <Stat v={lines.length} k="containers" />
          <Stat v={`${requested} / ${capacity}`} k="units requested / capacity" />
          <Stat v={lines.filter((x) => x.line.flag).length} k="flagged" tone="warn" />
          <Stat v={lines.filter((x) => !x.req.payments.length).length} k="unpaid (included)" />
          <Stat v={lines.filter((x) => x.line.held).length} k="held" />
        </div>
        <Card>
          <h3>How auto-assign works</h3>
          <ol className="checklist">
            <li>Highest priority first, then paid before unpaid, then earliest submitted.</li>
            <li>Lines you moved by hand stay put. Held lines stay out.</li>
            <li>Each container is placed on its own, in the slot its request asked for it. A request can span several slots. <Q code="Q7" /></li>
            <li>A slot that&apos;s full sends the container to the nearest slot with room.</li>
            <li>No slot ever goes over capacity. Anything left is unassigned.</li>
          </ol>
          <p className="cx-hint">Same input, same result, every time.</p>
        </Card>
        <Card>
          <h3>Lines going in</h3>
          <Table head={["Camp", "Code", "Size", "Asked for", "Priority", "Hold"]} rows={lines.map(({ req, line, c, camp }) => [
            camp.name, <Code key="c" code={line.code} />, `${c.size} m`, req.anySlot || !line.preferredSlotId ? "Any slot" : slotShort(getSlot(state, line.preferredSlotId)), priorityWeight(line.priority),
            <TextLink key="h" onClick={() => dispatch({ type: "TOGGLE_HOLD", code: line.code })}>{line.held ? "Release" : "Hold"}</TextLink>,
          ])} />
        </Card>
        <div className="cx-row"><Btn onClick={() => { dispatch({ type: "AUTO_ASSIGN" }); toast("Auto-assign done. Check the board."); }}>Run auto-assign</Btn></div>
      </Console>
    );
  }

  /* ---------- dialogs ---------- */
  let dialog = null;
  if (notifying) {
    const reqs = [...new Set(lines.map((x) => x.req))];
    const movedReqs = reqs.filter((r) => r.lines.some((l) => l.moved && l.slotId));
    const fine = reqs.filter((r) => !movedReqs.includes(r) && r.lines.some((l) => l.slotId));
    const overCap = state.slots.filter((s) => usedUnits(state, s.id) > s.capacity);
    dialog = (
      <Dialog title="Confirm and notify camps?" onClose={() => setNotifying(false)}
        actions={<>
          <Btn variant="secondary" onClick={() => setNotifying(false)}>Cancel</Btn>
          <Btn disabled={!!overCap.length || (unassigned.length > 0 && !ack)} onClick={() => { dispatch({ type: "CONFIRM_NOTIFY", message }); setNotifying(false); toast("Camps notified (N11, N12, N16). The board is locked."); }}>Confirm and notify</Btn>
        </>}>
        {overCap.length ? <Banner tone="danger" title="A slot is over capacity" icon="alert">Move containers out of {overCap.map((s) => slotShort(s)).join(", ")} first.</Banner> : null}
        <p>
          <b>{fine.length} {fine.length === 1 ? "camp" : "camps"}</b> got their preferred slot and will be confirmed automatically.<br />
          <b>{movedReqs.length} {movedReqs.length === 1 ? "camp" : "camps"}</b> got a different slot and will have until <b>{e.respondBy}</b> to respond.<br />
          <b>{unassigned.length} {unassigned.length === 1 ? "container" : "containers"}</b> unassigned.
        </p>
        <Field label="Message to moved camps" value={message} onChange={setMessage} multiline />
        {unassigned.length ? <Choice label={`I understand ${unassigned.length} container${unassigned.length === 1 ? " is" : "s are"} still unassigned`} selected={ack} onToggle={() => setAck(!ack)} /> : null}
        <p className="cx-hint">After this the board is locked. Later changes go through the queue.</p>
      </Dialog>
    );
  } else if (starting) {
    const waiting = lines.filter((x) => x.line.slotState === "offered");
    dialog = (
      <Dialog title="Start operations?" onClose={() => setStarting(false)}
        actions={<><Btn variant="secondary" onClick={() => setStarting(false)}>Cancel</Btn><Btn onClick={() => { dispatch({ type: "START_OPERATIONS" }); setStarting(false); toast("Operations started. Runs are built and delivery prep emails sent (N17)."); go("/coordinator/staging"); }}>Start operations</Btn></>}>
        <p>Runs are built from confirmed slots: a staging run for off-site containers, and one delivery run per slot.</p>
        {waiting.length ? <p><b>{waiting.length} offered {waiting.length === 1 ? "slot hasn't" : "slots haven't"}</b> had a reply. In the demo the respond-by time has passed, so {waiting.length === 1 ? "it is" : "they are"} confirmed now (N14).</p> : null}
        <p><Q code="Q1" /> Unpaid containers stay off the delivery runs until they&apos;re paid.</p>
      </Dialog>
    );
  } else if (deciding) {
    const req = state.requests.find((r) => r.ref === deciding.ref)!;
    const live = req.lines.filter((l) => l.slotState === "change_requested");
    const need = live.reduce((a, l) => a + units_(l), 0);
    const opts = slotOptions(state, need, live.length === 1 ? live[0].code : undefined);
    const target = deciding.decision === "offer" ? decSlot || opts[0]?.value : req.change?.slot ?? "";
    const free = target ? getSlot(state, target)!.capacity - usedUnits(state, target) + live.filter((l) => l.slotId === target).reduce((a, l) => a + units_(l), 0) : 0;
    const fits = !target || free >= need;
    dialog = (
      <Dialog title={`${deciding.decision === "approve" ? "Approve" : deciding.decision === "deny" ? "Deny" : "Offer another option for"} ${req.ref}`} onClose={() => setDeciding(null)}
        actions={<>
          <Btn variant="secondary" onClick={() => setDeciding(null)}>Cancel</Btn>
          <Btn disabled={!fits || (deciding.decision === "deny" && !decReason.trim())} onClick={() => {
            dispatch({ type: "DECIDE_CHANGE", ref: req.ref, decision: deciding.decision, slotId: target || undefined, reason: decReason });
            toast("Decision sent to the camp (N15)."); setDeciding(null); setDecReason("");
          }}>Send decision</Btn>
        </>}>
        <p><b>{getCamp(state, req.campId)?.name}</b> asked: {changeSummary(state, req)}. {req.change?.note ? `"${req.change.note}"` : ""}</p>
        {deciding.decision === "offer" ? <Select label="Offer this slot" value={target ?? ""} onChange={setDecSlot} options={opts} /> : null}
        {target && deciding.decision !== "deny" ? (fits ? <p className="cx-hint">{free} units free in {slotShort(getSlot(state, target))}, {need} needed. Capacity is checked live.</p> : <Banner tone="danger" title="Not enough room" icon="alert">{free} units free, {need} needed.</Banner>) : null}
        <Field label={deciding.decision === "deny" ? "Reason (required)" : "Note to the camp"} value={decReason} onChange={setDecReason} multiline />
      </Dialog>
    );
  }

  /* ---------- the board, before confirming ---------- */
  if (!locked) {
    const daySlots = state.slots.filter((s) => s.day === day);
    const show = (l: Line) => !onlyMoved || l.moved;
    const moveTo = (slotId: string | null) => {
      if (!picked) return;
      const before = state.requests.flatMap((r) => r.lines).find((l) => l.code === picked)?.slotId;
      dispatch({ type: "MOVE_LINE", code: picked, slotId });
      const c = getContainer(state, picked)!;
      if (slotId && usedUnits(state, slotId, picked) + units(c.size) > getSlot(state, slotId)!.capacity) toast(`No room for ${picked} in ${slotShort(getSlot(state, slotId))}. A slot never goes over capacity.`);
      else if (before !== slotId) toast(`${picked} moved and pinned.`);
      setPicked(null);
    };
    const pct = assigned.length ? Math.round(((assigned.length - moved.length) / lines.length) * 100) : 0;
    return (
      <Console tab="Assignment" dialog={dialog}>
        <div className="cx-spread">
          <Banner title={`${assigned.length - moved.length} of ${lines.length} got their preferred slot (${pct}%) · ${moved.length} moved · ${unassigned.length} unassigned`} />
          <div className="cx-row">
            <Choice label="Show only moved" selected={onlyMoved} onToggle={() => setOnlyMoved(!onlyMoved)} />
            <Btn variant="secondary" onClick={() => { dispatch({ type: "AUTO_ASSIGN" }); toast("Auto-assign ran again. Pinned lines stayed put."); }}>Re-run auto-assign</Btn>
            <Btn onClick={() => setNotifying(true)}>Confirm and notify…</Btn>
          </div>
        </div>
        <div className="cx-row">
          {DAYS.map((d) => {
            const n = assigned.filter((x) => getSlot(state, x.line.slotId)?.day === d).length;
            return <Btn key={d} variant={d === day ? undefined : "secondary"} onClick={() => setDay(d)}>{d}{n ? ` (${n})` : ""}</Btn>;
          })}
        </div>
        <div className="board">
          <div className={`bcol${picked ? " drop" : ""}`} onClick={() => picked && moveTo(null)}>
            <h4>Unassigned <span>{unassigned.length}</span></h4>
            {unassigned.filter((x) => show(x.line)).map(({ req, line, c, camp }) => (
              <BoardCard key={line.code} code={line.code} camp={`${camp.name} · P${priorityWeight(line.priority)}`} sub={`${c.size} m`} cls="problem" tags={lineTags(req, line, c)}
                selected={picked === line.code} onClick={() => setPicked(picked === line.code ? null : line.code)} />
            ))}
          </div>
          {daySlots.map((slot) => (
            <div key={slot.id} className={`bcol${picked ? " drop" : ""}`} onClick={() => picked && moveTo(slot.id)}>
              <h4>{slot.start}</h4>
              <Cap used={usedUnits(state, slot.id)} total={slot.capacity} />
              {assigned.filter((x) => x.line.slotId === slot.id && show(x.line)).map(({ req, line, c, camp }) => (
                <BoardCard key={line.code} code={line.code} camp={`${camp.name} · P${priorityWeight(line.priority)}`} sub={`${c.size} m`}
                  cls={line.flag ? "problem" : line.moved ? "moved" : "matched"}
                  tags={<>{lineTags(req, line, c)}{line.moved && line.preferredSlotId ? <span className="cx-tag cx-tag--info">Asked {slotShort(getSlot(state, line.preferredSlotId))}</span> : null}</>}
                  selected={picked === line.code} onClick={() => setPicked(picked === line.code ? null : line.code)} />
              ))}
            </div>
          ))}
        </div>
        <p className="cx-hint">Click a card, then click a column to move it. Switch days to move it to another day. Moved cards are pinned and stay put when you re-run auto-assign. Each container has its own slot, so containers from one request can move on their own. <Q code="Q7" /></p>
      </Console>
    );
  }

  /* ---------- after confirming: responses and changes ---------- */
  const changes = state.requests.filter((r) => r.change?.status === "open");
  const offers = state.requests.filter((r) => r.respondBy && r.lines.some((l) => l.moved || l.slotState === "offered"));
  const startAction = state.phase === "assignment" ? <Btn variant="secondary" onClick={() => setStarting(true)}>Start operations…</Btn> : undefined;
  return (
    <Console tab="Assignment" action={startAction} dialog={dialog}>
      {after ? <Banner title="Operations have started" icon="truck">Changes still come in here. Approving one moves the container on its run.</Banner> : <Banner tone="success" title="Camps notified" icon="check">The board is locked. Work through changes and offers here, then start operations before build week.</Banner>}
      <div className="cols">
        <Card>
          <h3>Change requests ({changes.length})</h3>
          {changes.length ? (
            <Table head={["Camp", "Containers", "Now", "Asked for", "Note", ""]} rows={changes.map((req) => {
              const live = req.lines.filter((l) => l.slotState === "change_requested");
              const target = req.change?.slot;
              const need = live.reduce((a, l) => a + units_(l), 0);
              const free = target ? getSlot(state, target)!.capacity - usedUnits(state, target) : null;
              return [
                getCamp(state, req.campId)?.name, live.map((l) => l.code).join(", "), slotShort(getSlot(state, live[0]?.slotId)), changeSummary(state, req), req.change?.note || "–",
                <span key="a" className="cx-row" style={{ whiteSpace: "nowrap" }}>
                  {free !== null ? <Chip tone={free >= need ? "success" : "danger"}>{free} units free</Chip> : null}
                  <TextLink onClick={() => { setDecReason(""); setDeciding({ ref: req.ref, decision: "approve" }); }}>Approve</TextLink>
                  <TextLink onClick={() => { setDecReason(""); setDeciding({ ref: req.ref, decision: "deny" }); }}>Deny</TextLink>
                  <TextLink onClick={() => { setDecReason(""); setDecSlot(""); setDeciding({ ref: req.ref, decision: "offer" }); }}>Offer other</TextLink>
                </span>,
              ];
            })} />
          ) : <p className="cx-hint">None open. A camp can ask for a change from its request page.</p>}
        </Card>
        <div className="cx-stack">
          <Card>
            <h3>Offers ({offers.length})</h3>
            {offers.length ? <Table head={["Camp", "Respond by", "Status"]} rows={offers.map((r) => {
              const waiting = r.lines.some((l) => l.slotState === "offered");
              return [getCamp(state, r.campId)?.name, r.respondBy, <Chip key="s" tone={waiting ? "outline" : "success"}>{waiting ? "No reply yet" : "Accepted"}</Chip>];
            })} /> : <p className="cx-hint">No offers.</p>}
          </Card>
          <Card>
            <h3>Unassigned ({unassigned.length})</h3>
            {unassigned.length ? unassigned.map(({ line, c, camp }) => {
              const opts = slotOptions(state, units(c.size), line.code);
              const chosen = placing[line.code] ?? opts[0]?.value ?? "";
              return (
                <div key={line.code} className="cx-stack">
                  <span><Code code={line.code} /> {camp.name} · {c.size} m · {STORAGE_SHORT[c.storage]}</span>
                  <Select label="Place in" value={chosen} onChange={(v) => setPlacing({ ...placing, [line.code]: v })} options={opts} />
                  <Btn variant="secondary" disabled={!chosen} onClick={() => { dispatch({ type: "PLACE_BY_HAND", code: line.code, slotId: chosen }); toast(`${line.code} offered ${slotLabel(getSlot(state, chosen))} (N12).`); }}>Offer this slot</Btn>
                </div>
              );
            }) : <p className="cx-hint">Every container has a slot.</p>}
          </Card>
        </div>
      </div>
    </Console>
  );
}
