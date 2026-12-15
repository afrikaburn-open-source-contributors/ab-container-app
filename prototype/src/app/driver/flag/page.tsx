"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { Btn, Choice, Empty, Field, Photo, QBox, Radio, RadioGroup } from "@/components/ui.tsx";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

const ISSUES = ["Collection person not present", "Access blocked", "Wrong ERF or can't find it", "Container damage", "Other"];

export default function Flag() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const run = state.runs.find((r) => r.id === useParam("run"));
  const code = useParam("code");
  const [issue, setIssue] = useState(ISSUES[0]);
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(false);
  const [back, setBack] = useState(true);
  if (!run) return <SiteApp device="driver" title="Flag an issue" back="/driver"><Empty>That run isn&apos;t in this moment of the demo.</Empty></SiteApp>;
  const canGoBack = run.kind === "delivery";
  return (
    <SiteApp device="driver" title="Flag an issue" back={`/driver/stop?run=${run.id}&code=${code}`}>
      <RadioGroup label="Issue">{ISSUES.map((i) => <Radio key={i} label={i} selected={issue === i} onToggle={() => setIssue(i)} />)}</RadioGroup>
      {canGoBack ? <QBox code="Q9"><p style={{ fontSize: 15 }}>Wait 15 minutes. If nobody comes, take the container back to Quagga. AB reschedules it.</p></QBox> : null}
      <Field label="Note" value={note} onChange={setNote} placeholder="Waited 15 min, called twice" />
      <div className="cx-photos"><Photo label="Add photo" has={photo} onToggle={() => setPhoto(!photo)} /></div>
      {canGoBack ? <Choice label="Taking it back to Quagga" sub="Otherwise it keeps its stage and you can finish it later on this run" selected={back} onToggle={() => setBack(!back)} /> : null}
      <Btn block big onClick={() => {
        dispatch({ type: "DRIVER_ISSUE", runId: run.id, code, issue, note, backToQuagga: canGoBack && back });
        toast(state.devices.driver.online ? "Flagged: sent to AB." : "Flagged: saved. It sends at the gate.");
        go(`/driver/run?id=${run.id}`);
      }}>{canGoBack && back ? "Flag and take it back to Quagga" : "Flag the issue"}</Btn>
    </SiteApp>
  );
}
