# Documentation index and conventions

| Field                  | Value                               |
| ---------------------- | ----------------------------------- |
| **Category**           | Operational                         |
| **Doc status**         | Active                              |
| **Normative language** | RFC 2119 / RFC 8174 applies         |
| **Requirement IDs**    | N/A — index and conventions         |
| **Owner / Updated**    | Repo maintainers, 2026-12-13        |

This file is the index and the rulebook for everything under `docs/`. If you are
about to read, write or change a doc in this folder, start here.

> **Provenance.** This structure was seeded on 2026-12-13 from
> [`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app)
> `docs/README.md` at commit `f04de56`. Nothing here follows that repository; change
> these conventions by pull request like any other doc.

## Requirements and specifications

Two kinds of document, kept strictly apart.

**Requirements** say what the app must do, for whom, and why. They come first, they are
written by or for the product owners, and they are often user stories. They do not
cover every edge case, and they are not expected to. All of them live in
[`requirements/`](requirements/README.md):

1. **The scope pack** ([`requirements/scope/`](requirements/scope/README.md)): the
   product owner's v1.0 scope, frozen. Never edited.
2. **[`requirements.md`](requirements/requirements.md)**: requirements with stable
   `PREFIX-NNN` IDs, restated from the pack milestone by milestone, plus anything decided
   since.
3. **[Decision records](requirements/decisions-record.md)**: product decisions, and the
   questions still open.

**Specifications** ([`specifications/`](specifications/README.md)) are the engineers'
airtight documentation of what to build to satisfy the requirements: every state,
transition, permission, validation, error and edge case. Where a requirement is silent
or ambiguous, the specification says how the engineers read it (**Interpretation**), and
anything a user would notice is taken to the product owners for feedback.

**Engineering decisions** ([`engineering-decisions/`](engineering-decisions/README.md))
record how the app is built: stack, hosting, subsystem design.

```
requirements (pack + requirements.md + decisions)  →  specifications  →  engineering decisions  →  code
what and why, user-story level                         airtight: what      how it is built
                                                        exactly to build
```

## Precedence

Where two documents disagree:

1. **Within the requirements, the later word wins**: an accepted decision record over
   `requirements.md`, and `requirements.md` over the frozen pack. A requirement that
   departs from the pack says so and cites the decision behind it.
2. **Requirements win over specifications.** A specification that contradicts a
   requirement is wrong, unless a decision record has changed the requirement.
3. **Approved specifications win on what may be built next**, within the requirements.
4. **[`GOVERNANCE.md`](../GOVERNANCE.md)** and **[`CONTRIBUTING.md`](../CONTRIBUTING.md)**
   win on process.
5. **Engineering decisions** (and `build-spec.md`, once it exists) win on how, within all
   of the above.
6. **[`AGENTS.md`](../AGENTS.md)** is a digest for agents. It must not contradict any of
   the above; where it seems to, it is stale.

A doc may describe a technical rule the requirements never mention (offline sync
mechanics, migration discipline). That is not a gap: requirements say *what*, this
repository decides *how*.

## The index

| Doc | Category | Doc status | Requirement IDs |
| --- | --- | --- | --- |
| `README.md` _(this file)_ | Operational | Active | N/A — index and conventions |
| [`requirements/`](requirements/README.md) | Product | Active | **Authoritative** — mints every `PREFIX-NNN` ID |
| [`requirements/scope/`](requirements/scope/README.md) | Product | **Frozen** (v1.0) | Part of the requirements; cited by file and section |
| [`requirements/decisions-record.md`](requirements/decisions-record.md) | Planning | Active | Product decisions and open questions |
| [`specifications/`](specifications/README.md) | Engineering Spec | Active | Each specification cites what it implements |
| [`engineering-decisions/`](engineering-decisions/README.md) | Planning | Active | Engineering decisions (HOW) |
| [`design/`](design/README.md) | Product | Draft | Partial — design system tokens and links; cites what it touches |
| [`compliance-and-incident-response.md`](compliance-and-incident-response.md) | Security | Draft | Partial — `PRIV-*`, `ACCESS-*`, `AUDIT-*` |
| [`triage.md`](triage.md) | Operational | Active | N/A — operational |

Categories: **Product** (what the app does) · **Architecture** (how it fits
together) · **Engineering Spec** (exactly what to build) · **Security** (access,
privacy, threat model, compliance) · **Operational** (runbooks, process) ·
**Planning** (rationale, sequencing).

## Normative keywords (RFC 2119 / RFC 8174)

> The key words **MUST**, **MUST NOT**, **REQUIRED**, **SHALL**, **SHALL NOT**,
> **SHOULD**, **SHOULD NOT**, **RECOMMENDED**, **NOT RECOMMENDED**, **MAY**, and
> **OPTIONAL** in this document are to be interpreted as described in
> [RFC 2119](https://www.rfc-editor.org/rfc/rfc2119) and
> [RFC 8174](https://www.rfc-editor.org/rfc/rfc8174) when, and only when, they
> appear in all capitals, as shown here.

Whether this applies to a doc is whatever that doc's header says under
**Normative language**. Lowercase "must" and "should" are ordinary English
everywhere.

## Status symbols

| Symbol | Meaning |
| --- | --- |
| ✅ | **Built**: working, with tests |
| 🚧 | **Partial**: some of it works; the rest is named nearby |
| ❌ | **Not built**: no code yet |
| ⚠️ | **Blocked**: cannot be built yet, and the blocker is not code (usually an open question) |

Don't reuse these four for a plain yes/no in a table.

## The metadata header

Every doc in this folder carries this table directly under its H1, **except** the files
in `requirements/`, which use the formats in
[`requirements/AGENTS.md`](requirements/AGENTS.md) (and the frozen pack, which is never
edited):

```markdown
| Field                  | Value                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------- |
| **Category**           | Product \| Architecture \| Engineering Spec \| Security \| Operational \| Planning |
| **Doc status**         | Active \| Historical \| Draft                                                      |
| **Normative language** | RFC 2119 / RFC 8174 applies \| Descriptive only                                    |
| **Requirement IDs**    | Exhaustive \| Partial \| N/A — with a short qualifier                              |
| **Owner / Updated**    | _name or "Repo maintainers", date_                                                 |
```

- **Doc status**: `Active` (maintained), `Historical` (kept for the record; say why if it
  isn't obvious) or `Draft` (not yet reviewed).
- **Requirement IDs**: `Exhaustive` (every relevant requirement is cited), `Partial` (some
  are; say which prefixes) or `N/A` (no relationship; say why in a clause). An honest
  `N/A` is worth more than a citation you can't back up.

## Citing requirements

- **By ID**, where one exists: `MONEY-004`. IDs live only in `requirements.md`.
- **By pack section**, where the pack has not been restated yet:
  `requirements/scope/02-data-model.md` §Pricing rules. This is a valid citation: the pack
  is part of the requirements.
- **By decision record**: `decision 006`.

Inline, a bold-labelled line grouped by status symbol:

```markdown
**Requirement IDs:** ✅ MONEY-001, MONEY-002 · 🚧 MONEY-003 · ⚠️ MONEY-004 _(blocked on an open question)_
```

A range MUST NOT cover an ID with a different status from the rest of it. Enumerate
instead.

## Requirement IDs

Every requirement in `requirements.md` carries a stable `PREFIX-NNN` ID, one prefix per
section. IDs are **append-only**: never renumbered, never reused. A requirement that no
longer applies is struck through in place, with the date and a pointer to the change
record, never deleted.

### Restating the pack, milestone by milestone

Before the specification for a milestone is written, the parts of the pack it depends on
are restated in `requirements.md` as numbered requirements: faithfully, in the pack's
own terms, keeping its **Proposed** markers and open questions. Every **Proposed** item
is taken to the product owners for feedback, and the answer is recorded as a decision
record. Nothing is restated that the pack does not say.

### When requirements change

1. A product owner decides something (in a meeting, a message or a review of a decision
   record). An engineer records it: a decision record, and meeting minutes if it came from
   a meeting.
2. The engineer updates `requirements.md` in a pull request, citing that record, and logs
   it in [`requirements-change-record.md`](requirements/requirements-change-record.md),
   naming the IDs touched.
3. Find every citation: `grep -rn "<ID>" docs/`, and also grep the prefix (`MONEY-`).
4. A **removed** ID is struck through where it is cited, with
   `(Removed — see change record <date>)`.
5. A **changed** ID: re-read each citing doc's claim and update it if the meaning changed.
   This is judgement, not a mechanical sync.
6. A **new** ID: check whether a specification already covers it. If not, it needs one
   before it is built.

`scripts/check-docs.py` (run in CI) checks that links resolve, IDs are unique and
gapless, the index matches `requirements.md`, and every cited ID exists.

## Contributing to these docs

- New or substantially edited docs carry the metadata header (where it applies) and go in
  the index above.
- Claims cite their source: a requirement ID, a pack section, or a decision record.
- Docs are reviewed like code ([`CONTRIBUTING.md`](../CONTRIBUTING.md) §Review).
