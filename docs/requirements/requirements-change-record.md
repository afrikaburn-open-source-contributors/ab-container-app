# Requirements change record

Parent: [Requirements](requirements.md)

> This log records changes to [`requirements.md`](requirements.md) **only**: what the
> requirements now say, why, and which IDs that affects. Decision records, minutes,
> member and link edits live in their own files.

| Date | Change | IDs |
| --- | --- | --- |
| 2026-12-13 | First requirements, restated from the frozen v1.0 scope pack: goals, scope, users, the year, hard constraints, fixed rules, offline and non-functional rules | All |
| 2026-12-15 | Graeme's product answers of 14 December 2026: payment through a gateway, staff roles, slots per container, staging, storage locations, good standing, the 15-minute wait, pickup | SCOPE-012 (removed), SCOPE-013, ROLE-005, ROLE-006, YEAR-001, YEAR-002, YEAR-004, YEAR-005, YEAR-006, YEAR-008, YEAR-009, YEAR-011, CON-004, ACCESS-003, ACCESS-005, ACCESS-009, MONEY-004 |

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

## 2026-12-15 — Graeme's product answers of 14 December 2026
Recorded by: Beyers (maintainer)
Decided by: Graeme (Container and Gas project lead), Tally forms "Container & Gas apps: what we need first" and "Container App: product questions", submitted 2026-12-14
Related: [decision 009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md), [decision 010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md), [decision 012](decisions-record/decision-012-accepted-a-contents-list-stays-required-and-vague-lists-are-not-flagged.md), [decision 013](decisions-record/decision-013-accepted-one-request-can-use-several-slots.md), [decision 014](decisions-record/decision-014-accepted-three-storage-locations-for-2027.md), [decision 015](decisions-record/decision-015-accepted-the-build-week-contractor-stages-off-site-containers-to-quagga.md), [decision 016](decisions-record/decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md), [decision 017](decisions-record/decision-017-accepted-cancellations-are-refunded-case-by-case.md), [decision 018](decisions-record/decision-018-accepted-moving-a-whole-slot-means-move-and-notify.md), [decision 019](decisions-record/decision-019-accepted-the-driver-waits-15-minutes-then-takes-the-container-back-to-quagga.md), [decision 020](decisions-record/decision-020-accepted-the-collection-person-sees-a-delivery-only-view.md), [decision 021](decisions-record/decision-021-accepted-nobody-meets-the-driver-at-pickup-the-camp-marks-its-containers-packed.md); proposed [decision 011](decisions-record/decision-011-proposed-the-project-lead-owns-the-terms-and-2027-keeps-the-2026-wording.md), [decision 022](decisions-record/decision-022-proposed-the-app-waits-for-the-contributors-app-link.md) and [decision 023](decisions-record/decision-023-proposed-key-dates-for-2027.md)

### What changed
- Removed SCOPE-012, which put taking money out of V1, and added SCOPE-013: payment goes through a gateway in the app, and nothing unpaid is delivered.
- Changed CON-004 and MONEY-004 to match.
- Changed ROLE-005 and ACCESS-005 (read-only staff, no longer Proposed); added ROLE-006 and ACCESS-009 (a finance role, its access still to decide).
- Changed YEAR-001 and YEAR-002 (good standing must be earned, per container; projects register each year), YEAR-004 and YEAR-005 (a contents list and a slot for each container), YEAR-006 (staging, no longer Proposed), YEAR-008 (pickup) and YEAR-009 (storage locations).
- Added YEAR-011 (the driver waits 15 minutes, then returns the container to Quagga).
- Changed ACCESS-003 (the delivery-only view, no longer Proposed).

### Why
- Graeme answered the pack's open questions Q1, Q3, Q6, Q7, Q9, Q11, Q12, Q15, Q16, S1 and K3, and part of Q2. Each answer is a decision record; these are the requirements those decisions change.
- His answers to Q8, Q10 and Q17 are recorded as proposed decisions and change no requirement yet: Q8 asks for confirmation, Q10's event dates conflict with its other dates, and Q17's owner needs confirming.

