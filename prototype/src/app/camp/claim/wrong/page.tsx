"use client";

import { PhoneApp } from "@/components/frames.tsx";
import { Banner, Btn } from "@/components/ui.tsx";
import { maskEmail } from "@/lib/format.ts";
import { PEOPLE } from "@/lib/seed.ts";

export default function ClaimWrong() {
  return (
    <PhoneApp bare>
      <div className="cx-stack" style={{ paddingTop: 80 }}>
        <Banner tone="warning" title={`This link was sent to ${maskEmail(PEOPLE.alice.email)}`} icon="alert">You&apos;re signed in as another email.</Banner>
        <Btn block href="/camp/sign-in">Sign in with that email</Btn>
        <Btn variant="secondary" block href="/coordinator/payments?message=one">Request access from AB</Btn>
        <p className="cx-hint">An expired link shows: &quot;This link has expired. We&apos;ve sent you a new one.&quot;</p>
      </div>
    </PhoneApp>
  );
}
