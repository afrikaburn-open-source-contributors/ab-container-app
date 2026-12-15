"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Code, Dialog, Empty, QBox, Table, TextLink } from "@/components/ui.tsx";
import { STORAGE_NAMES, rand } from "@/lib/format.ts";
import { STAGE_COORD, STAGE_TONE, allLines, getCamp, isPaid, paidNet, payable } from "@/lib/model.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { StorageId } from "@/lib/types.ts";

const ORDER: StorageId[] = ["quagga", "danis", "capetown"];

export default function PostEvent() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const [closing, setClosing] = useState(false);
  const p = state.phase;
  if (p !== "operations" && p !== "post_event" && p !== "closed") {
    return <Console tab="Post-event"><Empty>Collection planning starts after the event. Pick the &quot;After the event&quot; moment in the demo bar.</Empty></Console>;
  }
  const lines = allLines(state).filter(({ line }) => line.stage);
  const taken = new Set(state.runs.filter((r) => r.kind === "collection").flatMap((r) => r.codes));
  const packedWaiting = lines.filter(({ line, c }) => line.stage === "awaiting_collection" && c.packed && !taken.has(line.code));
  const notPacked = lines.filter(({ line, c }) => line.stage === "awaiting_collection" && !c.packed);
  const home = lines.filter(({ line }) => line.stage === "returned");
  const open = state.issues.filter((i) => i.status !== "resolved");
  const unpaidReqs = [...new Set(lines.map((x) => x.req))].filter((r) => !isPaid(r));
  const owed = unpaidReqs.reduce((a, r) => a + Math.max(0, payable(r) - paidNet(r)), 0);
  const review = state.containers.filter((c) => !c.goodStanding && home.some((x) => x.c.code === c.code) && c.yearsActive + (p === "closed" ? 0 : 1) >= 2);

  const action = p === "operations"
    ? <Btn variant="secondary" onClick={() => { dispatch({ type: "END_EVENT" }); toast("Event over. Delivered containers now wait for collection."); }}>Event over…</Btn>
    : p === "post_event" ? <Btn variant="secondary" onClick={() => setClosing(true)}>Close the year…</Btn> : undefined;

  const dialog = closing ? (
    <Dialog title={`Close ${state.edition.year}?`} onClose={() => setClosing(false)}
      actions={<><Btn variant="secondary" onClick={() => setClosing(false)}>Cancel</Btn><Btn onClick={() => { dispatch({ type: "CLOSE_YEAR" }); setClosing(false); toast(`${state.edition.year} closed. The edition is read-only.`); go("/coordinator/reports"); }}>Close year</Btn></>}>
      <ul className="checklist">
        <li>{home.length === lines.length ? "✓" : "⚠"} {home.length} of {lines.length} containers back in storage</li>
        <li>{open.length ? `⚠ ${open.length} open issues` : "✓ No open issues"}</li>
        <li>{owed ? `⚠ ${rand(owed)} unpaid on ${unpaidReqs.length} requests` : "✓ Nothing unpaid"}</li>
      </ul>
      <p>Each returned container gets its storage, years active and last used updated. <b>{review.length} {review.length === 1 ? "container" : "containers"}</b> reach 2 active years and are ready for a good-standing review. The edition becomes read-only.</p>
      <QBox code="Q4"><p>What happens to storage and good standing in a year a camp doesn&apos;t come is still open.</p></QBox>
    </Dialog>
  ) : null;

  return (
    <Console tab="Post-event" action={action} dialog={dialog}>
      <QBox code="Q2"><p>Runs follow the pickup list the app builds from containers marked packed: Quaggafontein first, Dani&apos;s Yard second, Cape Town last. Nobody from the camp needs to meet the driver. Still open: what happens to uncollected containers.</p></QBox>
      {p === "operations" ? <Banner title="The event is still on" icon="info">Use &quot;Event over…&quot; above once it ends, so delivered containers wait for collection.</Banner> : null}
      {p === "closed" ? <Banner tone="success" title={`${state.edition.year} is closed`} icon="lock">Everything here is read-only now.</Banner> : null}
      <div className="cols">
        <Card>
          <div className="cx-spread">
            <h3>Packed and ready for a run ({packedWaiting.length})</h3>
            <Btn disabled={!packedWaiting.length || p !== "post_event"} onClick={() => { dispatch({ type: "CREATE_COLLECTION_RUN" }); toast("Collection run created. Leads emailed (N23)."); }}>+ Create collection run</Btn>
          </div>
          {ORDER.map((dest) => {
            const rows = lines.filter(({ line }) => line.postStorage === dest);
            if (!rows.length) return null;
            return (
              <div key={dest} className="cx-stack">
                <h3>Going to {STORAGE_NAMES[dest]} ({rows.length})</h3>
                <Table head={["Camp", "Code", "ERF", "Stage", "Packed"]} rows={rows.map(({ line, c, camp }) => [
                  camp.name, <Code key="c" code={line.code} />, camp.erf ?? "–",
                  <Chip key="s" tone={STAGE_TONE[line.stage!]}>{STAGE_COORD[line.stage!]}</Chip>,
                  c.packed ? `✓ ${c.packed.at.split(", ")[1] ?? c.packed.at}` : line.stage === "awaiting_collection" ? "Not yet" : "",
                ])} />
              </div>
            );
          })}
        </Card>
        <div className="cx-stack">
          <Card>
            <h3>Collection runs</h3>
            {state.runs.filter((r) => r.kind === "collection").length ? (
              <Table head={["Run", "When", "Containers", ""]} rows={state.runs.filter((r) => r.kind === "collection").map((r) => [
                r.label, `${r.date}, ${r.window}`, r.codes.join(", "), <TextLink key="m" href={`/coordinator/manifest?run=${r.id}`}>Manifest</TextLink>,
              ])} />
            ) : <p className="cx-hint">None yet. Create one once containers are marked packed.</p>}
          </Card>
          <Card style={notPacked.length ? { borderColor: "var(--warning)" } : undefined}>
            <h3>Not marked packed ({notPacked.length})</h3>
            {notPacked.length ? notPacked.map(({ line, camp }) => (
              <p key={line.code}><Code code={line.code} /> {camp.name} · <TextLink onClick={() => { dispatch({ type: "SEND_MESSAGE", campIds: [camp.id], subject: `Please mark ${line.code} packed`, body: "Lock it, take photos all round and one of the open doors, then mark it packed in the app so we can collect it." }); toast(`Reminder emailed to ${getCamp(state, camp.id)?.name}.`); }}>Remind the camp</TextLink></p>
            )) : <p className="cx-hint">Nothing waiting on a camp.</p>}
          </Card>
        </div>
      </div>
    </Console>
  );
}
