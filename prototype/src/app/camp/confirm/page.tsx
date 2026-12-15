"use client";

import { useState } from "react";
import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Choice, Code, QBox } from "@/components/ui.tsx";
import { plural, STORAGE_NAMES } from "@/lib/format.ts";
import { requestFor } from "@/lib/model.ts";
import { useGo, useStore } from "@/lib/store.tsx";

export default function Confirm() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const camp = activeCamp(state);
  const year = state.edition.year;
  const open = state.containers.filter((c) => c.campId === camp.id && !c.archived && !requestFor(state, c.code));
  const onRequest = state.containers.filter((c) => c.campId === camp.id && !c.archived && requestFor(state, c.code));
  const [picked, setPicked] = useState<string[]>(() => open.filter((c) => c.yearStatus === "confirmed").map((c) => c.code));
  const toggle = (code: string) => setPicked((p) => (p.includes(code) ? p.filter((x) => x !== code) : [...p, code]));
  return (
    <PhoneApp title={`Confirm for ${year}`} back="/camp">
      <p>Select which containers your camp is bringing to AfrikaBurn {year}. Unselected ones will be marked as not coming.</p>
      {open.map((c) => (
        <Choice key={c.code} label={<>{c.name} <Code code={c.code} /></>} sub={`${c.size} m · ${STORAGE_NAMES[c.storage]}`} selected={picked.includes(c.code)} onToggle={() => toggle(c.code)} />
      ))}
      {onRequest.map((c) => (
        <Choice key={c.code} locked label={<>{c.name} <Code code={c.code} /></>} sub={`On request ${requestFor(state, c.code)!.req.ref}`} />
      ))}
      <QBox code="Q4"><p style={{ fontSize: 14 }}>Does a container that sits out a year still pay storage, and does it keep good standing?</p></QBox>
      <p className="cx-hint">You can change this until a container is on a submitted request.</p>
      <Btn block disabled={!open.length} onClick={() => {
        dispatch({ type: "CONFIRM_YEAR", campId: camp.id, codes: picked });
        toast(picked.length ? `${plural(picked.length, "container")} confirmed for ${year}.` : `None coming in ${year}.`);
        go("/camp");
      }}>{picked.length ? `Confirm ${plural(picked.length, "container")}` : "None are coming this year"}</Btn>
    </PhoneApp>
  );
}
