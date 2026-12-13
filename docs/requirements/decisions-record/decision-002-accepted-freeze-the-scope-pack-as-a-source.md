# Decision 002: Freeze the v1.0 scope pack as a source
Date: 2026-12-13
Owner: Beyers (maintainer)
Status: accepted
Related: [`../../sources/README.md`](../../sources/README.md), [`../requirements.md`](../requirements.md), [`../../specifications/README.md`](../../specifications/README.md)

## Context

The app was scoped in a pack of documents by Fin (v1.0 draft, 7 Oct 2026). The pack was
written to be edited: answered questions were to be moved into its `DECISIONS.md`,
and the spec files updated to match.

This repository separates what the app must do (requirements and decision records)
from how each piece will work (specifications). A living pack would mix the two and
keep its history only in git.

## Decision

- The pack is **frozen** as of 2026-12-13 and kept verbatim in
  `docs/sources/scope/`.
- Its goals, users, constraints, scope and non-functional rules become numbered
  requirements in `requirements.md`.
- Its decisions (D1–D6) become accepted decision records 003–008. Its open questions (Q1–Q17, S1) are listed in [`../decisions-record.md`](../decisions-record.md) until each is decided.
- **New specifications are generated from the pack** and detail the actual
  implementation. The pack is cited, not edited.

## Alternatives considered

- **Keep the pack as the living requirements.** Simpler: Fin keeps working the way
  he does. Rejected because it mixes requirements with specification detail, and
  loses the original once edits pile up.

## Consequences

- Positive: the original scope stays readable as written; every later change has a
  date, an owner and a reason.
- Negative: the pack stops being the place to look for the current answer. Readers
  start at `requirements.md`.
- Risks: someone edits the pack out of habit. Review rejects it.
