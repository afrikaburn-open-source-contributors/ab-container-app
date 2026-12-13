# Container Transport — Scope [V1]

> Full lifecycle management of container storage and transport for theme camps.
> This was a standalone app last year. Starting fresh.

---

## Overview

Theme camps often ship supplies to AfricaBurn in storage containers. These containers are stored year-round at various locations in and around the Tankwa, and are transported to a specific spot on-site during build week before the event.

There are **two journey patterns** depending on where a container is stored:

1. **Quaggafontein containers** (good standing only): One journey — Quagga Storage → Site
2. **Off-site containers** (Danie's, Frans', Cape Town): Two-stage journey — Original Storage → Quagga Storage (in advance), then Quagga Storage → Site (during build week at booked slot)

After the event, does the reverse happen?: Site → Quagga / original storage.

---

## Entities

### 1. Container (permanent record)

A container is a physical asset that persists year to year. It belongs to a theme camp.

| Field | Description | Example |
|-------|-------------|---------|
| Container Name | Human-readable name | "Javaburn Main" |
| Project (Camp) | The theme camp this container is registered to | Javaburn |
| Code | Unique code painted on the container's side — used for all on-site identification | JAV-1, MAH-1, MAH-2 |
| Size | Physical size | 6m or 12m |
| Current Storage Location | Where the container lives between events | See Storage Locations entity |
| Good Standing | Earned after 2 active years + container painted cammo. Unlocks Quagga storage. | Yes / No |
| Photos | One of each side, close-up of the code, photo of the inside | Image uploads |

### 2. Container Transport Booking (per-year record)

Each year, a camp books transport for their container(s). This is the transactional record.

| Field | Description | Example |
|-------|-------------|---------|
| Container | Link to the permanent container record | JAV-1 |
| Year / Edition | Which AfricaBurn edition | 2027 |
| Pickup Location | Where the container is being collected from (= current storage location) | Danie's Yard |
| Event Drop-off Location — ERF | The ERF on the AB site map | ERF GOW |
| Event Drop-off Location — Code | The code on the AB map | DHA, 2ish Binnekring |
| Post-event Location | Where the container goes after the event | Quagga Storage |
| Delivery Slot | Booked time window during build week | Wednesday 09:30–11:00 |
| Assigned Convoy | Which transport convoy this container is on | Transport Convoy 1 |
| Mandated Collection Person | Name + phone of the person who must be on site to receive | Kim van Zyl, +27 82 000 0000 |
| Photos (pre-delivery) | Condition photos before transport | Image uploads |

#### Delivery Status (lifecycle)

```
1. Not being used at AB this year
   └─ Container exists but camp is not attending / not bringing it

2. Transport Booked — Unpaid
   └─ Camp has booked a delivery slot but hasn't paid yet

3. Transport Booked — Paid
   └─ Camp has paid for: delivery to event + collection from event + storage (if applicable)
   └─ All in one Yoco transaction ideally

── FOR OFF-SITE CONTAINERS ONLY ──────────────────────────

4. Ready for Pickup — Off-site
   └─ Container at Danie's / Frans' / Cape Town, ready to be moved to Quagga

5. In Transit to Quagga Storage
   └─ Driver has picked up, heading to Quagga staging area

── ALL CONTAINERS FROM HERE ──────────────────────────────

6. Ready for Pickup — Quagga Storage
   └─ Container is at Quagga, waiting for its booked delivery slot
   └─ (Quagga-stored containers start here; off-site containers arrive here after step 5)

7. In Transit to Site
   └─ Driver has picked up from Quagga, heading to the camp's ERF on site

8. Ready for Drop-off
   └─ Driver is at the drop-off point, waiting for mandated collection person to sign off

9. Delivered ✓
   └─ Collection person has confirmed receipt on site

── EVENT HAPPENS ─────────────────────────────────────────

10. Scheduled for Collection
    └─ Post-event, waiting to be picked up from site

11. In Transit — Post-event
    └─ Being moved back to storage location

12. Returned to Storage ✓
    └─ Container back at its post-event storage location. Year rolls over.
```

### 3. Storage Locations

Fixed set of locations, managed by AB admins. Each has an annual storage cost.

