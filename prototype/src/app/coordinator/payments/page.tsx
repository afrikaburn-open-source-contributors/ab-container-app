"use client";

import { useState } from "react";
import { MessageDialog, PayChip, RecordPaymentDialog, downloadCsv } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Btn, Card, Empty, Q, Select, Stat, Table, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { getCamp, isPaid, paidNet, payable, paymentStatus } from "@/lib/model.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function Payments() {
  const { state } = useStore();
  const msgParam = useParam("message");
  const [filter, setFilter] = useState("all");
  const [paying, setPaying] = useState<string | null>(null);
  const [messaging, setMessaging] = useState<"filter" | "one" | null>(msgParam === "all" ? "filter" : null);
  const [one, setOne] = useState<string | null>(null);

  const reqs = state.requests.filter((r) => r.lines.some((l) => l.slotState !== "cancelled"));
  const shown = reqs.filter((r) => filter === "all" || (filter === "unpaid" ? !isPaid(r) : paymentStatus(r) === filter));
  const total = reqs.reduce((a, r) => a + payable(r), 0);
  const received = reqs.reduce((a, r) => a + paidNet(r), 0);
  const allCamps = [...new Set(reqs.map((r) => r.campId))];
  const filterCamps = [...new Set(shown.map((r) => r.campId))];

  let dialog = null;
  if (paying) dialog = <RecordPaymentDialog refId={paying} onClose={() => setPaying(null)} />;
  else if (messaging === "one" && one) dialog = <MessageDialog campIds={[one]} title={`Message ${getCamp(state, one)?.name}`} onClose={() => setMessaging(null)} />;
  else if (messaging === "filter") dialog = <MessageDialog campIds={filterCamps} allIds={allCamps} filterLabel={filter === "all" ? undefined : filter} title={filter === "unpaid" ? "Message unpaid camps" : "Message camps"} onClose={() => setMessaging(null)} />;

  return (
    <Console tab="Payments" dialog={dialog}>
      <div className="cx-tally">
        <Stat v={rand(total)} k="total due on requests" />
        <Stat v={rand(received)} k="received, less refunds" />
        <Stat v={rand(total - received)} k="outstanding" tone={total > received ? "warn" : ""} />
        <Stat v={reqs.filter((r) => !isPaid(r)).length} k="requests not fully paid" />
      </div>
      <Card>
        <div className="cx-spread">
          <div className="cx-row" style={{ alignItems: "end" }}>
            <Select label="Show" value={filter} onChange={setFilter} options={[{ value: "all", label: "All requests" }, { value: "unpaid", label: "Unpaid or part paid" }, { value: "paid", label: "Paid" }, { value: "part_refunded", label: "Part refunded" }, { value: "refunded", label: "Refunded" }]} />
            <Q code="Q1" text="mode" /><Q code="Q3" text="refunds" /><Q code="Q14" text="2026 balances" />
          </div>
          <div className="cx-row">
            <Btn variant="secondary" onClick={() => setMessaging("filter")}>{filter === "unpaid" ? "Message unpaid camps" : "Message these camps"}</Btn>
            <Btn variant="ghost" onClick={() => downloadCsv("payments.csv", [["Camp", "Reference", "Containers", "Total", "Paid", "Balance", "Status"], ...shown.map((r) => [getCamp(state, r.campId)?.name ?? "", r.ref, r.lines.length, payable(r) / 100, paidNet(r) / 100, (payable(r) - paidNet(r)) / 100, paymentStatus(r)])])}>Export for finance</Btn>
          </div>
        </div>
        {shown.length ? (
          <Table head={["Camp", "Reference", "Containers", "Total", "Paid", "Balance", "Status", ""]} rows={shown.map((r) => [
            getCamp(state, r.campId)?.name, r.ref, r.lines.filter((l) => l.slotState !== "cancelled").length, rand(payable(r)), rand(paidNet(r)), rand(Math.max(0, payable(r) - paidNet(r))),
            <PayChip key="p" req={r} />,
            <span key="a" className="cx-row" style={{ whiteSpace: "nowrap" }}>
              <TextLink onClick={() => setPaying(r.ref)}>Record payment or refund</TextLink>
              <TextLink onClick={() => { setOne(r.campId); setMessaging("one"); }}>Message</TextLink>
            </span>,
          ])} />
        ) : <Empty>{reqs.length ? "No requests match." : "No requests yet. Pick the \"Requests open\" moment in the demo bar."}</Empty>}
        <p className="cx-hint">{state.edition.paymentMode === "gateway" ? "Card payments in the app record themselves, with the card fee on top." : "Tracked mode: camps pay AfrikaBurn NPC by EFT with their reference, and you record it here."} Every payment and refund is logged and the lead gets a receipt (N8).</p>
      </Card>
    </Console>
  );
}
