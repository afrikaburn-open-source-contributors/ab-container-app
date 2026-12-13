# 05 — Coordinator flows

Desktop web (1280 px and wider). Coordinators can see and change everything in the container app. Every change
they make is logged.

**UI reference:** [`reference/mockups/admin/containers.html`](reference/mockups/admin/containers.html)
(screens A–F) and [`reference/flows/container-transport-ab-admin.html`](reference/flows/container-transport-ab-admin.html).

---

## 5.1 Layout

- **Phase timeline** across the top: Setup · Requests · Assignment · Operations · Post-event · Closed. The
  current phase is highlighted. Phase-changing buttons sit here (see the edition phase in
  [`03`](03-status-rules.md)).
- **Tabs:** Setup · Requests · Assignment · Staging · Build week · Post-event · Registry · Payments · Migration ·
  Reports.
- Tabs for phases that haven't started show "Available from [phase]" with a short explanation.
- An **edition switcher** for looking back at past years (read-only once closed).

---

## 5.2 Setup (phase `setup`)

**Prices**
- One table of routes, with a 6 m and a 12 m price for each (to-event and from-event). One table of annual
  storage prices by size. And the fees: admin fee per leg, AB surcharge % and card fee % (⚠ Q13). The 2026
  values are in [`migration/base44-schema.md`](migration/base44-schema.md).
- Prefilled from last edition and marked "Not confirmed for [year]" until the coordinator saves them. Shows
  "Last updated [date] by [user]".
- After saving, show an example bundle (6 m from each location) so the coordinator sees what camps will see.

**Storage locations:** add, rename, retire. Set the type and whether it requires good standing.

**Slots and convoys**
- A grid of build-week days with their slots. Each slot shows its time, its convoys and its capacity in units.
- **Proposed** starting template, from 2026: Monday to Friday, seven 1.5-hour slots a day from 08:00 to 18:30,
  with 2 convoys.
- Add, edit or delete slots. A slot can't be deleted once any request prefers it or is assigned to it.
- Convoys: add or edit name and capacity, and pick which slots each convoy runs in. Drag-and-drop or
  multi-select, whichever is simpler.

**Drivers:** invite by email (N5), with name, phone and company. Set a default convoy. Deactivate.

**Rules:** required photo types · priority reasons with their weights · priority reason required yes/no ·
requests open date · request deadline · slot response window · ready-to-receive cutoff · staging buffer ·
payment mode and instructions (⚠ Q1) · contents list required (⚠ Q12) · terms text (⚠ Q17).

**Open requests**
- The checklist from [`03`](03-status-rules.md), with a confirmation dialog: "Camps can submit transport
  requests straight away."
- Opening sends N6 to the leads of approved camps that have containers.

**Acceptance criteria**
- Settings are saved per edition. A refresh shows the saved state.
- Last year's values prefill a new edition, but prices must be confirmed before opening.

---

## 5.3 Requests (phase `requests_open`)

**Stats row:** containers requested (from n camps) · paid (and rand received) · unpaid · days until the
deadline.

**Request table:** one row per request line, with these columns:
- camp
- code
- size
- storage → post-event storage
- preferred slot
- priority
- payment
- photos ✓/✗
- contents ✓/✗
- submitted date
- flags

Filters: payment, preferred slot, storage, size, flagged. Also search by camp or code, sort, and export to CSV.

**Demand heatmap:** for each slot, requested units against capacity. Green below 80%, amber from 80% to 100%,
red above 100% (**Proposed** thresholds). Plus a callout naming any oversubscribed slots.

**Row actions**
- **Flag:** pick a reason, add a note, then **Flag internally** or **Flag & notify camp** (N9). Flagged rows
  are tinted.
- **Message camp:** see 5.10.
- **Record payment:** in tracked mode (5.9).
- **Open request:** the full detail view, the same as the camp sees plus internal notes.

**Late request:** create a request on behalf of a camp, in any phase up to `operations`. It skips the deadline
check and is logged.

