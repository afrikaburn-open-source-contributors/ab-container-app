# Decisions record

Parent: [Requirements](requirements.md)

Product decisions (WHAT / WHY) for the Container App, and the questions still open.
Engineering decisions (HOW) live in
[`../engineering-decisions/`](../engineering-decisions/README.md). How to add or
change a record: [`AGENTS.md`](AGENTS.md).

## Decisions

| # | Decision | Status | Date | Pack ID |
| --- | --- | --- | --- | --- |
| [001](decisions-record/decision-001-accepted-decision-record-format.md) | Record decisions as decision records | accepted | 2026-12-13 | — |
| [002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md) | Freeze the v1.0 scope pack | accepted | 2026-12-13 | — |
| [003](decisions-record/decision-003-accepted-a-separate-app-built-fresh.md) | The Container App is a separate app, built fresh | accepted | 2026-10-07 | D1 |
| [004](decisions-record/decision-004-accepted-camps-request-a-slot-and-afrikaburn-assigns.md) | Camps request a slot; AfrikaBurn assigns after the deadline | accepted | 2026-10-07 | D2 |
| [005](decisions-record/decision-005-accepted-the-collection-person-has-an-account.md) | The collection person has an account | accepted | 2026-10-07 | D3 |
| [006](decisions-record/decision-006-accepted-delivery-is-confirmed-on-the-driver-s-device.md) | Delivery is confirmed on the driver's device | accepted | 2026-10-07 | D4 |
| [007](decisions-record/decision-007-accepted-unpaid-requests-are-not-held-or-released.md) | Unpaid requests are not held or released | accepted | 2026-10-07 | D5 |
| [008](decisions-record/decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md) | Migrate from Base44; camps claim and confirm their containers | accepted | 2026-10-07 | D6 |
| [009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md) | Transport is paid through a gateway in the app | accepted | 2026-12-14 | Q1 |
| [010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md) | AfrikaBurn staff get read-only and finance roles | accepted | 2026-12-14 | Q11 |
| [011](decisions-record/decision-011-proposed-the-project-lead-owns-the-terms-and-2027-keeps-the-2026-wording.md) | The project lead owns the terms, and 2027 keeps the 2026 wording | proposed | 2026-12-14 | Q17 |
| [012](decisions-record/decision-012-accepted-a-contents-list-stays-required-and-vague-lists-are-not-flagged.md) | A contents list stays required, and vague lists are not flagged | accepted | 2026-12-14 | Q12 |
| [013](decisions-record/decision-013-accepted-one-request-can-use-several-slots.md) | One request can use several slots | accepted | 2026-12-14 | Q7 |
| [014](decisions-record/decision-014-accepted-three-storage-locations-for-2027.md) | Three storage locations for 2027 | accepted | 2026-12-14 | Q15 |
| [015](decisions-record/decision-015-accepted-the-build-week-contractor-stages-off-site-containers-to-quagga.md) | The build-week contractor stages off-site containers to Quagga | accepted | 2026-12-14 | S1 |
| [016](decisions-record/decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md) | Good standing must be earned, and kept each year | accepted | 2026-12-14 | Q16 |
| [017](decisions-record/decision-017-accepted-cancellations-are-refunded-case-by-case.md) | Cancellations are refunded case by case | accepted | 2026-12-14 | Q3 |
| [018](decisions-record/decision-018-accepted-moving-a-whole-slot-means-move-and-notify.md) | Moving a whole slot means move and notify | accepted | 2026-12-14 | Q6 |
| [019](decisions-record/decision-019-accepted-the-driver-waits-15-minutes-then-takes-the-container-back-to-quagga.md) | The driver waits 15 minutes, then takes the container back to Quagga | accepted | 2026-12-14 | Q9 |
| [020](decisions-record/decision-020-accepted-the-collection-person-sees-a-delivery-only-view.md) | The collection person sees a delivery-only view | accepted | 2026-12-14 | K3 |
| [021](decisions-record/decision-021-accepted-nobody-meets-the-driver-at-pickup-the-camp-marks-its-containers-packed.md) | Nobody meets the driver at pickup; the camp marks its containers packed | accepted | 2026-12-14 | Q2 |
| [022](decisions-record/decision-022-proposed-the-app-waits-for-the-contributors-app-link.md) | The app waits for the Contributors App link | proposed | 2026-12-14 | Q8 |
| [023](decisions-record/decision-023-proposed-key-dates-for-2027.md) | Key dates for 2027 | proposed | 2026-12-14 | Q10 |

