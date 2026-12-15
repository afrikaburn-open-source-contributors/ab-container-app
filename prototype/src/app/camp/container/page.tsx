"use client";

import { routeStops } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn, Chip, Code, Empty, KV, Photo, RouteStrip, Table, TextLink } from "@/components/ui.tsx";
import { STORAGE_NAMES, STORAGE_SHORT } from "@/lib/format.ts";
import { campStatus, getContainer, getSlot, requestFor, slotShort } from "@/lib/model.ts";
import { OPTIONAL_PHOTOS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useParam, useStore } from "@/lib/store.tsx";

export default function ContainerDetail() {
  const { state } = useStore();
  const code = useParam("code");
  const c = getContainer(state, code);
  if (!c) return <PhoneApp title="Container" back="/camp"><Empty>That container isn&apos;t in this demo any more. Reset the demo or pick another.</Empty></PhoneApp>;
  const found = requestFor(state, c.code);
  const st = campStatus(state, c);
  const slot = getSlot(state, found?.line.slotId ?? found?.line.preferredSlotId);
  const stops = routeStops(c, found?.line.stage ?? null, found && found.line.postStorage !== c.storage ? STORAGE_SHORT[found.line.postStorage] : undefined);
  if (slot && !found?.line.stage) stops[stops.length - 2][2] = slotShort(slot);
  const labels = [...new Set([...REQUIRED_PHOTOS, ...OPTIONAL_PHOTOS, ...Object.keys(c.photos)])];
  return (
    <PhoneApp title={c.code} back="/camp">
      <div className="cx-spread"><h1>{c.name}</h1><Code code={c.code} /></div>
      <RouteStrip stops={stops} label={`Route for ${c.code}`} />
      {c.notOurs ? <Banner title="You told AB this isn't yours any more" icon="info">It stays on your list until AB has sorted it out.</Banner> : null}
      {c.verification === "new" ? <Banner title="New: AB may check the details" icon="info">You can request transport for it meanwhile.</Banner> : null}
      <KV rows={[
        ["Size", `${c.size} m`],
        ["Stored at", STORAGE_NAMES[c.storage]],
        ["Good standing", c.goodStanding ? <Chip tone="success">Yes</Chip> : c.standing?.status === "pending" ? <Chip tone="warning">Applied, waiting for AB</Chip> : c.standing?.status === "declined" ? <Chip tone="danger">Declined</Chip> : "No"],
        [String(state.edition.year), <Chip key="y" tone={st.tone}>{st.text}</Chip>],
        ...(found ? [["Request", <TextLink key="r" href={`/camp/request?ref=${found.req.ref}`}>{found.req.ref}</TextLink>] as [string, React.ReactNode]] : []),
        ...(c.contents ? [["Contents", c.contents] as [string, string]] : []),
      ]} />
      <div className="cx-photos">{labels.map((p) => <Photo key={p} label={p} has={!!c.photos[p]} />)}</div>
      <p className="sec">History</p>
      {c.history.length ? (
        <Table head={["Year", "Slot", "Returned to"]} rows={c.history.map((h) => [String(h.year), h.slot, h.returnedTo])} />
      ) : <p className="muted">No years yet.</p>}
      <Btn variant="secondary" block href={`/camp/container/edit?code=${c.code}`}>Edit details</Btn>
      <div className="cx-row" style={{ justifyContent: "space-between" }}>
        {!c.goodStanding && c.standing?.status !== "pending" ? <TextLink href={`/camp/container/standing?code=${c.code}`}>Apply for good standing</TextLink> : <span />}
        {!c.notOurs ? <TextLink href={`/camp/container/not-ours?code=${c.code}`}>No longer ours?</TextLink> : null}
      </div>
    </PhoneApp>
  );
}
