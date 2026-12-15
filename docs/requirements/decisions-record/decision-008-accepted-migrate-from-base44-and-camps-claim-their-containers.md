# Decision 008: Migrate from Base44; camps claim and confirm their containers
Date: 2026-10-07
Recorded by: Fin, in the v1.0 scope pack (`DECISIONS.md`)
Decided by: not named in the pack, which records it as decided
Status: accepted
Source: pack D6 ([`DECISIONS.md`](../scope/DECISIONS.md)), [`07-migration.md`](../scope/07-migration.md)
Related: GOAL-005, SCOPE-006, YEAR-001, PRIV-006, PRIV-009, open question Q14, [decision 016](decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md)

## Context

The 2026 Base44 app holds 22 projects and 32 containers. Returning camps should not
start from zero.

## Decision

Export users and containers from Base44, import them, and send re-registration
emails. Camps **claim and confirm** their containers in the new app.

## Alternatives considered

Not recorded in the v1.0 scope pack.

## Consequences

- The export was received on 2026-10-07. Its structure, the test records to exclude
  and the cleaning rules are in
  [`migration/base44-schema.md`](../scope/migration/base44-schema.md).
- **The raw export is never stored in this repository.** It contains names, emails
  and phone numbers, and is deleted once the migration is closed (PRIV-006).
- The Base44 app keeps running until the photos and contents files are copied across:
  in the export they are only links to Base44's file storage.
- Migration must happen before requests open (milestone M1).
- No accounts are created on people's behalf; the import creates invitations
  (PRIV-009).
