# 04 — Camp lead flows

Mobile-first responsive web. Desktop works too. Alternate contacts have the same rights as the lead.

**UI reference:** [`reference/mockups/tc/containers.html`](reference/mockups/tc/containers.html) (frames
1–16) and [`reference/flows/container-transport-tc-admin.html`](reference/flows/container-transport-tc-admin.html).
Where they differ from this file, this file wins (see [`reference/README.md`](reference/README.md)).

---

## 4.1 Access, camps and the registration gate

**Stories**
- As a camp lead, I sign in with my email or Google, and land on my camp's containers.
- As someone who runs more than one camp, I can switch between camps.
- As a camp lead, I can invite alternate contacts to help manage our containers.

**Behaviour**
- Sign-in: **Proposed** email (magic link or password) plus Google. ⚠ Q8 may replace this with the shared
  Quagga Portal login.
- If the user belongs to several camps, show a camp switcher in the header and remember the last camp used.
- Camp members screen: list leads and alternate contacts; invite by email (N3); remove a member; hand the lead
  role to someone else. There must always be at least one lead.
- **Registration gate (Proposed change from the reference):** the container registry is always available:
  view, register, edit, claim and confirm for the year. Only **Request transport** needs the camp to be
  approved for the current edition (⚠ Q8). The reference locked the whole tab, but that would stop migrated
  camps claiming their containers until registration is approved.
- When not approved, the "Request transport" button is replaced by: "Transport requests open once your [year]
  registration is approved. Current status: [status]."

**Acceptance criteria**
- A user who isn't a member of a camp can't see any of its data, even by guessing a link.
- A camp that isn't approved can register and confirm containers, but can't submit a request (the server
  rejects it, not just the UI).

---

## 4.2 Containers home

**States**
1. **Empty:** "No containers yet". A short explanation of how it works (register once, confirm and request
   each year, stored between events), with a **Register your first container** button. Use a welcoming tone.
2. **List:** a year banner at the top, e.g. "2027: 2 of 3 confirmed · 1 requested". Then one card per
   container, then **Register another container**.

**Container card:** name · code (as a pill) · size · current storage · good standing badge · this year's
status line (camp-facing label from [`03`](03-status-rules.md)) · the slot, once confirmed · links to
**View / edit** and, if relevant, **Confirm for [year]**.

**Banners**, at most one at a time, in this priority order:
1. Slot offered, response needed: "AB assigned a different slot — respond by [time]" → 4.8
2. Migrated containers not yet claimed → [`07`](07-migration.md) claim flow
3. Unpaid request (tracked mode): "[R amount] due for [ref] — [payment instructions link]"
4. Containers not confirmed for this year, while the phase is `setup` or `requests_open`: "Confirm your
   containers for [year]"
5. ERF not yet assigned, if they have a request: "Your ERF hasn't been assigned yet — we'll add it before
   build week"

**Primary action**, depending on the state:
- **Request transport for [year]:** enabled when the phase is `requests_open`, the camp is approved, and
  there is at least one confirmed container not on a submitted request.
- Otherwise a disabled button with the reason: "Requests open [date]", "Confirm containers first",
  "Registration not approved yet", "Requests closed [date]", or "All your containers are requested".

---

## 4.3 Register a container

**Fields**

| Field | Rules |
|---|---|
| Container name | Required. Free text, e.g. "Kitchen container" |
| Container code | Required. Hint: "The code painted on the side". Converted to upper case as they type. Checked live for uniqueness |
| Size | Required. 6 m / 12 m |
| Current storage location | Required. One row per location, each showing its annual cost. Quaggafontein shows a lock: "Requires good standing (2 active years + camo paint)". **New containers never have good standing**, so they can't choose Quagga |
| Photos | One upload slot per photo type. Labels and required/optional status come from the edition settings. Accepts JPEG, PNG and HEIC (iPhone photos, converted on upload) |

- **Code already taken:** "The code [CODE] is already registered to another camp. Check the code painted on
  your container. If it's yours, contact AB to sort it out." Don't reveal which camp owns it.
- **On save:** the container is created with verification `new`. There is no approval step.
- **Success screen:** "[Name] ([CODE]) registered", with three actions: **Register another**, **Back to
  containers**, and **Request transport now** (only if requests are open and the camp is approved).

---

