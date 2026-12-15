"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Empty, Field, Icon, Photo, TextLink } from "@/components/ui.tsx";
import { STORAGE_NAMES } from "@/lib/format.ts";
import { getContainer, requestFor } from "@/lib/model.ts";
import { OPTIONAL_PHOTOS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

function Locked({ label, value, hint }: { label: string; value: string; hint: React.ReactNode }) {
  return (
    <div className="cx-field">
      <label>{label}</label>
      <div className="cx-input" style={{ display: "flex", alignItems: "center", background: "var(--surface-muted)" }}><Icon name="lock" size={16} style={{ marginRight: 8 }} />{value}</div>
      <span className="cx-hint">{hint}</span>
    </div>
  );
}

export default function Edit() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const code = useParam("code");
  const c = getContainer(state, code);
  const [name, setName] = useState(c?.name ?? "");
  const [photos, setPhotos] = useState<string[]>(c ? Object.keys(c.photos).filter((k) => c.photos[k]) : []);
  if (!c) return <PhoneApp title="Edit" back="/camp"><Empty>That container isn&apos;t in this demo any more.</Empty></PhoneApp>;
  const found = requestFor(state, c.code);
  const active = found && found.line.slotState !== "cancelled";
  const labels = [...new Set([...REQUIRED_PHOTOS, ...OPTIONAL_PHOTOS, ...Object.keys(c.photos)])];
  const toggle = (p: string) => setPhotos((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]));
  return (
    <PhoneApp title={`Edit ${c.code}`} back={`/camp/container?code=${c.code}`}>
      <Field label="Name" value={name} onChange={setName} />
      {c.history.length || found ? (
        <Locked label="Code" value={c.code} hint="Only AB can change the code once it has been on a request." />
      ) : <Locked label="Code" value={c.code} hint="To fix a typo in a new code, register it again and tell AB about this one." />}
      {active ? (
        <Locked label="Size and storage" value={`${c.size} m · ${STORAGE_NAMES[c.storage]}`}
          hint={<>Locked while it&apos;s on request {found.req.ref}. <TextLink href={`/camp/request/change?ref=${found.req.ref}`}>Request a change</TextLink></>} />
      ) : (
        <Locked label="Size and storage" value={`${c.size} m · ${STORAGE_NAMES[c.storage]}`} hint="AB updates storage when a container comes back after the event." />
      )}
      <span className="cx-label">Photos (always editable)</span>
      <div className="cx-photos">{labels.map((p) => <Photo key={p} label={p} has={photos.includes(p)} req={REQUIRED_PHOTOS.includes(p)} onToggle={() => toggle(p)} />)}</div>
      <Btn block disabled={!name.trim()} onClick={() => {
        dispatch({ type: "EDIT_CONTAINER", code: c.code, name: name.trim(), photos });
        toast("Saved.");
        go(`/camp/container?code=${c.code}`);
      }}>Save</Btn>
    </PhoneApp>
  );
}
