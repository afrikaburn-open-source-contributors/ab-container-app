# AGENTS.md — the Requirements corpus

This file governs editing `docs/requirements/` only. The repository's
[`AGENTS.md`](../../AGENTS.md) governs everything else.

## Purpose

Preserve product intent, decisions and constraints so nothing is lost, and make every
change traceable to who decided it, when, and why. **A change that cannot be traced,
linked and justified is incomplete.**

## Principles

- **Requirements, not specifications.** This folder records what the app must do and why,
  at user-story level. Edge cases, states, validation and exact behaviour belong in
  `docs/specifications/`. How it is built belongs in `docs/engineering-decisions/`.
- **The product owners decide; engineers record.** The product owners don't work in this
  repository. Their decisions reach the engineers in meetings, messages or reviews of
  decision records, and the engineers write them down here, saying who decided and how
  the decision arrived.
- **Never edit `scope/`.** The pack is frozen. Cite it by file and section.
- **Change only on a decision.** Don't edit a requirement to match something already
  built, or to settle a question nobody has decided.
- **No task tracking.** Work is tracked in GitHub issues.
- **Dates are ISO** (`YYYY-MM-DD`).

## Workflow

1. **Classify the change**: a product decision, an answered open question, a pack section
   being restated for a milestone, a member update or a reference update.
2. **Edit the primary file**: decisions → a file in `decisions-record/` plus its line in
   `decisions-record.md`; requirements → `requirements.md` and `requirement-index.md`;
   people → `member-list.md`; references → `links.md`; a meeting → `meeting-minutes/`.
3. **Log it**: only a change to `requirements.md` gets a change-record entry.
4. **Link** each requirement to its source (pack section or decision record), and each
   decision to the requirements it affects.
5. **Run `scripts/check-docs.py`**: it fails on broken links, duplicate or missing IDs, or
   an index out of step.

**Restating the pack for a milestone:** restate only what the pack says, in its terms.
Keep its **Proposed** markers and its open questions (⚠). Each Proposed item goes to the
product owners for feedback; record the answer as a decision record.

**Product-owner feedback on a proposed decision:** update the record's status
(`accepted`, `rejected` or `superseded`), fill in **Decided by**, rename the file to match
the new status, and update every link to it (`check-docs.py` finds the ones you missed).
If the decision changes a requirement, update `requirements.md` and the change record in
the same pull request.

## Requirement IDs

`PREFIX-NNN`, one prefix per section of `requirements.md`. Append-only: never renumber,
never reuse. A requirement that no longer applies is struck through in place with the
date and a change-record reference, and its row stays in `requirement-index.md` marked
`Removed`. Full rules: [`../README.md`](../README.md) §Requirement IDs.

## Change record entry

A row in the summary table of `requirements-change-record.md`, plus, for anything more
than a wording fix:

```md
## YYYY-MM-DD — <Change title>
Recorded by: <engineer>
Decided by: <product owner, or "restated from the pack, no change of intent">
Related: <decision records, IDs, pack sections>

### What changed
- <IDs added / changed / removed>

### Why
- ...
```

## Decision record

`decisions-record/decision-NNN-<status>-<short-title>.md`. Never reuse a number.

```md
# Decision NNN: <Title>
Date: YYYY-MM-DD
Recorded by: <who wrote it down>
Decided by: <who decided, and how it reached us: "Graeme, meeting 2027-01-12 (minutes)"; or "— (proposed)">
Status: proposed | accepted | rejected | superseded
Source: <pack ID and file, if it came from the pack>
Related: <requirement IDs, other decisions>

## Context
## Decision
## Alternatives considered
## Consequences
## Follow-up
```

Under **Consequences**, split into Positive, Negative and Risks where they are known; say
so when they are not. **Alternatives considered** lists only alternatives someone actually
raised: if none were recorded, say that rather than inventing some.

Product decisions are decided by the product owners. Decisions about how this corpus
itself is kept (formats, the freeze) are process decisions, made by the maintainers
([`GOVERNANCE.md`](../../GOVERNANCE.md)).

## Definition of done

- The primary file is updated, with its source cited.
- A change to `requirements.md` has a change-record entry and index rows.
- A decision record says who decided it and how that decision reached us.
- `scripts/check-docs.py` passes.