## 4.4 Container detail and edit

**Detail view:** name, code, size, storage, good standing (with an explanation if it's off), a labelled photo
gallery, this year's status and request, and history by year (year, slot, delivered, returned to).

**What can be edited**

| Field | Editable? |
|---|---|
| Name | Always |
| Code | Until the container has ever been on a submitted request. After that, only the coordinator can change it |
| Size, current storage | Not while the container is on an active request (from submitted until returned). Otherwise yes. When locked, explain why and point to **Request a change** |
| Photos | Always: add, replace or remove |
| Good standing | Never. It's shown read-only |

**Proposed:** "This container is no longer ours" → asks the coordinator to retire it or transfer it. Camps
can't delete containers.

**Proposed: Apply for good standing.** Shown once a container has 2 or more active years. The camp uploads
camo-paint photos and adds a note, and the coordinator approves or declines (N26).

---

## 4.5 Confirm for the year

- A screen listing all the camp's containers, each with a checkbox. Copy: "Select which containers your camp
  is bringing to AfrikaBurn [year]. Unselected ones will be marked as not coming."
- **Confirm [n] containers** saves the selection.
- Can be changed any time until a container is on a submitted request.
- Available in every phase from `setup` to `requests_open`. It doesn't need registration approval.

---

## 4.6 Request transport wizard

Six steps with a step bar. The draft is saved on the server after every step, so the lead can leave and pick
up where they left off. Several passes per edition are allowed: each makes its own request with its own
reference.

**Step 1 — Select containers**
- Lists confirmed containers that aren't already on a submitted request. All are pre-selected.
- If only one is eligible, still show it, pre-selected.

**Step 2 — Container details** (repeats for each container: "Container 2 of 3: DHA-2")
- A read-only summary (name, code, size, current storage) with **Edit details** (the rules from 4.4 apply).
- **Photos check:** if required photo types are missing, show the upload slots here. **Next** stays disabled
  until they're added.
- **Journey note:** for Quagga containers, "Quagga → your ERF at your slot". For off-site containers, "[Yard] →
  Quaggafontein (arranged by AB) → your ERF at your slot".
- **Post-event storage** (required): defaults to the current storage. Rows show the annual cost. Quagga is
  only selectable with good standing.
- **Priority reason:** a pick list from the edition settings, required if the setting says so. Helper text:
  "Helps AB decide who gets which slot."
- **Contents** (⚠ Q12): what's in the container, as a list and/or an uploaded file (spreadsheet, PDF or
  document). Prefilled from last year, with a prompt to update it. Required if the edition setting says so
  (2026 required it).

**Step 3 — Preferred slot**
- A banner: "This is a preference, not a booking. AB assigns final slots after [deadline date], based on all
  requests."
- A list of slots grouped by day. No capacity is shown. Pick one for all the containers on this request.
- **Proposed:** an "Any slot works for us" option, which gives auto-assign more room.
- A different slot per container: hidden until ⚠ Q7 is answered.

**Step 4 — Drop-off and collection person**
- **Drop-off:** ERF and map position, read-only from the camp's edition record. If missing: "Pending
  placement — AB will add this before build week." The request can still be submitted.
- **Collection person** (required, one for the whole request):
  - **"I'll be the collection person"** fills in the lead's own details. If the lead has no phone on their
    profile, it asks for one.
  - **Otherwise:** email, name and mobile number (any country, with the country code). If the email belongs to an existing user, prefill their name
    and phone. If not: "We'll invite [name] to create an account so they can use the app on site" (D3). The
    invite (N4) is sent when the request is submitted.
- Explainer: "Your collection person must be at your ERF when the truck arrives. On site there's no signal —
  they'll walk to the central wifi box to tell us they're ready."

**Step 5 — Review and price**
- One card per container: name, code, size, current storage → post-event storage, priority reason, and an
  **Edit** link back to the right step.
- Shared details: preferred slot, drop-off, collection person.
- **Price breakdown** (calculated on the server, see [`02`](02-data-model.md)): for each container, the
  to-event, from-event, admin fee, surcharge and storage lines (as configured); then the total.
- **Terms** (⚠ Q17): a tick to accept the container transport terms, plus one for the Quaggafontein storage
  rules if Quagga is involved. Required before continuing. 2026 had the same kind of ticks.
