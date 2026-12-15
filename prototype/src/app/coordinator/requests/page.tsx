"use client";

import { useState } from "react";
import { MessageDialog, PayChip, RecordPaymentDialog, downloadCsv, prefLabel, routeLabel } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Cap, Card, Choice, Code, Dialog, Empty, Field, Q, Radio, RadioGroup, Select, Stat, Table, Tag, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { allLines, demandUnits, isPaid, paidNet, priorityWeight } from "@/lib/model.ts";
import { DAYS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";

const FLAG_REASONS = ["Missing or unclear photos", "Contents list too vague", "Code looks wrong", "Other"];

export default function Requests() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const [q, setQ] = useState("");
  const [pay, setPay] = useState("all");
  const [slot, setSlot] = useState("all");
  const [flaggedOnly, setFlaggedOnly] = useState(false);
  const [day, setDay] = useState(DAYS[1]);
  const [flagging, setFlagging] = useState<string | null>(null);
  const [reason, setReason] = useState(FLAG_REASONS[0]);
  const [note, setNote] = useState("");
  const [paying, setPaying] = useState<string | null>(null);
  const [messaging, setMessaging] = useState<string[] | null>(null);
  const [closing, setClosing] = useState(false);

  const lines = allLines(state);
  const camps = new Set(lines.map((x) => x.camp.id));
  const reqs = [...new Set(lines.map((x) => x.req))];
  const paidLines = lines.filter((x) => isPaid(x.req));
  const received = reqs.reduce((a, r) => a + paidNet(r), 0);
  const flagged = lines.filter((x) => x.line.flag);

  const shown = lines.filter(({ req, line, camp }) =>
    (!q || `${camp.name} ${line.code}`.toLowerCase().includes(q.toLowerCase())) &&
    (pay === "all" || (pay === "paid") === isPaid(req)) &&
    (slot === "all" || (slot === "any" ? req.anySlot || !line.preferredSlotId : line.preferredSlotId === slot)) &&
    (!flaggedOnly || !!line.flag));

  const vague = (t: string) => !t.trim() ? "✗" : t.trim().length < 12 ? "⚠ vague" : "✓";

  const closeAction = state.phase === "requests_open" ? <Btn variant="secondary" onClick={() => setClosing(true)}>Close requests…</Btn> : undefined;

  const flagLine = flagging ? lines.find((x) => x.line.code === flagging) : undefined;
  let dialog = null;
  if (flagLine) {
    const done = (notify: boolean) => {
      dispatch({ type: "FLAG_LINE", code: flagLine.line.code, reason, note, notify });
      toast(notify ? "Flagged. The camp was emailed (N9)." : "Flagged internally. The camp doesn't see it.");
      setFlagging(null); setNote("");
    };
    dialog = (
      <Dialog title={`Flag ${flagLine.line.code} (${flagLine.camp.name})`} onClose={() => setFlagging(null)}
        actions={<><Btn variant="ghost" onClick={() => setFlagging(null)}>Cancel</Btn><Btn variant="secondary" onClick={() => done(false)}>Flag internally</Btn><Btn onClick={() => done(true)}>Flag and notify camp</Btn></>}>
        <RadioGroup label="Reason">{FLAG_REASONS.map((r) => <Radio key={r} label={r} selected={reason === r} onToggle={() => setReason(r)} />)}</RadioGroup>
        <Field label="Note" value={note} onChange={setNote} placeholder="The side photo doesn't show the code" />
      </Dialog>
    );
  } else if (paying) {
    dialog = <RecordPaymentDialog refId={paying} onClose={() => setPaying(null)} />;
  } else if (messaging) {
    dialog = <MessageDialog campIds={messaging} title="Message camp" onClose={() => setMessaging(null)} />;
  } else if (closing) {
    const unpaid = lines.filter((x) => !isPaid(x.req)).length;
    dialog = (
      <Dialog title="Close requests?" onClose={() => setClosing(false)}
        actions={<><Btn variant="secondary" onClick={() => setClosing(false)}>Cancel</Btn><Btn onClick={() => { dispatch({ type: "CLOSE_REQUESTS" }); setClosing(false); toast("Requests closed. On to assignment."); go("/coordinator/assignment"); }}>Close requests</Btn></>}>
        <p>{lines.length} containers from {camps.size} camps are in. <b>{unpaid} unpaid</b> and <b>{flagged.length} flagged</b>. Unpaid lines still go into assignment.</p>
        <p>Camps will see &quot;Requests closed {state.edition.deadline}&quot;. You can still add late requests on a camp&apos;s behalf.</p>
      </Dialog>
    );
  }

  if (state.phase === "setup") {
    return <Console tab="Requests"><Empty>Requests aren&apos;t open yet. <TextLink href="/coordinator/setup">Finish setup and open requests</TextLink>.</Empty></Console>;
  }

  const daySlots = state.slots.filter((s) => s.day === day);
  const over = state.slots.filter((s) => demandUnits(state, s.id) > s.capacity);

  return (
    <Console tab="Requests" action={closeAction} dialog={dialog}>
      {state.phase !== "requests_open" ? <Banner title={`Requests closed ${state.edition.deadline}`} icon="lock">You can still flag lines and record payments. Slots are on the Assignment page.</Banner> : null}
      <div className="cx-tally">
        <Stat v={lines.length} k={`containers requested, from ${camps.size} camps`} />
        <Stat v={paidLines.length} k={`paid · ${rand(received)} received`} />
        <Stat v={lines.length - paidLines.length} k="unpaid, not delivered until paid" tone="warn" />
        <Stat v={state.edition.deadline} k="deadline" />
      </div>
      <Card>
        <div className="cx-spread">
          <div className="filters">
            <Field label="Search" value={q} onChange={setQ} placeholder="Camp or code" />
            <Select label="Payment" value={pay} onChange={setPay} options={[{ value: "all", label: "All" }, { value: "unpaid", label: "Unpaid" }, { value: "paid", label: "Paid" }]} />
            <Select label="Preferred slot" value={slot} onChange={setSlot} options={[{ value: "all", label: "All" }, { value: "any", label: "Any slot" }, ...state.slots.filter((s) => demandUnits(state, s.id) > 0).map((s) => ({ value: s.id, label: `${s.day.split(" ")[0]} ${s.start}` }))]} />
            <Choice label="Flagged only" selected={flaggedOnly} onToggle={() => setFlaggedOnly(!flaggedOnly)} />
          </div>
          <Btn variant="ghost" onClick={() => downloadCsv("requests.csv", [["Camp", "Code", "Size", "Route", "Preferred", "Priority", "Paid"], ...shown.map(({ req, line, c, camp }) => [camp.name, line.code, `${c.size} m`, routeLabel(c, line), prefLabel(state, req, line), priorityWeight(line.priority), isPaid(req) ? "yes" : "no"])])}>Export CSV</Btn>
        </div>
        {shown.length ? (
          <Table
            head={["Camp", "Code", "Size", "Storage → after", "Preferred", "Priority", "Payment", "Photos", <span key="c">Contents <Q code="Q12" /></span>, "Submitted", "Flags", ""]}
            rows={shown.map(({ req, line, c, camp }) => ({
              key: line.code,
              className: line.flag ? "tbl-flagged" : undefined,
              cells: [
                camp.name, <Code key="c" code={line.code} />, `${c.size} m`, routeLabel(c, line), prefLabel(state, req, line),
                <span key="p" title={line.priority}>{priorityWeight(line.priority)}</span>,
                <PayChip key="pay" req={req} />,
                REQUIRED_PHOTOS.every((p) => c.photos[p]) ? "✓" : "✗",
                vague(line.contents),
                req.submittedAt.split(",")[0],
                line.flag ? <Tag key="f" tone="danger">{line.flag.reason.split(" ").slice(0, 2).join(" ")}</Tag> : "",
                <span key="a" className="cx-row" style={{ whiteSpace: "nowrap" }}>
                  {line.flag
                    ? <TextLink onClick={() => { dispatch({ type: "CLEAR_FLAG", code: line.code }); toast("Flag cleared."); }}>Clear flag</TextLink>
                    : <TextLink onClick={() => { setReason(REQUIRED_PHOTOS.every((p) => c.photos[p]) ? FLAG_REASONS[1] : FLAG_REASONS[0]); setFlagging(line.code); }}>Flag</TextLink>}
                  {!isPaid(req) ? <TextLink onClick={() => setPaying(req.ref)}>Record payment</TextLink> : null}
                  <TextLink onClick={() => setMessaging([camp.id])}>Message</TextLink>
                </span>,
              ],
            }))}
          />
        ) : <Empty>No lines match these filters.</Empty>}
        <p className="cx-hint"><Q code="P" /> Late requests can be added on a camp&apos;s behalf after the deadline. This demo leaves that out.</p>
      </Card>
      <Card>
        <div className="cx-spread">
          <h3>Demand · {day}</h3>
          <div className="cx-row">
            {DAYS.map((d) => <Btn key={d} variant={d === day ? undefined : "secondary"} onClick={() => setDay(d)}>{d.split(" ")[0]}</Btn>)}
            <Q code="P" text="thresholds" />
          </div>
        </div>
        {over.length ? over.map((s) => (
          <Banner key={s.id} tone="danger" title={`Oversubscribed: ${s.day.split(" ")[0]} ${s.start}`} icon="alert">{demandUnits(state, s.id)} units requested, {s.capacity} available. Auto-assign will move some to the nearest slot with room.</Banner>
        )) : null}
        <div className="grid5" style={{ gridTemplateColumns: `repeat(${Math.min(7, daySlots.length)}, minmax(0,1fr))` }}>
          {daySlots.map((s) => <Cap key={s.id} used={demandUnits(state, s.id)} total={s.capacity} label={s.start} />)}
        </div>
        <p className="cx-hint">Units asked for by preference. Requests for &quot;any slot&quot; aren&apos;t counted here. Green is under 80%, amber 80 to 100%, red over.</p>
      </Card>
    </Console>
  );
}