**Close requests:** a confirmation showing the unpaid and flagged counts, then the phase moves to
`assignment`. The camp wizard then shows "Requests closed [date]".

**Acceptance criteria**
- A request submitted by a camp appears straight away, with the right chips.
- The heatmap updates as requests come in.

---

## 5.4 Assignment (phase `assignment`)

**Before running:** a summary showing containers, units requested against total capacity, flagged lines,
unpaid lines and held lines. The coordinator can **hold** a line to keep it out of auto-assign. Unpaid lines
are included by default (D5).

**Auto-assign rules** (deterministic: the same input always gives the same output)
1. **Order the requests:** by highest priority weight on the request (descending), then paid before unpaid,
   then earliest submitted, then by reference as the tie-breaker.
2. **Pinned lines** (moved by hand) stay where they are and use up capacity first.
3. **Place each request in order, all its containers together:**
   - Try the preferred slot.
   - Otherwise try the nearest slot by time that fits the whole request, preferring the same day.
   - If no slot fits the whole request, split it. Fill the preferred slot first, then the nearest slots.
4. **"Any slot works" requests** are placed after the other requests with the same weight, into the slot with
   the most free capacity.
5. **Off-site containers** can only go into slots that start at least the staging buffer after the earliest
   planned staging date. **Proposed:** the coordinator sets the earliest staging date for each yard.
6. **Never exceed capacity.** Anything left over is `unassigned`.
7. **Output:** a proposed slot for every line (or unassigned), whether it matched the preference, and summary
   numbers.

In the UI, call it **"Auto-assign"**, not AI.

**Assignment board**
- **Columns:** an Unassigned column plus one column per slot, grouped by day. Each slot column has a capacity
  bar showing used/total, which turns red when over capacity.
- **Cards:** camp, code, size, priority, the requested slot if it's different, and badges for unpaid, flagged,
  off-site and held. Colours: green = got the preferred slot, amber = moved, red = flagged or a problem.
- **Moving cards:** drag a card, or click it then click a column. Moved cards become pinned. Every move is
  saved on the server; there's no board state kept only in the browser.
- **Highlight:** "Show only containers that didn't get their preference".
- **Summary banner:** "[x] of [y] got their preferred slot ([z]%) · [n] moved · [m] unassigned".
- **Buttons:** Re-run auto-assign (respects pins) · Export (CSV) · **Confirm & notify**.

**Confirm & notify**
- Blocked while any slot is over capacity. Allowed with unassigned lines, after an extra "I understand"
  confirmation.
- The dialog shows: "[a] camps got their preferred slot and will be confirmed automatically. [b] camps got a
  different slot and will have [48] hours to respond. [c] containers are unassigned."
- An optional reason message for camps that were moved, with a default: "Your requested slot was full — this
  was the closest available."
- On confirm: slot states update (see [`03`](03-status-rules.md)) and N11, N12 and N16 are sent. The board is
  then locked, and later changes happen one by one through the queue below.

**Delivery runs:** once slots are confirmed, a delivery run exists for every convoy in every slot. Containers
in each slot are spread across its convoys automatically: first-fit by units, keeping each camp's containers
on one convoy where possible (**Proposed**). The coordinator can move containers between convoys and reorder
stops on the Build week tab.

**After confirming**
- **Responses panel:** offered lines with their respond-by times, and which camps have accepted, asked for a
  change or not yet replied.
- **Change-request queue** (covers every change request, from any phase): camp, containers, current slot,
  what they asked for, their note, and live capacity.
  - Actions: **Approve** (only if there's capacity) · **Deny** (with a reason) · **Offer alternative** (pick a
    slot, gives a new respond-by time).
  - Non-slot changes (storage, collection person, cancel) are approved or denied here too. Any price
    difference is shown.
- **Unassigned lines:** place them by hand. They become `offered` to the camp.
- **Start operations** moves the phase to `operations`. **Proposed:** allowed once no lines are left
  unassigned.

