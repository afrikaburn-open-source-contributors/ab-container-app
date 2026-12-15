"use client";

import { Btn, Empty } from "@/components/ui.tsx";
import { STORAGE_NAMES, STORAGE_SHORT, hhmm } from "@/lib/format.ts";
import { getCamp, priorityWeight, requestFor } from "@/lib/model.ts";
import { useParam, useStore } from "@/lib/store.tsx";

/* One printed sheet per run: A4, no app around it. A delivery can be completed from the sheet alone. */
export default function Manifest() {
  const { state } = useStore();
  const id = useParam("run");
  const run = state.runs.find((r) => r.id === id) ?? state.runs.find((r) => r.kind === "delivery");
  if (!run) return <div className="paper-col"><Empty>No runs yet. They&apos;re built when operations start.</Empty></div>;
  const driver = state.drivers.find((d) => d.id === run.driverId);
  const title = run.kind === "staging" ? "STAGING MANIFEST" : run.kind === "collection" ? "COLLECTION MANIFEST" : "DELIVERY MANIFEST";
  return (
    <div className="paper-col">
      <div className="cx-noprint cx-row" style={{ marginBottom: 12 }}>
        <Btn variant="secondary" href="/coordinator/build-week">← Back</Btn>
        <Btn onClick={() => window.print()}>Print</Btn>
        <span className="cx-hint">Ready marks are as at printing. If the phone fails, the driver gets a signature here and hands the sheet to the coordinator.</span>
      </div>
      <div className="paper">
        <div className="cx-spread" style={{ marginBottom: 12 }}>
          <div>
            <b style={{ fontSize: 20 }}>{run.label.split(" · ").at(-1)?.toUpperCase()} · {title}</b>
            <div>{run.date} {state.edition.year} · {run.window} · Driver: {driver?.name ?? run.driverId} · {driver?.phone}</div>
          </div>
          <div>Printed {hhmm(state.clock.minutes)}</div>
        </div>
        <table className="cx-manifest">
          <thead>
            <tr><th>#</th><th>Camp</th><th>Code</th><th>Size</th><th>{run.kind === "staging" ? "From" : "ERF / position"}</th><th>{run.kind === "collection" ? "Back to" : "Collection person"}</th><th>Pri</th><th>Ready</th><th>Notes</th><th>{run.kind === "collection" ? "Received at storage by" : "Received by / signature"}</th></tr>
          </thead>
          <tbody>
            {run.codes.map((code, i) => {
              const found = requestFor(state, code);
              if (!found) return null;
              const { req, line } = found;
              const camp = getCamp(state, req.campId);
              const c = state.containers.find((x) => x.code === code)!;
              const ready = state.ready[req.campId];
              return (
                <tr key={code}>
                  <td>{i + 1}</td>
                  <td>{camp?.name}</td>
                  <td><b>{code}</b></td>
                  <td>{c.size} m</td>
                  <td>{run.kind === "staging" ? STORAGE_NAMES[c.storage] : `${camp?.erf ?? "–"} · ${camp?.mapPos ?? ""}`}</td>
                  <td>{run.kind === "collection" ? STORAGE_SHORT[line.postStorage] : <>{req.cp.name}<br />{req.cp.phone}</>}</td>
                  <td>{priorityWeight(line.priority)}</td>
                  <td>{run.kind === "delivery" ? (ready ? "✓" : "✗") : "–"}</td>
                  <td>{run.kind === "delivery" && c.storage !== "quagga" ? "Off-site" : ""}{run.kind === "collection" && c.packed ? "Packed, locked" : ""}</td>
                  <td className="sign" />
                </tr>
              );
            })}
          </tbody>
        </table>
        <p style={{ marginTop: 12, fontSize: 12 }}>Ready as at printing. If the phone fails, get a signature here and give this sheet to the coordinator.</p>
      </div>
    </div>
  );
}
