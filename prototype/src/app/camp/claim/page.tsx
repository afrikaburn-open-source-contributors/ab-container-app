"use client";

import { useState } from "react";
import { ContainerCard } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Chip, Code, Empty, Field, KV, Photo, Q, TextLink } from "@/components/ui.tsx";
import { plural, STORAGE_NAMES } from "@/lib/format.ts";
import { OPTIONAL_PHOTOS, PEOPLE, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function Claim() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const step = useParam("step") || "land";
  const [campId] = useState(() => state.camps.find((c) => c.claimContact?.email === PEOPLE.alice.email && c.unclaimed)?.id ?? "stofpad");
  const camp = state.camps.find((c) => c.id === campId);
  const [display, setDisplay] = useState(camp?.name ?? "");
  const [phone, setPhone] = useState(PEOPLE.alice.phone);
  const [other, setOther] = useState("");
  const [saidNo, setSaidNo] = useState(false);
  if (!camp) return <PhoneApp bare><Empty>Nothing to claim.</Empty></PhoneApp>;
  const boxes = state.containers.filter((c) => c.campId === camp.id && !c.archived);
  const todo = boxes.filter((c) => c.claim !== "claimed" && !c.notOurs);

  if (step === "land") {
    return (
      <PhoneApp bare>
        <div className="cx-stack" style={{ paddingTop: 64 }}>
          <h1>Welcome back, Alice</h1>
          <p>Last year you looked after {plural(boxes.length, "container")} for <b>{camp.name}</b>.</p>
          <div className="cx-card cx-stack">{boxes.map((c) => <div key={c.code} className="cx-spread"><span>{c.name} · {c.size} m</span><Code code={c.code} /></div>)}</div>
          <Field label="Email" value={PEOPLE.alice.email} readOnly hint="The link proves this is your email." />
          <Field label="Mobile" value={phone} onChange={setPhone} type="tel" inputMode="tel" hint="AB needs a number to reach you on delivery day." />
          <Btn block disabled={!phone.trim()} onClick={() => go("/camp/claim?step=camp")}>Continue</Btn>
          <p className="cx-hint"><Q code="Q8" /> With the shared AfrikaBurn account, this is &quot;Sign in to claim&quot;.</p>
          <TextLink href="/camp/claim/wrong">See: signed in with a different email</TextLink>
        </div>
      </PhoneApp>
    );
  }

  if (step === "camp") {
    return (
      <PhoneApp title="Claim" camp={false}>
        <h2>Is this still your camp?</h2>
        {saidNo ? <>
          <Field label="Who runs it now? Their email, if you know it" value={other} onChange={setOther} type="email" inputMode="email" />
          <Btn block onClick={() => { dispatch({ type: "CLAIM_CAMP", campId: camp.id, runsIt: false, newContact: other || undefined }); toast("Thanks. AB will send the invite on."); go("/camp"); }}>Send to AB</Btn>
          <Btn variant="ghost" block onClick={() => setSaidNo(false)}>Back</Btn>
          <p className="cx-hint">AB sends the invite on. You won&apos;t get access to {camp.name}.</p>
        </> : <>
          <div className="cx-card"><Field label="Camp name" value={display} onChange={setDisplay} hint="You can correct the display name." /></div>
          <Btn block onClick={() => {
            dispatch({ type: "CLAIM_CAMP", campId: camp.id, runsIt: true, displayName: display.trim() || camp.name });
            dispatch({ type: "SET_ACTIVE_CAMP", campId: camp.id });
            go("/camp/claim?step=check");
          }}>Yes, I run it</Btn>
          <Btn variant="secondary" block onClick={() => setSaidNo(true)}>No, someone else runs it now</Btn>
          <p className="cx-hint">If you say no, give their email if you know it. AB will send the invite on. You won&apos;t get access.</p>
        </>}
      </PhoneApp>
    );
  }

  if (step === "check" && todo.length) {
    const c = todo[0];
    const i = boxes.indexOf(c) + 1;
    const labels = [...new Set([...REQUIRED_PHOTOS, ...OPTIONAL_PHOTOS])];
    return (
      <PhoneApp title={`Check ${i} of ${boxes.length}`} camp={false}>
        <div className="cx-spread"><h2>{c.name}</h2><Code code={c.code} /></div>
        <KV rows={[["Size", `${c.size} m`], ["Stored at", STORAGE_NAMES[c.storage]], ["Good standing", <>{c.goodStanding ? <Chip tone="success">Yes</Chip> : "No"} <Q code="Q16" /></>]]} />
        <div className="cx-photos">{labels.map((p) => <Photo key={p} label={p} has={!!c.photos[p]} req={REQUIRED_PHOTOS.includes(p)} />)}</div>
        {REQUIRED_PHOTOS.some((p) => !c.photos[p]) ? <p className="cx-hint">Some photos are missing. Add them now under Edit, or later before you request transport.</p> : null}
        <Btn block onClick={() => dispatch({ type: "CLAIM_CONTAINER", code: c.code })}>Looks right</Btn>
        <div className="cx-row">
          <Btn variant="secondary" href={`/camp/container/edit?code=${c.code}`} onClick={() => dispatch({ type: "CLAIM_CONTAINER", code: c.code })}>Edit</Btn>
          <Btn variant="ghost" onClick={() => dispatch({ type: "NOT_OURS", code: c.code, reason: "Not ours any more (from the claim)", detail: "" })}>Not ours any more</Btn>
        </div>
      </PhoneApp>
    );
  }

  const claimed = boxes.filter((c) => c.claim === "claimed");
  return (
    <PhoneApp title="Containers" tab="containers">
      <Banner tone="success" title={`Your ${plural(claimed.length, "container")} ${claimed.length === 1 ? "is" : "are"} claimed`} icon="check">Welcome to the new app.</Banner>
      <p className="sec">Next steps</p>
      <Btn variant="secondary" block href="/camp/invite">Invite an alternate contact</Btn>
      <Btn block href="/camp/confirm">Confirm containers for {state.edition.year}</Btn>
      {claimed.map((c) => <ContainerCard key={c.code} s={state} c={c} href={`/camp/container?code=${c.code}`} />)}
    </PhoneApp>
  );
}