- Actions: **Continue** (to step 6) · **Save as draft**.

**Step 6 — Payment (⚠ Q1)**
- **Tracked mode (baseline):** shows the total, AB's payment instructions and the payment reference (the
  request reference). **Submit request** submits it as `unpaid`. Copy: "AB will mark it paid when your payment
  comes through."
- **Gateway mode:** **Pay R [total]**, with the card fee shown as its own line if AB passes it on. On success the request is submitted as `paid`. On failure or cancel:
  "Payment didn't go through." Offer **Try again** or **Submit now and pay later**, which submits it as unpaid
  (D5 — unpaid requests still go into assignment).

**Submitted screen**
- "Request submitted", the reference, a summary, and the payment status.
- What happens next: "AB assigns delivery slots after [deadline]. We'll email you your slot."
- Collection person reminder: "[Name] will need the app on delivery day. We've sent them an invite."
- Sends N7 to the lead, alternate contacts and the collection person.

**Acceptance criteria**
- The worked example in [`02`](02-data-model.md) shows R 27 200 on the review step (tracked mode), using figures that came
  from the server.
- A draft left at step 3 reopens at step 3 with everything filled in.
- Submitting is rejected by the server if: the phase isn't `requests_open`, the camp isn't approved, a
  container isn't confirmed or is already on another request, required photos are missing, or there's no
  collection person.
- A second pass creates a second request ("-2" reference) and doesn't change the first one.

---

## 4.7 After submitting

- **Request detail:** reference, containers, preferred slot, collection person, the price lines and payment
  status (plus payment records), and a **timeline per container** using the camp-facing labels.
- **Edit or withdraw:** available while the phase is `requests_open` and nothing has been paid. It reopens the
  wizard with everything filled in. Withdrawing puts the containers back to `confirmed`.
- After that, the only action is **Request a change** (4.9).
- If the ERF gets assigned or changed later, it updates on the request, and N18 is sent.

---

## 4.8 Slot outcome

After the coordinator confirms and notifies:

- **Got the preferred slot:** the line becomes `confirmed`. N11 is sent. No action needed.
- **Different slot:** the line becomes `offered`. N12 is sent and the dashboard shows a banner. The response
  screen shows:
  - "AB assigned: [day, time]. You asked for: [day, time]."
  - AB's reason, if the coordinator gave one.
  - A countdown: "Respond by [time] or this slot will be confirmed automatically."
  - **Accept this slot** · **Ask for a different slot** (opens 4.9 with "Delivery slot" ticked).
- **Unassigned:** "We're still working on your slot. We'll be in touch." (N16)
- If the respond-by time passes with no response, the slot is auto-confirmed (N14). The lead can still request
  a change afterwards.

---

## 4.9 Request a change

**Fields**
- **What do you want to change?** Tick one or more: Delivery slot · Collection person · Post-event storage ·
  Cancel (whole request or selected containers) · Other.
- Fields that appear depending on the tick:
  - **Slot:** a list of slots (no capacity shown).
  - **Collection person:** the same picker as wizard step 4.
  - **Storage:** location rows, showing how the price would change.
  - **Cancel:** which containers, plus a clear note on what cancelling means for money (⚠ Q3 copy).
- A note to AB, then **Send request**.

**Behaviour**
- One open change request per request at a time (**Proposed**). The current arrangement stands until AB
  decides.
- Outcome emails (N15): approved (the details update), denied (with a reason), or an alternative offered (it
  becomes a slot offer with a respond-by time).
- **Proposed:** changing the collection person is self-service, without AB review, up to 3 days before the
  request's slot. It doesn't affect capacity or money, and the new person needs time to set up.

---

## 4.10 Build week and post-event tracking

- Each container card shows its stage label **with "as of [time]"** (K1).
- **Delivery-day summary card** (**Proposed**, replacing the live "truck at your ERF" alert in the mockup):
  - today's slot and ERF
  - whether the collection person has signalled ready (as of [time])
  - the latest stage of each container (as of [time])
- Delivered: the time, and "Confirmed by driver". N19 is sent when the driver's update syncs.
- Issues raised on the camp's containers show on the card (N20).
- Post-event: Waiting for collection → On its way to storage → Back in storage at [location]. Whether the camp
  must be present for pickup is ⚠ Q2.
