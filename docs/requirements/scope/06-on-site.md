# 06 — On-site flows: collection person and driver

These are the screens that must survive the Tankwa. Phone only, built for bright sun and dust, offline by
default.

**UI reference:** [`reference/mockups/onsite/collection.html`](reference/mockups/onsite/collection.html) and
[`reference/mockups/onsite/driver.html`](reference/mockups/onsite/driver.html). Note: the collection mockup's
sign-in (magic link plus the last 4 digits of the phone) is replaced by a normal account (D3).

---

## 6.1 How sync works on site

| Where | Who gets online there |
|---|---|
| **Central wifi box** (centre of site) | Collection persons. They walk there to send and refresh |
| **Event gate wifi** | Drivers, each time they pass the gate (D4) |
| **Quaggafontein** | Drivers, if there's signal (to confirm) |
| **Off-site yards** | Unknown. Assume none |
| Everywhere else on site | Nobody. Fully offline |

**Requirements**
1. **Preload:** each surface downloads everything it needs while online (delivery details, runs, manifests,
   site map image) and then works fully offline. Show what's been saved and when.
2. **Queue every action:** each action is saved on the device with a unique ID and the device time. Queued
   actions survive closing the app and restarting the phone.
3. **Send automatically** as soon as there's a connection. Also offer a **Send now** button.
4. **Idempotent server:** the same action arriving twice is applied once.
5. **Be honest in the UI:**
   - an offline or online banner, with "Last updated [time]"
   - a queued count ("2 updates waiting to send")
   - "Sent ✓ [time]" once confirmed
6. **Long sessions:** someone signed in before going to site must stay signed in for the whole build week
   without signal. No re-login prompts while offline. **Proposed:** sessions of at least 14 days for these
   surfaces.
7. **Photos and signatures:** compressed on the device, stored locally until sent. **Proposed:** each photo
   under 1 MB after compression.
8. **Conflicts:** use the ordering and conflict rules in [`03`](03-status-rules.md) track C.
9. **Installable:** prompt to add it to the home screen. The dev chooses between an installable web app and a
   native app ([`10`](10-developer-questions.md)).

**Consequences of D4 (driver syncs at the gate):**
- The coordinator board and camp timelines lag until the driver's next gate pass (K1).
- A "ready" signal that reaches the server after the driver last synced won't be on the driver's phone. Show
  ready states as **"as of [driver's last sync]"** (K2). The collection person waiting at the ERF and the phone
  number on the manifest are the real-time fallback.

---

## 6.2 Collection person

**Access (D3):** a normal account. A new collection person gets an invite (N4) when the request is submitted.
After signing in, they see **"Your deliveries"**, which only shows requests where they're the collection
person. If they're also a camp lead, the full camp view is there too. **Proposed** answer to K3: a
delivery-only view, with no access to the camp's other data.

**K4 — invite not accepted:** the lead and the coordinator can see the invite status on the request. N17
(delivery prep) also goes to the lead, prompting them to check their collection person is set up, or to change
it (see 04 §4.9).

**Screens**

1. **Before you go (online)**
   - The containers coming (code, size).
   - The confirmed slot, or "Slot not confirmed yet".
   - The ERF and map position, or "pending".
   - Driver name and phone, once a run is assigned.
   - A **Saved to this phone for offline use ✓** confirmation, an install prompt, and "How it works on site".
2. **Home (offline)**
   - The saved slot, ERF and containers.
   - An offline banner with the last updated time.
   - The main action **I'm ready to receive**, marked "Needs wifi to send".
   - Links: **Where's the wifi box?** · **Report a problem**.
3. **Where's the wifi box?**
   - A static site map with the wifi box marked. **Proposed:** the coordinator uploads the image each
     edition.
   - A walking-time hint.
   - Guidance: "Send 'ready' the morning of your slot, not at the last minute."
4. **Ready to receive**
   - Tapping it queues the signal: "Saved at 09:08 — it'll send when you reach wifi". It sends at the box.
   - The signal covers all their deliveries that day.
   - The cutoff is soft: 30 minutes before the slot by default. Nothing is blocked.
