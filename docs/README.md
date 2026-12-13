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

## Direction of information travel

```
sources  →  requirements + decision records  →  specifications  →  engineering decisions  →  code
(frozen)    (what and why)                      (how one piece      (how it is built)
                                                 will work)
```

- **[`sources/`](sources/README.md)** holds the primary sources this app was scoped
  from, verbatim. They are **evidence, not authority**: never edited, and where they
  disagree with Requirements, Requirements are right.
- **[`requirements/`](requirements/README.md)** is the sole source of truth for what
  the app must do. It changes only when the product owners decide something, and
  every change is logged.
- **[`specifications/`](specifications/README.md)** describe how one piece of the
  app will work, written from Requirements and approved before it is built. **No new
  behaviour ships without an approved Specification.**
- **[`engineering-decisions/`](engineering-decisions/README.md)** record how the app
  is built: stack, hosting, subsystem design.

## Precedence

Where two documents disagree:

1. **Requirements** and **accepted decision records** win on what the app must do.
2. **Approved specifications** win on what may be built next, within Requirements.
3. **[`GOVERNANCE.md`](../GOVERNANCE.md)** and **[`CONTRIBUTING.md`](../CONTRIBUTING.md)**
   win on process.
4. **Engineering decisions** (and `build-spec.md`, once it exists) win on how,
   within all of the above.
5. **[`AGENTS.md`](../AGENTS.md)** is a digest for agents. It must not contradict any of
   the above; where it seems to, it is stale.

A doc may describe a technical rule Requirements never mention (migration
discipline, offline sync mechanics). That is not a gap: Requirements say *what*,
this repository decides *how*. What no doc may do is contradict Requirements and win.

## The index

| Doc | Category | Doc status | Requirement IDs |
| --- | --- | --- | --- |
| `README.md` _(this file)_ | Operational | Active | N/A — index and conventions |
| [`sources/`](sources/README.md) | Planning | **Historical** (frozen) | N/A — primary sources, cited by Requirements |
| [`requirements/`](requirements/README.md) | Product | Active | **Authoritative** — mints every `PREFIX-NNN` ID |
| [`requirements/decisions-record.md`](requirements/decisions-record.md) | Planning | Active | Product decisions (WHAT / WHY) and open questions |
| [`specifications/`](specifications/README.md) | Product | Active | Each spec cites the IDs it implements |
| [`engineering-decisions/`](engineering-decisions/README.md) | Planning | Active | Engineering decisions (HOW) |
| [`compliance-and-incident-response.md`](compliance-and-incident-response.md) | Security | Draft | Partial — `PRIV-*`, `SEC-*` |
| [`triage.md`](triage.md) | Operational | Active | N/A — operational |

Categories: **Product** (what the app does) · **Architecture** (how it fits
together) · **Engineering Spec** (one subsystem's design) · **Security** (access,
privacy, threat model, compliance) · **Operational** (runbooks, process) ·
**Planning** (rationale, sequencing, sources).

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

Every doc in this folder, except the files under `sources/`, carries this table
directly under its H1:

```markdown
| Field                  | Value                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------- |
| **Category**           | Product \| Architecture \| Engineering Spec \| Security \| Operational \| Planning |
| **Doc status**         | Active \| Historical \| Draft                                                      |
| **Normative language** | RFC 2119 / RFC 8174 applies \| Descriptive only                                    |
| **Requirement IDs**    | Exhaustive \| Partial \| N/A — with a short qualifier                              |
| **Owner / Updated**    | _name or "Repo maintainers", date_                                                 |
```

- **Doc status**: `Active` (maintained), `Historical` (kept for the record; say why
  if it isn't obvious) or `Draft` (not yet reviewed).
- **Requirement IDs**: `Exhaustive` (every relevant ID is cited), `Partial` (some
  are; say which prefixes) or `N/A` (no relationship; say why in a clause). An
  honest `N/A` is worth more than a citation you can't back up.

Decision records and the change record use the formats in
[`requirements/AGENTS.md`](requirements/AGENTS.md) instead.

## Requirement IDs

### What they look like

Every requirement in [`requirements/requirements.md`](requirements/requirements.md)
carries a stable `PREFIX-NNN` ID, one prefix per section (`MONEY-004`). IDs are
**append-only**: never renumbered, never reused. A requirement that no longer applies
is struck through in place, with the date and a pointer to the change record, never
deleted. Only `requirements.md` mints IDs; everything else cites them.

### Citing them

Inline, as a bold-labelled line grouped by status symbol:

```markdown
**Requirement IDs:** ✅ MONEY-001, MONEY-002 · 🚧 MONEY-003 · ⚠️ MONEY-004 _(blocked on an open question)_
```

A range MUST NOT cover an ID with a different status from the rest of it. Enumerate
instead.

### When Requirements change

1. The change is made to `requirements.md` in a pull request, approved by a product
   owner.
2. It is logged in
   [`requirements/requirements-change-record.md`](requirements/requirements-change-record.md),
   naming the IDs touched.
3. Find every citation: `grep -rn "<ID>" docs/`, and also grep the prefix (`MONEY-`)
   for docs that cite a range.
4. A **removed** ID is struck through where it is cited, with
   `(Removed — see change record <date>)`, so an old reference resolves to an
   explanation rather than a silent gap.
5. A **changed** ID: re-read each citing doc's claim and update it if the meaning
   changed. This is judgement, not a mechanical sync.
6. A **new** ID: check whether a specification already covers it. If not, it is a
   gap: it needs a specification before it is built.
7. The pull request says which IDs changed and which docs were updated because of it.

## Contributing to these docs

- New or substantially edited docs carry the metadata header and go in the index
  above.
- Claims cite their source: a requirement ID, a decision record, or a file and
  section in `sources/`.
- Docs are reviewed like code ([`CONTRIBUTING.md`](../CONTRIBUTING.md) §Review).
