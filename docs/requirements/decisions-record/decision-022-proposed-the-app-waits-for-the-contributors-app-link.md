# Decision 022: The app waits for the Contributors App link
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: — (proposed; Graeme's answer on Tally form "Container & Gas apps: what we need first", answer 1.2, submitted 2026-12-14, asks for confirmation with Gas24, Fuel Management, AfrikaBurn and the team)
Status: proposed
Source: pack Q8 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-007, SCOPE-010, CON-002, CON-003, [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)

> **Proposed.** Graeme's answer asks for confirmation before it is settled. An
> engineer takes it back to the product owners and records whether they accept, change
> or reject it.

## Context

Open question Q8 asked where camps, their leads, the approved status and the ERF come from. [ENG-002](../../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) answered that from engineering: the Contributors App's login and camp data. Still open were what happens if that link isn't ready in time, whether it covers artworks and mutant vehicles, and when ERFs are known.

## Decision (proposed)

If the link to the Contributors App isn't ready in time, **the app waits for it**: no separate sign-up or spreadsheet import. The Contributors App holds **artworks and mutant vehicles** as well as theme camps. A project's **ERF is known once the theme camp wranglers finish placement**.

## Alternatives considered

- A fallback sign-in or import if the link is late. Not chosen in this answer.

## Consequences

- If accepted, the app has no fallback for a late link, so the link's delivery date is on the path for the first season.

## Follow-up

- Graeme's longer-term picture is one Quagga Portal login for tickets, project registration, containers, gas and water. Not part of this decision.
