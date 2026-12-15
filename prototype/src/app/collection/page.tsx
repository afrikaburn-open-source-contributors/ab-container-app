"use client";

import { cpRequests, readyOnDevice } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Banner, Btn, Code, Empty, Icon, KV, Lite, Q, TextLink } from "@/components/ui.tsx";
import { shortStamp } from "@/lib/format.ts";
import { getCamp, getContainer, getSlot, slotLabel } from "@/lib/model.ts";
import { deviceStage } from "@/lib/reducer.ts";
import { PEOPLE } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";

export default function CollectionHome() {
  const { state, dispatch, toast } = useStore();
  const d = state.devices.cp;
  const today = state.clock.day;
  const reqs = cpRequests(state);
  if (!reqs.length) {
    return <SiteApp device="cp" title="Your deliveries"><Empty>No confirmed delivery for Ren yet. Pick the &quot;Build week&quot; moment in the demo bar.</Empty></SiteApp>;
  }
  const req = reqs[0];
  const camp = getCamp(state, req.campId)!;
  const lines = req.lines.filter((l) => l.slotState === "confirmed");
  const slot = getSlot(state, lines[0].slotId);
  const run = state.runs.find((r) => r.kind === "delivery" && r.codes.some((c) => lines.some((l) => l.code === c))) ?? state.runs.find((r) => r.kind === "delivery" && r.slotId === slot?.id);
  const ready = readyOnDevice(state, "cp", camp.id);
  const stages = lines.map((l) => ({ l, st: deviceStage(state, "cp", l.code) }));
  const delivered = stages.filter((x) => x.st.stage === "delivered" || x.st.stage === "awaiting_collection");
  const unpaid = lines.filter((l) => !run?.codes.includes(l.code));

  // Before build week: save to the phone while there is signal.
  if (!d.saved) {
    return (
      <SiteApp device="cp" title="Your deliveries">
        <div className="cx-card cx-stack">
          <h3>{camp.name}</h3>
          <KV rows={[["Slot", slotLabel(slot)], ["ERF", `${camp.erf} · ${camp.mapPos}`], ["Driver", `${PEOPLE.jabu.name} · ${PEOPLE.jabu.phone}`]]} />
          <div className="cx-row">{lines.map((l) => <span key={l.code}><Code code={l.code} /> {getContainer(state, l.code)?.size} m</span>)}</div>
        </div>
        <Btn block big disabled={!d.online} onClick={() => { dispatch({ type: "DEVICE_SAVE", device: "cp" }); toast("Saved to this phone."); }}>Save to this phone</Btn>
        {!d.online ? <span className="cx-btn-reason">Find signal first.</span> : null}
        <Lite>Saved once, about 120 KB including the site map. After this the screens work with no signal.</Lite>
        <p className="cx-hint"><Q code="P" text="K3" /> You only see the deliveries you meet.</p>
      </SiteApp>
    );
  }

  return (
    <SiteApp device="cp" title="Delivery today">
      {d.online && d.lastSync?.startsWith(today) === false && !ready.at ? (
        <Banner tone="success" title="Saved to this phone for offline use ✓" icon="check">Slot, ERF, containers, driver and site map.</Banner>
      ) : null}
      {delivered.length === lines.length ? (
        <>
          <Banner tone="success" title={lines.length === 1 ? "Your container is delivered" : "All your containers are delivered"} icon="check" />
          {delivered.map(({ l, st }) => <div key={l.code} className="cx-card cx-spread"><span><Code code={l.code} /> {getContainer(state, l.code)?.size} m</span><b>{st.at?.split(", ")[1]}</b></div>)}
          <p className="cx-hint">Confirmed by driver.</p>
        </>
      ) : (
        <>
          <div style={{ textAlign: "center" }}>
            <div className="cx-hint">Your ERF</div>
            <div className="cx-erf">{camp.erf}</div>
            <div>{camp.mapPos}</div>
          </div>
          <div className="cx-card">
            <KV rows={[
              ["Slot", `${slot?.day}, ${slot?.start}–${slot?.end}`],
              ["Containers", lines.map((l) => `${l.code} (${getContainer(state, l.code)?.size} m)`).join(", ")],
              ...(delivered.length ? [["Delivered", delivered.map(({ l, st }) => `${l.code} ${st.at?.split(", ")[1]}`).join(", ")] as [string, string]] : []),
            ]} />
          </div>
          {unpaid.length ? <Banner tone="warning" title="Not on the truck yet" icon="alert">{unpaid.map((l) => l.code).join(", ")} isn&apos;t paid, so it isn&apos;t on a delivery run. The camp lead can pay in the app.</Banner> : null}
          {ready.pending ? (
            <>
              <Banner tone="warning" title={`Saved at ${ready.at?.split(", ")[1]}`} icon="clock">It&apos;ll send when you reach wifi. Walk to the wifi box now.</Banner>
              <Btn block big onClick={() => { dispatch({ type: "DEVICE_ONLINE", device: "cp", online: true }); toast("Sent. AB knows you're ready."); }}>I&apos;m at the wifi box: send now</Btn>
              <p className="cx-hint">Covers all your deliveries today. Try to send 30 minutes before your slot. Nothing is blocked if you&apos;re late.</p>
            </>
          ) : ready.at ? (
            <>
              <Banner tone="success" title={`AB knows you're ready ✓ ${shortStamp(ready.at, today)}`} icon="check" />
              {run ? <div className="cx-card"><b>Latest</b><p>{run.convoy ?? "Convoy 1"} is planned to leave Quagga for your slot at {slot?.start}.</p><span className="cx-asof">Driver&apos;s last update {shortStamp(run.lastSync, today) || "not yet"}</span></div> : null}
              <p style={{ fontWeight: 700 }}>{d.online ? "Head back to your ERF to meet the truck." : "Wait at your ERF for the truck."}</p>
            </>
          ) : (
            <div>
              <Btn block big onClick={() => { dispatch({ type: "CP_READY", campId: camp.id }); toast(d.online ? "Sent. AB knows you're ready." : "Saved on this phone. Walk to the wifi box."); }}>I&apos;m ready to receive</Btn>
              <span className="cx-btn-reason" style={{ textAlign: "center" }}>Needs wifi to send. It waits on your phone until then.</span>
            </div>
          )}
          <div className="cx-card cx-stack">
            <b>Driver</b><div>{PEOPLE.jabu.name}, LosKop Transport</div>
            <a className="cx-btn cx-btn--secondary cx-btn--big" href={`tel:${PEOPLE.jabu.phone.replace(/\s/g, "")}`}><Icon name="phone" />{PEOPLE.jabu.phone}</a>
            <span className="cx-hint">A call may work from higher ground. The driver confirms delivery on their phone; they may ask you to sign on their screen.</span>
          </div>
          <div className="cx-row" style={{ justifyContent: "space-between" }}>
            <TextLink href="/collection/wifi">Where&apos;s the wifi box?</TextLink>
            <TextLink href="/collection/problem">Report a problem</TextLink>
          </div>
        </>
      )}
      <p className="cx-asof">What you see is as of {shortStamp(d.lastSync ?? undefined, today) || "your last save"}. Phones only update at the wifi box or the gate.</p>
    </SiteApp>
  );
}