| Location | Annual Cost | Notes |
|----------|-------------|-------|
| Quaggafontein Storage | FREE | Only available to containers in good standing |
| Danie's Yard | R ___ (set by AB) | Nearby farm |
| Frans' Yard | R ___ (set by AB) | |
| Cape Town | R ___ (set by AB) | Long-distance — higher transport cost |

### 4. Journeys (route + pricing)

Each route has a cost, set by AB admins. A journey goes in both directions (to event and from event), each priced independently.

| Route | To-event Cost | From-event Cost |
|-------|--------------|-----------------|
| Quagga Storage → Site | R ___ | R ___ |
| Danie's Yard → Site (via Quagga) | R ___ | R ___ |
| Frans' Yard → Site (via Quagga) | R ___ | R ___ |
| Cape Town → Site (via Quagga) | R ___ | R ___ |

**Pricing note:** Costs are configurable by AB admins. The camp sees a single bundled price at checkout: transport to event + transport from event + annual storage (if applicable), paid in one Yoco transaction.

### 5. Transport Convoys

A convoy is a group of trucks that make a delivery run together during a specific time slot.

| Field | Description | Example |
|-------|-------------|---------|
| Name | Convoy identifier | Transport Convoy 1 |
| Capacity | Measured in 6m units (a 12m container = 2 units) | 3 × 6m units |
| Delivery Slot | The time window this convoy covers | Monday 08:00–09:30 |
| Assigned Containers | Which containers are on this run | GOW-2, GOW-1, TMQ-1 |

### 6. Delivery Slots

Defined by AB admins before bookings open. Time windows across build week.

| Field | Description | Example |
|-------|-------------|---------|
| Date | Day during build week | Monday 20 April 2026 |
| Start Time | | 08:00 |
| End Time | | 09:30 |
| Available Convoys | Which convoys are running in this slot | Convoy 1, Convoy 2 |
| Remaining Capacity | How many 6m units are still available | 2 |

---

## Users Involved

### Theme Camp Side

| Role | What they do in this workflow |
|------|------------------------------|
| Theme Camp Lead / Admin | Registers container, books delivery slot, pays (bundled via Yoco), uploads photos, manages container details from TC dashboard |
| Container Collection Person (mandated) | Goes to wifi point at centre of AB, marks themselves as "ready to receive", meets driver on site, signs off delivery |
| Alternative Contact | Backup for coordination |

### AfricaBurn Side

| Role | What they do in this workflow |
|------|------------------------------|
| AB Container Coordinator | Defines delivery slots and convoy capacity, approves/adjusts bookings, manages delivery manifest, sets pricing for routes and storage |

### Contractor Side

| Role | What they do in this workflow |
|------|------------------------------|
| Container Truck Driver | Picks up containers, marks status transitions (picked up → in transit → ready for drop-off), gets GPS/ERF directions, confirms delivery with collection person |

---

## User Stories

### Theme Camp Admin

- [ ] I want a **container section on my TC dashboard** where I can see and manage all my camp's containers
- [ ] I want to **see where my container is currently stored** and its permanent details (name, code, size, storage location, good standing status)
- [ ] I want to **see my container's current delivery status** so I know where things stand
- [ ] I want to **book delivery slots for all my containers at once** — preferably on the same convoy, but with the option to split across slots if needed
- [ ] I want to **declare a priority reason** for why I need a specific slot (e.g. "Tent setup", "Perishable goods") so AB understands my timing needs
- [ ] I want to **pay for everything in one transaction via Yoco** — delivery to event, collection from event, and storage for the next year (choosing post-event storage location at booking time)
- [ ] I want to **upload photos of my container** (each side, close-up of code, inside) as required
- [ ] I want a **clear walkthrough / wizard** that guides me through the booking process step by step
- [ ] I want to **update my container details** if something changes
- [ ] I want to **nominate a mandated collection person** with their name and phone number
- [ ] I want my **ERF / drop-off location to be pulled automatically** from my camp profile (populated when placement is confirmed — may be before or after booking)
- [ ] I want to **cancel or change my booking** and understand what that means for payment

### Container Collection Person (mandated)

- [ ] I want to **mark myself as "ready to receive"** when I'm at the camp site — understanding I may need to walk to the wifi box at the centre of AB to send the signal
- [ ] I want to **see my delivery time slot** so I know when to expect the truck
- [ ] I want to **confirm delivery / sign off** when the container arrives
- [ ] I want to **report a problem** if the container is damaged or in the wrong spot

