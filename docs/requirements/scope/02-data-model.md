# 02 — Data model

This is a logical model. Name the tables, keys and storage however suits your stack. The key split is between
**permanent** records (users, camps, containers), which carry over every year, and **per-edition** records
(requests, slots, runs), which belong to one year.

```
User ──< CampMember >── Camp ──< Container (permanent)
                          │            │
                          └──< CampEdition (approval, ERF per year)
                                       │
Edition ──< Slot >──< Convoy           │
   │          │                        │
   │          └──< Run (delivery) ──< RunStop >── RequestLine >── Container
   │                Run (staging / collection)                │
   └──< Request (camp × edition) ──< RequestLine ─────────────┘
              │                        ├── StatusEvent (audit)
              ├── PaymentRecord        ├── ProofOfDelivery
              └── ChangeRequest        └── Issue, Flag
```

---

## Permanent records

### User
| Field | Notes |
|---|---|
| name | Display name |
| email | Unique, verified |
| phone | Mobile number from any country (about 4 in 10 were foreign in 2026), stored in international format. Optional at sign-up, required to be a collection person or driver |
| sign-in methods | **Proposed:** email (magic link or password) plus Google |
| roles | Camp memberships (via CampMember), plus app-level roles: coordinator, driver, read-only staff (⚠ Q11) |

One user can belong to several camps. They can also be a collection person for a camp they're not a member of.

### Camp
| Field | Notes |
|---|---|
| name | e.g. "The Department of Homely Affairs" |
| types | One or more of: theme camp · mutant vehicle · artwork · other |
| prefix | **Proposed:** the camp's short code, e.g. "DHA". Informational only: in 2026, container codes often didn't start with it |
| status | `active` · `unclaimed` (created by migration, no lead yet) · `archived` |
| external reference | ID from the registration system, if ⚠ Q8 gives us one |
| members | Via CampMember: user + role (`lead` · `alt_contact`). At least one lead once claimed |

### CampEdition (camp × edition)
| Field | Notes |
|---|---|
| registration status | `not_registered` · `pending` · `approved` · `rejected`. Only `approved` unlocks requests. **Source: ⚠ Q8** |
| ERF | e.g. "GOW". May be empty until AB placement |
| map position | e.g. "DHA · 2ish Binnekring" |
| source and updated-at | Where the last value came from (import, API, manual) and when |

### Container
| Field | Notes |
|---|---|
| code | The code painted on the container, e.g. "DHA-2". **Unique across all camps**, compared case-insensitively, stored upper case. Allowed characters: A–Z, 0–9 and hyphen, max 12 |
| name | e.g. "DHA Kitchen" |
| camp | The owning camp |
| size | `6m` (1 unit) · `12m` (2 units) |
| current storage location | Where it is between events |
| good standing | On/off, plus who changed it, when, and a note |
| years active | Count of editions in which it was delivered |
| last used | The last edition it was delivered in |
| photos | Typed slots. **Proposed:** side A, side B, door end, back end, code close-up, inside. Which ones are required is set per edition |
| verification | `new` · `verified` · `flagged`. No approval gate: a `new` container can be requested straight away |
| source | `self_registered` · `coordinator` · `migrated` |
| claim status | Migrated containers only: `unclaimed` · `claimed` (see [`07`](07-migration.md)) |
| archived | Retired, sold or scrapped. Kept for history, hidden from camps |

### StorageLocation
| Field | Notes |
|---|---|
| name | 2026 list: Quaggafontein, Dani's Yard, Frans Wiese, Cape Town, ADC Yard (⚠ Q15). Managed by the coordinator |
| type | `quagga` (the staging yard) · `off_site` |
| requires good standing | True for Quaggafontein |
| takes containers after the event | Yes/no. In 2026, containers only went back to Quaggafontein or Dani's Yard |
| active | Can be retired without deleting history |

---

## Per-edition records

### Edition
| Field | Notes |
|---|---|
| year | e.g. 2027 |
| event dates, build-week dates | ⚠ Q10 |
| container phase | `setup` → `requests_open` → `assignment` → `operations` → `post_event` → `closed` (see [`03`](03-status-rules.md)) |
| settings | See "Edition settings" below. Copied forward from the previous edition |

