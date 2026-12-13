# 01 — Overview

## The problem

Theme camps keep their supplies in shipping containers all year. The containers sit at storage yards in and
around the Tankwa. During build week, AB trucks each container to the camp's spot on site (its **ERF**). After
the event, it takes them back to storage.

Today this runs on forms, WhatsApp and spreadsheets. In 2026 a small Base44 app handled bookings for 22
projects and 32 containers, which proved the idea works. This app replaces the Base44 app and covers the
whole year: the container registry, yearly requests, slot assignment, delivery and collection.

## Goals

1. Camps register a container **once** and reuse the record every year.
2. Camps request transport for all their containers in one pass, see one bundled price, and know their
   confirmed slot well before build week.
3. The coordinator can set up the season, see demand early, assign slots in hours rather than days, and run
   build week from one board.
4. Deliveries work with **no signal** on site, and nothing gets lost.
5. Returning camps don't start from zero: last year's Base44 data is migrated and camps claim it.

## Not in V1

- **Camp registration with AB.** The app only needs to know whether a camp is approved (⚠ Q8 is where that
  comes from).
- **Placement and maps.** The ERF is an input from AB's placement process, not something this app edits.
- **Water, ice and gas logistics.**
- **Registration for artworks and mutant vehicles.** They do use containers: 4 of the 22 projects in 2026 were
  mutant vehicles or artworks. So "camp" in this spec means **any registered project**, and only their
  registration is out of scope (⚠ Q8).
- **Ticketing.**
- **Taking money**, unless ⚠ Q1 says so. The app always records what's owed and whether it's been paid.

## Users and roles

| Role | Who | Device and connectivity | Main jobs |
|---|---|---|---|
| **Camp lead** | The camp's main contact. Alternate contacts have the same rights | Phone or desktop, online | Register containers, confirm them each year, request transport, respond to slot offers, request changes, follow progress |
| **Collection person** | Named on each request. Has an account (D3). Often the lead | Phone. Offline on site | Save delivery details before going to site, send "ready to receive" from the central wifi box, report problems |
| **Coordinator** | AB staff running containers | Desktop, online | Registry, pricing, slots, convoys, assignment, staging, build week, post-event, migration, payments |
| **Driver** | Contractor driving the container trucks | Phone (offline most of the time) plus a printed manifest | Work through runs, update container status, capture proof of delivery, flag issues |

**Proposed:** a read-only AB staff role that can see everything and change nothing (⚠ Q11 asks which staff
roles exist).

## The year at a glance

| Phase | When | Camp lead | Coordinator | Driver / collection person |
|---|---|---|---|---|
| **0. Migration** (once) | Before the first season | Gets a re-registration email, claims and confirms their containers | Imports Base44 data, sends the emails, chases unclaimed containers | — |
| **Registry** (all year) | Any time | Registers new containers, edits details and photos | Checks new containers, grants or removes good standing | — |
| **1. Setup** | Weeks before requests open | Confirms which containers come this year | Sets prices, slots, convoys, rules and deadline, then **opens requests** | Drivers get accounts |
| **2. Request window** | Until the deadline | Request wizard: containers → details → preferred slot → drop-off and collection person → price → payment | Watches requests and demand, flags problems, records payments, then **closes requests** | Collection person gets an account invite if new |
| **3. Assignment** | Just after the deadline | Gets their slot. If it's different from what they asked, accepts or asks for a change | Runs auto-assign, adjusts the board, **confirms and notifies**, works through change requests | — |
| **4. Staging** | Between assignment and build week | Sees "On its way to Quagga" | Plans runs moving off-site containers to Quagga | Driver works staging runs |
| **5. Build week** | Delivery days | Follows status (with sync lag, K1) | Build-week board, manifests, ready tracker, issues, overrides | Collection person sends "ready". Driver delivers and captures proof |
| **6. Post-event** | After the event | Sees "Back in storage" | Plans collection runs, tracks returns, **closes the year** | Driver works collection runs |

