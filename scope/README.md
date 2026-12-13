# AfrikaBurn Container App — Build Scope

**Version:** 1.0 draft · 7 Oct 2026 · owner: Fin

This folder is the full scope for a standalone app that runs AfrikaBurn's theme camp container transport.
The app covers:

- registering containers once and keeping them on record year to year
- camps requesting transport each year
- AB assigning delivery slots
- build-week deliveries with offline tools on site
- post-event collection
- migrating last year's Base44 app and getting camps to re-register

It's written for the developer building it. It describes **what** the app must do and the rules it must
follow. **How** to build it (stack, hosting, libraries) is yours to propose. See
[`10-developer-questions.md`](10-developer-questions.md).

## How to read it

| # | File | What's in it |
|---|---|---|
| — | [`DECISIONS.md`](DECISIONS.md) | What's decided and what's still open with the project lead. **Read this second.** It overrides everything else |
| 01 | [`01-overview.md`](01-overview.md) | The problem, users, the year at a glance, hard constraints, glossary. **Read this first** |
| 02 | [`02-data-model.md`](02-data-model.md) | Entities, fields, relationships, pricing rules |
| 03 | [`03-status-rules.md`](03-status-rules.md) | Status tracks, allowed transitions, who can trigger what |
| 04 | [`04-camp-lead.md`](04-camp-lead.md) | Camp lead flows: containers, request wizard, slot responses, changes, tracking |
| 05 | [`05-coordinator.md`](05-coordinator.md) | Coordinator flows: setup, requests, auto-assign, staging, build week, post-event, registry |
| 06 | [`06-on-site.md`](06-on-site.md) | Collection person and driver flows, plus how offline sync works |
| 07 | [`07-migration.md`](07-migration.md) | Base44 export and import, re-registration emails, claim-and-confirm flow, email drafts |
| 08 | [`08-notifications.md`](08-notifications.md) | Every email the app sends and when |
| 09 | [`09-non-functional.md`](09-non-functional.md) | Security, privacy (POPI), reliability, accessibility, cost |
| 10 | [`10-developer-questions.md`](10-developer-questions.md) | Questions for you before you start |
| — | [`reference/`](reference/README.md) | The original May scope, click-by-click flows and HTML mockups. Use them for layout and copy. The spec files win where they disagree |
| — | [`migration/base44-schema.md`](migration/base44-schema.md) | What's in the 2026 Base44 export: test records to exclude, cleaning rules, and what 2026 taught us. No personal data |

## Markers used in the spec

- **⚠ Q#**: waiting on the project lead (listed in `DECISIONS.md`). Build around it. Each one is kept to a
  setting or a single screen so the answer doesn't force a rewrite.
- **Proposed**: the source docs said nothing, so this is a sensible default. Confirm it before you build it.
- **D# / S# / K#**: a decision, an item still to scope, or a knock-on effect from a decision (see `DECISIONS.md`).

## Suggested build order

| Milestone | What | Why this order |
|---|---|---|
| M1 Foundations | Accounts and roles, camps, container registry, Base44 import, re-registration and claim flow | Re-registration emails must go out well before requests open |
| M2 Setup and requests | Coordinator setup, confirm-for-the-year, request wizard, payment recording | The request window is the first deadline camps feel |
| M3 Assignment | Auto-assign, assignment board, confirm and notify, slot responses, change requests | Runs right after the request deadline |
| M4 Operations (online) | Staging runs, build-week board, manifests, issues, coordinator overrides | Gives a working build week even if offline slips |
| M5 On-site (offline) | Driver app, collection person view, offline queue and sync | The hardest part. Start a spike early, alongside M1 |
| M6 Post-event | Collection runs, year close-out, reports | Needed after the event, so it can land last |

Printable manifests (M4) are the fallback if M5 isn't solid by build week. A coordinator plus paper can run
deliveries, as they did before this app existed.

## Conventions

- "Camp lead" includes alternate contacts. They have the same permissions.
- Money is South African rand, stored as whole cents. Every total is calculated on the server.
- Times are stored in UTC and shown in South African time (SAST). Offline actions also record the time on the
  device.
- Container codes are stored in upper case and are unique across all camps.
- Example names, dates and prices are illustrative.
