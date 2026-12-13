# ENG-002: Sign-in and camp data come from the Contributors App
Date: 2026-12-13
Owner: Beyers (maintainer)
Status: accepted
Related: open question Q8 ([decisions record](../requirements/decisions-record.md)), SCOPE-007, SCOPE-010, CON-002, CON-003, [decision 003](../requirements/decisions-record/decision-003-accepted-a-separate-app-built-fresh.md), [decision 008](../requirements/decisions-record/decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)

## Context

The Container App is a separate app, built fresh
([decision 003](../requirements/decisions-record/decision-003-accepted-a-separate-app-built-fresh.md)).
It still needs to know who a user is, which camps exist and who leads them, whether each
camp is approved for the edition, and each camp's ERF (SCOPE-007, CON-002, CON-003).

Where that comes from is open question **Q8**. The pack lists three options: a shared login
with the Quagga Portal, an API or export from AfrikaBurn's registration system, or
coordinator entry or import ([`DECISIONS.md`](../requirements/scope/DECISIONS.md) Q8). Its
developer questions ask whether the shared login is realistic: the Quagga Portal uses
self-hosted Better Auth on Postgres
([`10-developer-questions.md`](../requirements/scope/10-developer-questions.md) question 2).

The Gas App needs the same data (its open questions G19 and S2).

## Decision

- **Sign-in:** the Container App signs users in with the **AfrikaBurn Contributors App
  (Quagga Portal) login**. Users don't create a separate Container App account.
- **Camp data:** the Container App **integrates with the Contributors App** to pull what it
  needs from there: camps and their leads, each camp's registration approval for the
  edition, and ERFs. The Contributors App is the source of this data; the Container App
  doesn't keep its own camp registry.
- **Still a separate app:** the Container App keeps its own data (containers, requests,
  slots, deliveries) and stays a separate app, as decision 003 says.
- **Not decided here:** how the data is pulled (an API, an export, or something else).
  That depends on the stack ([ENG-001](README.md#the-first-one)) and is agreed with the
  Contributors App's maintainers.

The Gas App takes the same approach, recorded from its side as its own ENG-002.

## Alternatives considered

- **An API or export from AfrikaBurn's registration system**, and **coordinator entry or
  import**: the pack's other options for Q8.
- **The app's own accounts:** email (a magic link or password) plus Google, which the pack
  proposes for a standalone app
  ([`04-camp-lead.md`](../requirements/scope/04-camp-lead.md) §4.1).

## Consequences

- Positive:
  - A camp lead uses one account for the Contributors App, the Container App and the Gas
    App.
  - There is no second camp registry to keep in step.
- Negative:
  - Sign-in and the request gate (CON-002) depend on the Contributors App being up, and on
    the interface it exposes. A change there can break sign-in here.
- Risks:
  - **Timing.** The Contributors App's own record of this integration (its Decision 016,
    proposed) does not yet treat it as 2027 work: it waits on four gates there. Camps are
    needed before re-registration emails go out
    ([decision 008](../requirements/decisions-record/decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)).
    What the app does if the link isn't ready in time is still open.
  - **Coverage.** "Camp" means any registered project, including artworks and mutant
    vehicles (SCOPE-010). It isn't confirmed that the Contributors App holds them.
  - **Migration.** Camps migrated from Base44 must be matched to the Contributors App's
    camps ([`07-migration.md`](../requirements/scope/07-migration.md) §7.3, step 7).
  - **Users will notice this.** Camp leads sign in with their Contributors App account.
    Under [`GOVERNANCE.md`](../../GOVERNANCE.md) §Who decides what, the product owners
    give feedback on anything a user would notice.

## Follow-up

- **Q8 stays open for the product owners' part:** what happens if the link isn't ready in
  time, whether artworks and mutant vehicles are covered, and when ERFs are known. Until
  they decide, SCOPE-007, SCOPE-010 and CON-002 keep their ⚠ Q8 markers.
- **Agree the interface** with the Contributors App's maintainers, and record it from this
  side, in ENG-001 or its own record. The Contributors App records the integration from its
  own side.
