# 03 — Status rules

The old scope had one 12-step status list. It actually mixed **four separate things**, which change for
different reasons and are triggered by different people. Keep them as separate tracks. Each change is
validated on the server and written to the StatusEvent log ([`02`](02-data-model.md)). The UI never makes up a
status.

| Track | Lives on | Question it answers |
|---|---|---|
| A. Year status | Container × edition | Is this container coming this year? |
| B. Slot state | Request line | When will it be delivered, and is that agreed? |
| C. Delivery stage | Request line | Where is the container physically? |
| D. Payment status | Request | Has it been paid for? |

Plus the **edition phase**, which controls what everyone can do and when.

---

## Edition phase

| Phase | Camps can | Moved on by |
|---|---|---|
| `setup` | Register, edit and confirm containers. "Request transport" shows "Requests open [date]" | Coordinator: **Open requests** (checklist below) |
| `requests_open` | Everything above, plus create, edit and submit requests | Coordinator: **Close requests** (the deadline passing shows a prompt; it doesn't close automatically — **Proposed**) |
| `assignment` | See their requests (still "Requested"). No new requests; the coordinator can add late ones | Coordinator: **Confirm & notify** stays in this phase; then **Start operations** |
| `operations` | Respond to slot offers, request changes, follow status | Coordinator: **Start post-event** |
| `post_event` | Follow collection | Coordinator: **Close year** (checklist below) |
| `closed` | Read-only history | — |

- **Open requests checklist:** prices confirmed for this edition · at least one slot · every slot has at least
  one convoy · request deadline set · payment instructions set (tracked mode).
- The coordinator can go back from `assignment` to `requests_open` (to extend the deadline) only until
  Confirm & notify has been used.
- **Close year checklist:** every delivered container is returned, or marked with a reason.

---

## A. Year status (container × edition)

`not_attending` (default) ⇄ `confirmed`

- Set by a camp lead (or the coordinator) from "Confirm for [year]".
- It can change back and forth until the container is on a **submitted** request. After that, cancelling the
  request returns it to `confirmed`.
- Only `confirmed` containers can be added to a request.

---

## B. Slot state (per request line)

```
draft ──submit──▶ requested ──auto-assign──▶ proposed ──Confirm & notify──┬─▶ confirmed
                                     │                                      ├─▶ offered ──accept / timeout──▶ confirmed
                                     └─▶ unassigned ◀───────────────────────┘        │
                                                                                     └──ask for change──▶ change_requested
confirmed ──ask for change──▶ change_requested ──approve / deny──▶ confirmed
                                               ──offer alternative──▶ offered
any state before delivery ──cancel (approved)──▶ cancelled
```

| From → To | Who | Conditions |
|---|---|---|
| `draft` → `requested` | Camp lead | Phase is `requests_open` · camp approved for the edition (⚠ Q8) · container `confirmed` · required photos present · collection person set · priority reason set (if required) |
| `requested` → `proposed` / `unassigned` | System (auto-assign) or coordinator (moving cards on the board) | Phase `assignment`. **Camps still see "Requested"** |
| `proposed` → `confirmed` | System on Confirm & notify | Assigned slot = preferred slot, or the camp chose "any slot" |
| `proposed` → `offered` | System on Confirm & notify | Assigned slot ≠ preferred. Respond-by = now + response window |
| `offered` → `confirmed` | Camp lead (accept), or the system once respond-by passes | |
| `offered` / `confirmed` → `change_requested` | Camp lead | One open change request per request at a time (**Proposed**). The current slot stands until the coordinator decides |
| `change_requested` → `confirmed` | Coordinator | Approve (moves to the requested slot if there's capacity) or deny (keeps the current slot) |
| `change_requested` → `offered` | Coordinator | Offers an alternative slot, with a new respond-by |
| `unassigned` → `offered` | Coordinator | Places it by hand after Confirm & notify |
| any (before `delivered`) → `cancelled` | Camp lead while it's a draft, or while `requested` + phase `requests_open` + nothing paid. Otherwise only the coordinator, via an approved change request | Frees capacity. Money follows ⚠ Q1 / Q3 |

**Editing a submitted request:** a camp lead can edit or withdraw it while the phase is `requests_open` and
nothing has been paid. After that, every change goes through a change request.

---

## C. Delivery stage (per request line)

```
at_origin ─▶ to_quagga ─▶ at_quagga ─▶ to_site ─▶ at_drop_off ─▶ delivered ─▶ awaiting_collection ─▶ to_storage ─▶ returned
(off-site only: staging leg)
```

| Stage | Meaning | Set by |
|---|---|---|
| `at_origin` | An off-site container that has a confirmed slot, waiting for its staging pickup | System, when the line becomes `confirmed` (off-site containers) |
| `to_quagga` | Picked up on a staging run | Driver (staging run) |
| `at_quagga` | At Quagga, ready for its delivery slot. **Quagga-stored containers start here** | Driver (staging run). For Quagga containers, the system sets it on `confirmed` |
| `to_site` | Picked up at Quagga on its delivery run | Driver |
| `at_drop_off` | At the ERF, unloading | Driver |
| `delivered` | Proof of delivery captured (photo and/or signature, D4) | Driver. **Can't be set without proof** (except by a coordinator override with a reason) |
| `awaiting_collection` | The event's over; waiting to be collected | System, when the phase becomes `post_event` |
| `to_storage` | Picked up on a collection run | Driver (collection run) |
| `returned` | At its post-event storage location, with proof | Driver (collection run) |

**Rules**

- Drivers can only move a line **forward**, one step at a time, on a run they're assigned to.
- **Coordinator override:** can set any stage, including moving backwards (e.g. a failed delivery goes back
  to `at_quagga`). A reason is required. The change is logged with source `override`.
- **Issues don't change the stage.** They sit on top of it as a badge (e.g. "at drop-off · collection person
  not present").
- **Offline ordering:** every driver event carries the time it happened on the device. When queued events
  arrive, apply them in stage order. Never auto-regress a stage. If an event conflicts with something already
  recorded (e.g. the coordinator overrode it while the driver was offline), keep the most recent by device time
  and raise a `sync conflict` issue for the coordinator rather than resolving it silently.
- Year close-out: for every `returned` line, the container's current storage becomes the line's post-event
  storage, years active goes up by 1, and last used is set to the edition.

---

## D. Payment status (per request) — ⚠ Q1

`unpaid` → `part_paid` → `paid`, plus `part_refunded` and `refunded`

- **Tracked mode:** the coordinator records payments and refunds (amount, method, reference). The status is
  calculated from the records against the request total.
- **Gateway mode:** the gateway confirms the payment on the server. The coordinator can still record manual
  payments.
- **D5:** unpaid never blocks a request from being submitted or assigned. Unpaid lines are flagged on the
  assignment board.
- Whether an **unpaid container can be delivered** is part of ⚠ Q1. Until it's answered, show a warning on
  the build-week card and manifest, but don't block.

---

## What camps see

Camps see a simple timeline built from the tracks above. Behind-the-scenes detail is folded in.

| Camp-facing label | Comes from |
|---|---|
| Not coming this year | A = `not_attending` |
| Confirmed for 2027 | A = `confirmed`, not on a request |
| Draft request | B = `draft` |
| Requested · unpaid / paid | B = `requested`, `proposed` or `unassigned`, plus D |
| Slot offered · respond by [time] | B = `offered` |
| Slot confirmed · [day, time] | B = `confirmed` |
| Change requested | B = `change_requested` |
| On its way to Quagga | C = `at_origin`, `to_quagga` |
| Ready at Quagga | C = `at_quagga` |
| On its way to your ERF | C = `to_site` |
| At your ERF | C = `at_drop_off` |
| Delivered · [time] | C = `delivered` |
| Waiting for collection | C = `awaiting_collection` |
| On its way to storage | C = `to_storage` |
| Back in storage · [location] | C = `returned` |

During build week, every stage label shows **"as of [time]"**, because updates only arrive when the driver
passes the gate wifi (D4, K1).

---

## Container record statuses (permanent)

| Field | Values | Changed by |
|---|---|---|
| Verification | `new` → `verified` or `flagged` | Coordinator. Never blocks requests |
| Good standing | on / off | Coordinator only, with a note. Camps can apply (**Proposed**, [`04`](04-camp-lead.md) §4.4). Removing it doesn't change existing requests automatically (⚠ Q5) |
| Claim (migrated only) | `unclaimed` → `claimed` | The camp lead claims it, or the coordinator assigns it |
| Archived | yes / no | Coordinator (**Proposed**: a camp lead can ask to retire a container) |
