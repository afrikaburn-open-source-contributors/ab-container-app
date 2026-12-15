"use client";

/* Shared parts of the coordinator's console. */

import { useState, type ReactNode } from "react";
import { Btn as B, Chip, Code, Dialog, Field, KV, Q as QTag, Radio, RadioGroup, Select, Tag } from "@/components/ui.tsx";
import { STORAGE_SHORT, rand } from "@/lib/format.ts";
import { PAYMENT_LABEL, getCamp, getRequest, getSlot, isPaid, paidNet, payable, paymentStatus, slotShort } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";
import type { Container, Line, PaymentStatus, State, TransportRequest } from "@/lib/types.ts";

export const PAY_TONE: Record<PaymentStatus, string> = {
  unpaid: "warning",
  part_paid: "warning",
  paid: "success",
  part_refunded: "info",
  refunded: "outline",
};

export function PayChip({ req }: { req: TransportRequest }) {
  const st = paymentStatus(req);
  return <Chip tone={PAY_TONE[st]}>{PAYMENT_LABEL[st]}</Chip>;
}

export const sizeLabel = (c: Container) => `${c.size} m`;

export function routeLabel(c: Container, line: Line): string {
  return `${STORAGE_SHORT[c.storage]} → ${STORAGE_SHORT[line.postStorage]}`;
}

export function prefLabel(s: State, req: TransportRequest, line: Line): string {
  if (req.anySlot || !line.preferredSlotId) return "Any";
  return slotShort(getSlot(s, line.preferredSlotId));
}

/** A small card for the assignment and day boards. */
export function BoardCard({ code, camp, sub, cls, tags, onClick, selected, children }: {
  code: string; camp: string; sub: ReactNode; cls?: string; tags?: ReactNode; onClick?: () => void; selected?: boolean; children?: ReactNode;
}) {
  const body = (
    <>
      <div className="top"><b><Code code={code} /></b><span>{sub}</span></div>
      <div>{camp}</div>
      {tags ? <div className="tags">{tags}</div> : null}
      {children}
    </>
  );
  if (!onClick) return <div className={`cx-bcard ${cls ?? ""}`}>{body}</div>;
  return (
    <button type="button" className={`cx-bcard bcard-btn ${cls ?? ""}${selected ? " picked" : ""}`} onClick={onClick} aria-pressed={selected}>
      {body}
    </button>
  );
}

export function lineTags(req: TransportRequest, line: Line, c: Container): ReactNode {
  return (
    <>
      {!isPaid(req) ? <Tag tone="warning">Unpaid</Tag> : null}
      {c.storage !== "quagga" ? <Tag>Off-site</Tag> : null}
      {line.flag ? <Tag tone="danger">Flagged</Tag> : null}
      {line.held ? <Tag tone="info">Held</Tag> : null}
      {line.pinned ? <Tag>Pinned</Tag> : null}
      {req.anySlot ? <Tag>Any slot</Tag> : null}
    </>
  );
}

/** The four setup tabs. */
export const SETUP_TABS: [string, string][] = [
  ["prices", "Prices"],
  ["slots", "Slots and convoys"],
  ["drivers", "Drivers"],
  ["rules", "Rules"],
];

