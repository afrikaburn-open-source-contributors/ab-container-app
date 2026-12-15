"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Btn, Card, Chip, Code, Dialog, Field, Photo, Q, Stat, Table, TextLink } from "@/components/ui.tsx";
import { STORAGE_SHORT } from "@/lib/format.ts";
import { getCamp } from "@/lib/model.ts";
import { OPTIONAL_PHOTOS, REQUIRED_PHOTOS } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";
import type { Container } from "@/lib/types.ts";

const VER_TONE: Record<Container["verification"], string> = { new: "info", verified: "", flagged: "danger", migrated: "outline" };
const VER_LABEL: Record<Container["verification"], string> = { new: "New", verified: "Verified", flagged: "Flagged", migrated: "Migrated" };

export default function Registry() {
  const { state, dispatch, toast } = useStore();
  const [q, setQ] = useState("");
  const [note, setNote] = useState<{ code: string; kind: "flag" | "decline" | "approve"; text: string } | null>(null);
  const live = state.containers.filter((c) => !c.archived);
  const camps = new Set(live.map((c) => c.campId));
  const fresh = live.filter((c) => c.verification === "new");
  const applications = live.filter((c) => c.standing?.status === "pending");
  const notOurs = live.filter((c) => c.notOurs);
  const reaching = live.filter((c) => !c.goodStanding && c.yearsActive >= 2);
  const shown = live.filter((c) => !q || `${c.code} ${c.name} ${getCamp(state, c.campId)?.name}`.toLowerCase().includes(q.toLowerCase()));

  const dialog = note ? (
    <Dialog title={note.kind === "flag" ? `Flag ${note.code}` : `${note.kind === "approve" ? "Approve" : "Decline"} good standing for ${note.code}`} onClose={() => setNote(null)}
      actions={<><Btn variant="secondary" onClick={() => setNote(null)}>Cancel</Btn><Btn disabled={note.kind !== "approve" && !note.text.trim()} onClick={() => {
        if (note.kind === "flag") { dispatch({ type: "VERIFY_CONTAINER", code: note.code, ok: false, note: note.text }); toast("Flagged. The lead was emailed (N25)."); }
        else { dispatch({ type: "DECIDE_STANDING", code: note.code, approve: note.kind === "approve", note: note.text }); toast(`Good standing ${note.kind === "approve" ? "approved" : "declined"}. The lead was emailed (N26).`); }
        setNote(null);
      }}>Send</Btn></>}>
      <Field label={note.kind === "approve" ? "Note (optional)" : "What needs fixing (required)"} value={note.text} onChange={(text) => setNote({ ...note, text })} multiline />
    </Dialog>
  ) : null;

  return (
    <Console tab="Registry" dialog={dialog}>
      <div className="cx-tally">
        <Stat v={live.length} k={`containers, ${camps.size} camps`} />
        <Stat v={live.filter((c) => c.goodStanding).length} k="good standing" />
        <Stat v={reaching.length} k="reaching standing" />
        <Stat v={fresh.length} k="new, unverified" tone={fresh.length ? "warn" : ""} />
        <Stat v={live.filter((c) => c.claim === "unclaimed").length} k="migrated, unclaimed" />
      </div>
      <div className="grid2">
        <Card>
          <h3>New containers ({fresh.length})</h3>
          {fresh.length ? fresh.map((c) => (
            <div key={c.code} className="cx-stack">
              <div className="cx-spread">
                <span><Code code={c.code} /> {getCamp(state, c.campId)?.name} · {c.size} m · {c.name}</span>
                <span className="cx-row">
                  <TextLink onClick={() => { dispatch({ type: "VERIFY_CONTAINER", code: c.code, ok: true, note: "" }); toast(`${c.code} verified.`); }}>Verify</TextLink>
                  <TextLink onClick={() => setNote({ code: c.code, kind: "flag", text: "" })}>Flag and notify</TextLink>
                </span>
              </div>
              <div className="cx-photos">{[...REQUIRED_PHOTOS, ...OPTIONAL_PHOTOS].map((p) => <Photo key={p} label={p} has={!!c.photos[p]} />)}</div>
            </div>
          )) : <p className="cx-hint">Nothing to verify. Containers a camp registers itself land here.</p>}
        </Card>
        <Card>
          <div className="cx-spread"><h3>Good standing applications ({applications.length})</h3><Q code="P" /></div>
          {applications.length ? applications.map((c) => (
            <div key={c.code} className="cx-stack">
              <div className="cx-spread">
                <span><Code code={c.code} /> {getCamp(state, c.campId)?.name} · {c.yearsActive} years</span>
                <span className="cx-row">
                  <TextLink onClick={() => setNote({ code: c.code, kind: "approve", text: "" })}>Approve</TextLink>
                  <TextLink onClick={() => setNote({ code: c.code, kind: "decline", text: "" })}>Decline</TextLink>
                </span>
              </div>
              {c.standing?.note ? <p className="cx-hint">&quot;{c.standing.note}&quot;</p> : null}
              <div className="cx-photos"><Photo label="Camo paint" has={!!c.photos["Camo paint"]} /><Photo label="Front with code" has={!!c.photos["Front with code"]} /><Photo label="Side" has={!!c.photos["Side"]} /></div>
            </div>
          )) : <p className="cx-hint">None waiting. A lead applies from the container&apos;s page once it has 2 active years and camo paint. <Q code="Q5" /></p>}
        </Card>
      </div>
      {notOurs.length ? (
        <Card>
          <h3>Reported as not ours ({notOurs.length})</h3>
          <Table head={["Code", "Camp", "Reason", "Detail", ""]} rows={notOurs.map((c) => [
            <Code key="c" code={c.code} />, getCamp(state, c.campId)?.name, c.notOurs!.reason, c.notOurs!.detail || "–",
            <TextLink key="a" onClick={() => { dispatch({ type: "RESOLVE_NOT_OURS", code: c.code }); toast(`${c.code} archived.`); }}>Archive</TextLink>,
          ])} />
        </Card>
      ) : null}
      <Card>
        <div className="cx-spread"><h3>All containers</h3><Field label="Search" value={q} onChange={setQ} placeholder="Code, name or camp" /></div>
        <Table head={["Code", "Name", "Camp", "Size", "Storage", "Standing", "Years", "Last used", "Verification", "Claim"]} rows={shown.map((c) => [
          <Code key="c" code={c.code} />, c.name || "–", getCamp(state, c.campId)?.name, `${c.size} m`, STORAGE_SHORT[c.storage],
          c.goodStanding ? <Chip key="g" tone="success">Yes</Chip> : "–", c.yearsActive, c.lastUsed ?? "–",
          <Chip key="v" tone={VER_TONE[c.verification]}>{VER_LABEL[c.verification]}</Chip>,
          c.claim === "unclaimed" ? <Chip key="u" tone="outline">Unclaimed</Chip> : c.claim === "claimed" ? "Claimed" : "–",
        ])} />
        <p className="cx-hint"><Q code="P" /> Adding a container by hand, transferring one to another camp and archiving are in the spec but left out of this demo.</p>
      </Card>
    </Console>
  );
}
