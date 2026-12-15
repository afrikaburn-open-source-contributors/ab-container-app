# Decision 010: AfrikaBurn staff get read-only and finance roles
Date: 2026-12-14
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally form "Container App: product questions", answer 2.2, submitted 2026-12-14, marked "decided"
Status: accepted
Source: pack Q11 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: ROLE-005, ROLE-006, ACCESS-005, ACCESS-009

## Context

Open question Q11 asked which AfrikaBurn staff need the app, and with what rights: the coordinator only, or also read-only or finance roles.

## Decision

Besides the coordinator, the app has a **read-only** role (sees everything, changes nothing) and a **finance** role. The roles are the same in the Container and Gas apps. Graeme names the project lead, administrators and AfrikaBurn staff as the people who hold them.

## Alternatives considered

- Coordinator only. Not chosen.

## Consequences

- ROLE-005 is no longer Proposed. ROLE-006 and ACCESS-009 are added. ACCESS-005 changes.

## Follow-up

- What the finance role can see and change is for the specification, and is taken back to the product owners.
