"use client";

import { useState } from "react";
import { SETUP_TABS } from "@/components/coord.tsx";
import { Console } from "@/components/frames.tsx";
import { Alt, Banner, Btn, Card, Choice, Dialog, Field, KV, Q, QBox, Select, Table, Chip, TextLink } from "@/components/ui.tsx";
import { STORAGE_NAMES, rand } from "@/lib/format.ts";
import { ADMIN_FEE_PER_LEG, CARD_FEE_RATE, LEG, STORAGE_YEAR, SURCHARGE_RATE, roundTrip6 } from "@/lib/price.ts";
import { DAYS, OPTIONAL_PHOTOS, PRIORITY_REASONS, REQUIRED_PHOTOS, SLOT_TIMES, slotId } from "@/lib/seed.ts";
import { getSlot, usedUnits } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";
import type { PaymentMode, StorageId } from "@/lib/types.ts";

const LOCATIONS: StorageId[] = ["quagga", "danis", "capetown"];

export default function Setup() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const tab = useParam("tab") || "prices";
  const [open, setOpen] = useState(useParam("open") === "1");
  const [driverEmail, setDriverEmail] = useState("");
  const [convoy, setConvoy] = useState("Convoy 2");
  const e = state.edition;
  const setupDone = state.phase !== "setup";

  const nav = (
    <div className="cx-row">
      {SETUP_TABS.map(([id, label]) => (
        <Btn key={id} variant={id === tab ? undefined : "secondary"} href={`/coordinator/setup?tab=${id}`}>{label}</Btn>
      ))}
      <span style={{ marginLeft: "auto" }} />
      {setupDone ? <Chip tone="success">Requests opened {e.requestsOpen}</Chip> : <Btn onClick={() => setOpen(true)}>Open requests…</Btn>}
    </div>
  );

  const invited = state.drivers.filter((d) => d.account === "invited").length;
  const slotsCount = state.slots.length;
  const dialog = open && !setupDone ? (
    <Dialog
      title={`Open requests for ${e.year}?`}
      onClose={() => setOpen(false)}
      actions={<>
        <Btn variant="secondary" onClick={() => setOpen(false)}>Cancel</Btn>
        <Btn disabled={!e.pricesConfirmed} onClick={() => { dispatch({ type: "OPEN_REQUESTS" }); setOpen(false); toast("Requests open. Leads of approved camps emailed (N6)."); go("/coordinator/requests"); }}>Open requests</Btn>
      </>}
    >
      <ul className="checklist">
        <li>{e.pricesConfirmed ? "✓ Prices confirmed" : "✗ Prices not confirmed yet. Save them on the Prices tab first."}</li>
        <li>✓ {slotsCount} slots, 2 convoys</li>
        <li>✓ Deadline set: {e.deadline}</li>
        <li>✓ Payment mode set: {e.paymentMode === "gateway" ? "gateway in the app" : "tracked"}</li>
        {invited ? <li>⚠ {invited} driver hasn&apos;t joined yet (doesn&apos;t block)</li> : null}
      </ul>
      <p>Camps can submit transport requests straight away. We&apos;ll email the leads of approved camps with containers.</p>
    </Dialog>
  ) : null;

  return (
    <Console tab="Setup" dialog={dialog}>
      {nav}
      {tab === "prices" ? (
        <>
          {!e.pricesConfirmed ? (
            <Banner tone="warning" title={`Not confirmed for ${e.year}`} icon="alert">Prefilled from 2026. Save them to confirm before you open requests.</Banner>
          ) : <Banner tone="success" title={`Prices confirmed for ${e.year}`} icon="check">Requests already submitted keep the price they were submitted with.</Banner>}
          <div className="cols">
            <Card>
              <div className="cx-spread"><h3>Routes</h3><Q code="Q15" text="locations" /></div>
              <Table
                head={["From / to", "6 m to event", "6 m from event", "12 m to event", "12 m from event"]}
                rows={LOCATIONS.map((l) => [STORAGE_NAMES[l], rand(LEG[l][6]), rand(LEG[l][6]), rand(LEG[l][12]), rand(LEG[l][12])])}
              />
              <h3>Annual storage</h3>
              <Table
                head={["Location", "6 m", "12 m", "Needs good standing"]}
                rows={LOCATIONS.map((l) => [
                  STORAGE_NAMES[l],
                  l === "quagga" ? "Free" : l === "capetown" ? "Not charged" : rand(STORAGE_YEAR[l][6]),
                  l === "quagga" ? "Free" : l === "capetown" ? "Not charged" : rand(STORAGE_YEAR[l][12]),
                  l === "quagga" ? "Yes" : "No",
                ])}
              />
              <TextLink onClick={() => toast("Adding a location isn't part of this demo.")}>+ Add storage location</TextLink>
            </Card>
            <div className="cx-stack">
              <Card>
                <div className="cx-spread"><h3>Fees</h3><Q code="Q13" /></div>
                <KV rows={[["Admin fee per leg", rand(ADMIN_FEE_PER_LEG)], ["AB surcharge", `${SURCHARGE_RATE * 100}%`], ["Card fee", <span key="cf">{(CARD_FEE_RATE * 100).toFixed(1)}% (gateway only) <Q code="Q1" text="if passed on" /></span>]]} />
              </Card>
              <Card>
                <h3>What camps will see</h3>
                <p className="cx-hint">6 m, there and back to the same place</p>
                <KV rows={LOCATIONS.map((l) => [STORAGE_NAMES[l], rand(roundTrip6(l))])} />
              </Card>
              <Btn disabled={e.pricesConfirmed} onClick={() => { dispatch({ type: "SAVE_PRICES" }); toast(`Prices saved for ${e.year}.`); go("/coordinator/setup?tab=slots"); }}>
                {e.pricesConfirmed ? "Saved" : `Save prices for ${e.year}`}
              </Btn>
            </div>
          </div>
        </>
      ) : null}

      {tab === "slots" ? (
        <>
          <div className="cx-spread"><h2>Build week <Q code="Q10" text="example dates" /></h2><Q code="P" text="2026 template" /></div>
          <div className="slotgrid">
            <div className="hd" />
            {DAYS.map((d) => <div key={d} className="hd">{d}</div>)}
            {SLOT_TIMES.map(([start]) => (
              <div key={start} style={{ display: "contents" }}>
                <div className="hd">{start}</div>
                {DAYS.map((d) => {
                  const slot = getSlot(state, slotId(d, start));
                  const used = slot ? usedUnits(state, slot.id) : 0;
                  return <div key={d}>C1 · C2<br /><b>{slot?.capacity ?? 0} units</b>{used ? <><br /><span className="cx-hint">{used} in use</span></> : null}</div>;
                })}
              </div>
            ))}
          </div>
          <Card>
            <h3>Convoys</h3>
            <Table head={["Convoy", "Capacity per slot", "Runs in"]} rows={[["Convoy 1", "4 units", "All slots"], ["Convoy 2", "4 units", "All slots"]]} />
            <p className="cx-hint">A 6 m container is 1 unit, a 12 m is 2. A slot can&apos;t be deleted once a request prefers it or is assigned to it.</p>
          </Card>
        </>
      ) : null}

      {tab === "drivers" ? (
        <>
          <h2>Drivers</h2>
          <Table
            head={["Name", "Phone", "Company", "Default convoy", "Account", ""]}
            rows={state.drivers.map((d) => [
              d.name, d.phone || "–", d.company, d.convoy,
              <Chip key="a" tone={d.account === "active" ? "success" : "warning"}>{d.account === "active" ? "Active" : "Invited"}</Chip>,
              <span key="x" className="cx-row">
                {d.account === "invited" ? <TextLink onClick={() => toast(`Invitation sent again to ${d.name} (N5).`)}>Resend</TextLink> : null}
                {d.id !== "jabu" ? <TextLink onClick={() => { dispatch({ type: "SET_DRIVER_ACCOUNT", id: d.id, account: "inactive" }); toast("Driver deactivated."); }}>Deactivate</TextLink> : <span className="cx-hint">Used in the demo</span>}
              </span>,
            ])}
          />
          <Card>
            <h3>Invite a driver</h3>
            <div className="grid2">
              <Field label="Email" value={driverEmail} onChange={setDriverEmail} placeholder="driver@example.com" type="email" />
              <Select label="Default convoy" value={convoy} onChange={setConvoy} options={[{ value: "Convoy 1", label: "Convoy 1" }, { value: "Convoy 2", label: "Convoy 2" }]} />
            </div>
            <div className="cx-row">
              <Btn disabled={!/^\S+@\S+\.\S+$/.test(driverEmail)} onClick={() => { dispatch({ type: "INVITE_DRIVER", email: driverEmail.trim(), convoy }); setDriverEmail(""); toast("Invitation sent (N5)."); }}>Send invitation</Btn>
            </div>
            <p className="cx-hint"><Q code="P" /> Driver access ends when a driver is deactivated or the edition closes.</p>
          </Card>
        </>
      ) : null}

      {tab === "rules" ? (
        <div className="grid2">
          <Card>
            <h3>Requests</h3>
            <KV rows={[["Requests open", <span key="o">{e.requestsOpen} <Q code="Q10" /></span>], ["Deadline", e.deadline], ["Slot response window", "48 hours"], ["Ready-to-receive cutoff", "30 min before slot"], ["Staging buffer", "2 days"]]} />
          </Card>
          <Card>
            <h3>Photos and priority</h3>
            <KV rows={[["Required photos", REQUIRED_PHOTOS.join(", ")], ["Optional photos", OPTIONAL_PHOTOS.join(", ")], ["Priority reasons", <span key="pr">{PRIORITY_REASONS.map((p) => `${p.label} (${p.weight})`).join(", ")} <Q code="P" text="proposed" /></span>], ["Priority reason required", "Yes"]]} />
          </Card>
          <QBox code="Q1">
            <b>Payment mode</b>{" "}
            <Alt<PaymentMode> value={e.paymentMode} options={[["gateway", "Gateway (chosen)"], ["tracked", "Tracked"]]} onChange={(mode) => dispatch({ type: "SET_PAYMENT_MODE", mode })} />
            <p className="cx-hint" style={{ marginTop: 6 }}>Graeme chose a gateway in the app. Which gateway is still open. Switch to tracked to see how camps pay by EFT and you record it.</p>
          </QBox>
          <QBox code="Q12">
            <b>Contents list</b>
            <Choice label="Required for every container" selected={e.contentsRequired} onToggle={() => dispatch({ type: "SET_CONTENTS_REQUIRED", required: !e.contentsRequired })} />
          </QBox>
          <QBox code="Q17">
            <b>Terms text</b>
            <p className="cx-hint">Container transport terms and Quaggafontein rules. Wording and owner to come.</p>
          </QBox>
        </div>
      ) : null}
    </Console>
  );
}
