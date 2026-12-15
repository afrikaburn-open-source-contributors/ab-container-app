"use client";

import { useState } from "react";
import { BoardCard } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Code, Dialog, Empty, Field, Photo, Q, Select, Stat, Table, Tag, TextLink } from "@/components/ui.tsx";
import { shortStamp, toMinutes } from "@/lib/format.ts";
import { STAGE_COORD, allLines, getCamp, getSlot, isPaid, requestFor, slotShort, units, usedUnits, weekMinutes } from "@/lib/model.ts";
import { DAYS } from "@/lib/seed.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";
import type { Issue, Stage } from "@/lib/types.ts";

const COLUMNS: [string, Stage[]][] = [
  ["At Quagga", ["at_origin", "to_quagga", "at_quagga"]],
  ["On the way", ["to_site"]],
  ["At drop-off", ["at_drop_off"]],
  ["Delivered", ["delivered", "awaiting_collection", "to_storage", "returned"]],
];
const OVERRIDE_STAGES: Stage[] = ["at_quagga", "to_site", "at_drop_off", "delivered"];
const ISSUE_TONE: Record<Issue["status"], string> = { open: "danger", in_progress: "warning", resolved: "success" };
const ISSUE_LABEL: Record<Issue["status"], string> = { open: "Open", in_progress: "In progress", resolved: "Resolved" };

