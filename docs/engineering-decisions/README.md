# Engineering decisions (HOW)

| Field                  | Value                                                      |
| ---------------------- | ---------------------------------------------------------- |
| **Category**           | Planning                                                   |
| **Doc status**         | Active                                                     |
| **Normative language** | Descriptive only                                           |
| **Requirement IDs**    | N/A — index; each record cites what it is constrained by   |
| **Owner / Updated**    | Repo maintainers, 2026-12-15                               |

This folder records **engineering** decisions: how the app is built. Stack, hosting,
libraries, subsystem design, delivery tactics.

| Concern | Where it lives |
| --- | --- |
| **What** we build and **why** | [`../requirements/`](../requirements/README.md): requirements and decision records |
| **Exactly what to build** | [`../specifications/`](../specifications/README.md) |
| **How we build it** | **Here** |

Don't record product decisions here: those are the product owners', recorded in `../requirements/`. When an engineering choice is constrained by a
requirement or a product decision, link to it.

## Numbering

`ENG-NNN`, in files named `eng-NNN-<status>-<short-title>.md`. The `ENG-` prefix
keeps these apart from the product decision records, which have their own numbers:
`ENG-001` and "Decision 001" are never the same decision.

## The first one

**`ENG-001` is reserved for the stack and hosting choice.** Its input is the pack's
developer questions,
[`../requirements/scope/10-developer-questions.md`](../requirements/scope/10-developer-questions.md):
stack, hosting, data location, installable web app or native, the offline queue,
email, photos, and the one-week offline spike. Answer them in `ENG-001` (or split
the larger ones, such as the offline approach, into their own records).

When `ENG-001` is accepted, the same pull request (or the next) adds:

- `docs/build-spec.md`: the hard engineering constraints for the chosen stack;
- the gate command in [`AGENTS.md`](../../AGENTS.md) §Commands, and the CI that runs it.

## Records

| ENG | Decision | Status | Date |
| --- | --- | --- | --- |
| 001 | Stack and hosting (reserved, not yet written) | — | — |
| [002](eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md) | Sign-in and camp data come from the Contributors App | accepted | 2026-12-13 |
| [003](eng-003-accepted-a-clickable-demo-on-github-pages.md) | A clickable demo for the product owners, hosted on GitHub Pages | accepted | 2026-12-15 |
| [004](eng-004-proposed-product-owner-feedback-through-firebase.md) | Product owner feedback from the demo, through Firebase, as GitHub issues | proposed | 2026-12-15 |

## Template

```markdown
# ENG-NNN: <Title>
Date: YYYY-MM-DD
Owner: <name>
Status: proposed | accepted | rejected | superseded
Related: <requirement IDs, decision records, specifications>

## Context
## Decision
## Alternatives considered
## Consequences
- Positive:
- Negative:
- Risks:
## Follow-up
```

## Index

| ID | Title | Status |
| --- | --- | --- |
| ENG-001 | Stack and hosting | _not yet written_ |
| ENG-002 | Sign-in and camp data come from the Contributors App | accepted |
| ENG-003 | A clickable demo for the product owners, hosted on GitHub Pages | accepted |
| ENG-004 | Product owner feedback from the demo, through Firebase, as GitHub issues | proposed |
