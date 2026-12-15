# Decision 013: One request can use several slots
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Container App: product questions", answer 2.10, submitted 2026-12-14, marked "decided"
Status: accepted
Source: pack Q7 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: YEAR-004, YEAR-005, [`04-camp-lead.md`](../scope/04-camp-lead.md) §4.6 step 3

## Context

Open question Q7 asked whether one request can be split across different delivery slots in V1.

## Decision

**Splitting a request across slots is needed for 2027.** A camp can ask for a slot per container, and assignment works per container.

## Alternatives considered

- One slot per request (the pack's flow). Not chosen.

## Consequences

- YEAR-004 and YEAR-005 change.
- The pack's data model and auto-assign keep one slot per request. They are restated per container when the request and assignment milestones are specified.
