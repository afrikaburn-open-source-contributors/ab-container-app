# Requirements change record

Parent: [Requirements](requirements.md)

> This log records changes to [`requirements.md`](requirements.md) **only**: what the
> requirements now say, why, and which IDs that affects. Decision records, minutes,
> member and link edits live in their own files.

| Date | Change | IDs |
| --- | --- | --- |
| 2026-12-13 | Initial requirements, derived from the frozen v1.0 scope pack. Pending review by the product owners | All |

## 2026-12-13 — Initial requirements from the v1.0 scope pack
Owner: Beyers (maintainer)
Approved by: _pending: Finlay, Graeme_
Related: [decision 002](decisions-record/decision-002-accepted-freeze-the-scope-pack-as-a-source.md), [`../sources/scope/`](../sources/scope/README.md)

### What changed
- Created `requirements.md` with every ID in [`requirement-index.md`](requirement-index.md).

### Why
- The scope pack was frozen as a source. Its goals, users, hard constraints, scope
  and non-functional rules are restated here as numbered requirements, each citing
  the pack section it comes from, so that specifications and code can cite them.
- Nothing was added that the pack does not say. Where the pack marks something
  **Proposed**, the requirement says so too.
