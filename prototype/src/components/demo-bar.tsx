"use client";

/* The demo's own controls, kept visually apart from the app: who you are, which moment of the year,
   the clock, the guide, the open questions and the emails the app would have sent. */

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { stamp } from "@/lib/format.ts";
import { ROLES } from "@/lib/journeys.ts";
import { QUESTIONS, Q_STATUS_LABEL } from "@/lib/questions.ts";
import { SCENARIOS } from "@/lib/scenarios.ts";
import { useGo, useStore } from "@/lib/store.tsx";
import { Feedback } from "./feedback.tsx";

type Panel = "guide" | "questions" | "emails" | null;

const ROLE_LINKS: [string, string, string][] = [
  ["lead", "Project lead", "/camp"],
  ["cp", "Collection person", "/collection"],
  ["driver", "Driver", "/driver"],
  ["coord", "Coordinator", "/coordinator/setup"],
];

function roleOf(path: string): string {
  if (path.startsWith("/camp")) return "lead";
  if (path.startsWith("/collection")) return "cp";
  if (path.startsWith("/driver")) return "driver";
  if (path.startsWith("/coordinator")) return "coord";
  return "";
}

export function DemoBar() {
  const { state, dispatch, loadScenario, toast } = useStore();
  const [panel, setPanel] = useState<Panel>(null);
  const pathname = usePathname() ?? "/";
  const go = useGo();
  const role = roleOf(pathname);
  const scenario = SCENARIOS.find((x) => x.id === state.scenario);

  const switchTo = (id: string) => {
    loadScenario(id);
    toast(`Moved to "${SCENARIOS.find((x) => x.id === id)?.label}". Changes you made before were set aside.`);
  };

  return (
    <>
      <header className="demo-bar">
        <Link href="/" className="demo-brand"><span className="cx-emblem t-light">AB</span><span><b>Containers</b><small>Clickable demo, not the real app</small></span></Link>
        <nav className="demo-roles" aria-label="Who you are">
          {ROLE_LINKS.map(([id, label, href]) => <Link key={id} href={href} aria-current={role === id ? "page" : undefined}>{label}</Link>)}
        </nav>
        <div className="demo-moment">
          <label htmlFor="moment">Moment</label>
          <select id="moment" value={state.scenario} onChange={(e) => switchTo(e.target.value)}>
            {SCENARIOS.map((x) => <option key={x.id} value={x.id}>{x.label} · {x.when}</option>)}
          </select>
          <span className="demo-clock" title="The demo's clock">{stamp(state.clock)}</span>
          <button type="button" className="demo-btn" onClick={() => dispatch({ type: "ADVANCE", minutes: 15 })} title="Move the clock on 15 minutes">+15 min</button>
        </div>
        <div className="demo-actions">
          <Feedback />
          <button type="button" className="demo-btn" aria-expanded={panel === "guide"} onClick={() => setPanel(panel === "guide" ? null : "guide")}>Guide</button>
          <button type="button" className="demo-btn" aria-expanded={panel === "questions"} onClick={() => setPanel(panel === "questions" ? null : "questions")}>Open questions</button>
          <button type="button" className="demo-btn" aria-expanded={panel === "emails"} onClick={() => setPanel(panel === "emails" ? null : "emails")}>Emails <span className="demo-count">{state.emails.length}</span></button>
          <button type="button" className="demo-btn" onClick={() => dispatch({ type: "SET_THEME", theme: state.demo.theme === "light" ? "dark" : "light" })}>{state.demo.theme === "light" ? "Night" : "Day"}</button>
          <button type="button" className="demo-btn" onClick={() => { loadScenario(state.scenario); toast(`Reset to the start of "${scenario?.label}".`); }}>Reset</button>
        </div>
      </header>

      {panel && (
        <div className="demo-panel" onClick={(e) => { if (e.target === e.currentTarget) setPanel(null); }}>
          <div className="demo-panel-in" role="dialog" aria-label={panel}>
            <div className="demo-spread">
              <h2>{panel === "guide" ? "Journeys to try" : panel === "questions" ? "Open questions" : "Emails the app would send"}</h2>
              <button type="button" className="demo-btn" onClick={() => setPanel(null)}>Close</button>
            </div>

            {panel === "guide" && (
              <>
                <p className="demo-muted">Each journey starts at the right moment of the year. Starting one sets aside what you changed before. Open the app in two tabs to play two people at once: they share the same data.</p>
                {ROLES.map((r) => (
                  <section key={r.id}>
                    <h3>{r.label} · {r.person} <small>{r.device}</small></h3>
                    <ol className="demo-journeys">
                      {r.journeys.map((j) => (
                        <li key={j.id}>
                          <button type="button" onClick={() => {
                            if (state.scenario !== j.scenario) loadScenario(j.scenario);
                            setPanel(null);
                            go(j.start);
                          }}>
                            <b>{j.title}</b> <span className="demo-ref">{j.ref}</span>
                            <span className="demo-muted">{j.story}</span>
                            <span className="demo-ref">Starts at: {SCENARIOS.find((x) => x.id === j.scenario)?.label}</span>
                          </button>
                        </li>
                      ))}
                    </ol>
                  </section>
                ))}
              </>
            )}

            {panel === "questions" && (
              <>
                <p className="demo-muted">The tags in the screens (⚠ still open, ◐ partly answered, ✓ answered) point here. Answers come from the product forms of 14 Dec 2026.</p>
                {Object.entries(QUESTIONS).map(([code, q]) => (
                  <div key={code} className="demo-q">
                    <b>{code === "P" ? "Proposed" : code} · {q.title}</b>
                    {q.status ? <span className={`qst qst--${q.status}`}>{Q_STATUS_LABEL[q.status]}</span> : null}
                    <p>{q.question}</p>
                    {q.answer ? <p className="qans">{q.answer}</p> : null}
                    {q.decision ? <p className="qdec">{q.decision}</p> : null}
                  </div>
                ))}
              </>
            )}

            {panel === "emails" && (
              <>
                <p className="demo-muted">Nothing is sent. This is the outbox the app would use, with the notification number from 08-notifications.md.</p>
                {state.emails.length === 0 && <p>No emails yet in this moment.</p>}
                {state.emails.map((m) => (
                  <article key={m.id} className="demo-mail">
                    <div className="demo-spread"><b>{m.subject}</b><span className="demo-ref">{m.code} · {m.at}</span></div>
                    <div className="demo-muted">To: {m.to}</div>
                    <p>{m.body}</p>
                  </article>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
