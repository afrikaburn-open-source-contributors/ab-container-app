# Decision 005: The collection person has an account
Date: 2026-10-07
Recorded by: Fin, in the v1.0 scope pack (`DECISIONS.md`)
Decided by: not named in the pack, which records it as decided
Status: accepted
Source: pack D3, knock-on effects K3 and K4 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: ROLE-002, ACCESS-003, OFFLINE-007

## Context

The May 2026 scope gave the collection person a magic link plus the last four digits
of their phone, with no account.

## Decision

The collection person **has an account**.

## Alternatives considered

- Magic link and phone digits, no account (the May 2026 scope). Replaced by this decision.

## Consequences

- The request wizard finds or invites the collection person by email.
- They must be signed in before reaching site, and stay signed in while offline.
- **K3:** what a collection person may see beyond their own delivery. **Proposed:** a
  delivery-only view.
- **K4:** an invited collection person may never set up their account. Mitigations:
  invite status visible on the request, a delivery-prep email to the lead, and the
  lead can change the collection person themselves.