### Edition settings (all coordinator-editable)
| Setting | Default |
|---|---|
| Route prices: for each storage location **and each size** (6 m / 12 m), the to-event and from-event price | Copied from last year. Must be explicitly confirmed before requests open. The 2026 prices are in [`migration/base44-schema.md`](migration/base44-schema.md) |
| Admin fee per container per leg | 2026: R 500 (⚠ Q13) |
| AB surcharge on transport prices | 2026: 5% (⚠ Q13) |
| Card processing fee passed on to camps (gateway mode only) | 2026: 3.4% (⚠ Q1, Q13) |
| Annual storage price for each storage location and size | Quagga is free. 2026: Dani's Yard R 3 000 (6 m) / R 4 200 (12 m) |
| Required photo types | Sides and code close-up required, inside optional |
| Priority reasons: a list, each with a weight for auto-assign | **Proposed:** Tent / shade setup (3), Site access (2), Perishables (2), General (1). 2026 used tent setup, site access and none |
| Priority reason required | Yes |
| Requests open date | Shown to camps before opening ("Requests open 15 Jan") |
| Request deadline | Date and time |
| Slot response window | 48 hours |
| Ready-to-receive cutoff (soft) | 30 minutes before the slot starts |
| Staging buffer: how many days before its slot an off-site container must be at Quagga | **Proposed:** 2 days |
| Payment mode | ⚠ Q1: `tracked` (AB collects outside the app) or `gateway` |
| Payment instructions | Text shown to camps in tracked mode (bank details, reference format) |
| Contents list required | 2026: yes (⚠ Q12) |
| Terms and declarations text | Shown at wizard step 5 (⚠ Q17) |

### Slot
| Field | Notes |
|---|---|
| date, start time, end time | e.g. Mon 19 Apr, 08:00–09:30 |
| convoys | The convoys running in this slot |
| capacity | Calculated: the sum of those convoys' capacities in units |

### Convoy
| Field | Notes |
|---|---|
| name | e.g. "Convoy 1" |
| capacity | Units per run, e.g. 5 |
| slots | The slots it runs in |
| default driver | Optional |

### Driver
A user with the driver role. Fields: name, phone, company (contractor), active.

### Run
One job for one driver or convoy.

| Field | Notes |
|---|---|
| type | `staging` (origin → Quagga) · `delivery` (Quagga → site) · `collection` (site → storage) |
| edition | |
| date and time window | For delivery runs, the slot's window |
| convoy, slot | Delivery runs: one run per convoy per slot, created automatically |
| origin / destination | Staging: the off-site yard. Collection: the storage location |
| driver(s) | Assigned by the coordinator |
| capacity | Units |
| stops | Ordered list of request lines on this run, in delivery order. The coordinator can reorder them |
| last synced | When the driver's device last uploaded changes for this run |

### Request (camp × edition; a camp can make several in one edition)
| Field | Notes |
|---|---|
| reference | `<CAMP PREFIX>-CT-<year>`, with `-2`, `-3` for extra requests, e.g. "DHA-CT-2027-2" |
| camp, edition | |
| status | `draft` · `submitted` · `cancelled` |
| preferred slot | One for the whole request, or "any slot works" (**Proposed**). Per-container slots wait on ⚠ Q7 |
| collection person | A user reference, plus a snapshot of name and phone at submission. Shared by all containers on the request |
| price breakdown | Snapshot taken when the request is submitted: for each container the to-event, from-event, admin fee, surcharge and storage lines; any card fee; and the total |
| terms accepted | Who accepted, when, and which version of the terms text (⚠ Q17) |
| payment status | `unpaid` · `part_paid` · `paid` · `part_refunded` · `refunded` (⚠ Q1) |
| submitted by and at | |
| internal notes | Coordinator-only |

### RequestLine (one container on one request)
| Field | Notes |
|---|---|
| container | |
| post-event storage | Chosen by the camp. Quagga only if the container has good standing |
| priority reason | From the edition's list |
| contents | A text list and/or an uploaded file (spreadsheet, PDF, document). Prefilled from last year (⚠ Q12) |
| slot state | See [`03`](03-status-rules.md) track B |
| assigned slot | Set by auto-assign or the coordinator |
| pinned | Moved by hand on the assignment board, so a re-run of auto-assign won't move it |
| matched preference | Whether the assigned slot equals the preferred one |
| offered at, respond-by, response | For slot offers |
| delivery stage | See [`03`](03-status-rules.md) track C |
| run / convoy | Which delivery run it's on (and later the staging and collection runs) |
| ready to receive | When the collection person signalled, plus the device time and the time it synced |
| held | Coordinator kept this line out of auto-assign |

### ProofOfDelivery
Request line + run, the photo(s) and/or a signature image (at least one), the signer's name (optional), the
driver, a note, the device time, the sync time, and GPS where the phone provides it (2026 captured GPS for 23
of 32 drop-offs). Also used for proof of return on collection runs. **A typed name on its own isn't proof.** In
2026, most drop-offs were "signed" with just a typed name such as "Owner".