export default function BuildWeek() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const view = useParam("view") || "day";
  const [day, setDay] = useState(DAYS.includes(state.clock.day) ? state.clock.day : DAYS[1]);
  const [override, setOverride] = useState<{ code: string; stage: Stage; reason: string; photo: boolean } | null>(null);
  const [resched, setResched] = useState<{ code?: string; from?: string; to: string; reason: string } | null>(null);
  const [resolving, setResolving] = useState<{ id: string; note: string } | null>(null);

  if (state.phase !== "operations" && state.phase !== "post_event" && state.phase !== "closed") {
    return <Console tab="Build week"><Empty>Build week starts once operations start. Pick the &quot;Build week&quot; moment in the demo bar.</Empty></Console>;
  }

  const confirmed = allLines(state).filter(({ line }) => line.slotState === "confirmed");
  const today = confirmed.filter(({ line }) => getSlot(state, line.slotId)?.day === day);
  const campsToday = [...new Set(today.map((x) => x.camp.id))];
  const delivered = today.filter(({ line }) => line.stage && COLUMNS[3][1].includes(line.stage));
  const overdue = (campId: string) => {
    if (state.ready[campId]) return false;
    const slot = today.filter((x) => x.camp.id === campId).map((x) => getSlot(state, x.line.slotId)!).sort((a, b) => toMinutes(a.start) - toMinutes(b.start))[0];
    if (!slot) return false;
    const di = DAYS.indexOf(state.clock.day), si = DAYS.indexOf(slot.day);
    return di > si || (di === si && state.clock.minutes > toMinutes(slot.start) - 30);
  };
  const readyCount = campsToday.filter((id) => state.ready[id]).length;
  const overdueCount = campsToday.filter(overdue).length;
  const openIssues = state.issues.filter((i) => i.status !== "resolved");
  const sync = (at?: string) => (at ? shortStamp(at, state.clock.day) : "–");

  const nav = (
    <div className="cx-spread">
      <div className="cx-row">
        {DAYS.map((d) => <Btn key={d} variant={d === day ? undefined : "secondary"} onClick={() => setDay(d)}>{d}</Btn>)}
      </div>
      <div className="cx-row">
        <Btn variant={view === "day" ? undefined : "secondary"} href="/coordinator/build-week">Day board</Btn>
        <Btn variant={view === "ready" ? undefined : "secondary"} href="/coordinator/build-week?view=ready">Ready tracker</Btn>
        <Btn variant={view === "issues" ? undefined : "secondary"} href="/coordinator/build-week?view=issues">Issues ({openIssues.length})</Btn>
      </div>
    </div>
  );

  /* ---------- dialogs ---------- */
  let dialog = null;
  if (override) {
    const found = requestFor(state, override.code);
    const ok = override.reason.trim().length > 0;
    dialog = (
      <Dialog title={`Override ${override.code}`} onClose={() => setOverride(null)}
        actions={<><Btn variant="secondary" onClick={() => setOverride(null)}>Cancel</Btn><Btn disabled={!ok} onClick={() => {
          dispatch({ type: "OVERRIDE_STAGE", code: override.code, stage: override.stage, reason: override.reason });
          toast(`${override.code} set to ${STAGE_COORD[override.stage]}. Logged.`); setOverride(null);
        }}>Save override</Btn></>}>
        <Select label="Container" value={override.code} onChange={(code) => setOverride({ ...override, code })} options={confirmed.map((x) => ({ value: x.line.code, label: `${x.line.code} · ${x.camp.name}` }))} />
        <p className="cx-hint">Now: {found?.line.stage ? STAGE_COORD[found.line.stage] : "–"}{found?.line.stageSyncedAt ? ` · as of ${sync(found.line.stageSyncedAt)}` : ""}</p>
        <Select label="Set stage to" value={override.stage} onChange={(v) => setOverride({ ...override, stage: v as Stage })} options={OVERRIDE_STAGES.map((st) => ({ value: st, label: STAGE_COORD[st] }))} />
        <Field label="Reason (required)" value={override.reason} onChange={(reason) => setOverride({ ...override, reason })} placeholder="Driver's phone died, confirmed by radio" error={!ok ? "A reason is required" : undefined} />
        {override.stage === "delivered" ? <><span className="cx-label">Proof (for paper deliveries)</span><div className="cx-photos" style={{ gridTemplateColumns: "repeat(4,1fr)" }}><Photo label="Photo of signed manifest row" has={override.photo} onToggle={() => setOverride({ ...override, photo: !override.photo })} /></div></> : null}
        <p className="cx-hint">If the driver&apos;s queued taps disagree when the phone syncs, your stage is kept and a sync conflict issue is raised.</p>
      </Dialog>
    );
  } else if (resched) {
    const affected = resched.code ? [requestFor(state, resched.code)!] : confirmed.filter((x) => x.line.slotId === resched.from);
    const need = affected.reduce((a, x) => a + units(state.containers.find((c) => c.code === x.line.code)!.size), 0);
    const options = [...state.slots].sort((a, b) => weekMinutes(a, DAYS) - weekMinutes(b, DAYS))
      .filter((s) => s.id !== resched.from && s.capacity - usedUnits(state, s.id, resched.code) >= need)
      .map((s) => ({ value: s.id, label: `${slotShort(s)} · ${s.capacity - usedUnits(state, s.id, resched.code)} units free` }));
    const to = resched.to || options[0]?.value || "";
    const fromOptions = [...new Set(confirmed.map((x) => x.line.slotId!))].map((id) => ({ value: id, label: slotShort(getSlot(state, id)) }));
    dialog = (
      <Dialog title={resched.code ? `Reschedule ${resched.code}` : "Reschedule a whole slot"} onClose={() => setResched(null)}
        actions={<><Btn variant="secondary" onClick={() => setResched(null)}>Cancel</Btn><Btn disabled={!to || !resched.reason.trim()} onClick={() => {
          if (resched.code) dispatch({ type: "RESCHEDULE_LINE", code: resched.code, slotId: to, reason: resched.reason });
          else dispatch({ type: "RESCHEDULE_SLOT", fromSlotId: resched.from!, toSlotId: to, reason: resched.reason });
          toast("Moved. Everyone affected was emailed (N21)."); setResched(null);
        }}>Move and notify</Btn></>}>
        {!resched.code ? <><Q code="Q6" /><Select label="Move everything in" value={resched.from ?? ""} onChange={(from) => setResched({ ...resched, from, to: "" })} options={fromOptions} /></> : null}
        <p>{affected.length} {affected.length === 1 ? "container" : "containers"}, {need} units.</p>
        <Select label="To" value={to} onChange={(v) => setResched({ ...resched, to: v })} options={options} hint="Only slots with room are listed." />
        <Field label="Reason (required)" value={resched.reason} onChange={(reason) => setResched({ ...resched, reason })} placeholder="Wind on the road; moving to tomorrow morning" />
      </Dialog>
    );
  } else if (resolving) {
    dialog = (
      <Dialog title="Resolve issue" onClose={() => setResolving(null)}
        actions={<><Btn variant="secondary" onClick={() => setResolving(null)}>Cancel</Btn><Btn onClick={() => { dispatch({ type: "SET_ISSUE_STATUS", id: resolving.id, status: "resolved", note: resolving.note }); toast("Issue resolved."); setResolving(null); }}>Resolve</Btn></>}>
        <Field label="Note" value={resolving.note} onChange={(note) => setResolving({ ...resolving, note })} multiline placeholder="What happened" />
      </Dialog>
    );
  }

  /* ---------- ready tracker ---------- */
  if (view === "ready") {
    const rows = campsToday.map((id) => {
      const lines = today.filter((x) => x.camp.id === id);
      const slot = lines.map((x) => getSlot(state, x.line.slotId)!).sort((a, b) => toMinutes(a.start) - toMinutes(b.start))[0];
      return { id, camp: getCamp(state, id)!, slot, cp: lines[0].req.cp, r: state.ready[id] };
    }).sort((a, b) => toMinutes(a.slot.start) - toMinutes(b.slot.start));
    return (
      <Console tab="Build week" dialog={dialog}>
        {nav}
        <h2>Ready to receive · {day}</h2>
        {rows.length ? <Table head={["Slot", "Camp", "Collection person", "Ready", ""]} rows={rows.map(({ id, camp, slot, cp, r }) => [
          slot.start, camp.name, <span key="cp">{cp.name} · <a className="cx-link" href={`tel:${cp.phone.replace(/\s/g, "")}`}>{cp.phone}</a></span>,
          r ? <Chip key="r" tone="success">✓ {shortStamp(r.at, state.clock.day)}{r.byHand ? " · by hand" : ""}</Chip> : overdue(id) ? <Chip key="r" tone="danger">⚠ Overdue</Chip> : <Chip key="r" tone="outline">✗ Not yet</Chip>,
          r ? "" : <span key="a" className="cx-row">
            <TextLink onClick={() => toast(`Calling ${cp.name} is up to you: ${cp.phone}.`)}>Call</TextLink>
            <TextLink onClick={() => { dispatch({ type: "MARK_READY_BY_HAND", campId: id }); toast(`${camp.name} marked ready by hand. Logged.`); }}>Mark ready</TextLink>
            <TextLink onClick={() => { dispatch({ type: "SEND_READY_REMINDER", campId: id }); toast("Reminder emailed (N22)."); }}>Send reminder</TextLink>
          </span>,
        ])} /> : <Empty>No deliveries on {day}.</Empty>}
        <p className="cx-hint">The reminder is an email they only see at the wifi box, so calling is usually better. Marking ready by hand is logged. Overdue means not ready 30 minutes before the slot.</p>
      </Console>
    );
  }

  /* ---------- issues ---------- */
  if (view === "issues") {
    return (
      <Console tab="Build week" dialog={dialog}>
        {nav}
        <div className="cx-spread"><h2>Issues</h2><span className="cx-row"><Q code="Q6" /><Btn variant="secondary" onClick={() => setResched({ from: confirmed[0]?.line.slotId ?? undefined, to: "", reason: "" })}>Reschedule a whole slot…</Btn></span></div>
        {state.issues.length ? <Table head={["Status", "Type", "Container", "Raised by", "Time", "Note", ""]} rows={state.issues.map((it) => {
          const found = requestFor(state, it.code);
          return [
            <Chip key="s" tone={ISSUE_TONE[it.status]}>{ISSUE_LABEL[it.status]}</Chip>,
            <span key="t">{it.type}{it.type.includes("not present") ? <> <Q code="Q9" /></> : null}</span>,
            <Code key="c" code={it.code} />, it.raisedBy, `${sync(it.time)}${it.syncedAt && it.syncedAt !== it.time ? ` (synced ${sync(it.syncedAt)})` : ""}`, it.note,
            it.status === "resolved" ? "" : <span key="a" className="cx-row" style={{ whiteSpace: "nowrap" }}>
              {found ? <TextLink onClick={() => toast(`${found.req.cp.name}: ${found.req.cp.phone}`)}>Contact</TextLink> : null}
              {found ? <TextLink onClick={() => setResched({ code: it.code, to: "", reason: "" })}>Reschedule</TextLink> : null}
              {found && found.line.stage !== "at_quagga" && found.line.stage !== "delivered" ? <TextLink onClick={() => { dispatch({ type: "RETURN_TO_QUAGGA", issueId: it.id }); toast(`${it.code} goes back to Quagga.`); }}>Return to Quagga</TextLink> : null}
              {it.status === "open" ? <TextLink onClick={() => dispatch({ type: "SET_ISSUE_STATUS", id: it.id, status: "in_progress" })}>Take it</TextLink> : null}
              <TextLink onClick={() => setResolving({ id: it.id, note: "" })}>Resolve</TextLink>
            </span>,
          ];
        })} /> : <Empty>No issues. Drivers and collection persons raise them from their phones; they show here once the phone syncs.</Empty>}
      </Console>
    );
  }

  /* ---------- day board ---------- */
  const runs = state.runs.filter((r) => r.kind === "delivery" && r.date === day).sort((a, b) => toMinutes(a.window) - toMinutes(b.window));
  const onRuns = new Set(runs.flatMap((r) => r.codes));
  const offRuns = today.filter(({ line }) => !onRuns.has(line.code));
  return (
    <Console tab="Build week" dialog={dialog}>
      {nav}
      <div className="cx-tally">
        <Stat v={`${delivered.length} / ${today.length}`} k="delivered" />
        <Stat v={readyCount} k="ready signalled" />
        <Stat v={campsToday.length - readyCount - overdueCount} k="not yet" />
        <Stat v={overdueCount} k="overdue" tone={overdueCount ? "bad" : ""} />
      </div>
      {runs.map((run) => {
        const slot = getSlot(state, run.slotId);
        return (
          <Card key={run.id}>
            <div className="cx-spread">
              <h3>Slot {slot?.start} · {run.convoy ?? "Convoy 1"} · {state.drivers.find((d) => d.id === run.driverId)?.name ?? run.driverId}</h3>
              <span className="cx-row">
                <span className="cx-asof">{run.lastSync ? `Driver last synced ${sync(run.lastSync)} at the gate. What happened since then isn't shown yet.` : "Driver hasn't synced yet."}</span>
                <TextLink href={`/coordinator/manifest?run=${run.id}`}>Manifest</TextLink>
              </span>
            </div>
            <div className="grid4">
              {COLUMNS.map(([label, stages]) => (
                <div key={label} className="bcol">
                  <h4>{label}</h4>
                  {run.codes.map((code) => requestFor(state, code)!).filter(({ line }) => line.stage && stages.includes(line.stage)).map(({ req, line }) => {
                    const camp = getCamp(state, req.campId)!;
                    const ready = state.ready[camp.id];
                    return (
                      <BoardCard key={line.code} code={line.code} camp={camp.name} sub={`ERF ${camp.erf ?? "–"}`} cls={label === "Delivered" ? "matched" : !ready && overdue(camp.id) ? "problem" : ""}
                        onClick={() => go(`/coordinator/proof?code=${line.code}`)}
                        tags={<>{ready ? <Tag tone="success">Ready {shortStamp(ready.at, state.clock.day)}</Tag> : <Tag tone={overdue(camp.id) ? "danger" : ""}>Not ready{overdue(camp.id) ? " ⚠" : ""}</Tag>}{line.stage === "at_origin" || line.stage === "to_quagga" ? <Tag tone="warning">Not at Quagga yet</Tag> : null}{line.override ? <Tag tone="info">Override</Tag> : null}</>}>
                        <span className="cx-asof">as of {sync(line.stageSyncedAt)}</span>
                      </BoardCard>
                    );
                  })}
                </div>
              ))}
            </div>
          </Card>
        );
      })}
      {!runs.length ? <Empty>No delivery runs on {day}.</Empty> : null}
      {offRuns.length ? (
        <Banner tone="warning" title={`${offRuns.length} confirmed ${offRuns.length === 1 ? "container isn't" : "containers aren't"} on a run`} icon="alert">
          {offRuns.map(({ req, line }) => `${line.code}${isPaid(req) ? "" : " (unpaid)"}`).join(", ")}. <Q code="Q1" /> Unpaid containers aren&apos;t delivered: they join the run once paid.
        </Banner>
      ) : null}
      <div className="cx-row">
        <Btn variant="secondary" disabled={!confirmed.length} onClick={() => setOverride({ code: today[0]?.line.code ?? confirmed[0].line.code, stage: "delivered", reason: "", photo: false })}>Override a stage…</Btn>
      </div>
    </Console>
  );
}
