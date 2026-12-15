# Decision 009: Transport is paid through a gateway in the app
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Container App: product questions", answer 2.4, submitted 2026-12-14, marked "decided"
Status: accepted
Source: pack Q1 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: SCOPE-012, SCOPE-013, CON-004, MONEY-004, [decision 007](decision-007-accepted-unpaid-requests-are-not-held-or-released.md)

## Context

Open question Q1 asked whether the app takes payment through a gateway, or only tracks payment status while AfrikaBurn collects, and whether an unpaid container can be delivered. In 2026, invoicing and reconciliation ran outside the app and did not work well (form 1, answer 1.5).

## Decision

Camps pay for transport **through a payment gateway in the app**. **A container is not delivered until its request is paid.**

## Alternatives considered

- Track payment status only, while AfrikaBurn collects the money (the pack's default, SCOPE-012). Not chosen.

## Consequences

- SCOPE-012 is removed and SCOPE-013 added. CON-004 and MONEY-004 change.
- [decision 007](decision-007-accepted-unpaid-requests-are-not-held-or-released.md) still holds: an unpaid request is not held or released. It is now also not delivered.

## Follow-up

- Which gateway: still to find (form 1, answer 1.11).
- Whether foreign cards must work: Q1 asked, and this answer doesn't say.
- Who holds the account: Graeme's answer suggests a designated account held by a nonprofit company, or one AfrikaBurn sets up. Not yet decided.
- How the money is split. Graeme's notes on form 1, answer 1.11, describe storage fees going to the yard owners and everything else to one dedicated account that pays the contractor, with ledgers and reports open to all. Not yet decided.