/** Download a CSV built in the browser. Nothing leaves the device. */
export function downloadCsv(name: string, rows: (string | number)[][]): void {
  const text = rows.map((r) => r.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\n");
  const url = URL.createObjectURL(new Blob([text], { type: "text/csv" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

/* ---------- dialogs used on more than one screen ---------- */


export function RecordPaymentDialog({ refId, onClose }: { refId: string; onClose: () => void }) {
  const { state, dispatch, toast } = useStore();
  const req = getRequest(state, refId);
  const due = req ? Math.max(0, payable(req) - paidNet(req)) : 0;
  const [kind, setKind] = useState<"payment" | "refund">("payment");
  const [amount, setAmount] = useState(String(due / 100));
  const [method, setMethod] = useState("EFT");
  const [reference, setReference] = useState(refId);
  const [date, setDate] = useState(state.clock.day);
  if (!req) return null;
  const cents = Math.round(Number(amount.replace(/[^\d.]/g, "")) * 100);
  return (
    <Dialog
      title={`Record a ${kind} for ${req.ref}`}
      onClose={onClose}
      actions={<>
        <B variant="ghost" onClick={onClose}>Cancel</B>
        <B disabled={!cents || cents <= 0} onClick={() => {
          dispatch({ type: "RECORD_PAYMENT", ref: req.ref, kind, amount: cents, method, reference, date });
          toast(`${kind === "payment" ? "Payment" : "Refund"} recorded. ${kind === "payment" ? "Receipt" : "Notice"} emailed to the lead (N8).`);
          onClose();
        }}>Record {kind}</B>
      </>}
    >
      <p><QTag code="Q1" text="payment" /> {state.edition.paymentMode === "gateway" ? "Card payments in the app record themselves. Use this for EFT, cash and refunds." : "Tracked mode: AB collects by EFT and you record each payment here."}</p>
      <KV rows={[["Camp", getCamp(state, req.campId)?.name], ["Total", rand(payable(req))], ["Paid so far", rand(paidNet(req))], ["Balance", rand(due)]]} />
      <div className="cx-row" role="radiogroup" aria-label="Payment or refund">
        <Radio label="Payment" selected={kind === "payment"} onToggle={() => setKind("payment")} />
        <Radio label="Refund" tag={<QTag code="Q3" />} selected={kind === "refund"} onToggle={() => setKind("refund")} />
      </div>
      <div className="grid2">
        <Field label="Amount (R)" value={amount} onChange={setAmount} inputMode="decimal" />
        <Field label="Date" value={date} onChange={setDate} />
        <Select label="Method" value={method} onChange={setMethod} options={["EFT", "Cash", "Card (in the app)", "SnapScan"].map((m) => ({ value: m, label: m }))} />
        <Field label="Bank reference" value={reference} onChange={setReference} />
      </div>
    </Dialog>
  );
}

export function MessageDialog({ campIds, title, onClose, filterLabel, allIds }: {
  campIds: string[]; title: string; onClose: () => void; filterLabel?: string; allIds?: string[];
}) {
  const { state, dispatch, toast } = useStore();
  const [scope, setScope] = useState<"filter" | "all">("filter");
  const ids = scope === "all" && allIds ? allIds : campIds;
  const [subject, setSubject] = useState(filterLabel === "unpaid" ? "Container transport: payment due" : "Container transport");
  const [body, setBody] = useState(filterLabel === "unpaid" ? "Hi, our records show your container transport isn't paid yet. Containers are only delivered once they're paid." : "Hi, ");
  const n = ids.length;
  return (
    <Dialog
      title={title}
      onClose={onClose}
      actions={<>
        <B variant="secondary" onClick={onClose}>Cancel</B>
        <B disabled={!n || !subject.trim()} onClick={() => { dispatch({ type: "SEND_MESSAGE", campIds: ids, subject, body }); toast(`Emailed ${n} ${n === 1 ? "camp" : "camps"}. Logged against each camp.`); onClose(); }}>
          Send to {n} {n === 1 ? "camp" : "camps"}
        </B>
      </>}
    >
      {allIds ? (
        <RadioGroup label="Who gets it">
          <Radio label={`Everyone matching the filter${filterLabel ? `: ${filterLabel}` : ""}`} sub={`${campIds.length} camps`} selected={scope === "filter"} onToggle={() => setScope("filter")} />
          <Radio label="All camps with requests" sub={`${allIds.length} camps`} selected={scope === "all"} onToggle={() => setScope("all")} />
        </RadioGroup>
      ) : null}
      <p className="cx-hint">To: leads and alternate contacts of {ids.map((id) => getCamp(state, id)?.name).join(", ") || "nobody"}. Email only in V1 (N22).</p>
      <Field label="Subject" value={subject} onChange={setSubject} />
      <Field label="Message" value={body} onChange={setBody} multiline />
    </Dialog>
  );
}
