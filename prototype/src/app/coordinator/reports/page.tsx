"use client";

import { downloadCsv } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Stat, Table } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { allLines, demandUnits, paidNet } from "@/lib/model.ts";
import { DAYS, SLOT_TIMES, slotId } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";

export default function Reports() {
  const { state } = useStore();
  const lines = allLines(state);
  const camps = new Set(lines.map((x) => x.camp.id));
  const placed = lines.filter((x) => x.line.slotId);
  const gotPreferred = placed.filter((x) => !x.line.moved).length;
  const delivered = lines.filter((x) => x.line.stage && ["delivered", "awaiting_collection", "to_storage", "returned"].includes(x.line.stage));
  const reqs = [...new Set(lines.map((x) => x.req))];
  const money = reqs.reduce((a, r) => a + paidNet(r), 0);
  const changes = state.requests.filter((r) => r.change).length;
  const pct = (n: number, of: number) => (of ? `${Math.round((n / of) * 100)}%` : "–");
  const level = (used: number, cap: number) => (used / cap > 1 ? 2 : used / cap >= 0.8 ? 1 : 0);
  const busyDays = DAYS.filter((d) => SLOT_TIMES.some(([t]) => demandUnits(state, slotId(d, t)) > 0));

  return (
    <Console tab="Reports">
      <Banner title="Built from the sample year" icon="info">With only a few camps in the demo, the numbers are small. The 2026 column is from the Base44 export in the spec.</Banner>
      <div className="cx-tally">
        <Stat v={lines.length} k={`containers · ${camps.size} camps`} />
        <Stat v={pct(gotPreferred, placed.length)} k="got preferred slot" />
        <Stat v={pct(delivered.length, lines.length)} k="delivered" />
        <Stat v={state.issues.length} k="issues" />
      </div>
      <div className="cols">
        <Card>
          <h3>Units requested per slot vs capacity</h3>
          {busyDays.length ? (
            <div className="heat">
              <div className="lbl" />
              {SLOT_TIMES.map(([t]) => <div key={t} className="lbl" style={{ textAlign: "center" }}>{t}</div>)}
              {busyDays.map((d) => (
                <div key={d} style={{ display: "contents" }}>
                  <div className="lbl">{d.split(" ")[0]}</div>
                  {SLOT_TIMES.map(([t]) => {
                    const slot = state.slots.find((s) => s.id === slotId(d, t))!;
                    const used = demandUnits(state, slot.id);
                    const v = level(used, slot.capacity);
                    return <div key={t} className={`h${v}`} title={`${used} of ${slot.capacity} units`}>{used}/{slot.capacity}</div>;
                  })}
                </div>
              ))}
            </div>
          ) : <p className="cx-hint">No requests yet.</p>}
        </Card>
        <Card>
          <h3>Year on year</h3>
          <Table head={["", "2026", String(state.edition.year)]} rows={[
            ["Containers", "32", String(lines.length)],
            ["Camps", "22", String(camps.size)],
            ["Change requests", "–", String(changes)],
            ["Money recorded", "R 214k", rand(money)],
          ]} />
          <Btn variant="ghost" onClick={() => downloadCsv("report.csv", [["Measure", "2026", String(state.edition.year)], ["Containers", 32, lines.length], ["Camps", 22, camps.size], ["Change requests", "", changes], ["Money recorded (R)", 214000, money / 100]])}>Export CSV</Btn>
        </Card>
      </div>
    </Console>
  );
}
