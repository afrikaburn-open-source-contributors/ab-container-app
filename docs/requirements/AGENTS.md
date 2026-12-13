# AGENTS.md — the Requirements corpus

This file governs editing `docs/requirements/` only. The repository's
[`AGENTS.md`](../../AGENTS.md) governs everything else.

## Purpose

Preserve product intent, decisions and constraints so nothing is lost; keep the
build aligned with them through specifications; make every change traceable to who
decided it, when, and why. **A change that cannot be traced, linked and justified is
incomplete.**

## Principles

- **Product decisions only.** This folder records WHAT and WHY. How something is
  built goes in `docs/specifications/` or `docs/engineering-decisions/`.
- **No task tracking.** Work is tracked in GitHub issues.
- **Change only on a decision.** Requirements change when the product owners decide
  something. Don't edit them to match something already built.
- **One topic, one file.** Append linked records rather than rewriting history.
- **Dates are ISO** (`YYYY-MM-DD`). Every non-trivial entry names its author.

## Workflow

1. **Classify the change**: a requirements change, a product decision, an answered
   open question, a member update or a reference update.
2. **Edit the primary file**: requirements → `requirements.md` (and
   `requirement-index.md`); decisions → a file in `decisions-record/` plus its line
   in `decisions-record.md`; people → `member-list.md`; references → `links.md`.
3. **Append the chronological record**: only a change to `requirements.md` gets a
   change-record entry. Decision, member and link edits live in their own files.
4. **Link** the requirement to its decision and source, and the decision to the
   requirements it affects.
5. **Check** a future reader can find it by topic and by date, and understand it
   without private context.

**An answered open question** becomes a decision record (`accepted`), moves from
the open-questions table in `decisions-record.md` to the decisions list, and updates
any requirement it changes, with a change-record entry.

## Requirement IDs

`PREFIX-NNN`, one prefix per section of `requirements.md`. Append-only: never
renumber, never reuse. A requirement that no longer applies is struck through in
place with the date and a change-record reference, and its row stays in
`requirement-index.md` marked `Removed`. Full rules: [`../README.md`](../README.md)
§Requirement IDs.

## Change record entry

A row in the summary table of `requirements-change-record.md`, plus, for anything
more than a wording fix:

```md
## YYYY-MM-DD — <Change title>
Owner: <name>
Approved by: <product owner>
Related: <decision records, IDs>

### What changed
- <IDs added / changed / removed>

### Why
- ...
```

## Decision record

`decisions-record/decision-NNN-<status>-<short-title>.md`. When the status changes,
rename the file and update the link in `decisions-record.md`. Never reuse a number.

```md
# Decision NNN: <Title>
Date: YYYY-MM-DD
Owner: <name>
Status: proposed | accepted | rejected | superseded
Source: <pack ID and file, if it came from the pack>
Related: <requirement IDs, other decisions>

## Context
## Decision
## Alternatives considered
## Consequences
- Positive:
- Negative:
- Risks:
## Follow-up
```

Keep decisions **product-level**. Formats, libraries and implementation contracts
belong in a specification or an engineering decision.

## Definition of done

- The primary file is updated.
- A change to `requirements.md` has a change-record entry and index rows.
- A changed decision has its file and its index line updated.
- Related files link to each other.
- A product owner has approved anything that changes product intent.
