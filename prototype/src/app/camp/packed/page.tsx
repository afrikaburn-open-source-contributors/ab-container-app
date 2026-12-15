"use client";

import { useState } from "react";
import { SiteApp } from "@/components/frames.tsx";
import { Banner, Btn, Choice, Code, Empty, Lite, Photo, Q } from "@/components/ui.tsx";
import { STORAGE_NAMES } from "@/lib/format.ts";
import { getContainer, requestFor } from "@/lib/model.ts";
import { useGo, useParam, useStore } from "@/lib/store.tsx";

const ALL_ROUND = ["Front", "Back", "Left side", "Right side"];

export default function Packed() {
  const { state, dispatch, toast } = useStore();
  const go = useGo();
  const code = useParam("code");
  const c = getContainer(state, code);
  const found = requestFor(state, code);
  const [photos, setPhotos] = useState<string[]>([]);
  const [locked, setLocked] = useState(false);
  const device = state.devices.lead;
  if (!c || !found) return <SiteApp device="lead" title="Packed for collection" back="/camp/after"><Empty>Nothing to pack here.</Empty></SiteApp>;
  const queued = device.queue.some((a) => a.kind === "packed" && a.code === code);
  const toggle = (p: string) => setPhotos((x) => (x.includes(p) ? x.filter((y) => y !== p) : [...x, p]));
  const done = queued || !!c.packed;
  return (
    <SiteApp device="lead" title="Packed for collection" back="/camp/after">
      <div className="cx-spread"><b>{c.name} · {c.size} m</b><Code code={c.code} /></div>
      <p className="cx-hint">Going to {STORAGE_NAMES[found.line.postStorage]} after the event.</p>
      {done ? (
        <Banner tone="success" title={queued ? "Saved on this phone" : "Marked ready for collection"} icon="check">
          {queued ? "It sends when you reach the gate or the wifi box." : "It's on AB's pickup list."}
        </Banner>
      ) : <>
        <p className="sec">Photos all round</p>
        <div className="cx-photos">{ALL_ROUND.map((p) => <Photo key={p} label={p} req has={photos.includes(p)} onToggle={() => toggle(p)} />)}</div>
        <p className="sec">Doors open, showing what&apos;s packed</p>
        <div className="cx-photos"><Photo label="Packed contents" req has={photos.includes("Packed contents")} onToggle={() => toggle("Packed contents")} /></div>
        <Lite>5 photos, about 1 MB. They send at the gate or the wifi box, not over your mobile data.</Lite>
        <Choice label="The container is locked" selected={locked} onToggle={() => setLocked(!locked)} />
        <Btn block big disabled={photos.length < 5 || !locked} onClick={() => {
          dispatch({ type: "LEAD_PACKED", code: c.code, locked });
          toast(device.online ? "Sent. It's on the pickup list." : "Saved on this phone. It sends at the gate or the wifi box.");
          go("/camp/after");
        }}>Mark ready for collection</Btn>
      </>}
      <p className="cx-hint"><Q code="Q2" /> You don&apos;t need to be there when it&apos;s collected. If nobody collects it, what happens next is still open.</p>
    </SiteApp>
  );
}
