# Requirements change record

Parent: [Requirements](requirements.md)

> This log records changes to [`requirements.md`](requirements.md) **only**: what the
> requirements now say, why, and which IDs that affects. Decision records, minutes,
> member and link edits live in their own files.

| Date | Change | IDs |
| --- | --- | --- |
| 2026-12-13 | First requirements, restated from the frozen v1.0 scope pack: goals, scope, users, the year, hard constraints, fixed rules, offline and non-functional rules | All |

## 2026-12-13 — First requirements from the v1.0 scope pack
Recorded by: Beyers (maintainer)
Decided by: restated from the pack, no change of intent
Related: [decision 002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md), [`scope/`](scope/README.md)

### What changed
- Created `requirements.md` with every ID in [`requirement-index.md`](requirement-index.md).

### Why
- The pack was frozen. Its overview, offline rules and non-functional rules are restated
  as numbered requirements, each citing the pack section it comes from, so that
  specifications can cite them. The pack's flow, data-model and notification files stay
  requirements in the pack's own words until each milestone restates what it needs.
- Nothing was added that the pack does not say. Where the pack marks something
  **Proposed** or open, the requirement says so too.