**Acceptance criteria**
- Two containers from one camp in one request stay together whenever any slot can take both.
- With an oversubscribed slot, the lower-priority or later request is moved, not the higher-priority one.
- No slot is ever over capacity after auto-assign.
- Running auto-assign twice on the same data gives the same result.
- A hand-moved card stays where it was put when auto-assign is re-run.

---

## 5.5 Staging: off-site containers to Quagga (S1 — **Proposed**, confirm with the project lead)

The May scope had statuses for this leg but no process. This is a starting point.

- **What happened in 2026:** staging wasn't tracked. The day before build week, an admin marked 22 containers
  as "in Quagga storage" by hand.
- **When:** after Confirm & notify and before build week. Every off-site container must be at Quagga at least
  the staging buffer before its slot.
- **Staging tab:** off-site lines grouped by origin yard. Each row shows camp, code, size, the assigned slot,
  the "must be at Quagga by" date, and the stage.
- **Create a staging run:** pick the origin yard, date, driver(s) and capacity, then select containers. This
  produces a staging manifest (same format as 5.6).
- **Tracking:** the driver uses the same app (see [`06`](06-on-site.md)): picked up → to Quagga → at Quagga,
  with a photo when it arrives at Quagga (**Proposed**).
- **Risk list:** lines whose "must be at Quagga by" date is within 3 days and that aren't `at_quagga` yet, so
  the coordinator can chase them.
- Camps see "On its way to Quagga" and then "Ready at Quagga".
- **Questions for the project lead** (in `DECISIONS.md`, S1): who moves the containers (the same contractor?),
  how far ahead, how yard access works (gates, keys, who unlocks), and whether the camp needs to be involved.

---

## 5.6 Build week (phase `operations`)

**Day board**
- Pick a day. Filter by slot, convoy, stage and issues only.
- **Progress:** "[x] of [y] delivered today". **Ready counters:** signalled · not yet · overdue.
- **Columns:** At Quagga → On the way → At drop-off → Delivered, grouped by slot.
- **Cards** (from the mockup):
  - camp, code, size
  - ERF and map position
  - collection person and phone
  - priority
  - ready state (✓ time · ✗ · ⚠ overdue)
  - an issue badge
  - unpaid warning (⚠ Q1)
  - **"as of [time]"**: the last update for that line
- **Run header:** each run shows its driver and a **last synced** time. Updates from the site arrive when the
  driver passes the gate wifi, so the board lags reality (K1). The UI should be clear about that rather than
  look live.

**Coordinator override:** any stage, with a required reason (e.g. "driver's phone died, confirmed by radio").
Logged as an override. If the driver's queued events arrive later and disagree, a `sync conflict` issue is
raised (see [`03`](03-status-rules.md)).

**Ready-to-receive tracker:** for each slot, every collection person with ✓ (signal time) · ✗ · ⚠ overdue
(no signal by the cutoff before the slot starts — a soft rule, nothing is blocked). Actions:
- **Call:** a phone link.
- **Mark ready:** e.g. they told the gate or radioed in. Logged.
- **Send reminder:** email, which they'll only see at the wifi box, so this is a low-value fallback.

**Manifests**
- One per run, for print and PDF. Header: convoy or driver, date, time window.
- **Rows:** #, camp, code, size, ERF and map position, collection person and phone, priority, ready (as at
  printing), notes, and an empty **"Received by / signature"** column for paper sign-off.
- It must be possible to complete a delivery from the sheet alone.
- Printing shows only the manifest, with no app chrome. It must fit A4.

**Proof review:** open any delivered card to see the photo(s), signature, signer name, driver, device time and
sync time. **Flag issue** from there.

**Paper fallback:** if a driver delivered on paper (phone dead), the coordinator sets `delivered` with an
override and attaches a photo of the signed manifest row.