### GoodStandingApplication (**Proposed**)
A camp asks for good standing for one container: camo-paint photos, a note, a status (`pending` ·
`approved` · `declined`), who decided and when, and the reason. 2026 had the same idea, but nobody used it.

### Issue
| Field | Notes |
|---|---|
| request line / run | |
| type | Raised by the driver: collection person not present · access blocked · wrong ERF or can't find it · container damage · other. Raised by the collection person: container damaged · dropped in the wrong spot · can't get to my ERF · truck hasn't arrived · other. Raised by the system: sync conflict |
| note, photos | |
| raised by, role, device time, sync time | |
| status | `open` · `in_progress` · `resolved` |
| resolution | Note plus the action taken (rescheduled to slot X, returned to Quagga, delivered later, other) |

### Flag
A coordinator flag on a request line or a container: reason (missing photos · good standing issue · payment
overdue · details need checking · other), note, whether the camp was notified, and status (open or resolved).
Flags never block anything. They're there so the coordinator can see them and decide.

### ChangeRequest
Request, types (one or more of: delivery slot · collection person · post-event storage · cancel · other), the
details for each type, the camp's note, status (`open` · `approved` · `denied` · `alternative_offered` ·
`withdrawn`), decided by, a note back to the camp, and the price difference if any.

### PaymentRecord (⚠ Q1)
Request, amount (positive for a payment, negative for a refund), method (gateway · EFT · cash · other),
reference, date, recorded by (a user, or the gateway).

### StatusEvent (audit log)
Append-only. Records every change to a slot state, delivery stage, payment status, good standing or edition
phase: the record, from, to, actor (user and role), source (`app` · `offline_sync` · `override` · `system` ·
`import`), device time, server time and note.

### Migration records
Import batch, raw rows (deleted after the migration is closed), column mapping, match results, and claim
invitations (email, camps, containers, token, sent at, reminders, claimed at, claimed by). See
[`07`](07-migration.md).

### NotificationLog
Recipient, template, related record, sent at and result (sent · bounced · failed). See
[`08`](08-notifications.md).

---

## Pricing rules

All prices depend on the container's **size** (6 m or 12 m). For each container on a request:

| Line | Price |
|---|---|
| Transport to the event | The **to-event** price for the container's **current storage location**. For off-site yards this one price covers the whole journey via Quagga. That's how 2026 worked: the "[yard] → Quaggafontein" price, with no second charge for Quagga → site |
| Transport from the event | The **from-event** price for the **post-event storage location** the camp chose ("Event Site → [location]") |
| Admin fee | The edition's admin fee, once for each leg (⚠ Q13). 2026: R 500 per leg, though it wasn't always charged on return legs |
| AB surcharge | The edition's surcharge % on the two transport prices (⚠ Q13). 2026: 5% |
| Storage for next year | The annual storage price for the **post-event storage location** (Quagga is free) |

The request total is the sum of all its lines. **Gateway mode only:** if AB passes the card fee on, it's added
as a single line on the whole total (2026: 3.4%) (⚠ Q1, Q13).

- The from-event price follows where the container is **going**. It can differ from the to-event price when a
  container changes yard.
- Prices are **snapshotted** when a request is submitted. If the coordinator later changes prices, existing
  requests aren't affected (**Proposed**). In 2026, prices changed mid-season and camps paid different amounts
  for the same route.
- If an approved change request changes the price (for example a new post-event storage location), the
  difference is recorded against the request. How it's collected or refunded is ⚠ Q1 / Q3.
- All money is in whole cents and calculated on the server. Percentages are rounded to the nearest cent. The
  client only displays what the server returns.

**Worked example** (2026 prices and fees). DHA-1 is 6 m, at Quagga, going back to Quagga. DHA-2 is 12 m, at
Dani's Yard, going back to Dani's Yard.

| | To event | From event | Admin fees | Surcharge 5% | Storage | Subtotal |
|---|---|---|---|---|---|---|
| DHA-1 (6 m) | R 3 000 | R 3 000 | R 1 000 | R 300 | Free | R 7 300 |
| DHA-2 (12 m) | R 7 000 | R 7 000 | R 1 000 | R 700 | R 4 200 | R 19 900 |
| **Total** | | | | | | **R 27 200** |

In gateway mode with the 3.4% card fee passed on, add R 924.80, giving **R 28 124.80**. Use both as test cases.
As a cross-check against 2026: one 6 m Quagga → site leg was 3 000 + 500 + 150, plus 3.4%, which comes to the
R 3 774 charged on the 2026 orders.

## Capacity rules

- A 6 m container is 1 unit and a 12 m container is 2.
- A slot's capacity is the sum of the capacities of the convoys running in it.
- A delivery run's load is the sum of its stops' units. It must never exceed the convoy's capacity.
