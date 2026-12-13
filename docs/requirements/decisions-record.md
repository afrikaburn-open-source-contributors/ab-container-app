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

## Open questions

Not yet decided. An engineer takes each one to the product owners; when one is answered, it
becomes a decision record and moves to the table above ([`AGENTS.md`](AGENTS.md) §Workflow). The full wording is in the pack's
[`DECISIONS.md`](scope/DECISIONS.md).

The pack addressed these to the project lead. Under [`GOVERNANCE.md`](../../GOVERNANCE.md)
the product owners decide them; some need an answer from AfrikaBurn first.

| ID | Question | Blocks |
| --- | --- | --- |
| Q1 | **Money.** Take payment through a gateway (foreign cards), or only track payment status while AfrikaBurn collects? Can an unpaid container be delivered? | SCOPE-012, CON-004, RULE-002, YEAR-004, MONEY-004, decision 007 |
| Q2 | **Post-event.** Who meets the driver at pickup? How are collection runs scheduled? What happens to containers nobody collects? | SCOPE-005, YEAR-008 |
| Q3 | **Cancellations and refunds.** Full and partial cancellation; price changes when post-event storage changes | RULE-001 |
| Q4 | **Gap years.** Is storage still charged? Is good standing affected? | YEAR-002 |
| Q5 | **Good standing removed after a request** that chose Quagga for post-event storage | YEAR-009, YEAR-010 |
| Q6 | **Rescheduling a whole slot** (weather, emergency): rules beyond "move and notify"? | YEAR-007 |
| Q7 | **Splitting one request across slots:** needed in V1? | YEAR-004, YEAR-005 |
| Q8 | **Inputs for a separate app.** Where do camps and their leads, the approved status and the ERF come from? Shared login with another app, an API or export, or coordinator entry. Covers artworks and mutant vehicles too. **Engineering answer:** [ENG-002](../engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md): the Contributors App's login and camp data. Still open for the product owners: what happens if that link isn't ready in time, whether it covers artworks and mutant vehicles, and when ERFs are known | SCOPE-007, SCOPE-010, CON-002, CON-003, decision 003 |
| Q9 | **Collection person absent at drop-off.** How long does the driver wait? Back to Quagga, or dropped anyway? | YEAR-007 |
| Q10 | **Key 2027 dates:** event and build week, re-registration emails, requests open, request deadline | YEAR-001 to YEAR-005 |
| Q11 | **AfrikaBurn staff access:** coordinator only, or also read-only or finance? | ROLE-005, ACCESS-005 |
| Q12 | **Contents list:** still required in 2027? What for? Flag vague lists? | YEAR-004 |
| Q13 | **2027 prices and fees:** admin fee, AfrikaBurn surcharge, card fee; can prices be fixed before requests open? | RULE-001, RULE-003 |
| Q14 | **2026 outstanding balances** (R 50 288 across 9 invoices for 7 projects): carry over, hand to AfrikaBurn finance, or write off? Where are PFP-1, DD-1 and DIS-1? | YEAR-001, decision 008 |
| Q15 | **Storage locations for 2027:** spelling of Dani's Yard; do Frans Wiese and ADC Yard still take containers; where is ADC Yard; is there Cape Town storage, and at what price? | YEAR-009, YEAR-010 |
| Q16 | **Good standing at migration:** granted on import for the 23 containers returned to Quagga, or must they qualify? | YEAR-001, YEAR-009, decision 008 |
| Q17 | **Terms and declarations:** wording for 2027, and who owns it | YEAR-004 |
| S1 | **Off-site → Quagga staging leg:** who moves containers, how far ahead, yard access, whether the camp is involved, signal at the yards. Drafted as **Proposed** in the pack | YEAR-006, YEAR-009 |
| L1 | **Licence** for this repository (not a product question, but the product owners are asked). None chosen yet | — |
