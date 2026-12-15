"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Empty, Field, Q, Radio, RadioGroup } from "@/components/ui.tsx";
import { getContainer } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

const REASONS = ["Sold or given to another camp", "Retired or scrapped", "Something else"];

export default function NotOurs() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const code = useParam("code");
  const c = getContainer(state, code);
  const [reason, setReason] = useState(REASONS[0]);
  const [detail, setDetail] = useState("");
  if (!c) return <PhoneApp title="Not ours" back="/camp"><Empty>That container isn&apos;t in this demo any more.</Empty></PhoneApp>;
  return (
    <PhoneApp title={c.code} back={`/camp/container?code=${c.code}`}>
      <div><Q code="P" /></div>
      <h2>Tell AB about {c.code}</h2>
      <RadioGroup label="What happened">
      {REASONS.map((r) => (
        <div key={r} className="cx-stack">
          <Radio label={r} selected={reason === r} onToggle={() => setReason(r)} />
          {reason === r && r !== REASONS[1] ? (
            <Field label={r === REASONS[0] ? "Which camp, if you know" : "What happened"} value={detail} onChange={setDetail} placeholder={r === REASONS[0] ? "Dust Bunnies" : ""} />
          ) : null}
        </div>
      ))}
      </RadioGroup>
      <Btn block onClick={() => {
        dispatch({ type: "NOT_OURS", code: c.code, reason, detail });
        toast("Sent to AB.");
        go(`/camp/container?code=${c.code}`);
      }}>Send to AB</Btn>
      <p className="cx-hint">Camps can&apos;t delete containers. It stays on your list until AB has sorted it out.</p>
    </PhoneApp>
  );
}
