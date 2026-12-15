"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Alt, Btn, Field, QBox, TextLink } from "@/components/ui.tsx";
import { useGo, useStore } from "@/lib/store.tsx";
import { useState } from "react";

export default function SignIn() {
  const { state, dispatch } = useStore();
  const go = useGo();
  const auth = state.demo.auth;
  const [emailAddr, setEmail] = useState("alice@example.com");
  const enter = () => { dispatch({ type: "SET_ACTIVE_CAMP", campId: "camp-404" }); go("/camp"); };
  return (
    <PhoneApp bare>
      <div style={{ display: "flex", flexDirection: "column", gap: 24, paddingTop: 56 }}>
        <div style={{ textAlign: "center" }}>
          <span className="cx-emblem" style={{ width: 64, height: 64, fontSize: 22, margin: "0 auto 16px" }}>AB</span>
          <h1>Containers</h1>
          <p className="muted" style={{ marginTop: 8 }}>Register once, request each year, delivered to your ERF.</p>
        </div>
        <QBox code="Q8">
          <p style={{ fontSize: 14, marginBottom: 8 }}>Compare sign-in options:</p>
          <Alt value={auth} onChange={(v) => dispatch({ type: "SET_AUTH", auth: v })}
            options={[["ab", "AfrikaBurn account only"], ["both", "Both"], ["standalone", "Email or Google only"]]} />
          <p className="cx-hint" style={{ marginTop: 6 }}>Graeme&apos;s form: wait for the Contributors App link, one login for every app. Sign-up without it is still to decide.</p>
        </QBox>
        {auth !== "standalone" && (
          <div className="cx-stack">
            <Btn block onClick={enter}>Continue with your AfrikaBurn account</Btn>
            <p className="cx-hint" style={{ textAlign: "center" }}>The same login as the Contributors App (Quagga Portal). In this demo it signs you in as Alice Hatter.</p>
          </div>
        )}
        {auth === "both" && <p className="cx-hint" style={{ textAlign: "center" }}>or</p>}
        {auth !== "ab" && (
          <div className="cx-stack">
            <Btn variant="secondary" block onClick={enter}>Continue with Google</Btn>
            <Field label="Email" value={emailAddr} onChange={setEmail} type="email" inputMode="email" />
            <Btn block onClick={() => go(`/camp/sign-up?email=${encodeURIComponent(emailAddr)}`)}>Email me a sign-in link</Btn>
          </div>
        )}
        <p className="cx-hint" style={{ textAlign: "center" }}>Got a &quot;claim your containers&quot; email? <TextLink href="/camp/claim/email">Open its link</TextLink> instead.</p>
      </div>
    </PhoneApp>
  );
}