**Issues queue:** open → in progress → resolved, with type, container, raised by, time and photos. Actions:
- contact the collection person or lead
- **Reschedule** to another slot (the camp gets N21)
- **Return to Quagga** (the stage moves back to `at_quagga`, with a reason)
- **Resolve** with a note

There is no automatic escalation. What happens when the collection person isn't there is ⚠ Q9.

**Reschedule a whole slot** (weather, emergency — ⚠ Q6): move every line in a slot to another slot or slots
(capacity is checked), add a reason, and notify everyone affected (N21).

**Acceptance criteria**
- A driver's queued updates, once synced, move the right cards in the right order, with "as of" times
  matching the device times.
- An override is visible in the line's history, with the coordinator's name and reason.
- The manifest prints cleanly on one or more A4 pages.

---

## 5.7 Post-event (phase `post_event`) — open parts are ⚠ Q2

- Starting post-event sets every `delivered` line to `awaiting_collection`.
- **Collection planning:** lines grouped by post-event destination. Create collection runs (date, time window,
  driver or convoy, destination, capacity), add containers, and reorder stops. Collection manifests use the
  same format as delivery ones.
- **Collection board:** Waiting for collection → On the way to storage → Back in storage. Proof is captured on
  return; **Proposed:** a photo at the destination.
- **Uncollected or abandoned containers:** flag them, contact the camp, and record the resolution. Penalties,
  if any, are ⚠ Q2.
- **Close year** (needs the checklist in [`03`](03-status-rules.md)):
  - Updates current storage, years active and last used for every returned container.
  - Lists containers that now have 2 active years, for a good-standing review.
  - Archives the edition as read-only.
  - Shows a summary (see 5.11).

---

## 5.8 Registry (all year)

**Stats:** containers on record (across n camps) · in good standing · reaching standing (2 years, camo to
check) · new and unverified · migrated and unclaimed.

**Table:** code, name, camp, size, storage, good standing, years active, last used, verification, claim
status. Filter and search. Export to CSV.

**Container detail:** photos, history by year, the audit log. Edit any field, including code and camp.

**Actions**
- **Add container** on behalf of a camp.
- **Transfer** to another camp (**Proposed**). Logged, and both camps' leads are told.
- **Archive.**
- **Good standing:** grant or remove, with a note (N24). Removing it shows a warning if the container is
  stored at Quagga or on a request with Quagga as its post-event storage. That needs a manual follow-up
  (⚠ Q5).
- **Verify new:** a queue of self-registered containers. **Verify**, or **Flag & notify** (N25).
- **Good standing applications** (**Proposed**): review the camo photos and the container's history, then
  **Approve** or **Decline** with a reason (N26).

---

## 5.9 Payments (⚠ Q1)

- A **ledger** with one row per request: camp, reference, containers, total, paid, balance, status. Filters
  and export.
- **Record a payment or refund:** amount, method, reference, date. Logged.
- **Outstanding list** for chasing, with a bulk message to unpaid camps (5.10).
- **Gateway mode** adds the gateway reference and a refund link or instructions. Refund policy is ⚠ Q3.
- **Export for AB finance:** requests, amounts, references and dates. In 2026, matching payments to people took
  many manual fixes, and R 50 288 of separately billed legs was still unpaid months later.

---

## 5.10 Messages

- **Message camp** (from any row) · **Message filtered** (everyone matching the current table filter, with a
  "this will email [n] camps" count first) · **Message all with requests**.
- Email only in V1 (see [`08`](08-notifications.md)). Every message is logged against each camp.

---

## 5.11 Reports

For each edition:
- containers and camps
- units requested per slot against capacity
- % who got their preferred slot
- change requests
- issues by type
- delivered on time
- money recorded

A year-on-year comparison table. Simple tables and CSV export are enough for V1. The question to answer is
"how much capacity do I need next year?"

---

## 5.12 Access management

- Coordinators manage coordinator, driver and read-only staff roles (⚠ Q11).
- Driver access ends when a driver is deactivated, or when the edition closes (**Proposed**).
