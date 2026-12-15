# Decision 017: Cancellations are refunded case by case
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Container App: product questions", answer 2.6, submitted 2026-12-14, marked "decided"
Status: accepted
Source: pack Q3 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: RULE-001

## Context

Open question Q3 asked how full and partial cancellations are refunded, and how the price changes when the post-event storage changes.

## Decision

A cancellation after paying is decided **case by case**, depending on how close to build week it comes: shared costs already committed can't be refunded. Cancelling one container of several follows the same rule, per container. **Changing post-event storage costs extra and refunds nothing.**

## Alternatives considered

- A fixed refund schedule. Not chosen.

## Consequences

- The coordinator decides each refund. The specification works out how the decision and the amount are recorded.
