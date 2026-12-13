# Decisions, open questions and scoping backlog

The living log for the container app. Started 7 Oct 2026, kept by Fin. **This file overrides every other file
in the folder.** When a question is answered, move it to Decisions and update the spec files it affects (the
"Blocks" column says which).

---

## Decisions

| ID | Decision | Date | What it changes |
|---|---|---|---|
| D1 | The container app is a **separate app, built fresh**. It isn't part of Fin's `afrikaburn-app` build or the Quagga Portal. | 7 Oct 2026 | The app needs its own source for camp, registration status and ERF (Q8). Stack is the developer's call ([`10`](10-developer-questions.md)) |
| D2 | Camps **request** a preferred delivery slot. AB **assigns** slots after the request deadline. There's no live booking. | Flow docs (May); confirmed 7 Oct 2026 | Camps never see slot capacity. Every slot outcome comes from assignment ([`05`](05-coordinator.md) §5.4) |
| D3 | The collection person **has an account**. | 7 Oct 2026 | Wizard step 4 finds or invites them by email. They must be signed in before reaching site, and stay signed in while offline ([`06`](06-on-site.md)) |
| D4 | **Delivery is confirmed on the driver's device**: photo and/or signature (at least one), confirmed by the driver. It queues offline and syncs when the driver passes the wifi at the event gate. The collection person doesn't sign off in their own app. | 7 Oct 2026 | One source of truth for "Delivered". The coordinator board and camp status update only after the driver's next gate pass (K1, K2) |
| D5 | **Unpaid requests aren't held or released.** There's no 48h hold. They stay in assignment, flagged as unpaid. | 7 Oct 2026 | What "unpaid" means depends on Q1 |
| D6 | **Migrate from Base44:** export users and containers, import them, and send re-registration emails. Camps **claim and confirm** their containers in the new app. | 7 Oct 2026 | [`07`](07-migration.md), [`migration/base44-schema.md`](migration/base44-schema.md). Export received 7 Oct 2026. Must happen before requests open (M1) |

---

## Open questions for the project lead

