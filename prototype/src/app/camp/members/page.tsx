"use client";

import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Chip, Icon, KV } from "@/components/ui.tsx";
import { PEOPLE } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";

export default function Members() {
  const { state, dispatch, toast } = useStore();
  const camp = activeCamp(state);
  const me = camp.members.find((m) => m.email === PEOPLE.alice.email);
  const iLead = me?.role === "lead";
  const leads = camp.members.filter((m) => m.role === "lead" && m.status === "active");
  return (
    <PhoneApp title="Camp" tab="camp">
      <h2>{camp.name}</h2>
      <KV rows={[
        [`${state.edition.year} registration`, <Chip key="r" tone={camp.registration === "Approved" ? "success" : "warning"}>{camp.registration}</Chip>],
        ["ERF", camp.erf ?? "Not placed yet"],
        ["Map position", camp.mapPos ?? "Not placed yet"],
      ]} />
      <p className="sec">People who can manage containers</p>
      <div className="cx-card cx-stack" style={{ padding: 0, gap: 0 }}>
        {camp.members.map((m, i) => {
          const isMe = m.email === PEOPLE.alice.email;
          let action = null;
          if (m.status === "invited") action = <Btn variant="ghost" onClick={() => toast(`Invite sent again to ${m.email}.`)}>Resend</Btn>;
          else if (isMe && m.role === "lead") {
            const alt = camp.members.find((x) => x.role === "alternate" && x.status === "active");
            action = alt ? <Btn variant="ghost" onClick={() => { dispatch({ type: "HAND_OVER_LEAD", campId: camp.id, email: alt.email }); toast(`${alt.name} is now the lead.`); }}>Hand over lead</Btn> : null;
          } else if (iLead && !isMe) {
            const lastLead = m.role === "lead" && leads.length < 2;
            action = lastLead ? null : <Btn variant="ghost" onClick={() => { dispatch({ type: "REMOVE_MEMBER", campId: camp.id, email: m.email }); toast(`${m.name || m.email} can't manage containers any more.`); }}>Remove</Btn>;
          }
          return (
            <div key={m.email}>
              {i > 0 && <hr style={{ margin: 0 }} />}
              <div className="cx-spread" style={{ padding: "12px 16px" }}>
                <div>
                  <b>{m.name || m.email}</b>{isMe ? " (you)" : ""}
                  <div className="cx-hint">{m.status === "invited" ? `Invited ${m.invitedOn ?? ""} · not joined yet` : m.role === "lead" ? "Lead" : "Alternate contact"}</div>
                </div>
                {action}
              </div>
            </div>
          );
        })}
      </div>
      <p className="cx-hint">A camp always keeps at least one lead, so the last lead can&apos;t be removed.</p>
      <Btn variant="secondary" block href="/camp/invite"><Icon name="plus" />Invite someone</Btn>
    </PhoneApp>
  );
}