### AB Container Coordinator

- [ ] I want a **delivery dashboard** showing all bookings organised by slot and day (like the screenshot from last year)
- [ ] I want to **define delivery slots** for build week — days, time windows, adjustable
- [ ] I want to **define transport convoys** with capacity in 6m units
- [ ] I want to **assign containers to convoys** within each slot
- [ ] I want to **approve bookings** or **suggest an alternative slot** if the requested one is full
- [ ] I want to **generate a delivery manifest** per convoy per slot (camp name, code, ERF, contact person, phone — as seen in screenshot)
- [ ] I want to **set and update pricing** for each journey route and each storage location
- [ ] I want to **track payment status** across all bookings
- [ ] I want to **see year-over-year data** for capacity planning
- [ ] I want to **manage the container registry** — add new containers, update good standing, storage locations
- [ ] I want to **send comms to camps** about schedule changes or issues

### Contractor (Truck Driver)

- [ ] I want to **see my delivery manifest** for each slot — which containers, which ERFs, which contact person
- [ ] I want to **mark each status transition** as I go (picked up → in transit → ready for drop-off → delivered)
- [ ] I want to **contact the collection person** by phone if needed
- [ ] I want to **flag issues** (camp not present, access blocked, wrong ERF, damage)

---

## The Booking Flow (TC Admin perspective)

```
1. Go to container section of TC dashboard
2. See all my camp's containers with current details and storage locations
3. Click "Book transport for [Edition Year]"
4. Walkthrough / wizard (handles multiple containers in one pass):
   a. Select which containers to book (tick all, or pick specific ones)
   b. For each container:
      - Confirm details (size, code, current storage)
      - Upload required photos (if not already done)
      - Choose post-event storage location
      - Declare priority reason for preferred slot (e.g. "Tent setup")
      - Choose delivery slot from available slots (see remaining capacity per convoy)
   c. ERF / drop-off location auto-populated from camp profile (if placement confirmed)
   d. Nominate mandated collection person (name + phone) — shared across all containers
   e. Review bundled pricing breakdown:
      FOR EACH CONTAINER:
      - Transport to event: R___
      - Transport from event: R___
      - Storage for next year: R___
      TOTAL (all containers): R___
   f. Pay via Yoco (single transaction for all containers)
5. Booking confirmed — all containers show on dashboard with statuses
6. (Later) Camp can add more containers via a second pass through the wizard
```

---

## Business Rules & Constraints

**Confirmed:**
- Container sizes are 6m or 12m
- Containers identified by painted code (e.g. JAV-1)
- Good standing = 2 active years + cammo paint → unlocks free Quagga storage
- Off-site containers do a two-stage journey (storage → Quagga → site)
- Quagga containers do one journey (Quagga → site)
- Payment is bundled: to-event + from-event + next year's storage, all via Yoco in one transaction
- Camp chooses post-event storage location at booking time (determines storage cost in the bundle)
- Convoy capacity measured in 6m units (12m container = 2 units)
- Delivery slots defined by AB admins across build week (Mon–Fri)
- Mandated collection person must be on site to receive — wifi only at central point
- Collection person proactively signals "ready to receive" (not reactive to driver notification)
- A camp can have multiple containers (no theoretical limit) — identified by sequential codes (e.g. MAH-1, MAH-2, MAH-3)
- Camps prefer to book all their containers onto the same convoy/slot, but can split if needed
- Camps declare a priority reason for their slot request (e.g. "Tent setup", "Perishable goods")
- ERF / drop-off location is pulled from the camp profile (from placement), not entered manually at booking
- ERF may populate before or after container booking — both orderings are valid — but will be present by delivery time
- Container registry (including good standing) managed by the AB Container Coordinator (same role as delivery management)

**Also confirmed:**
- Theme camp registration must be completed before a camp can book container transport (registration is a prerequisite)
- Driver needs both: a printable manifest (backup/practical) and an app for live status updates
- How new containers enter the system (camp self-registers vs AB adds) — TBD, needs design decision with AB
- "Ready to receive" timing (same-day advance ping vs real-time at drop-off) — TBD, needs design with AB
- There is NO signal of any kind at the AB site (no cellular, no wifi except the central wifi box). The collection person must physically walk to the centre of AB to use the wifi box for any app interaction — then walk back. This is a hard constraint on the on-site UX.
- Convoy assignment is entirely managed by AB behind the scenes — camps just pick a time slot, they never see convoys
- The mandated collection person can also be the camp lead or alternate contact — it's a role, not necessarily a separate person. They need a very lightweight experience (magic link / PIN, no full account needed)
- Photo upload requirements (mandatory vs optional, who reviews) — TBD

