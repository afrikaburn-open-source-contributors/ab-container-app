# Decision 003: The Container App is a separate app, built fresh
Date: 2026-10-07
Recorded by: Fin, in the v1.0 scope pack (`DECISIONS.md`)
Decided by: not named in the pack, which records it as decided
Status: accepted
Source: pack D1 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-007, CON-002, open question Q8, [decision 008](decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)

## Context

In 2026 container bookings ran on a small Base44 app. Other AfrikaBurn apps were
being built at the same time, including the Contributors App (Quagga Portal).

## Decision

The container app is a **separate app, built fresh**. It is not part of another
app's build. The Base44 app is replaced, not extended; its data is migrated
([decision 008](decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)).

## Alternatives considered

Not recorded in the v1.0 scope pack.

## Consequences

- The app needs its own source for camps, registration status and ERFs. Where those
  come from (a shared login with another app, an API or export, or coordinator
  entry) is open question **Q8**.
- The stack is the developer's call (ENG-001).
