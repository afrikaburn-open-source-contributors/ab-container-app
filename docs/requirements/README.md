# Requirements

What the Container App must do, for whom, and why. Requirements come first and are written at
user-story level: they do not cover every edge case. The engineers' airtight account of
what to build lives in [`../specifications/`](../specifications/README.md). Full rules:
[`../README.md`](../README.md).

The product owners decide what goes in here ([`GOVERNANCE.md`](../../GOVERNANCE.md)). They
don't work in this repository: engineers record their decisions.

## What is here

| Path | Role |
| ---- | ---- |
| [`scope/`](scope/README.md) | The v1.0 scope pack: Fin's v1.0 draft (7 Oct 2026), with the overview, data model, status rules, flows for each role, on-site and offline sync, the Base44 migration, notifications, non-functional rules, developer questions and wireframes, plus the original May 2026 scope with its flows and mockups. **Frozen** on 2026-12-13 |
| [`requirements.md`](requirements.md) | Requirements with stable `PREFIX-NNN` IDs, restated from the pack milestone by milestone, plus anything decided since |
| [`requirement-index.md`](requirement-index.md) | Every ID, one row each |
| [`requirements-change-record.md`](requirements-change-record.md) | Append-only log of changes to `requirements.md` only |
| [`decisions-record.md`](decisions-record.md) + `decisions-record/` | Product decisions, proposed decisions awaiting the product owners, and open questions |
| [`member-list.md`](member-list.md), [`links.md`](links.md) | People (by role) and references |
| [`meeting-minutes/`](meeting-minutes/README.md) | Notes from product-owner and stakeholder meetings |
| [`AGENTS.md`](AGENTS.md) | How to edit **this** folder |

Where these disagree, the later word wins: an accepted decision record over
`requirements.md`, and `requirements.md` over the pack.

## The scope pack is frozen

The pack was written to be edited: its `DECISIONS.md` says it "overrides everything
else", and asks for answered questions to be moved into it. That was how it worked while
it was the working document.

**From 2026-12-13 it is frozen** ([decision 002](decisions-record/decision-002-accepted-freeze-the-scope-pack.md)).
It is still a requirement, cited by file and section. Answers and changes now go into
decision records and `requirements.md`. The pack's own "overrides everything else" no
longer applies.

### Changes made when it was published

The pack is the author's text, apart from these changes made when it was published to
this public repository:

- One example phone number in the May 2026 reference scope and mockups (`reference/`) was replaced with a placeholder that cannot be a real number (`+27 00 000 0000`). The pack already says its example names are made up.
- The pack moved from `scope/` to `docs/requirements/scope/` on 2026-12-13. No other content changed.

The pack's own IDs (for example `D4, Q8, K1`) are kept in the decision records
that carry them forward, so a reference in the pack can always be followed.
