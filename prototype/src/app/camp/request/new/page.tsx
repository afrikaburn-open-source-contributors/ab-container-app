"use client";

import { useEffect } from "react";
import { activeCamp, PriceTable } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Alt, Banner, Btn, Choice, Code, Empty, Field, KV, Q, QBox, Radio, RadioGroup, Select, Steps, TextLink } from "@/components/ui.tsx";
import { rand, STORAGE_NAMES } from "@/lib/format.ts";
import { campRequests, defaultPostStorage, getContainer, getSlot, requestFor, slotLabel } from "@/lib/model.ts";
import { requestRefFor } from "@/lib/reducer.ts";
import { cardFee, linePrice, STORAGE_YEAR } from "@/lib/price.ts";
import { DAYS, PEOPLE, PRIORITY_REASONS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import type { StorageId, WizardDraft } from "@/lib/types.ts";

const LABELS = ["Containers", "Details", "Preferred slot", "Drop-off and collection person", "Review", "Payment"];

export default function Wizard() {
  const { state, dispatch } = useStore();
  const go = useGo();
  const camp = activeCamp(state);
  const d = state.draft && state.draft.campId === camp.id ? state.draft : null;

  useEffect(() => {
    if (!d && camp.registration === "Approved" && state.phase === "requests_open") dispatch({ type: "DRAFT_START", campId: camp.id });
  }, [d, camp.id, camp.registration, state.phase, dispatch]);

  if (camp.registration !== "Approved" || state.phase !== "requests_open") {
    return (
      <PhoneApp title="Request transport" back="/camp">
        <Empty>{camp.registration !== "Approved" ? `Transport requests open once ${camp.name}'s registration is approved.` : state.phase === "setup" ? `Requests open ${state.edition.requestsOpen}.` : `Requests closed ${state.edition.deadline}.`} Pick the &quot;Requests open&quot; moment in the demo bar to try this.</Empty>
      </PhoneApp>
    );
  }
  if (!d) return <PhoneApp title="Request transport" back="/camp"><Empty>Starting your request…</Empty></PhoneApp>;

  const set = (patch: Partial<WizardDraft>) => dispatch({ type: "DRAFT_UPDATE", patch });
  const step = (n: number) => { set({ step: n }); window.scrollTo(0, 0); };
  const back = d.step === 1 ? "/camp" : undefined;
  const containers = d.codes.map((c) => getContainer(state, c)!).filter(Boolean);
  const gateway = state.edition.paymentMode === "gateway";
  const total = containers.reduce((sum, c) => sum + linePrice(c.size, c.storage, d.details[c.code]?.postStorage ?? defaultPostStorage(c)).total, 0);
  const fee = gateway ? cardFee(total) : 0;
  const ref = requestRefFor(state, camp.id, d.codes[0] ?? "X");

  const frame = (body: React.ReactNode) => (
    <PhoneApp title="Request transport" back={back}>
      {d.step > 1 ? <button type="button" className="cx-link link-btn" style={{ alignSelf: "flex-start" }} onClick={() => step(d.step === 2 && d.detailIndex > 0 ? 2 : d.step - 1)}>‹ Back</button> : null}
      <Steps n={d.step} of={6} label={d.step === 2 ? `Container ${d.detailIndex + 1} of ${containers.length}: ${containers[d.detailIndex]?.code ?? ""}` : LABELS[d.step - 1]} />
      {body}
    </PhoneApp>
  );

  /* ----- 1: which containers ----- */
  if (d.step === 1) {
    const eligible = state.containers.filter((c) => c.campId === camp.id && !c.archived && c.yearStatus === "confirmed" && !requestFor(state, c.code));
    const notConfirmed = state.containers.filter((c) => c.campId === camp.id && !c.archived && c.yearStatus !== "confirmed" && !requestFor(state, c.code));
    const toggle = (code: string) => {
      const codes = d.codes.includes(code) ? d.codes.filter((x) => x !== code) : [...d.codes, code];
      const c = getContainer(state, code)!;
      set({ codes, details: { ...d.details, [code]: d.details[code] ?? { postStorage: defaultPostStorage(c), priority: "", contents: c.contents } } });
    };
    return frame(<>
      <h2>Which containers?</h2>
      {eligible.map((c) => <Choice key={c.code} label={<>{c.name} <Code code={c.code} /></>} sub={`${c.size} m · ${STORAGE_NAMES[c.storage]}`} selected={d.codes.includes(c.code)} onToggle={() => toggle(c.code)} />)}
      {notConfirmed.length ? <p className="cx-hint">{notConfirmed.map((c) => c.code).join(", ")} {notConfirmed.length === 1 ? "isn't" : "aren't"} confirmed for {state.edition.year}. <TextLink href="/camp/confirm">Confirm</TextLink></p> : null}
      <Btn block disabled={!d.codes.length} onClick={() => { set({ detailIndex: 0 }); step(2); }}>Next</Btn>
      <p className="cx-hint">Your draft is saved after every step, so you can leave and come back.</p>
    </>);
  }

  /* ----- 2: details, one container at a time ----- */
  if (d.step === 2) {
    const c = containers[d.detailIndex];
    const det = d.details[c.code] ?? { postStorage: defaultPostStorage(c), priority: "", contents: c.contents };
    const upd = (patch: Partial<typeof det>) => set({ details: { ...d.details, [c.code]: { ...det, ...patch } } });
    const missing = REQUIRED_PHOTOS.filter((p) => !c.photos[p]);
    const needsContents = state.edition.contentsRequired && !det.contents.trim();
    const ok = !missing.length && det.priority && !needsContents;
    const opts: StorageId[] = c.storage === "capetown" ? ["capetown", "danis"] : ["danis", "capetown"];
    return frame(<>
      <div className="cx-card"><div className="cx-spread"><h3>{c.name}</h3><Code code={c.code} /></div>
        <div className="cx-meta">{c.size} m · {STORAGE_NAMES[c.storage]} · <TextLink href={`/camp/container/edit?code=${c.code}`}>Edit details</TextLink></div></div>
      {missing.length ? <Banner tone="danger" title={`Add the ${missing.join(" and ").toLowerCase()} photo first`} icon="alert"><TextLink href={`/camp/container/edit?code=${c.code}`}>Add photos</TextLink></Banner> : null}
      <Banner title="Journey" icon="truck">{c.storage === "quagga" ? "Quaggafontein → your ERF at your slot" : `${STORAGE_NAMES[c.storage]} → Quaggafontein (arranged by AB) → your ERF at your slot`}</Banner>
      <span className="cx-label">After the event, store it at</span>
      <RadioGroup label="After the event, store it at">
      {c.goodStanding ? <Radio label="Quaggafontein" end="Free" selected={det.postStorage === "quagga"} onToggle={() => upd({ postStorage: "quagga" })} /> : null}
      {opts.map((o) => (
        <Radio key={o} label={STORAGE_NAMES[o]} end={o === "capetown" ? "Not charged" : `${rand(STORAGE_YEAR[o][c.size])} / yr`} selected={det.postStorage === o} onToggle={() => upd({ postStorage: o })} tag={o === "capetown" ? <Q code="Q15" text="to confirm" /> : undefined} />
      ))}
      </RadioGroup>
      {!c.goodStanding ? <Choice locked label="Quaggafontein" sub="Needs good standing" end="Free" /> : null}
      <Select label="Priority reason" value={det.priority} onChange={(v) => upd({ priority: v })} hint="Helps AB decide who gets which slot."
        options={[{ value: "", label: "Choose one" }, ...PRIORITY_REASONS.map((p) => ({ value: p.label, label: p.label }))]} />
      <p className="cx-hint"><Q code="P" text="proposed list" /> The reasons and their weights are the pack&apos;s proposal, not yet agreed.</p>
      <QBox code="Q12">
        <Field label="What's in it?" multiline value={det.contents} onChange={(v) => upd({ contents: v })} error={needsContents ? "Required this year." : undefined}
          hint={<>Prefilled from last year. {state.edition.contentsRequired ? "Required: AB uses it for safety, inspections and insurance." : "Optional this year."}</>} />
      </QBox>
      <Btn block disabled={!ok} onClick={() => (d.detailIndex + 1 < containers.length ? set({ detailIndex: d.detailIndex + 1 }) : step(3))}>Next</Btn>
    </>);
  }

  /* ----- 3: preferred slot ----- */
  if (d.step === 3) {
    const pick = (id: string) => set({ preferredSlotId: id, anySlot: false });
    return frame(<>
      <Banner title="This is a preference, not a booking" icon="info">AB assigns final slots after {state.edition.deadline}, based on all requests.</Banner>
      <RadioGroup label="Preferred slot">
      {DAYS.map((day, i) => (
        <div key={day} className="cx-stack">
          <p className="sec">{day} {i === 0 ? <Q code="Q10" text="example dates" /> : null}</p>
          {state.slots.filter((s) => s.day === day).map((s) => (
            <Radio key={s.id} label={`${s.start}–${s.end}`} selected={!d.anySlot && d.preferredSlotId === s.id} onToggle={() => pick(s.id)} />
          ))}
        </div>
      ))}
      <Radio label="Any slot works for us" tag={<Q code="P" />} sub="Gives AB more room to fit you in" selected={d.anySlot} onToggle={() => set({ anySlot: true, preferredSlotId: null, split: false })} />
      </RadioGroup>
      {containers.length > 1 && !d.anySlot ? (
        <QBox code="Q7">
          <Choice label="Put our containers on different slots" sub="For example the kitchen at 09:30 and the workshop later in the day" selected={d.split} onToggle={() => set({ split: !d.split })} />
          {d.split ? containers.map((c) => (
            <Select key={c.code} label={`${c.name} (${c.code})`} value={d.perContainerSlot[c.code] ?? d.preferredSlotId ?? ""}
              onChange={(v) => set({ perContainerSlot: { ...d.perContainerSlot, [c.code]: v } })}
              options={[{ value: "", label: "Same as above" }, ...state.slots.map((s) => ({ value: s.id, label: slotLabel(s) }))]} />
          )) : null}
        </QBox>
      ) : null}
      <Btn block disabled={!d.anySlot && !d.preferredSlotId} onClick={() => step(4)}>Next</Btn>
    </>);
  }

  /* ----- 4: drop-off and collection person ----- */
  if (d.step === 4) {
    const cp = d.cp;
    const setCp = (patch: Partial<typeof cp>) => set({ cp: { ...cp, ...patch } });
    const valid = cp.self || (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(cp.email) && cp.name.trim() && cp.phone.trim());
    const known = cp.email === PEOPLE.ren.email;
    return frame(<>
      <div className="cx-card">
        <KV rows={camp.erf ? [["Drop-off", <>ERF <b>{camp.erf}</b></>], ["Map position", camp.mapPos ?? ""]] : [["Drop-off", "Pending placement"]]} />
        <p className="cx-hint" style={{ marginTop: 6 }}>{camp.erf ? "From your camp's placement. AB changes this, not you." : "AB will add this before build week. Your request can still go in."}</p>
      </div>
      <h2>Who meets the truck?</h2>
      <RadioGroup label="Who meets the truck">
      <Radio label="I'll be the collection person" selected={cp.self} onToggle={() => setCp({ self: true })} />
      <Radio label="Someone else" selected={!cp.self} onToggle={() => setCp({ self: false })} />
      </RadioGroup>
      {!cp.self ? <>
        <Field label="Email" value={cp.email} onChange={(v) => setCp({ email: v })} type="email" inputMode="email" placeholder={PEOPLE.ren.email} />
        <Field label="Name" value={cp.name} onChange={(v) => setCp({ name: v })} placeholder={PEOPLE.ren.name} />
        <Field label="Mobile" value={cp.phone} onChange={(v) => setCp({ phone: v })} type="tel" inputMode="tel" hint="Any country, with the country code" placeholder={PEOPLE.ren.phone} />
        {!cp.email ? <TextLink onClick={() => setCp({ ...PEOPLE.ren })}>Demo: fill in Ren Notfound</TextLink> : null}
        {cp.email && !known ? <Banner title={`We'll invite ${cp.name || "them"} to create an account`} icon="mail">So they can use the app on site.</Banner> : null}
      </> : null}
      <p className="cx-hint">Your collection person must be at your ERF when the truck arrives. On site there&apos;s no signal, so they&apos;ll walk to the central wifi box to tell us they&apos;re ready.</p>
      <Btn block disabled={!valid} onClick={() => step(5)}>Next</Btn>
    </>);
  }

  /* ----- 5: review ----- */
  if (d.step === 5) {
    const slot = getSlot(state, d.preferredSlotId);
    return frame(<>
      <div className="cx-card">
        <KV rows={[
          ["Slot", d.anySlot ? "Any slot" : d.split ? containers.map((c) => `${c.code} ${slotLabel(getSlot(state, d.perContainerSlot[c.code] ?? d.preferredSlotId))}`).join(" · ") : `${slotLabel(slot)} (preferred)`],
          ["Drop-off", camp.erf ? `ERF ${camp.erf}` : "Pending placement"],
          ["Collection", d.cp.self ? `${PEOPLE.alice.name} (you)` : d.cp.name],
        ]} />
        <div style={{ marginTop: 6 }}><TextLink onClick={() => step(3)}>Edit</TextLink></div>
      </div>
      <div className="cx-card">
        <div className="cx-spread"><b>Price</b><Q code="Q13" text="2026 figures" /></div>
        <PriceTable gateway={false} lines={containers.map((c) => ({ code: c.code, name: c.name, size: c.size, from: c.storage, to: d.details[c.code]?.postStorage ?? defaultPostStorage(c) }))} />
        <p className="cx-hint">Prices are fixed when you submit.</p>
      </div>
      <QBox code="Q17">
        <Choice label="I accept the container transport terms" selected={d.termsTransport} onToggle={() => set({ termsTransport: !d.termsTransport })} />
        <div style={{ height: 8 }} />
        <Choice label="I accept the Quaggafontein storage rules" selected={d.termsQuagga} onToggle={() => set({ termsQuagga: !d.termsQuagga })} />
        <p className="cx-hint" style={{ marginTop: 6 }}>Wording for {state.edition.year} still to come.</p>
      </QBox>
      <Btn block disabled={!d.termsTransport || !d.termsQuagga} onClick={() => step(6)}>Continue</Btn>
      <Btn variant="ghost" block onClick={() => go("/camp")}>Save as draft</Btn>
    </>);
  }

  /* ----- 6: payment ----- */
  const submit = (pay: "paid" | "later") => {
    dispatch({ type: "SUBMIT_REQUEST", pay });
    go(`/camp/request/submitted?ref=${ref}`);
  };
  return frame(<>
    <QBox code="Q1">
      <Alt value={state.edition.paymentMode} onChange={(m) => dispatch({ type: "SET_PAYMENT_MODE", mode: m })}
        options={[["gateway", "Pay in the app (chosen)"], ["tracked", "AB tracks payment"]]} />
    </QBox>
    {!gateway ? <>
      <div className="cx-card cx-stack">
        <div className="cx-spread"><span>Total</span><b style={{ fontSize: 22 }}>{rand(total)}</b></div>
        <KV rows={[["Pay to", "AfrikaBurn NPC (instructions from AB)"], ["Reference", <b key="r">{ref}</b>]]} />
        <p className="cx-hint">AB will mark it paid when your payment comes through.</p>
      </div>
      <Btn block onClick={() => submit("later")}>Submit request</Btn>
    </> : d.paymentFailed ? <>
      <Banner tone="danger" title="Payment didn't go through" icon="alert">Your card was not charged.</Banner>
      <Btn block onClick={() => set({ paymentFailed: false })}>Try again</Btn>
      <Btn variant="secondary" block onClick={() => submit("later")}>Submit now and pay later</Btn>
      <p className="cx-hint">Unpaid requests still go into slot assignment, but nothing is delivered until it&apos;s paid.</p>
    </> : <>
      <div className="cx-card">
        <table className="cx-price"><tbody>
          <tr><td>Transport and storage</td><td>{rand(total)}</td></tr>
          <tr><td>Card fee 3.4% <Q code="Q1" text="if passed on" /></td><td>{rand(fee)}</td></tr>
          <tr className="total"><td>Total</td><td>{rand(total + fee)}</td></tr>
        </tbody></table>
      </div>
      <Btn block onClick={() => submit("paid")}>Pay {rand(total + fee)}</Btn>
      <p className="cx-hint">Your containers are delivered only once this is paid. Foreign cards accepted. No real card form in this demo: the button pays straight away.</p>
      <TextLink onClick={() => set({ paymentFailed: true })}>Demo: make the payment fail</TextLink>
    </>}
    <p className="cx-hint">{campRequests(state, camp.id).length ? "This is a second request for your camp. Each gets its own reference." : ""}</p>
  </>);
}