## Two journey patterns

- **Stored at Quagga** (only containers in good standing): Quagga → site at the slot → post-event storage.
- **Stored off-site** (Dani's Yard, Frans Wiese, Cape Town, ADC Yard — ⚠ Q15): origin → Quagga (staging, arranged by AB) → site
  at the slot → post-event storage.

The post-event storage location is chosen by the camp when it requests transport. It can differ from where the
container started, which is how containers move between yards.

## Hard constraints

1. **No signal on site.** Only two places have wifi: the **central wifi box** on site and the **event gate**
   (D4). Collection persons sync at the central box. Drivers sync at the gate, and at Quagga if there's signal.
   Every on-site action must work offline and queue until the device is back online.
2. **Registration comes first.** A camp must be registered and approved with AB before it can request
   transport (⚠ Q8 is where that status comes from).
3. **The ERF can arrive late.** It comes from AB placement and may arrive before or after the request. It
   must exist before delivery.
4. **Money.** ⚠ Q1. The app always records the bundled price and the payment status. Whether it also takes
   payment is open.
5. **POPI.** Collect as little personal data as possible. Phone numbers are visible only to the people who
   need them. Keep an audit trail.
6. **Volunteer-run.** Keep running costs low and operations simple.

## What 2026 taught us

From the Base44 export (details in [`migration/base44-schema.md`](migration/base44-schema.md)):

| What happened in 2026 | What this app does about it |
|---|---|
| Each leg was billed separately. Return legs often went unpaid: R 50 288 was still outstanding months later | One bundled price per request (to the event, from the event, and storage) |
| Matching payments to people needed many manual fixes | Every request has a reference and a clear payment record ([`05`](05-coordinator.md) §5.9) |
| Prices changed during the booking window, so camps paid different amounts for the same route | Prices are confirmed before requests open, then snapshotted on each request |
| Proof of delivery was mostly a typed name ("Owner"). A real signature was captured twice | Delivery needs a photo or a signature image (D4) |
| About 4 in 10 phone numbers were from outside South Africa | Phone numbers from any country |
| Container codes were inconsistent (e.g. "PB01 OR PS01", "VAG") | Code rules at registration, plus a review step on import |
| Mutant vehicles and artworks used containers too | "Camp" covers any project type |
| "Ready to receive" was used for 13 of 32 deliveries | Kept as a simple, soft signal. Nothing is ever blocked on it |

## Glossary

| Term | Meaning |
|---|---|
| **Camp** | Any registered project that uses containers: a theme camp, mutant vehicle, artwork or other |
| **ERF** | The camp's plot on AB's site map, e.g. "GOW". Shown together with its map position, e.g. "DHA · 2ish Binnekring" |
| **Quagga / Quaggafontein** | AB's storage and staging yard near site. Every delivery leaves from here. Storage here is free, but only for containers in good standing |
| **Off-site storage** | Dani's Yard, Frans Wiese, Cape Town, ADC Yard (2026 names). Which ones still take containers, and their fees, is ⚠ Q15 |
| **Good standing** | Earned after 2 active years with the container painted camo. Granted by the coordinator. Unlocks Quagga storage |
| **Unit** | Capacity measure. A 6 m container is 1 unit, a 12 m container is 2 |
| **Slot** | A delivery time window during build week, e.g. Mon 08:00–09:30 |
| **Convoy** | A group of trucks that runs together. Has a capacity in units. A slot's capacity is the sum of the convoys running in it |
| **Run** | One convoy (or driver) doing one job: a staging run (origin → Quagga), a delivery run (Quagga → site, one per convoy per slot) or a collection run (site → storage) |
| **Edition** | One year's event, e.g. 2027 |
| **Request** | A camp's transport request for one edition, covering one or more containers. Replaces "booking" in the old docs (D2) |
| **Request line** | One container within a request |
| **Collection person** | The person who meets the truck at the ERF |
| **Proof of delivery** | A photo and/or signature captured on the driver's phone (D4) |
