"use client";

import { useState } from "react";
import { cpRequests } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Btn, Field, Photo, Radio, RadioGroup, Select } from "@/components/ui.tsx";
import { useGo, useStore } from "@/lib/store.tsx";

const PROBLEMS = ["Container damaged", "Dropped in the wrong spot", "Can't get to my ERF", "Truck hasn't arrived", "Something else"];

export default function Problem() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const req = cpRequests(state)[0];
  const codes = req?.lines.filter((l) => l.slotState === "confirmed").map((l) => l.code) ?? [];
  const [problem, setProblem] = useState(PROBLEMS[3]);
  const [code, setCode] = useState(codes[0] ?? "");
  const [note, setNote] = useState("");
  const [photo, setPhoto] = useState(false);
  return (
    <SiteApp device="cp" title="Report a problem" back="/collection">
      <RadioGroup label="Problem">{PROBLEMS.map((p) => <Radio key={p} label={p} selected={problem === p} onToggle={() => setProblem(p)} />)}</RadioGroup>
      {codes.length > 1 ? <Select label="Which container" value={code} onChange={setCode} options={codes.map((c) => ({ value: c, label: c }))} /> : null}
      <Field label="Note" value={note} onChange={setNote} placeholder="Slot ended 11:00, no truck yet" />
      <div className="cx-photos"><Photo label="Add photo" has={photo} onToggle={() => setPhoto(!photo)} /></div>
      <Btn block big disabled={!code} onClick={() => {
        dispatch({ type: "CP_PROBLEM", code, problem, note });
        toast(state.devices.cp.online ? "Sent to AB." : "Saved. It sends when you reach wifi.");
        go("/collection");
      }}>Save report</Btn>
      <p className="cx-hint">It sends when you reach wifi, then shows in the coordinator&apos;s issue queue.</p>
    </SiteApp>
  );
}
