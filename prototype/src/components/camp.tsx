"use client";

/* Pieces shared by the project lead's screens. */

import { useRouter } from "next/navigation";
import { STORAGE_NAMES, STORAGE_SHORT, shortStamp } from "@/lib/format.ts";
import { campStatus, getCamp, requestFor } from "@/lib/model.ts";
import { PEOPLE } from "@/lib/seed.ts";
import type { Container, Stage, State } from "@/lib/types.ts";
import { Card, Chip, Code, RouteStrip } from "./ui.tsx";

/** Alice's projects: the ones she leads or helps with. */
export function myCamps(s: State) {
  return s.camps.filter((c) => c.members.some((m) => m.email === PEOPLE.alice.email && m.status === "active"));
}

export function activeCamp(s: State) {
  const mine = myCamps(s);
  return mine.find((c) => c.id === s.activeCampId) ?? mine[0] ?? getCamp(s, "camp-404")!;
}

export function routeStops(c: Container, stage: Stage | null, postStorage?: string): [string, string?, string?][] {
  const offsite = c.storage !== "quagga";
  const stops: [string, string?, string?][] = offsite
    ? [[STORAGE_SHORT[c.storage]], ["Quagga"], ["Your ERF"], [postStorage ? `Back · ${postStorage}` : "Back"]]
    : [["Quagga"], ["Your ERF"], [postStorage ? `Back · ${postStorage}` : "Back"]];
  const base = offsite ? 1 : 0; // index of Quagga
  const mark = (i: number, cls: string, sm?: string) => {
    for (let j = 0; j < i; j++) stops[j][1] = "done";
    stops[i][1] = cls;
    if (sm) stops[i][2] = sm;
  };
  switch (stage) {
    case null: case undefined: mark(0, "now", "in storage"); break;
    case "at_origin": mark(0, "now"); break;
    case "to_quagga": mark(0, "done go"); break;
    case "at_quagga": mark(base, "now"); break;
    case "to_site": mark(base, "done go"); break;
    case "at_drop_off": case "delivered": case "awaiting_collection": mark(base + 1, "now"); break;
    case "to_storage": mark(base + 1, "done go"); break;
    case "returned": mark(base + 2, "now"); break;
  }
  return stops;
}

export function ContainerCard({ s, c, href, action }: { s: State; c: Container; href: string; action?: string }) {
  const router = useRouter();
  const st = campStatus(s, c);
  const line = requestFor(s, c.code)?.line;
  return (
    <Card className="cx-stack" onClick={() => router.push(href)}>
      <div className="cx-spread"><h3>{c.name}</h3><Code code={c.code} /></div>
      <div className="cx-meta"><span>{c.size} m</span><span>· {STORAGE_NAMES[c.storage]}</span>{c.goodStanding ? <Chip tone="success">Good standing</Chip> : null}</div>
      <RouteStrip stops={routeStops(c, line?.stage ?? null, line && line.postStorage !== c.storage ? STORAGE_SHORT[line.postStorage] : undefined)} label={`Route for ${c.code}`} />
      <div className="cx-spread"><Chip tone={st.tone}>{st.text}</Chip><span className="cx-link" style={{ fontSize: 14 }}>{action ?? "View"}</span></div>
      {st.asOf && s.phase === "operations" ? <span className="cx-asof">As of {shortStamp(st.asOf, s.clock.day)}</span> : null}
    </Card>
  );
}