## Open questions

Not yet decided. An engineer takes each one to the product owners; when one is answered, it
becomes a decision record and moves to the table above ([`AGENTS.md`](AGENTS.md) §Workflow). The full wording is in the pack's
[`DECISIONS.md`](scope/DECISIONS.md).

The pack addressed these to the project lead. Under [`GOVERNANCE.md`](../../GOVERNANCE.md)
the product owners decide them; some need an answer from AfrikaBurn first.

| ID | Question | Blocks |
| --- | --- | --- |
| Q2 | **Post-event.** How are collection runs scheduled, beyond the pickup order? What happens to containers nobody collects? (Who meets the driver and the pickup order are [decision 021](decisions-record/decision-021-accepted-nobody-meets-the-driver-at-pickup-the-camp-marks-its-containers-packed.md). Graeme's answer on uncollected containers, "1 to 6 first and 7 to 12 next", doesn't match the question.) | SCOPE-005, YEAR-008 |
| Q4 | **Gap years.** Is storage still charged? Is good standing affected? Graeme (2026-12-14) is checking with AfrikaBurn, which hasn't decided how many containers Quagga takes | YEAR-002 |
| Q5 | **Good standing removed after a request** that chose Quagga for post-event storage. Graeme (2026-12-14) is checking with AfrikaBurn. His understanding: the project pays for the move to Dani's Yard plus storage there | YEAR-009, YEAR-010 |
| Q8 | **Inputs for a separate app.** Where do camps and their leads, the approved status and the ERF come from? Shared login with another app, an API or export, or coordinator entry. Covers artworks and mutant vehicles too. **Engineering answer:** [ENG-002](../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md): the Contributors App's login and camp data. Still open for the product owners: what happens if that link isn't ready in time, whether it covers artworks and mutant vehicles, and when ERFs are known. **Proposed answer:** [decision 022](decisions-record/decision-022-proposed-the-app-waits-for-the-contributors-app-link.md), awaiting confirmation | SCOPE-007, SCOPE-010, CON-002, CON-003, decision 003 |
| Q10 | **Key 2027 dates:** event and build week, re-registration emails, requests open, request deadline. **Proposed answer:** [decision 023](decisions-record/decision-023-proposed-key-dates-for-2027.md); the event and build-week dates need confirming | YEAR-001 to YEAR-005 |
| Q13 | **2027 prices and fees:** admin fee, AfrikaBurn surcharge, card fee; can prices be fixed before requests open? Graeme (2026-12-14): prices are confirmed in January, once the contractor has the container numbers | RULE-001, RULE-003 |
| Q14 | **2026 outstanding balances** (R 50 288 across 9 invoices for 7 projects): carry over, hand to AfrikaBurn finance, or write off? Where are PFP-1, DD-1 and DIS-1? Graeme (2026-12-14): to discuss in a meeting | YEAR-001, decision 008 |
| Q17 | **Terms and declarations:** wording for 2027, and who owns it. **Proposed answer:** [decision 011](decisions-record/decision-011-proposed-the-project-lead-owns-the-terms-and-2027-keeps-the-2026-wording.md): the 2026 wording carries over; the owner needs confirming | YEAR-004 |
| L1 | **Licence** for this repository (not a product question, but the product owners are asked). None chosen yet | — |
