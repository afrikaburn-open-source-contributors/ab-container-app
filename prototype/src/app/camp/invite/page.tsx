"use client";

import { useState } from "react";
import { activeCamp } from "@/components/camp.tsx";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Field, Radio } from "@/components/ui.tsx";
import { useGo, useStore } from "@/lib/store.tsx";

export default function Invite() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const camp = activeCamp(state);
  const [addr, setAddr] = useState("kim@example.com");
  const [name, setName] = useState("");
  const [role, setRole] = useState<"lead" | "alternate">("alternate");
  const valid = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(addr);
  const exists = camp.members.some((m) => m.email === addr);
  return (
    <PhoneApp title="Invite" back="/camp/members">
      <h2>Invite someone to help</h2>
      <p>They&apos;ll be able to register containers, request transport and make changes for {camp.name}.</p>
      <Field label="Email" value={addr} onChange={setAddr} type="email" inputMode="email" error={exists ? "They're already on this camp." : undefined} />
      <Field label="Name (optional)" value={name} onChange={setName} />
      <Radio label="Alternate contact" sub="Can do everything except remove people" selected={role === "alternate"} onToggle={() => setRole("alternate")} />
      <Radio label="Lead" sub="Can also manage people" selected={role === "lead"} onToggle={() => setRole("lead")} />
      <Btn block disabled={!valid || exists} onClick={() => {
        dispatch({ type: "INVITE_MEMBER", campId: camp.id, email: addr, name, role });
        toast(`Invite emailed to ${addr} (N3). See it under Emails.`);
        go("/camp/members");
      }}>Send invite</Btn>
    </PhoneApp>
  );
}
