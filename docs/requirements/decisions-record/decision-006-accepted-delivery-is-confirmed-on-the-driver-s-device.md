# Decision 006: Delivery is confirmed on the driver's device
Date: 2026-10-07
Recorded by: Fin, in the v1.0 scope pack (`DECISIONS.md`)
Decided by: not named in the pack, which records it as decided
Status: accepted
Source: pack D4, knock-on effects K1 and K2 ([`DECISIONS.md`](../scope/DECISIONS.md))
Related: RULE-004, OFFLINE-011, CON-001

## Context

In 2026, proof of delivery was mostly a typed name ("Owner"); a real signature was
captured twice. The May 2026 scope had the collection person confirm receipt in
their own app.

## Decision

Delivery is confirmed **on the driver's device**, with a photo and/or a signature (at
least one), confirmed by the driver. It queues offline and syncs when the driver
passes the wifi at the event gate. The collection person does not sign off in their
own app.

## Alternatives considered

- The collection person confirms receipt in their own app (the May 2026 scope).
  Replaced by this decision.

## Consequences

- One source of truth for "Delivered".
- **K1:** during build week, the coordinator board and camp timelines move only when
  a driver passes the gate. Nothing on site is real-time. Every stage shows "as of
  [time]", and the run header shows when the driver last synced. The camp's live
  "truck at your ERF" alert is replaced by a delivery-day summary.
- **K2:** a "ready" signal sent after the driver last synced is not on the driver's
  phone. Ready states are shown as of the driver's last sync; the phone number on the
  manifest is the real-time fallback.
