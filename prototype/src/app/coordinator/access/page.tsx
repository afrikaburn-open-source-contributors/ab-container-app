"use client";

import { useState } from "react";
import { Console } from "@/components/frames.tsx";
import { Btn, Card, Chip, Field, QBox, Select, Table, TextLink } from "@/components/ui.tsx";
import { PEOPLE } from "@/lib/seed.ts";
import { useStore } from "@/lib/store.tsx";

const ROLES = ["Coordinator", "Finance (sees and records payments)", "Read-only"];

export default function Access() {
  const { state, dispatch, toast } = useStore();
  const [staff, setStaff] = useState<{ name: string; role: string; since: string }[]>([
    { name: PEOPLE.kim.name, role: "Coordinator", since: "2026" },
    { name: "finance@example.com", role: ROLES[1], since: "–" },
    { name: "org-staff@example.com", role: ROLES[2], since: "–" },
  ]);
  const [email, setEmail] = useState("");
  const [role, setRole] = useState(ROLES[2]);
  return (
    <Console tab="Access">
      <h2>Staff access</h2>
      <QBox code="Q11"><p>Answered: two extra roles, the same in both apps. Read-only sees everything and changes nothing. Finance sees and records payments.</p></QBox>
      <Table head={["Name", "Role", "Since", ""]} rows={[
        ...staff.map((p, i) => [p.name, p.role, p.since, i === 0 ? <span key="y" className="cx-hint">You</span> : <TextLink key="r" onClick={() => { setStaff(staff.filter((_, j) => j !== i)); toast("Access removed."); }}>Remove</TextLink>]),
        ...state.drivers.map((d) => [d.name, `Driver · ${d.convoy} · until the edition closes`, d.account === "active" ? "Jan 2027" : <Chip key="i" tone="warning">Invited</Chip>,
          d.id === "jabu" ? <span key="j" className="cx-hint">Used in the demo</span> : <TextLink key="d" onClick={() => { dispatch({ type: "SET_DRIVER_ACCOUNT", id: d.id, account: "inactive" }); toast("Driver deactivated."); }}>Deactivate</TextLink>]),
      ]} />
      <Card>
        <h3>Add a person</h3>
        <div className="grid2">
          <Field label="Email" value={email} onChange={setEmail} type="email" placeholder="name@example.com" />
          <Select label="Role" value={role} onChange={setRole} options={ROLES.map((r) => ({ value: r, label: r }))} />
        </div>
        <div className="cx-row"><Btn disabled={!/^\S+@\S+\.\S+$/.test(email)} onClick={() => { setStaff([...staff, { name: email.trim(), role, since: state.clock.day }]); setEmail(""); toast("Added. They sign in with their AfrikaBurn account."); }}>Add person</Btn></div>
        <p className="cx-hint">Drivers are invited from Setup. Only coordinators manage access.</p>
      </Card>
    </Console>
  );
}
