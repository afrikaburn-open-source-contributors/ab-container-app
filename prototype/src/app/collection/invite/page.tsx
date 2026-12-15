"use client";

import { SiteApp } from "@/components/frames.tsx";
import { Btn } from "@/components/ui.tsx";
import { PEOPLE } from "@/lib/seed.ts";

export default function CpInvite() {
  return (
    <SiteApp device="cp" title="Email">
      <div className="mail">
        <div className="hdr">From: AfrikaBurn Containers<br />To: {PEOPLE.ren.email}<br />Subject: You&apos;re meeting the container truck for Camp 404</div>
        <p>Hi Ren,</p>
        <p style={{ marginTop: 8 }}>{PEOPLE.alice.name} named you as the collection person for Camp 404. On delivery day you meet the truck at the camp&apos;s ERF.</p>
        <ol style={{ paddingLeft: 20, margin: "12px 0" }}>
          <li>Create your account</li>
          <li>Add the app to your home screen</li>
          <li>Open it before you leave, so it saves your delivery for offline use</li>
        </ol>
        <Btn block big href="/collection">Create your account</Btn>
      </div>
      <p className="cx-hint">In this demo there&apos;s no account to create. The button opens Ren&apos;s app.</p>
    </SiteApp>
  );
}
