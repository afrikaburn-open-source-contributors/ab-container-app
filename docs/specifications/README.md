# Specifications

| Field                  | Value                                                        |
| ---------------------- | ------------------------------------------------------------ |
| **Category**           | Product                                                      |
| **Doc status**         | Active                                                       |
| **Normative language** | RFC 2119 / RFC 8174 applies to approved specifications       |
| **Requirement IDs**    | N/A — index; each specification cites the IDs it implements  |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                 |

A specification describes how one piece of the app will work, in enough detail to
build and review it. It is written **from**
[`../requirements/`](../requirements/README.md), and approved **before** the code is
written. **No new behaviour ships without an approved specification.**

The frozen scope pack in [`../sources/scope/`](../sources/scope/README.md) already has
flows, a data model and status rules. A specification does not copy it. It takes the
part being built, settles the decisions it depends on, and says exactly what will be
built, citing the pack where it reuses it.

## Roles

| Role | Responsibility |
| --- | --- |
| **Maintainer** | Drafts the specification from Requirements; records every interpretation |
| **Product owner** | Approves it, or sends it back. Required for anything a user would notice |
| **Engineers** | Review it for buildability before it is approved |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being written; not ready for review |
| `in review` | Open for objections from engineers and product owners |
| `approved` | Ready to build. Feature pull requests link this file |
| `implemented` | Delivered. Kept for history and for checking drift |

A specification is not approved while it depends on an open question that would
change it. Either the question is decided first, or the specification says how the
build stays safe whichever way it is decided (the pack does this already: each open
question is kept to one setting or one screen).

## Suggested first specifications

The pack proposes this build order. One specification per milestone is a sensible
starting granularity; split a milestone if its specification gets long.

| Milestone | What | Why this order (from the pack) |
| --- | --- | --- |
| M1 Foundations | Accounts and roles, camps, container registry, Base44 import, re-registration and claim flow | Re-registration emails must go out well before requests open |
| M2 Setup and requests | Coordinator setup, confirm-for-the-year, request wizard, payment recording | The request window is the first deadline camps feel |
| M3 Assignment | Auto-assign, assignment board, confirm and notify, slot responses, change requests | Runs right after the request deadline |
| M4 Operations (online) | Staging runs, build-week board, manifests, issues, coordinator overrides | Gives a working build week even if offline slips |
| M5 On-site (offline) | Driver app, collection person view, offline queue and sync | The hardest part. The pack asks for a one-week spike early, alongside M1 (record it under `ENG-001`) |
| M6 Post-event | Collection runs, year close-out, reports | Needed after the event, so it can land last |

Source: [`../sources/scope/README.md`](../sources/scope/README.md) §Suggested build order.

## File naming and template

`NN-short-title.md`, numbered in the order they are written: `01-foundations.md`.

```markdown
# NN — Title

| Field                  | Value |
| ---------------------- | ----- |
| **Category**           | Product |
| **Doc status**         | Draft |
| **Normative language** | RFC 2119 / RFC 8174 applies |
| **Requirement IDs**    | Exhaustive — every ID this spec implements is listed below |
| **Owner / Updated**    | <name>, <date> |

**Status:** draft | in review | approved | implemented
**Approved by:** <product owner>, <date>

## Implements
**Requirement IDs:** …
**Decision records:** …
**Source:** docs/sources/scope/<file> §<section>

## Depends on
Specifications that must be implemented first. Open questions this spec is blocked by.

## Behaviour
What each user can do, and what the app does in return. Status rules, validation,
permissions (server-side), notifications.

## Interpretation
Every place the requirements were ambiguous and how this spec reads them. Anything a
user would notice is also raised as a `needs-decision` issue.

## Out of scope
What this spec deliberately does not cover.

## Acceptance
How we will know it works: the checks and tests, including negative access cases.
```

## Index

| Spec | Status | Requirements (primary) | Depends on |
| --- | --- | --- | --- |
| _None yet_ | | | |
