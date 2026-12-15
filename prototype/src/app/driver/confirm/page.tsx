"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { Btn, Code, Empty, Field, Lite, Photo, Q } from "@/components/ui.tsx";
import { getCamp, requestFor } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function ConfirmDelivery() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const run = state.runs.find((r) => r.id === useParam("run"));
  const code = useParam("code");
  const found = requestFor(state, code);
  const [photo, setPhoto] = useState(false);
  const [condition, setCondition] = useState(false);
  const [signed, setSigned] = useState(false);
  const [by, setBy] = useState(found?.req.cp.name ?? "");
  if (!run || !found) return <SiteApp device="driver" title="Confirm delivery" back="/driver"><Empty>That stop isn&apos;t in this moment of the demo.</Empty></SiteApp>;
  const camp = getCamp(state, found.req.campId)!;
  const next = run.codes[run.codes.indexOf(code) + 1];
  return (
    <SiteApp device="driver" title="Confirm delivery" back={`/driver/stop?run=${run.id}&code=${code}`}>
      <div className="cx-spread"><Code code={code} /><b>ERF {camp.erf}</b></div>
      <div className="cx-photos">
        <Photo label="Photo at drop-off" has={photo} onToggle={() => setPhoto(!photo)} />
        <Photo label="Condition (optional)" has={condition} onToggle={() => setCondition(!condition)} />
      </div>
      <Lite>Photos are shrunk on the phone to about 200 KB each and wait here until you pass the gate wifi.</Lite>
      <button type="button" className="cx-sig photo-btn" onClick={() => setSigned(!signed)} aria-pressed={signed}>
        {signed ? <span style={{ fontFamily: "cursive", fontSize: 32, color: "var(--ink)" }}>{by || "Signed"}</span> : "Sign here: whoever receives it (tap to sign)"}
      </button>
      <Field label="Signed by (optional)" value={by} onChange={setBy} />
      <p className="cx-hint">Photo or signature: at least one is needed. GPS captured ✓ <Q code="P" text="condition photos" /></p>
      <Btn block big disabled={!photo && !signed} onClick={() => {
        dispatch({ type: "DRIVER_STAGE", runId: run.id, code, stage: "delivered", proof: { photo, signature: signed, signedBy: signed ? by : "" } });
        toast(state.devices.driver.online ? "Delivered: sent." : "Delivered: saved. It sends when you pass the gate.");
        go(next ? `/driver/stop?run=${run.id}&code=${next}` : `/driver/run?id=${run.id}`);
      }}>Confirm delivered</Btn>
      <p className="cx-hint">It sends when you pass the gate.{next ? ` Next: stop ${run.codes.indexOf(code) + 2}, ${next}.` : ""}</p>
    </SiteApp>
  );
}
