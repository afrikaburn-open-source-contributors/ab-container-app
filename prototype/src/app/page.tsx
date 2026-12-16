"use client";

import Link from "next/link";
import { ROLES } from "@/lib/journeys.ts";
import { SCENARIOS } from "@/lib/scenarios.ts";
import { useGo, useStore } from "@/lib/store.tsx";

export default function Intro() {
  const { state, loadScenario } = useStore();
  const go = useGo();
  const start = (scenario: string, href: string) => {
    if (state.scenario !== scenario) loadScenario(scenario);
    go(href);
  };
  return (
    <div className="mx-auto flex max-w-5xl flex-col gap-6 px-2">
      <section className="flex flex-col gap-2">
        <h1 className="m-0 text-3xl font-bold" style={{ fontFamily: "var(--font-display)" }}>AfrikaBurn Containers: clickable demo</h1>
        <p className="m-0 max-w-3xl">
          Click through the container app as each person who uses it. It follows the wireframes, the scope pack and the product
          answers of 14 Dec 2026. Everything is sample data. There is no real sign-in, nothing you do in a journey is saved
          anywhere but this browser, and no email or payment ever goes out. Only feedback you choose to send with the
          Feedback button leaves the browser, and it becomes a public GitHub issue.
        </p>
        <p className="m-0 max-w-3xl text-sm" style={{ color: "var(--demo-muted)" }}>
          Use the bar at the top to switch person, jump to another moment of the year, move the clock on, see the emails the
          app would send and read the open questions. Open a second tab to play two people at once: a driver and the
          coordinator share the same data.
        </p>
      </section>

      <section className="grid gap-3 md:grid-cols-2">
        {ROLES.map((r) => (
          <div key={r.id} className="flex flex-col gap-2 rounded-xl p-4" style={{ background: "var(--demo-panel)", border: "1px solid var(--demo-line)" }}>
            <div className="flex items-baseline justify-between gap-2">
              <h2 className="m-0 text-xl font-bold">{r.label}</h2>
              <span className="text-xs font-semibold" style={{ color: "var(--demo-muted)" }}>{r.device}</span>
            </div>
            <p className="m-0 text-sm">You are <b>{r.person}</b>.</p>
            <ol className="m-0 flex list-none flex-col gap-1 p-0">
              {r.journeys.map((j) => (
                <li key={j.id}>
                  <button type="button" onClick={() => start(j.scenario, j.start)}
                    className="w-full cursor-pointer rounded-lg px-3 py-2 text-left text-sm" style={{ border: "1px solid var(--demo-line)", background: "transparent" }}>
                    <b>{j.title}</b> <span className="text-xs" style={{ color: "var(--demo-muted)" }}>{j.ref} · from {SCENARIOS.find((x) => x.id === j.scenario)?.label}</span>
                  </button>
                </li>
              ))}
            </ol>
          </div>
        ))}
      </section>

      <section className="flex flex-col gap-1 text-sm" style={{ color: "var(--demo-muted)" }}>
        <p className="m-0">
          This is a prototype, not the app. It shows how the journeys could feel so product owners can react to them. Where it
          has to fill a gap it marks it as proposed, and open product questions are tagged in the screens.
        </p>
        <p className="m-0">Start with <Link href="/camp/sign-in" className="font-semibold" style={{ color: "var(--demo-acc)" }}>signing in as a project lead</Link>.</p>
      </section>
    </div>
  );
}
