# 09 — Non-functional requirements

## Devices and browsers
- **Camp lead:** mobile-first, works from 360 px wide, also on desktop. No horizontal scrolling on phones.
- **Coordinator:** desktop, 1280 px and wider.
- **On-site** (collection person, driver): phones, offline-capable, installable. Current Chrome on Android and
  Safari on iOS at minimum.
- **Manifests** print cleanly on A4, with no app chrome.

## Offline
See [`06`](06-on-site.md) §6.1. Offline support is required for the collection person and driver surfaces
only. Keep the offline machinery out of the camp lead and coordinator surfaces.

## Access control
- Every request is checked **on the server**:
  - camp data → members of that camp, plus coordinators
  - collection persons → only requests where they're the collection person
  - drivers → only their assigned runs in the current edition
  - read-only staff → read only (⚠ Q11)
- Claim links: single-use, tied to one email, expiring. Invite links work the same way.
- Rate limiting on sign-in and claim endpoints.
- Write tests for the access rules first. Include negative cases (user A can't see camp B's data; driver X
  can't load driver Y's run).

## Personal data (POPI)
- Collect only name, email and phone (plus delivery proof). No ID or passport numbers.
- Phone numbers can be from any country. Store them in international format, and don't validate them as
  South African only.
- **Phone numbers** are visible only to: the person themselves, their own camp's leads, coordinators, and —
  for a specific delivery — the assigned driver and the collection person.
- CSV exports that include personal data are coordinator-only, and every export is logged.
- Show a short privacy notice at sign-up, explaining what's kept, why, and who sees it.
- **Retention:**
  - Raw migration exports are deleted after migration.
  - Unclaimed invitations are deleted at edition close.
  - **Proposed:** proof-of-delivery photos and signatures are kept for 2 editions, then deleted.
- Where the data is hosted: see [`10`](10-developer-questions.md).

## Audit
- An append-only StatusEvent log covers every status change, override, good-standing change, price change
  and phase change (see [`02`](02-data-model.md)).
- Coordinator edits to containers, requests and settings record who made them and when.

## Money
- ZAR, stored as integer cents. Totals are always calculated on the server, never in the browser.
- Prices are snapshotted on submit.
- If ⚠ Q1 brings in a gateway: never trust an amount posted from the client. Payments are confirmed by the
  gateway on the server, and duplicate notifications are ignored.

## Time
- Stored in UTC, displayed in SAST (Africa/Johannesburg).
- Offline events keep both the device time and the server time.

## Reliability around build week
- Build week is the window that matters. **Proposed:** a change freeze from 3 days before the first slot until
  the last delivery, apart from urgent fixes.
- Daily backups, with a restore tested before build week.
- A staging environment with realistic seed data (camps, containers, slots, runs), so the full flow can be
  rehearsed, including offline.
- Printable manifests are the fallback if the app fails on site (see the README's build order).

## Performance and scale
- Small scale: about 120 camps, a few hundred containers, 15–20 slots, a handful of drivers.
- On-site downloads must work on weak signal at the gate. Target: a driver's full day of runs, without
  photos, under 1 MB.
- Photo uploads resume or retry, and accept HEIC (converted on upload). A failed upload must never lose the
  queued action.

## Accessibility and outdoor use
- WCAG 2.1 AA contrast. On-site screens are high-contrast and readable in direct sun.
- Tap targets of at least 44 px. Key information (ERF, code, slot) in large type.
- Plain-language copy. Avoid internal terms like "units" and "phase" on camp-facing screens.

## Cost and running it
- Volunteer-run: keep hosting cheap and operations simple. For reference, the Quagga Portal runs at about
  R 1 000 a month, all in.
- No paid third-party services without the project lead agreeing first.
- Settings carry over between editions, so each year starts as a review rather than a rebuild.
