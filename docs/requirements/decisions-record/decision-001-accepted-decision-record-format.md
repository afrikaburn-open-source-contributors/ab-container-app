# Decision 001: Record decisions as decision records
Date: 2026-12-13
Owner: Beyers (maintainer)
Status: accepted
Related: [Decisions record](../decisions-record.md), [`../AGENTS.md`](../AGENTS.md)

## Context

The product owners will decide many questions over the life of this app, most of
them already listed in the scope pack. Decisions need a history and a context, so a
later reader can tell what was decided, why, and whether it should change.

## Decision

We use Architecture Decision Records, with the template
[described by Michael Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions),
and drop "Architecture" from the name: they are **decision records**. Product
decisions live in `docs/requirements/decisions-record/`; engineering decisions live
in `docs/engineering-decisions/` with their own `ENG-` numbering.

## Consequences

- Positive: every decision has a date, an owner, a status and its reasoning.
- Negative: answering a question takes a pull request, not a chat message.
