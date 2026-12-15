# Requirements — AfrikaBurn Container App

What the app must do, for whom, and why. **Source of truth**: specifications cite
these IDs, and nothing is built without one ([`../README.md`](../README.md)).

- Every change is logged in the [change record](requirements-change-record.md).
- Every ID is listed in the [requirement index](requirement-index.md).
- Decisions and open questions: [decisions record](decisions-record.md).
- Terms (ERF, Quagga, good standing, unit, slot, convoy, run): the pack's
  [glossary](scope/01-overview.md#glossary).

> **What this file covers (2026-12-13).** It restates the scope pack's overview, offline
> sync and non-functional rules. The rest of the pack ([`02`](scope/02-data-model.md) data
> model, [`03`](scope/03-status-rules.md) status rules, [`04`](scope/04-camp-lead.md) and
> [`05`](scope/05-coordinator.md) flows, [`06`](scope/06-on-site.md) §6.2–6.3,
> [`07`](scope/07-migration.md) migration, [`08`](scope/08-notifications.md) notifications)
> is still a requirement in the pack's own words: cite it by section. It is restated here
> milestone by milestone, before each milestone's specification is written.
>
> Nothing is built yet, so every section is ❌. Requirements the pack marks **Proposed** are
> marked the same way and are not settled; ⚠ Q# is an open question in the
> [decisions record](decisions-record.md). Both are taken to the product owners.

## Requirement ID conventions

One prefix per section, `PREFIX-NNN`, append-only. A requirement that no longer
applies is struck through and annotated, never deleted or renumbered.

---

# 1. Purpose and goals ❌

Source: [`01-overview.md`](scope/01-overview.md) §The problem, §Goals

Theme camps keep their supplies in shipping containers in storage yards all year.
During build week AfrikaBurn trucks each container to the camp's ERF, and after the
event takes it back to storage. This app runs that service for the whole year,
replacing forms, WhatsApp, spreadsheets and the 2026 Base44 app.

- **GOAL-001** Camps register a container **once** and reuse the record every year.
- **GOAL-002** Camps request transport for all their containers in one pass, see one bundled price, and know their confirmed slot well before build week.
- **GOAL-003** The coordinator can set up the season, see demand early, assign slots in hours rather than days, and run build week from one board.
- **GOAL-004** Deliveries work with **no signal** on site, and nothing gets lost.
- **GOAL-005** Returning camps don't start from zero: last year's data is migrated and camps claim it.

# 2. Scope ❌

Source: [`README.md`](scope/README.md), [`01-overview.md`](scope/01-overview.md) §Not in V1

**In V1:**

- **SCOPE-001** A container registry, kept from year to year.
- **SCOPE-002** Camps requesting transport each year.
- **SCOPE-003** AfrikaBurn assigning delivery slots.
- **SCOPE-004** Build-week deliveries, with offline tools on site.
- **SCOPE-005** Post-event collection.
- **SCOPE-006** Migrating the 2026 Base44 data and getting camps to re-register ([decision 008](decisions-record/decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)).

**Not in V1:**

- **SCOPE-007** Camp registration with AfrikaBurn. The app only needs to know whether a camp is approved (⚠ Q8).
- **SCOPE-008** Placement and maps. The ERF is an input from AfrikaBurn's placement process, not something this app edits.
- **SCOPE-009** Water, ice and gas logistics.
- **SCOPE-010** Registration of artworks and mutant vehicles. They do use containers, so "camp" means **any registered project**; only their registration is out of scope (⚠ Q8).
- **SCOPE-011** Ticketing.
- **SCOPE-012** ~~Taking money, unless ⚠ Q1 decides otherwise. The app always records what is owed and whether it has been paid.~~ (Removed — see change record 2026-12-15)

**Also in V1 (added 2026-12-15, listed here so the IDs stay in order):**

- **SCOPE-013** Taking payment through a payment gateway in the app. A container is not delivered until its request is paid ([decision 009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md)). The app always records what is owed and whether it has been paid.

# 3. Users and roles ❌

Source: [`01-overview.md`](scope/01-overview.md) §Users and roles

- **ROLE-001** **Camp lead**: the camp's main contact, on phone or desktop, online. Registers containers, confirms them each year, requests transport, responds to slot offers, requests changes, follows progress. **Alternate contacts have the same rights.**
- **ROLE-002** **Collection person**: named on each request, often the lead. **Has an account** ([decision 005](decisions-record/decision-005-accepted-the-collection-person-has-an-account.md)). On a phone, offline on site. Saves delivery details before going to site, sends "ready to receive" from the central wifi box, reports problems.
- **ROLE-003** **Coordinator**: AfrikaBurn staff running containers, on desktop, online. Registry, pricing, slots, convoys, assignment, staging, build week, post-event, migration, payments.
- **ROLE-004** **Driver**: a contractor driving the container trucks, on a phone (offline most of the time) plus a printed manifest. Works through runs, updates container status, captures proof of delivery, flags issues.
- **ROLE-005** **Read-only**: people who can see everything and change nothing, such as the project lead, administrators and AfrikaBurn staff ([decision 010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).
- **ROLE-006** **Finance**: a finance role held by the same kinds of people, the same as in the Gas App. What it can see and change is still open ([decision 010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).

# 4. The year ❌

Source: [`01-overview.md`](scope/01-overview.md) §The year at a glance, §Two journey patterns

- **YEAR-001** **Migration (once, before the first season):** the coordinator imports the Base44 data and sends re-registration emails; camp leads claim and confirm their containers; the coordinator chases unclaimed ones. No good standing is set on import ([decision 016](decisions-record/decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md)), unlike the review step in [`07-migration.md`](scope/07-migration.md) step 4.
- **YEAR-002** **Registry (all year):** camp leads register new containers and edit details and photos; the coordinator checks new containers and grants or removes good standing. A container's good standing needs 2 active years and camo paint, and is never granted on import. Projects register each year, and a container that keeps its good standing keeps its place at Quagga ([decision 016](decisions-record/decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md)).
- **YEAR-003** **Setup:** the coordinator sets prices, slots, convoys, rules and the deadline, then opens requests. Camp leads confirm which containers come this year. Drivers get accounts.
- **YEAR-004** **Request window:** camp leads go through the request wizard (containers, details, a contents list for each container, a preferred slot for each container, drop-off and collection person, price, payment through the gateway). The coordinator watches requests, demand and payments, flags problems, then closes requests ([decision 009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md), [decision 012](decisions-record/decision-012-accepted-a-contents-list-stays-required-and-vague-lists-are-not-flagged.md), [decision 013](decisions-record/decision-013-accepted-one-request-can-use-several-slots.md)).
- **YEAR-005** **Assignment:** just after the deadline the coordinator runs auto-assign, adjusts the board, and confirms and notifies. A camp whose slot differs from its request accepts it or asks for a change ([decision 004](decisions-record/decision-004-accepted-camps-request-a-slot-and-afrikaburn-assigns.md)). Slots are assigned per container, so one request can span several slots ([decision 013](decisions-record/decision-013-accepted-one-request-can-use-several-slots.md)).
- **YEAR-006** **Staging:** containers stored off-site are moved to Quagga before build week by the build-week contractor, at least 2 days before their slot. The yard owners keep the yards open, and someone from the project is there. Camps see "On its way to Quagga" ([decision 015](decisions-record/decision-015-accepted-the-build-week-contractor-stages-off-site-containers-to-quagga.md)).
- **YEAR-007** **Build week:** the coordinator runs a build-week board, manifests, a ready tracker, issues and overrides. The collection person sends "ready"; the driver delivers and captures proof.
- **YEAR-008** **Post-event:** nobody meets the driver at pickup. The camp lead marks each container packed, with photos all round and with the doors open, and locks it. The app builds the pickup list from packed containers: Quaggafontein first, then Dani's Yard, then Cape Town ([decision 021](decisions-record/decision-021-accepted-nobody-meets-the-driver-at-pickup-the-camp-marks-its-containers-packed.md)). The coordinator plans collection runs from it, tracks returns and closes the year. Camps see "Back in storage". What happens to uncollected containers is open (⚠ Q2).
- **YEAR-009** Two journeys: a container **stored at Quagga** (only containers in good standing; in 2027 the containers already there stay until after the event, [decision 016](decisions-record/decision-016-accepted-good-standing-must-be-earned-and-kept-each-year.md)) goes Quagga → site → post-event storage; a container **stored off-site** (from 2027: Dani's Yard or Cape Town, [decision 014](decisions-record/decision-014-accepted-three-storage-locations-for-2027.md)) goes origin → Quagga (staging) → site → post-event storage.
- **YEAR-010** The camp chooses the post-event storage location when it requests transport. It may differ from where the container started, which is how containers move between yards. (⚠ Q5: good standing removed after a request chose Quagga.)
- **YEAR-011** If the collection person isn't at the ERF, the driver waits 15 minutes, then takes the container back to Quagga, and the delivery is rescheduled ([decision 019](decisions-record/decision-019-accepted-the-driver-waits-15-minutes-then-takes-the-container-back-to-quagga.md)).

# 5. Hard constraints ❌

Source: [`01-overview.md`](scope/01-overview.md) §Hard constraints

- **CON-001** **No signal on site.** Only the central wifi box and the event gate have wifi. Every on-site action works offline and queues until the device is back online.
- **CON-002** **Registration comes first.** A camp must be registered and approved with AfrikaBurn before it can request transport (⚠ Q8).
- **CON-003** **The ERF can arrive late.** It may arrive before or after the request, and must exist before delivery.
- **CON-004** **Money:** the app always records the bundled price and the payment status, and takes payment through a gateway ([decision 009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md)).
- **CON-005** **POPI:** collect as little personal data as possible; phone numbers are visible only to those who need them; keep an audit trail.
- **CON-006** **Volunteer-run:** keep running costs low and operations simple.

# 6. Rules learned from 2026 ❌

Source: [`01-overview.md`](scope/01-overview.md) §What 2026 taught us, [`migration/base44-schema.md`](scope/migration/base44-schema.md)

- **RULE-001** One **bundled price per request**, covering to the event, from the event, and storage. (2026 billed each leg separately; return legs went unpaid.)
- **RULE-002** Every request has a **reference** and a clear **payment record**.
- **RULE-003** Prices are **confirmed before requests open**, then **snapshotted** on each request.
- **RULE-004** **Delivery needs a photo or a signature image** ([decision 006](decisions-record/decision-006-accepted-delivery-is-confirmed-on-the-driver-s-device.md)). "A typed name on its own isn't proof" ([`02-data-model.md`](scope/02-data-model.md) §ProofOfDelivery).
- **RULE-005** **Phone numbers from any country** are accepted.
- **RULE-006** **Container code rules** apply at registration, plus a review step on import. Codes are stored in upper case and are unique across all camps.
- **RULE-007** "Camp" covers **any project type**: theme camp, mutant vehicle, artwork or other.
- **RULE-008** **"Ready to receive" is a soft signal.** Nothing is ever blocked on it.

# 7. Offline ❌

Source: [`06-on-site.md`](scope/06-on-site.md) §6.1, [`09-non-functional.md`](scope/09-non-functional.md) §Offline

- **OFFLINE-001** Offline support is required for the **collection person and driver** surfaces only. Keep the offline machinery out of the camp lead and coordinator surfaces.
- **OFFLINE-002** **Preload:** each offline surface downloads everything it needs while online, then works fully offline, showing what was saved and when.
- **OFFLINE-003** **Queue every action** on the device with a unique ID and the device time. Queued actions survive closing the app and restarting the phone.
- **OFFLINE-004** **Send automatically** when a connection appears, with a **Send now** button as well.
- **OFFLINE-005** **The server applies each action once**, however many times it arrives.
- **OFFLINE-006** **Be honest in the UI:** an offline/online banner with "Last updated [time]", a count of queued actions, and "Sent ✓ [time]" once confirmed.
- **OFFLINE-007** Someone signed in before going to site **stays signed in for the whole build week** without signal. No re-login prompts while offline. **Proposed:** sessions of at least 14 days on these surfaces.
- **OFFLINE-008** Photos and signatures are compressed on the device and stored until sent. **Proposed:** each photo under 1 MB after compression.
- **OFFLINE-009** Conflicts follow the ordering and conflict rules in [`03-status-rules.md`](scope/03-status-rules.md) track C.
- **OFFLINE-010** The offline surfaces are **installable**. Web app or native is an engineering decision (ENG-001).
- **OFFLINE-011** Statuses that depend on a sync are shown **"as of [time]"**: the coordinator board and camp timelines move only when a driver passes the gate, and a "ready" state is shown as of the driver's last sync. The collection person waiting at the ERF, and the phone number on the manifest, are the real-time fallback ([decision 006](decisions-record/decision-006-accepted-delivery-is-confirmed-on-the-driver-s-device.md), K1, K2).

# 8. Access control ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Access control

- **ACCESS-001** **Every request is checked on the server.**
- **ACCESS-002** Camp data is visible to members of that camp and to coordinators.
- **ACCESS-003** A collection person sees only the requests where they are the collection person, in a delivery-only view ([decision 020](decisions-record/decision-020-accepted-the-collection-person-sees-a-delivery-only-view.md)).
- **ACCESS-004** A driver sees only their assigned runs in the current edition.
- **ACCESS-005** Read-only staff can read only ([decision 010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).
- **ACCESS-006** Claim and invite links are single-use, tied to one email, and expire.
- **ACCESS-007** Sign-in and claim endpoints are rate-limited.
- **ACCESS-008** Access rules are tested first, including negative cases (user A cannot see camp B's data; driver X cannot load driver Y's run).
- **ACCESS-009** The finance role's access is still to decide: what it can see and change goes back to the product owners ([decision 010](decisions-record/decision-010-accepted-afrikaburn-staff-get-read-only-and-finance-roles.md)).

# 9. Personal data (POPI) ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Personal data, [`07-migration.md`](scope/07-migration.md) §Principles, [`10-developer-questions.md`](scope/10-developer-questions.md)

- **PRIV-001** Collect only name, email and phone, plus delivery proof. No ID or passport numbers.
- **PRIV-002** Phone numbers are stored in international format and not validated as South African only.
- **PRIV-003** A phone number is visible only to: the person, their own camp's leads, coordinators, and, for a specific delivery, the assigned driver and the collection person.
- **PRIV-004** CSV exports with personal data are coordinator-only, and every export is logged.
- **PRIV-005** A short privacy notice at sign-up says what is kept, why, and who sees it.
- **PRIV-006** Raw exports don't live in the shared folder, and are deleted once the migration is closed ([`07-migration.md`](scope/07-migration.md) §Principles).
- **PRIV-007** Unclaimed invitations are deleted at edition close.
- **PRIV-008** **Proposed:** proof-of-delivery photos and signatures are kept for 2 editions, then deleted.
- **PRIV-009** **No accounts are created on people's behalf.** Migration creates invitations; people create their own account when they claim.
- **PRIV-010** Where personal data is hosted, and whether that raises a POPI concern to take to AfrikaBurn, is still to decide ([`10-developer-questions.md`](scope/10-developer-questions.md) question 3).

# 10. Audit ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Audit

- **AUDIT-001** An append-only log of every status change, override, good-standing change, price change and phase change.
- **AUDIT-002** Coordinator edits to containers, requests and settings record who made them and when.

# 11. Money ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Money, [`README.md`](scope/README.md) §Conventions

- **MONEY-001** Amounts are South African rand, stored as whole cents.
- **MONEY-002** Every total is calculated on the server, never in the browser.
- **MONEY-003** Prices are snapshotted on submit.
- **MONEY-004** Payments go through a gateway ([decision 009](decisions-record/decision-009-accepted-transport-is-paid-through-a-gateway-in-the-app.md)): an amount posted from the browser is never trusted; payments are confirmed by the gateway on the server; duplicate notifications are ignored.

# 12. Time ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Time

- **TIME-001** Times are stored in UTC and shown in South African time (Africa/Johannesburg).
- **TIME-002** Offline events keep both the device time and the server time.

# 13. Reliability around build week ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Reliability around build week

- **REL-001** **Proposed:** a change freeze from 3 days before the first slot until the last delivery, apart from urgent fixes.
- **REL-002** Daily backups, with a restore tested before build week.
- **REL-003** A staging environment with realistic seed data (camps, containers, slots, runs), so the full flow, offline included, can be rehearsed.
- **REL-004** Printable manifests are the fallback if the app fails on site. A coordinator with paper can run deliveries.

# 14. Performance and scale ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Performance and scale

- **PERF-001** About 120 camps, a few hundred containers, 15–20 slots and a handful of drivers.
- **PERF-002** On-site downloads must work on weak signal at the gate. Target: a driver's full day of runs, without photos, under 1 MB.
- **PERF-003** Photo uploads resume or retry, and accept HEIC (converted on upload). A failed upload never loses the queued action.

# 15. Devices and accessibility ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Devices and browsers, §Accessibility and outdoor use

- **UX-001** Camp lead: mobile-first, works from 360 px wide, also on desktop; no horizontal scrolling on phones.
- **UX-002** Coordinator: desktop, 1280 px and wider.
- **UX-003** On-site surfaces: current Chrome on Android and Safari on iOS at minimum.
- **UX-004** Manifests print cleanly on A4 with no app chrome.
- **UX-005** WCAG 2.1 AA contrast; on-site screens are high-contrast and readable in direct sun.
- **UX-006** Tap targets of at least 44 px; ERF, code and slot in large type.
- **UX-007** Plain-language copy. No internal terms such as "units" or "phase" on camp-facing screens.

# 16. Cost and running it ❌

Source: [`09-non-functional.md`](scope/09-non-functional.md) §Cost and running it

- **COST-001** Cheap hosting and simple operations, suitable for a volunteer team.
- **COST-002** No paid third-party services without the project lead agreeing first.
- **COST-003** Settings carry over between editions, so each year starts as a review rather than a rebuild.