| ID | Question | Blocks |
|---|---|---|
| Q1 | **Money.** Does the app take payment through a gateway (it must take foreign cards, e.g. Yoco, Paystack, Peach, PayFast), or does it only track payment status while AB collects through existing channels? Also: **can an unpaid container be delivered?** | Wizard step 6, Payments tab, refunds, what "unpaid" means ([`04`](04-camp-lead.md) §4.6, [`05`](05-coordinator.md) §5.9). The spec covers both options; "tracked" is the baseline |
| Q2 | **Post-event.** Who meets the driver at pickup? How are collection runs scheduled? What happens to containers nobody collects (penalty, forced storage)? | [`05`](05-coordinator.md) §5.7, [`06`](06-on-site.md) |
| Q3 | **Cancellations and refunds.** Full cancellation, partial (one of several containers), and price changes when post-event storage changes. | [`04`](04-camp-lead.md) §4.9, [`05`](05-coordinator.md) §5.9 |
| Q4 | **Gap years.** Does storage keep being charged? Is good standing affected? | Registry, pricing |
| Q5 | **Good standing removed after a request** that chose Quagga as post-event storage: what happens? | [`05`](05-coordinator.md) §5.8 |
| Q6 | **Rescheduling a whole slot** (weather, emergency): any rules beyond "move and notify"? | [`05`](05-coordinator.md) §5.6 |
| Q7 | **Splitting one request across different slots:** needed for V1? | [`04`](04-camp-lead.md) §4.6 step 3, auto-assign |
| Q8 | **Inputs for a separate app.** Where do the camp and its leads, the registration-approved status and the ERF come from? Options: a shared login with the Quagga Portal, an API or export from the registration system, or coordinator entry/import. Mutant vehicles and artworks used containers in 2026 too (4 of 22 projects), so this covers their registration as well. | Sign-in, the request gate, drop-off location ([`02`](02-data-model.md) CampEdition, [`04`](04-camp-lead.md) §4.1) |
| Q9 | **Collection person not there at drop-off.** How long does the driver wait? Does the container go back to Quagga, or get dropped anyway? | [`05`](05-coordinator.md) §5.6, [`06`](06-on-site.md) §6.3 |
| Q10 | **Key 2027 dates:** event and build-week dates (the July shared scope noted March vs 26 Apr–2 May), when re-registration emails go out, when requests open, the request deadline. | Build plan, [`07`](07-migration.md) §7.4, edition settings |
| Q11 | **AB staff access.** Which staff need the app, and with what rights: coordinator only, or also read-only or finance? | [`05`](05-coordinator.md) §5.12, [`09`](09-non-functional.md) |
| Q12 | **Contents list.** 2026 required a list of what's in each container (text or an uploaded file), and ran an AI check that flagged vague lists. Is it still required for 2027? What is it used for (safety, insurance, inspections)? Should vague lists be flagged? | [`04`](04-camp-lead.md) §4.6 step 2, edition settings |
| Q13 | **Prices and fees for 2027.** 2026 charged by size and route, plus an admin fee (R 500 per container per leg, not always on return legs), a 5% AB surcharge, and passed on the 3.4% card fee. Do the fees continue, and at what rates? Prices changed mid-season in 2026; can 2027's be fixed before requests open? | [`02`](02-data-model.md) pricing rules, [`05`](05-coordinator.md) §5.2 |
| Q14 | **2026 outstanding balances.** R 50 288 across 9 invoices for 7 projects is still unpaid, mostly return legs. Carry it into the new app, hand it to AB finance, or write it off? Also: PFP-1, DD-1 and DIS-1 have no 2026 drop-off record. Were they delivered, and where are they now? | [`07`](07-migration.md) §7.2–7.3 |
| Q15 | **Storage locations for 2027.** Is it "Dani's Yard" or "Danie's Yard"? Do Frans Wiese and ADC Yard still take containers (in 2026 nothing went back to them)? Where is ADC Yard? Is there storage in Cape Town, and at what price? | [`02`](02-data-model.md) StorageLocation, edition settings |
| Q16 | **Good standing at migration.** There's no 2026 good-standing data, but 23 containers went back to Quagga after the event. Do they keep Quagga storage (good standing granted on import), or must they qualify first? | [`07`](07-migration.md) §7.3 |
| Q17 | **Terms and declarations.** 2026 asked camps to accept terms, confirm declarations, and acknowledge the Quaggafontein rules. What's the wording for 2027, and who owns it? | [`04`](04-camp-lead.md) §4.6 step 5 |

---

## To scope

| ID | Item | Status |
|---|---|---|
| S1 | **Off-site → Quagga staging leg** (Danie's, Frans', Cape Town) | Drafted as **Proposed** in [`05`](05-coordinator.md) §5.5 and [`06`](06-on-site.md) §6.3. To confirm with the project lead: who moves the containers (the same contractor?), how far ahead of build week, yard access (gates, keys, who unlocks), whether the camp is involved, and whether there's signal at the yards. 2026 didn't track this leg: an admin marked containers as at Quagga by hand the day before build week |

---

## Knock-on effects of the decisions

| ID | From | Effect | Handled in |
|---|---|---|---|
| K1 | D4 | During build week the coordinator board and camp timelines only move when a driver passes the gate. Nothing on site is real-time. | Every stage shows "as of [time]". The run header shows when the driver last synced. The camp's live "truck at your ERF" alert is replaced by a delivery-day summary ([`04`](04-camp-lead.md) §4.10, [`05`](05-coordinator.md) §5.6) |
| K2 | D4 | A "ready" signal sent after the driver last synced won't be on the driver's phone. | Ready state shown "as of" the driver's last sync. The phone number on the manifest is the real-time fallback ([`06`](06-on-site.md) §6.1) |
| K3 | D3 | What can a collection person see beyond their own delivery? | **Proposed:** a delivery-only view ([`06`](06-on-site.md) §6.2) |
| K4 | D3 | An invited collection person may never set up their account. | Invite status visible on the request. Delivery-prep email to the lead. Self-service collection person change ([`04`](04-camp-lead.md) §4.9) |

---

## Where the older docs disagree

The original May scope, flows and mockups are in [`reference/`](reference/README.md). The list of what they got
wrong, or what's changed since, is in [`reference/README.md`](reference/README.md).