**Still to confirm with AB:**
- [ ] Exact pricing for each route and storage location
- [ ] What's the cancellation/refund policy?
- [ ] When do bookings open? Is there a deadline?
- [ ] How far in advance are delivery slots defined?
- [ ] What happens if a camp books but doesn't pay by deadline?
- [ ] Can a camp change their delivery slot after booking?
- [ ] What determines the convoy composition — is it automatic or manual (AB assigns)?
- [ ] Who owns the containers — the camps or AB?
- [ ] What triggers "good standing" being revoked?
- [ ] Are there any weight limits beyond the 6m/12m size distinction?
- [ ] Can a camp move their container to a different storage location after earning good standing?
- [ ] How does a new container first enter the system? Does the camp register it, or does AB create the record?
- [ ] "Ready to receive" ping — should the collection person send it in advance (morning of) or in real time when the truck arrives? What's practical on the ground?
- [ ] What happens to a container when a camp takes a gap year? Does storage keep getting charged? Is good standing affected?
- [ ] What format is the existing container registry in? (spreadsheet, database, Base44 export?) Needs data migration planning.

**Data migration note:** There is existing container registry data from previous years that should be imported into the new system. Format TBD — needs investigation.

**Multi-container booking UX:** Ideally, a camp goes through one booking wizard for all their containers — picking slots for each, then paying in a single bundled Yoco transaction. But they should also be able to add/book additional containers later (flexible).

**Post-event collection:** Collection works the same as delivery (mandated collection person meets driver, signs off). However, no collection slot needs to be booked — transport is paid for all at once pre-event (delivery + collection + storage bundled). Collection scheduling is managed by AB/contractor side, not by the camp.

---

## Open Questions for AfricaBurn

### About the booking process
- [ ] What worked well with last year's container app? What specifically didn't?
- [ ] When do bookings typically open relative to the event?
- [ ] Is there a booking deadline, and what happens to late requests?
- [ ] Do you ever reject a booking outright, or just redirect to a different slot?

### About logistics
- [ ] How many containers are there in total across all camps? (rough order of magnitude)
- [ ] How many convoys typically run per day during build week?
- [ ] How long does a convoy run take (Quagga → site)?
- [ ] Is there a site map we can integrate for ERF selection?
- [ ] Are there road/access constraints that affect which ERFs can be reached in which slots?

### About the driver experience
- [ ] Do drivers currently use an app, or paper manifests?
- [ ] Does the driver need to capture photos at delivery (proof of condition)?
- [ ] How does the driver mark deliveries currently — is the screenshot from a system they used?

### About payment
- [ ] Is Yoco already set up for AfricaBurn, or would this be new?
- [ ] Who handles refunds — AB admin through the app, or manually?
- [ ] Are there payment plans, or is it all upfront?
- [ ] Is the storage fee charged annually at booking time, or separately?

### About the collection person / on-site experience
- [ ] What happens if the collection person isn't there when the truck arrives?
- [ ] Is there a time window (e.g. 30 min) before the driver moves on?
- [ ] What's the fallback — does the container go back to Quagga?
- [ ] How reliable is the wifi at the central point? Is SMS a better fallback than app-based "ready" ping?

### About post-event
- [ ] How does collection scheduling work after the event? Same slot system?
- [ ] Can camps change their storage location year to year (e.g. move from Danie's to Quagga after earning good standing)?
- [ ] What happens to containers that aren't collected? Is there a penalty?

---

## Screenshot Reference

The attached screenshot shows last year's delivery manifest view:
- Two convoy columns (Transport Convoy 1, Transport Convoy 2)
- Time slots down the left (08:00–09:30, 09:30–11:00, 11:00–12:30)
- Each card shows: camp name, container code, priority tag, ERF + map position, contact person + phone, delivery status
- "Driver Delivered" status shown in red/green
- Mail and edit icons per card
- "Mail all" button for bulk comms

This is a strong reference for the AB admin delivery dashboard.
