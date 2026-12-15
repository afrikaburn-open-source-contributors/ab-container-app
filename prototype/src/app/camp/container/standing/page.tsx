"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Empty, Field, Photo, Q } from "@/components/ui.tsx";
import { getContainer } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

const CAMO = ["Camo: side 1", "Camo: side 2", "Camo: doors"];

export default function Standing() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const code = useParam("code");
  const c = getContainer(state, code);
  const [photos, setPhotos] = useState<string[]>([]);
  const [note, setNote] = useState("");
  if (!c) return <PhoneApp title="Good standing" back="/camp"><Empty>That container isn&apos;t in this demo any more.</Empty></PhoneApp>;
  const enough = c.yearsActive >= 2;
  const toggle = (p: string) => setPhotos((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]));
  return (
    <PhoneApp title="Good standing" back={`/camp/container?code=${c.code}`}>
      <div><Q code="P" /></div>
      <h2>Store {c.code} at Quagga for free</h2>
      <p>Containers with good standing can be stored at Quaggafontein. You need 2 active years (you have {c.yearsActive}) and camo paint.</p>
      {!enough ? <Banner tone="warning" title="Not yet" icon="alert">After {2 - c.yearsActive} more active {2 - c.yearsActive === 1 ? "year" : "years"} you can apply.</Banner> : null}
      <div className="cx-photos">{CAMO.map((p) => <Photo key={p} label={p} req has={photos.includes(p)} onToggle={() => toggle(p)} />)}</div>
      <Field label="Note to AB (optional)" value={note} onChange={setNote} placeholder="Painted in Jan 2027" />
      <Btn block disabled={!enough || photos.length < CAMO.length} onClick={() => {
        dispatch({ type: "APPLY_STANDING", code: c.code, note });
        toast("Sent. AB will email you the decision.");
        go(`/camp/container?code=${c.code}`);
      }}>Send application</Btn>
      <p className="cx-hint">AB will email you the decision (N26). The coordinator sees it under Registry.</p>
    </PhoneApp>
  );
}