5. **At the wifi box (synced)**
   - "AB knows you're ready ✓ [time]", plus the latest status pulled down (e.g. "Convoy 1 left Quagga
     09:05").
   - "Head back to your ERF to meet the truck."
6. **Waiting at the ERF (offline)**
   - The last known status, and the driver's name and phone ("a call may work from higher ground").
   - "The driver confirms delivery on their phone — you don't need to sign anything in this app." They may be
     asked to sign the driver's screen (D4).
7. **Delivered:** appears once the driver's update has synced and the collection person has refreshed.
   Delivery time per container, plus "Confirmed by driver".
8. **Report a problem**
   - Types: container damaged · dropped in the wrong spot · can't get to my ERF · truck hasn't arrived ·
     something else.
   - A note and photos.
   - It queues like everything else, then lands in the coordinator's issue queue.

**Post-event:** ⚠ Q2. If the collection person has to be present for pickup, the same screens are reused for
the collection run.

**Acceptance criteria**
- Load online, then go offline, tap ready (it's queued), close the app, reopen it (still queued), go back
  online. It's sent exactly once, and the coordinator's tracker shows the ready signal with the original
  device time.
- A collection person can't see any request where they aren't the collection person (checked on the server).

---

## 6.3 Driver

**Access:** an account invited by the coordinator (N5), with the driver role. A driver sees only the runs
assigned to them, and only for the current edition.

**Screens**

1. **Load runs (online)**
   - "Load your runs while you have signal."
   - Downloads all of the driver's runs for today and tomorrow (**Proposed**): manifests, ERFs, contacts and
     the site map.
   - Reminder: "Carry your printed manifest too."
2. **Runs list:** each run with its type (staging, delivery or collection), time window, units and status
   (done · current · upcoming). The current run is highlighted.
3. **Manifest:** the stops in order. Each row shows:
   - code, camp, size
   - ERF and map position
   - ready state "as of [time]"
   - done ✓ with the time
   - a queued counter in the header
4. **Container detail**
   - The ERF and map position, large and high-contrast.
   - **Directions:** the site map with the ERF marked (**Proposed** — no turn-by-turn navigation).
   - The collection person's name and a one-tap call.
   - The status steps.
5. **Status steps**
   - **Delivery run:** Picked up at Quagga → On the way → At drop-off → **Confirm delivery**.
   - **Staging run:** Picked up at [yard] → On the way → At Quagga.
   - **Collection run:** Picked up on site → On the way → **Confirm return** at [destination].
   - Each tap queues an event with the device time and updates the screen straight away.
   - **Proposed:** undo the last tap within 2 minutes.
6. **Confirm delivery (D4)**
   - **Photo and/or signature, at least one.** The signature pad is for whoever receives the container,
     usually the collection person.
   - Optional fields: signer's name, a note, and **condition photos** (**Proposed** — optional, see dev
     questions).
   - GPS is captured automatically where the phone allows. 2026 captured it for 23 of 32 drop-offs.
   - The driver taps **Confirm delivered**. It's queued, then sent at the gate.
   - A hand-off to the next stop on the run.
7. **Flag an issue**
   - Types: collection person not present · access blocked · wrong ERF or can't find it · container damage ·
     other.
   - A note and photos, then **Flag & move to next stop**.
   - The container keeps its stage and shows an issue badge. The driver can still finish it later on the same
     run if it gets sorted. Otherwise the coordinator reschedules it.
   - How long to wait for an absent collection person is ⚠ Q9.
8. **Sync status:** the queue count, the last sync time, and **Send now**. It sends automatically at the gate.

**Paper fallback:** the printed manifest has a signature column. If the phone fails, the driver uses the
paper, and the coordinator enters the result later (see [`05`](05-coordinator.md) §5.6).

**Acceptance criteria**
- Load runs online, go offline, take DHA-1 through to delivered with a signature, all queued. Pass the "gate"
  (go online). The coordinator board shows each step with its device time and the signature image.
- "Delivered" can't be confirmed without a photo or a signature.
- A driver can't open any run they aren't assigned to, or any camp or coordinator screen (checked on the
  server).
