"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Empty, Q } from "@/components/ui.tsx";
import { plural } from "@/lib/format.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";

export default function ClaimEmail() {
  const { state } = useStore();
  const camp = state.camps.find((c) => c.unclaimed && c.claimContact?.email === PEOPLE.alice.email);
  if (!camp) return <PhoneApp bare><Empty>No claim email waiting for Alice. Reset the demo to claim Stofpad Saloon again.</Empty></PhoneApp>;
  const n = state.containers.filter((c) => c.campId === camp.id).length;
  return (
    <PhoneApp bare>
      <div className="cx-stack" style={{ paddingTop: 56 }}>
        <div className="mail">
          <div className="hdr">From: AfrikaBurn Containers<br />To: {PEOPLE.alice.email}<br />Subject: Claim your containers for {state.edition.year}</div>
          <p>Hi Alice,</p>
          <p style={{ marginTop: 8 }}>Container transport has a new home. Last year you looked after {plural(n, "container")} for {camp.name}. Claim them so you can request transport for {state.edition.year}.</p>
          <div style={{ margin: "16px 0" }}><Btn block href="/camp/claim?step=land">Claim your containers</Btn></div>
          <p className="cx-hint">This link is just for you and works for 30 days. Not you, or not involved any more? Let us know.</p>
        </div>
        <p className="cx-hint"><Q code="Q10" text="send date" /> Reminders at 7 and 14 days <Q code="P" />.</p>
      </div>
    </PhoneApp>
  );
}
