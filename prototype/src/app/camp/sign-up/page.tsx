"use client";

import { useState } from "react";
import { PhoneApp } from "@/components/frames.tsx";
import { Btn, Field, Q } from "@/components/ui.tsx";
import { PEOPLE } from "@/lib/seed.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

export default function SignUp() {
  const { dispatch } = useStore();
  const go = useGo();
  const addr = useParam("email") || PEOPLE.alice.email;
  const [name, setName] = useState(PEOPLE.alice.name);
  const [phone, setPhone] = useState(PEOPLE.alice.phone);
  return (
    <PhoneApp bare>
      <div className="cx-stack" style={{ paddingTop: 56, gap: 16 }}>
        <div><Q code="Q8" text="only if standalone sign-up is allowed" /></div>
        <h1>Check your email</h1>
        <p>We sent a sign-in link to <b>{addr}</b>. It works once and expires in 15 minutes.</p>
        <p className="notice">In this demo there is no email. Carry on below as if you had opened the link.</p>
        <div className="cx-card cx-stack">
          <h3>New here? A few details first</h3>
          <Field label="Your name" value={name} onChange={setName} />
          <Field label="Mobile number" value={phone} onChange={setPhone} type="tel" inputMode="tel" hint="AB needs this to reach you on delivery day. Any country, with the country code." />
          <Btn block disabled={!name.trim() || !phone.trim()} onClick={() => { dispatch({ type: "SET_ACTIVE_CAMP", campId: "dust-bunnies" }); go("/camp"); }}>Create my account</Btn>
        </div>
        <p className="cx-hint"><Q code="P" /> Linking to a Contributors App account later, using the same email, is part of the identity adapter.</p>
      </div>
    </PhoneApp>
  );
}
