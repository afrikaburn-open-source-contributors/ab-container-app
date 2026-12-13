# Decision 002: Freeze the v1.0 scope pack
Date: 2026-12-13
Recorded by: Beyers (maintainer)
Decided by: Beyers (maintainer), 2026-12-13. A process decision about how the requirements are kept ([`GOVERNANCE.md`](../../../GOVERNANCE.md))
Status: accepted
Related: [`../README.md`](../README.md), [`../requirements.md`](../requirements.md), [`../../specifications/README.md`](../../specifications/README.md)

## Context

The app was scoped in a pack of documents by Fin (v1.0 draft, 7 Oct 2026). The pack was written
to be edited: answered questions were to be moved into its `DECISIONS.md`, and the other
files updated to match.

The scope documents are requirements: what the app must do, mostly at user-story level.
This repository keeps requirements apart from specifications, the engineers' airtight
account of what to build. A pack that keeps being edited loses the original as edits pile
up, and keeps its history only in git.

## Decision

- The pack is **frozen** as of 2026-12-13, kept verbatim in `docs/requirements/scope/`, and
  **remains part of the requirements**, cited by file and section.
- Changes and answers are recorded from now on as decision records, and as numbered
  requirements in `requirements.md`.
- `requirements.md` restates the pack **milestone by milestone**, before each milestone's
  specification is written, keeping the pack's Proposed markers and open questions.
- Its decisions (D1–D6) become accepted decision records 003–008. Its open questions (Q1–Q17, S1) are listed in [`../decisions-record.md`](../decisions-record.md) until each is decided.
- **Specifications are written by the engineers from the requirements** (the pack,
  `requirements.md` and the decision records), and detail exactly what will be built.

## Alternatives considered

- **Keep the pack as the living document.** Simpler: Fin keeps working the way he does.
  Not chosen because the original scope would be lost as edits pile up.

## Consequences

- Positive: the original scope stays readable as written; every later change has a date,
  a decider and a reason.
- Negative: the current answer to a question is no longer in the pack. Readers start at
  `requirements.md` and the decision records.
- Risks: someone edits the pack out of habit. Review rejects it.
