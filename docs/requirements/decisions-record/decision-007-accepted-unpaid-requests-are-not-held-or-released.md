# Decision 007: Unpaid requests are not held or released
Date: 2026-10-07
Recorded by: Fin, in the v1.0 scope pack (`DECISIONS.md`)
Decided by: not named in the pack, which records it as decided
Status: accepted
Source: pack D5 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: CON-004, RULE-002, open question Q1, [decision 009](decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md)

## Context

The May 2026 flow held a slot for about 48 hours for an unpaid booking, then
released it.

## Decision

Unpaid requests are **not held or released**. There is no 48-hour hold. They stay in
assignment, flagged as unpaid.

## Alternatives considered

- A 48-hour hold, then release (the May 2026 flow). Replaced by this decision.

## Consequences

- What "unpaid" means in practice depends on open question **Q1** (whether the app
  takes payment, and whether an unpaid container can be delivered).
- Q1 is answered by [decision 009](decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md): payment goes through a gateway, and an unpaid request is not delivered.
