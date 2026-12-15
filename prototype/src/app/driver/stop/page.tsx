"use client";

import { SITE_MAP, stepsFor } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Banner, Btn, Empty, Icon, Q, TextLink, Timeline } from "@/components/ui.tsx";
import { STORAGE_SHORT } from "@/lib/format.ts";
import { getCamp, getContainer, requestFor } from "@/lib/model.ts";
import { deviceStage, stageOrder } from "@/lib/reducer.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function Stop() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const run = state.runs.find((r) => r.id === useParam("run"));
  const code = useParam("code");
  const c = getContainer(state, code);
  const found = requestFor(state, code);
  if (!run || !c || !found) return <SiteApp device="driver" title="Stop" back="/driver"><Empty>That stop isn&apos;t in this moment of the demo.</Empty></SiteApp>;
  const camp = getCamp(state, found.req.campId)!;
  const idx = run.codes.indexOf(code);
  const st = deviceStage(state, "driver", code);
  const steps = stepsFor(run, STORAGE_SHORT[found.line.postStorage]);
  const reached = (stage: (typeof steps)[number]["stage"]) => !!st.stage && stageOrder(st.stage) >= stageOrder(stage);
  const next = steps.find((s) => !reached(s.stage));
  const issues = state.issues.filter((i) => i.code === code && i.status !== "resolved");
  const queuedIssue = state.devices.driver.queue.some((a) => a.kind === "issue" && a.code === code);
  const base = `/driver/stop?run=${run.id}&code=`;
  const nextCode = run.codes[idx + 1];
  const tap = () => {
    if (!next) return;
    if (next.stage === "delivered") { go(`/driver/confirm?run=${run.id}&code=${code}`); return; }
    dispatch({ type: "DRIVER_STAGE", runId: run.id, code, stage: next.stage, proof: next.stage === "at_quagga" || next.stage === "returned" ? { photo: true, signature: false, signedBy: "" } : undefined });
    toast(state.devices.driver.online ? `${next.tap}: sent.` : `${next.tap}: saved. It sends at the gate.`);
  };
  const dest = run.kind === "delivery" ? `drop at ERF` : run.kind === "staging" ? `${STORAGE_SHORT[c.storage]} → Quagga` : `ERF → ${STORAGE_SHORT[found.line.postStorage]}`;
  return (
    <SiteApp device="driver" title={`Stop ${idx + 1} of ${run.codes.length}`} back={`/driver/run?id=${run.id}`}>
      <div style={{ textAlign: "center" }}>
        <span className="cx-code cx-code--xl">{code.split("-")[0]}<b>{code.split("-")[1]}</b></span>
        <div style={{ marginTop: 4 }}>{c.size} m · {dest}</div>
        {run.kind !== "staging" ? <><div className="cx-erf">{camp.erf}</div><div>{camp.mapPos}</div></> : null}
      </div>
      {run.kind !== "staging" ? SITE_MAP(camp.erf ?? "", false) : null}
      {issues.length || queuedIssue ? <Banner tone="danger" title="Issue flagged" icon="flag">{issues[0]?.type ?? "Waiting to send"}. You can still finish this stop on the same run.</Banner> : null}
      {run.kind === "delivery" ? (
        <a className="cx-btn cx-btn--secondary cx-btn--big" href={`tel:${found.req.cp.phone.replace(/\s/g, "")}`}><Icon name="phone" />Call {found.req.cp.name}</a>
      ) : null}
      <Timeline items={steps.map((s) => ({
        state: reached(s.stage) ? "done" : s === next ? "now" : "todo",
        title: s.label,
        small: reached(s.stage) && st.stage === s.stage ? st.at?.split(", ")[1] : s === next ? "Tap when it happens" : undefined,
      }))} />
      {next ? <Btn block big onClick={tap}>{next.tap}</Btn> : (
        <>
          <Banner tone="success" title="Done" icon="check">{st.pending ? "Waiting to send at the gate." : "Sent."}</Banner>
          {nextCode ? <Btn block big href={`${base}${nextCode}`}>Next: stop {idx + 2}, {nextCode}</Btn> : <Btn block big href={`/driver/run?id=${run.id}`}>Back to the manifest</Btn>}
        </>
      )}
      <div className="cx-row" style={{ justifyContent: "space-between" }}>
        <span className="cx-hint">Undo last tap <Q code="P" /></span>
        {next ? <TextLink href={`/driver/flag?run=${run.id}&code=${code}`}>Flag an issue</TextLink> : null}
      </div>
    </SiteApp>
  );
}
