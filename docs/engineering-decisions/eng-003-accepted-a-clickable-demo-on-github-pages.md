# ENG-003: A clickable demo for the product owners, hosted on GitHub Pages
Date: 2026-12-15
Owner: Beyers (maintainer)
Status: accepted
Related: [decision 003](../requirements/decisions-record/decision-003-accepted-a-separate-app-built-fresh.md), [ENG-002](eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md), [`ENG-001`](README.md#the-first-one) (reserved), the wireframes listed in [`../design/`](../design/README.md)

## Context

The product owners have the scope pack and a set of wireframes: 87 screens across 21
journeys for four people (project lead, collection person, driver, coordinator). Static
wireframes don't show what it is like to move through a journey: submit a request, get
a different slot offered, see a delivery reach the coordinator only when the driver passes
the gate.

The maintainers want something the product owners can click through, more real than the
wireframes, before any of the app's real logic, security or backend exists. `ENG-001`, the
stack and hosting of the real app, isn't written yet.

## Decision

- **A separate, throwaway demo in [`prototype/`](../../prototype/README.md).** It is not the
  app and none of it is meant to become the app. It has no sign-in, no server, no database
  and no real data: everything is sample data from the repository's fictional cast, kept in
  the browser (`localStorage`) and reset from the demo bar.
- **The same frontend stack as the Contributors App**, for parity: Next.js, React,
  Tailwind CSS and TypeScript, at the versions `ab-contributors-app` uses (Next.js 16.5,
  React 19.3, Tailwind 4.3.5, TypeScript 6.0). The demo is a static export
  (`output: "export"`), so it needs no server.
- **Hosted on GitHub Pages** from this repository, built and published by
  [`.github/workflows/pages.yml`](../../.github/workflows/pages.yml) when `main` changes
  the demo. A maintainer turns Pages on once, with "GitHub Actions" as the source.
- **Pull requests check it** in [`checks.yml`](../../.github/workflows/checks.yml): types,
  the tests of the demo's status rules, and the static build.
- **Its dependencies are the demo's own** (`prototype/package.json`), pinned to exact
  versions, installed with a two-day minimum release age, and watched by Dependabot. Each
  one is there for the stack above:

  | Package | Why |
  | --- | --- |
  | `next`, `react`, `react-dom` | The Contributors App's frontend framework, built as static files |
  | `tailwindcss`, `@tailwindcss/postcss`, `postcss` | The Contributors App's styling; the design tokens in [`../design/`](../design/README.md) are loaded as CSS |
  | `typescript`, `@types/*` | Type checking, as in the Contributors App |

  The tests use Node's built-in test runner, so there is no test framework.

- **No specification needed.** "No new behaviour without an approved specification"
  ([`AGENTS.md`](../../AGENTS.md), [`../specifications/`](../specifications/README.md)) is
  about the app. The demo ships no behaviour to anyone: it acts out the wireframes and the
  scope pack, so a change to it needs a pull request, not a specification.
- **Not decided here:** anything about the real app's stack, hosting, data or offline
  approach. That stays with `ENG-001`. The maintainers' current intent is a Firebase backend
  for the real app; `ENG-001` records it, with the pack's developer questions
  ([`10-developer-questions.md`](../requirements/scope/10-developer-questions.md)).

## Alternatives considered

- **Firebase Hosting now**, to match the intended backend. Rejected for the demo: it needs a
  Firebase project and credentials before there is anything to host, and the demo has no
  backend to put there.
- **The wireframes themselves.** They already link screens together, but they show fixed
  screens: nothing changes when you act.
- **A design tool's prototype.** It can't show state moving between people, such as a
  driver's offline taps reaching the coordinator at the gate.

## Consequences

- Positive:
  - The product owners can try every journey on any device, from a link, with no account.
  - Building the screens in the real frontend stack tests the wireframes against it early.
- Negative:
  - The demo's screens encode the open questions as switches and notes. A switch is not an
    answer: open questions are still answered by decision records, never by the demo.
  - It is code that the app will not reuse, and it has to be kept from drifting into "the
    app" by accident.
- Risks:
  - **Mistaken for the app.** Every screen says it is a demo, and the intro page says what
    it leaves out. The hard rules in [`AGENTS.md`](../../AGENTS.md) that apply "once app code
    exists" (access on the server, money totalled on the server, offline actions applied
    once) are for the app, and the demo makes no claim to meet them.
  - **Real data.** The demo must only ever use the fictional cast. It is public.

## Follow-up

- Write `ENG-001` before the app's first code. It decides the real stack, and whether the
  demo is kept, frozen or removed once the app is usable.
