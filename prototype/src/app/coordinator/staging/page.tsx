"use client";

import { Console } from "@/components/frames.tsx";
import { Card, Chip, Code, Empty, QBox, Table, TextLink } from "@/components/ui.tsx";
import { STORAGE_NAMES, shortStamp } from "@/lib/format.ts";
import { STAGE_COORD, STAGE_TONE, allLines, getSlot, slotShort } from "@/lib/model.ts";
import { DAYS } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";
import type { StorageId } from "@/lib/types.ts";

/** Off-site containers must be at Quagga two days before their slot (the staging buffer). */
const BEFORE = ["Sat 24 Apr", "Sun 25 Apr", ...DAYS];
const atQuaggaBy = (day: string) => BEFORE[Math.max(0, DAYS.indexOf(day))];

export default function Staging() {
  const { state } = useStore();
  if (state.phase !== "operations" && state.phase !== "post_event" && state.phase !== "closed") {
    return (
      <Console tab="Staging">
        <QBox code="S1"><p>This whole leg is a proposal. 2026 didn&apos;t track it: an admin marked containers as at Quagga by hand the day before build week.</p></QBox>
        <Empty>Staging runs are built when operations start. Pick the &quot;Build week&quot; moment in the demo bar.</Empty>
      </Console>
    );
  }
  const offsite = allLines(state).filter(({ line, c }) => line.slotState === "confirmed" && (c.storage !== "quagga" || line.stage === "at_origin" || line.stage === "to_quagga"));
  const yards = [...new Set(offsite.map((x) => x.c.storage))] as StorageId[];
  const stagingRuns = state.runs.filter((r) => r.kind === "staging");
  const onRun = new Set(stagingRuns.flatMap((r) => r.codes));
  const atRisk = offsite.filter(({ line }) => !onRun.has(line.code) && (line.stage === "at_origin" || line.stage === "to_quagga"));
  const sync = (at?: string) => at ? shortStamp(at, state.clock.day) : "not yet";

  return (
    <Console tab="Staging">
      <QBox code="S1"><p>This whole leg is a proposal. 2026 didn&apos;t track it: an admin marked containers as at Quagga by hand the day before build week.</p></QBox>
      <div className="cols">
        <div className="cx-stack">
          {yards.map((y) => {
            const rows = offsite.filter((x) => x.c.storage === y);
            return (
              <Card key={y}>
                <h3>{STORAGE_NAMES[y]} ({rows.length} {rows.length === 1 ? "container" : "containers"})</h3>
                <Table head={["Camp", "Code", "Size", "Slot", "At Quagga by", "Stage", "Run"]} rows={rows.map(({ line, c, camp }) => {
                  const slot = getSlot(state, line.slotId);
                  const run = stagingRuns.find((r) => r.codes.includes(line.code));
                  return [camp.name, <Code key="c" code={line.code} />, `${c.size} m`, slotShort(slot), slot ? atQuaggaBy(slot.day) : "–",
                    line.stage ? <Chip key="s" tone={STAGE_TONE[line.stage]}>{STAGE_COORD[line.stage]}</Chip> : "–",
                    run ? <TextLink key="r" href={`/coordinator/manifest?run=${run.id}`}>{run.date}</TextLink> : "None"];
                })} />
              </Card>
            );
          })}
          {!yards.length ? <Empty>No off-site containers this year.</Empty> : null}
          <Card>
            <h3>Staging runs</h3>
            <Table head={["Run", "Date", "Driver", "Containers", "Driver last synced", ""]} rows={stagingRuns.map((r) => [
              r.label, `${r.date}, ${r.window}`, state.drivers.find((d) => d.id === r.driverId)?.name ?? r.driverId, r.codes.join(", "), sync(r.lastSync),
              <TextLink key="m" href={`/coordinator/manifest?run=${r.id}`}>Manifest</TextLink>,
            ])} />
          </Card>
        </div>
        <Card style={atRisk.length ? { borderColor: "var(--danger)" } : undefined}>
          <h3>At risk ({atRisk.length})</h3>
          {atRisk.length ? atRisk.map(({ line }) => <p key={line.code}><Code code={line.code} /> must be at Quagga by {atQuaggaBy(getSlot(state, line.slotId)?.day ?? DAYS[0])} and has no staging run.</p>)
            : <p className="cx-hint">Every off-site container is on a staging run or already at Quagga.</p>}
        </Card>
      </div>
    </Console>
  );
}
