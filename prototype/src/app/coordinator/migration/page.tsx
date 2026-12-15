"use client";

import { Console } from "@/components/frames.tsx";
import { Banner, Btn, Card, Chip, Icon, Q, QBox, Stat, Table, TextLink } from "@/components/ui.tsx";
import { maskEmail } from "@/lib/format.ts";
import { useStore } from "@/lib/store.tsx";

const FILES = ["StorageApplication", "ContainerRegistration", "Invoice"];

export default function Migration() {
  const { state, dispatch, toast } = useStore();
  const step = state.migration.step;
  const migratedCamps = state.camps.filter((c) => c.claimContact || state.containers.some((x) => x.campId === c.id && (x.verification === "migrated" || x.claim)));
  const claimed = migratedCamps.filter((c) => !c.unclaimed);
  const unclaimed = migratedCamps.filter((c) => c.unclaimed);

  const steps = (
    <div className="cx-row">
      {(["upload", "dryrun", "committed"] as const).map((s, i) => (
        <Chip key={s} tone={s === step ? "info" : ["upload", "dryrun", "committed"].indexOf(step) > i ? "success" : "outline"}>{i + 1}. {s === "upload" ? "Upload" : s === "dryrun" ? "Dry run" : "Claim emails"}</Chip>
      ))}
    </div>
  );

  return (
    <Console tab="Migration">
      <Banner title="Sample data only" icon="info">The real import reads Base44 exports. Here the files are pretend: nothing is uploaded and the numbers are examples from the spec (07 §7.3).</Banner>
      {steps}
      {step === "upload" ? (
        <>
          <h2>Import from Base44</h2>
          <div className="grid3">
            {FILES.map((f) => (
              <Card key={f} style={{ borderStyle: "dashed", textAlign: "center" }}>
                <Icon name="upload" size={32} style={{ margin: "0 auto" }} />
                <b>{f}.csv</b>
                <Chip tone="success">Uploaded</Chip>
              </Card>
            ))}
          </div>
          <p>12 known test records will be excluded. 1 more looks like a test (&quot;Test camp 2&quot;) and needs a decision.</p>
          <div className="cx-row"><Btn onClick={() => { dispatch({ type: "MIGRATION_STEP", step: "dryrun" }); toast("Dry run done. Nothing has been written yet."); }}>Run dry run</Btn></div>
        </>
      ) : null}
      {step === "dryrun" ? (
        <>
          <div className="cx-tally"><Stat v="22" k="camps" /><Stat v="32" k="containers" /><Stat v="44" k="invitations" /></div>
          <Card>
            <h3>Warnings (4 groups)</h3>
            <Table head={["Warning", "Count", ""]} rows={[
              ["Codes that don't follow the usual pattern", "4", <TextLink key="a" onClick={() => toast("Each code would be fixed by hand here.")}>Fix</TextLink>],
              [<span key="b">No 2026 drop-off record <Q code="Q14" /></span>, "3", <TextLink key="b2" onClick={() => toast("Confirm where each one is.")}>Confirm location</TextLink>],
              ["Stored in 2026 at a yard AB doesn't use from 2027", "2", <TextLink key="c" onClick={() => toast("Pick Dani's Yard or Cape Town for each.")}>Choose location</TextLink>],
              [<span key="d">Outstanding 2026 balance <Q code="Q14" /></span>, "7 projects", <TextLink key="d2" onClick={() => toast("Finance gets a list. The app doesn't carry 2026 debt.")}>Download</TextLink>],
            ]} />
            <QBox code="Q16"><p>No good standing is set on import. Containers that went back to Quagga stay there until after AfrikaBurn {state.edition.year}, then keep Quagga storage only if they qualify (2 active years, camo paint).</p></QBox>
          </Card>
          <div className="cx-row">
            <Btn variant="secondary" onClick={() => dispatch({ type: "MIGRATION_STEP", step: "upload" })}>Back</Btn>
            <Btn onClick={() => { dispatch({ type: "MIGRATION_STEP", step: "committed" }); toast("Import committed. Camps start unclaimed."); }}>Commit import</Btn>
          </div>
        </>
      ) : null}
      {step === "committed" ? (
        <>
          <div className="cx-spread">
            <h2>Claim emails · {claimed.length} of {migratedCamps.length} camps claimed</h2>
            <div className="cx-row">
              <Q code="Q10" text="send date" />
              <Btn disabled={!unclaimed.length || state.migration.emailsSent} onClick={() => { dispatch({ type: "SEND_CLAIM_EMAILS" }); toast(`Claim emails sent (N1). See them under Emails in the demo bar.`); }}>
                {state.migration.emailsSent ? "Sent" : `Send to ${unclaimed.length} unclaimed`}
              </Btn>
            </div>
          </div>
          <Table head={["Camp", "Contact", "Status", <span key="r">Reminders <Q code="P" /></span>, ""]} rows={migratedCamps.map((c) => {
            const contact = c.claimContact?.email ?? c.members.find((m) => m.role === "lead")?.email ?? "";
            return [
              c.name, contact ? maskEmail(contact) : "–",
              c.unclaimed ? <Chip key="s" tone={state.migration.emailsSent ? "info" : "outline"}>{state.migration.emailsSent ? "Sent" : "Not sent"}</Chip> : <Chip key="s" tone="success">Claimed</Chip>,
              c.unclaimed && state.migration.emailsSent ? "0" : "–",
              c.unclaimed && state.migration.emailsSent ? <TextLink key="a" onClick={() => toast("Sent again (N1).")}>Resend</TextLink> : "",
            ];
          })} />
          <p className="cx-hint">Follow the claim as the lead: pick the project lead and open <TextLink href="/camp/claim/email">the claim email</TextLink>.</p>
        </>
      ) : null}
    </Console>
  );
}
