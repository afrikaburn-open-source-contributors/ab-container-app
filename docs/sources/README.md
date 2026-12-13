# Sources

| Field                  | Value                                                              |
| ---------------------- | ------------------------------------------------------------------ |
| **Category**           | Planning                                                           |
| **Doc status**         | Historical — frozen on 2026-12-13                                  |
| **Normative language** | Descriptive only                                                   |
| **Requirement IDs**    | N/A — primary sources; `requirements.md` cites them                |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                       |

The primary sources this app was scoped from. They are kept **verbatim** and are
**never edited** to match the app. They are evidence, not authority:
[`../requirements/`](../requirements/README.md) is the source of truth, and where a
source disagrees with it, the source is out of date.

## What is here

| Path | What it is |
| --- | --- |
| [`scope/`](scope/README.md) | The Container App scope pack, v1.0 draft (7 Oct 2026) by Fin: overview, data model, status rules, flows for each role, on-site and offline sync, the Base44 migration, notifications, non-functional rules, developer questions and wireframes, plus the original May 2026 scope with its flows and mockups. |

## Frozen on 2026-12-13

The scope pack was written to be edited: its `DECISIONS.md` says it "overrides
everything else", and asks for answered questions to be moved into it and the spec
files updated. That was how the pack worked while it was the working document.

**From 2026-12-13 it is frozen** ([decision record 002](../requirements/decisions-record/decision-002-accepted-freeze-the-scope-pack-as-a-source.md)).
Answers and changes now go into `requirements.md`, the decision records and the
specifications. The pack's own "overrides everything else" no longer applies.

## Changes made on import

The pack is the author's text, apart from these changes made when it was published
to this public repository:

- One example phone number in the May 2026 reference scope and mockups (`reference/`) was replaced with a placeholder (`+27 82 000 0000`). The pack already says its example names are made up.
- The pack moved from `scope/` to `docs/sources/scope/` on 2026-12-13. No content changed.

## Citing a source

Cite the file and section: `docs/sources/scope/02-data-model.md` §Pricing rules.
The pack's own IDs (for example `D4, Q8, K1`) are kept in the decision
records that replace them, so a reference in the pack can always be followed.
