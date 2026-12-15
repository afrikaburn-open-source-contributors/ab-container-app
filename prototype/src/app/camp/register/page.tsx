"use client";

import { useState } from "react";
import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Choice, Field, Icon, Photo, Q, Radio, RadioGroup, TextLink } from "@/components/ui.tsx";
import { rand } from "@/lib/format.ts";
import { codeTaken } from "@/lib/model.ts";
import { STORAGE_YEAR } from "@/lib/price.ts";
import { OPTIONAL_PHOTOS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { Size, StorageId } from "@/lib/types.ts";

export default function Register() {
  const { state, dispatch } = useStore();
  const go = useGo();
  const camp = activeCamp(state);
  const prefix = camp.name.split(" ").map((w) => w[0]).join("").toUpperCase().replace(/[^A-Z0-9]/g, "");
  const [name, setName] = useState("");
  const [code, setCode] = useState("");
  const [size, setSize] = useState<Size>(6);
  const [storage, setStorage] = useState<StorageId>("danis");
  const [photos, setPhotos] = useState<string[]>([]);
  const trimmed = code.trim();
  const taken = trimmed.length > 0 && codeTaken(state, trimmed);
  const shaped = /^[A-Z0-9]{2,6}-?[A-Z0-9]{1,4}$/.test(trimmed);
  const missing = REQUIRED_PHOTOS.filter((p) => !photos.includes(p));
  const ok = name.trim() && shaped && !taken && !missing.length;
  const toggle = (p: string) => setPhotos((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]));
  return (
    <PhoneApp title="New container" back="/camp">
      <Field label="Container name" value={name} onChange={setName} placeholder="Workshop" />
      <Field label="Container code" value={code} onChange={setCode} upper placeholder={`${prefix || "ABC"}-1`}
        hint={taken ? undefined : "The code painted on the side"}
        error={taken ? <>The code {trimmed} is already registered to another camp. Check the code painted on your container. If it&apos;s yours, contact AB to sort it out.</> : undefined}
        end={trimmed && !taken && shaped ? <span style={{ color: "var(--success-ink)", fontSize: 13, fontWeight: 700 }}>✓ Available</span> : undefined} />
      {taken ? <TextLink href="/coordinator/payments?message=one">Contact AB</TextLink> : <p className="cx-hint">Demo: type KK-1 to see a code another camp already has. The app never says which camp.</p>}
      <span className="cx-label">Size</span>
      <div className="cx-row" role="radiogroup" aria-label="Size">
        <Radio label="6 m" selected={size === 6} onToggle={() => setSize(6)} style={{ flex: 1 }} />
        <Radio label="12 m" selected={size === 12} onToggle={() => setSize(12)} style={{ flex: 1 }} />
      </div>
      <span className="cx-label">Where is it stored now? <Q code="Q15" /></span>
      <RadioGroup label="Where is it stored now">
      <Radio label="Dani's Yard" end={`${rand(STORAGE_YEAR.danis[size])} / yr`} selected={storage === "danis"} onToggle={() => setStorage("danis")} />
      <Radio label="Cape Town, your own storage" end="Not charged" selected={storage === "capetown"} onToggle={() => setStorage("capetown")} />
      </RadioGroup>
      <Choice locked label="Quaggafontein" sub="Requires good standing (2 active years + camo paint)" end="Free" />
      <span className="cx-label">Photos</span>
      <div className="cx-photos">
        {REQUIRED_PHOTOS.map((p) => <Photo key={p} label={p} req has={photos.includes(p)} onToggle={() => toggle(p)} />)}
        {OPTIONAL_PHOTOS.map((p) => <Photo key={p} label={p} has={photos.includes(p)} onToggle={() => toggle(p)} />)}
      </div>
      <p className="cx-hint">JPEG, PNG or iPhone photos. In this demo, tap a photo to pretend you took it.</p>
      <Btn block disabled={!ok} onClick={() => {
        dispatch({ type: "REGISTER_CONTAINER", campId: camp.id, code: trimmed, name: name.trim(), size, storage, photos });
        go(`/camp/register/done?code=${encodeURIComponent(trimmed)}`);
      }}>Save container</Btn>
      {!ok && name && trimmed && !taken ? <span className="cx-btn-reason">{!shaped ? "Codes look like FOF-1: letters, a dash and a number." : missing.length ? `Add the ${missing.join(" and ").toLowerCase()} photo${missing.length > 1 ? "s" : ""}.` : ""}</span> : null}
      <p className="cx-hint"><Icon name="info" size={14} /> Saved straight away with verification &quot;new&quot;. There&apos;s no approval step.</p>
    </PhoneApp>
  );
}
