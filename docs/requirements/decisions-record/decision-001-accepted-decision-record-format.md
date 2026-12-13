# Decision 001: Record decisions as decision records
Date: 2026-12-13
Recorded by: Beyers (maintainer)
Decided by: Beyers (maintainer), 2026-12-13. A process decision ([`GOVERNANCE.md`](../../../GOVERNANCE.md))
Status: accepted
Related: [Decisions record](../decisions-record.md), [`../AGENTS.md`](../AGENTS.md)

## Context

The product owners will decide many questions over the life of this app, most of them
already listed in the scope pack. They don't work in this repository, so their decisions
reach the engineers in meetings and messages. Each one needs a written record: what was
decided, by whom, when, how it reached us, and why.

## Decision

We use Architecture Decision Records, with the template
[described by Michael Nygard](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions),
and drop "Architecture" from the name: they are **decision records**. Each records who
decided it and how the decision reached the engineers. Product decisions live in
`docs/requirements/decisions-record/`; engineering decisions live in
`docs/engineering-decisions/` with their own `ENG-` numbering.

## Alternatives considered

None recorded.

## Consequences

- Positive: every decision has a date, a decider, a status and its reasoning, in one place.
- Negative: an answer given in a meeting or a message takes a pull request to record.
