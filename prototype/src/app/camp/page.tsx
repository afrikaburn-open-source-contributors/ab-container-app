"use client";

import { activeCamp, ContainerCard } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Icon, Q, QBox, TextLink, Timeline } from "@/components/ui.tsx";
import { plural } from "@/lib/format.ts";
import { campRequests, isPaid, paymentStatus, requestFor } from "@/lib/model.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";
import type { State } from "@/lib/types.ts";

/** Why the main button can't be pressed, or null when it can (04 §4.2). */
function requestBlocker(s: State, campId: string): string | null {
  const camp = s.camps.find((c) => c.id === campId)!;
  const mine = s.containers.filter((c) => c.campId === campId && !c.archived);
  const year = s.edition.year;
  if (camp.registration !== "Approved") return `Transport requests open once your ${year} registration is approved. Current status: ${camp.registration}.`;
  if (s.phase === "setup") return `Requests open ${s.edition.requestsOpen}.`;
  if (s.phase !== "requests_open") return `Requests closed ${s.edition.deadline}. To change a request, open it under Requests.`;
  const free = mine.filter((c) => !requestFor(s, c.code));
  if (!free.length) return "All your containers are requested.";
  if (!free.some((c) => c.yearStatus === "confirmed")) return "Confirm containers first.";
  return null;
}

export default function Home() {
  const { state } = useStore();
  const camp = activeCamp(state);
  const year = state.edition.year;
  const mine = state.containers.filter((c) => c.campId === camp.id && !c.archived);

  if (!mine.length) {
    return (
      <PhoneApp title="Containers" tab="containers">
        <div style={{ textAlign: "center", padding: "24px 8px" }}>
          <Icon name="box" size={56} style={{ color: "var(--primary)" }} />
          <h1 style={{ marginTop: 12 }}>No containers yet</h1>
          <p className="muted" style={{ marginTop: 8 }}>Welcome! Here&apos;s how it works.</p>
        </div>
        <Timeline items={[
          { state: "now", title: "Register each container once", small: "Its code, size, where it's stored and a few photos." },
          { state: "todo", title: "Confirm and request each year", small: "Tell AB which ones are coming, pick a preferred slot and pay." },
          { state: "todo", title: "Delivered to your ERF", small: "And taken back to storage after the event." },
        ]} />
        <Btn block href="/camp/register">Register your first container</Btn>
      </PhoneApp>
    );
  }

  const reqs = campRequests(state, camp.id).filter((r) => r.lines.some((l) => l.slotState !== "cancelled"));
  const requested = mine.filter((c) => requestFor(state, c.code)).length;
  const confirmed = mine.filter((c) => c.yearStatus === "confirmed" || requestFor(state, c.code)).length;
  const unconfirmed = mine.filter((c) => c.yearStatus !== "confirmed" && !requestFor(state, c.code));
  const offered = reqs.find((r) => r.lines.some((l) => l.slotState === "offered"));
  const unpaid = reqs.find((r) => !isPaid(r));
  const toClaim = state.camps.filter((c) => c.unclaimed && c.claimContact?.email === PEOPLE.alice.email);
  const blocker = requestBlocker(state, camp.id);
  const drafting = state.draft?.campId === camp.id;

  // One banner at a time, in this order (wireframe cl-home notes).
  let banner = null;
  if (state.phase === "operations" && reqs.length) {
    banner = <Banner title="Delivery week" icon="truck">See where your containers are. <TextLink href="/camp/today">Open delivery day</TextLink></Banner>;
  } else if (state.phase === "post_event" && reqs.length) {
    banner = <Banner tone="warning" title="Packed up?" icon="box">Tell AB when your containers are closed and ready for collection. <TextLink href="/camp/after">After the event</TextLink></Banner>;
  } else if (offered) {
    banner = <Banner tone="warning" title="AB offered a different slot" icon="alert">Respond by {offered.respondBy ?? state.edition.respondBy}. <TextLink href={`/camp/request/offer?ref=${offered.ref}`}>See the offer</TextLink></Banner>;
  } else if (toClaim.length) {
    banner = <Banner title="Containers from 2026 to claim" icon="mail">{toClaim.map((c) => c.name).join(", ")}. <TextLink href="/camp/claim/email">Claim them</TextLink></Banner>;
  } else if (unpaid && paymentStatus(unpaid) !== "refunded") {
    banner = <Banner tone="warning" title={`Request ${unpaid.ref} isn't paid`} icon="alert">Nothing is delivered until it&apos;s paid. <TextLink href={`/camp/request?ref=${unpaid.ref}`}>Pay now</TextLink></Banner>;
  } else if (unconfirmed.length && (state.phase === "setup" || state.phase === "requests_open")) {
    banner = <Banner tone="warning" title={`Confirm your containers for ${year}`} icon="alert">{plural(unconfirmed.length, "container")} {unconfirmed.length === 1 ? "isn't" : "aren't"} confirmed yet. <TextLink href="/camp/confirm">Confirm now</TextLink></Banner>;
  } else if (!camp.erf) {
    banner = <Banner title="No ERF yet" icon="pin">AB places your camp on the map before build week.</Banner>;
  }

  const phaseHint = state.phase === "setup" ? `Requests open ${state.edition.requestsOpen}`
    : state.phase === "requests_open" ? <>Requests open until {state.edition.deadline} <Q code="Q10" text="example date" /></>
    : state.phase === "assignment" ? "Requests closed. AB is assigning slots."
    : state.phase === "operations" ? "Build week" : state.phase === "post_event" ? "After the event" : "Year closed";

  return (
    <PhoneApp title="Containers" tab="containers">
      <div className="cx-card" style={{ background: "var(--info-tint)", border: 0 }}>
        <b>{year}: {confirmed} of {mine.length} confirmed · {requested} requested</b>
        <div className="cx-hint">{phaseHint}</div>
      </div>
      {banner}
      {state.phase === "requests_open" || state.phase === "setup" || blocker?.startsWith("Transport") ? (
        <div>
          <Btn block href={blocker ? undefined : "/camp/request/new"} disabled={!!blocker}>{drafting ? "Continue your request" : `Request transport for ${year}`}</Btn>
          {blocker ? <span className="cx-btn-reason">{blocker} {blocker.startsWith("Transport") ? <Q code="Q8" text="status comes from" /> : null}</span> : null}
        </div>
      ) : null}
      {mine.map((c) => (
        <ContainerCard key={c.code} s={state} c={c} href={`/camp/container?code=${c.code}`}
          action={c.yearStatus !== "confirmed" && !requestFor(state, c.code) && (state.phase === "setup" || state.phase === "requests_open") ? `Confirm for ${year}` : undefined} />
      ))}
      <Btn variant="secondary" block href="/camp/register"><Icon name="plus" />Register another container</Btn>
      {camp.registration !== "Approved" ? (
        <QBox code="P"><p style={{ fontSize: 14 }}>Proposed change from the reference mockup: the registry stays open while registration is pending, only Request transport waits. The server rejects a request from an unapproved camp, not only the screen.</p></QBox>
      ) : null}
    </PhoneApp>
  );
}
