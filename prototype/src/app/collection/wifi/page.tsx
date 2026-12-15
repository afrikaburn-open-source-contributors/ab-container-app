"use client";

import { cpRequests, SITE_MAP } from "@/components/site.tsx";
import { SiteApp } from "@/components/frames.tsx";
import { Q } from "@/components/ui.tsx";
import { getCamp } from "@/lib/model.ts";
import { useStore } from "@/lib/store.tsx";

export default function Wifi() {
  const { state } = useStore();
  const req = cpRequests(state)[0];
  const erf = (req && getCamp(state, req.campId)?.erf) || "B12";
  return (
    <SiteApp device="cp" title="Wifi box" back="/collection">
      {SITE_MAP(erf)}
      <p><b>About 12 minutes&apos; walk</b> from {erf}.</p>
      <p>Send &quot;ready&quot; the morning of your slot, not at the last minute.</p>
      <p className="cx-hint"><Q code="P" /> The coordinator uploads this map each year. It&apos;s saved on the phone, so it opens with no signal.</p>
    </SiteApp>
  );
}
