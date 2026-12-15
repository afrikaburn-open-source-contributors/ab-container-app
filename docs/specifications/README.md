# Specifications

| Field                  | Value                                                        |
| ---------------------- | ------------------------------------------------------------ |
| **Category**           | Engineering Spec                                             |
| **Doc status**         | Active                                                       |
| **Normative language** | RFC 2119 / RFC 8174 applies to approved specifications       |
| **Requirement IDs**    | N/A — index; each specification cites what it satisfies      |
| **Owner / Updated**    | Repo maintainers, 2026-12-13                                 |

A specification is the engineers' **airtight** account of exactly what to build to satisfy
the requirements. The requirements ([`../requirements/`](../requirements/README.md): the
frozen scope pack, `requirements.md` and the decision records) say what and why, at
user-story level. A specification closes every gap they leave: each state and transition,
each permission, each validation and error, each edge case. **No new behaviour ships
without an approved specification.** (The clickable demo in `prototype/` is exempt: see
[ENG-003](../engineering-decisions/eng-003-accepted-a-clickable-demo-on-github-pages.md).)

The scope pack already contains flows, a data model and status rules. They are
requirements, not a specification: they show intent and leave edge cases open. A
specification builds on them, cites them, and makes every remaining choice explicit.

## Before writing one

1. **Restate the requirements it needs.** If the pack sections this work depends on are not
   yet in `requirements.md`, restate them first, faithfully, keeping the pack's **Proposed**
   markers and open questions ([`../README.md`](../README.md) §Restating the pack).
2. **Take the open items to the product owners.** Each Proposed item and each open question
   the work depends on goes to the product owners for feedback, and the answer is recorded
   as a decision record.

A specification is not approved while it depends on an open question that would change it.
Either the question is decided first, or the specification says how the build stays safe
whichever way it is decided (the pack already does this: each open question is kept to one
setting or one screen).

## Roles

| Role | Responsibility |
| --- | --- |
| **Engineers** | Write the specification from the requirements; record every interpretation |
| **Product owners** | Give feedback on anything a user would notice, outside the repository; an engineer records it |
| **Maintainers** | Approve the specification once it satisfies the requirements and every product-owner question it raised is answered and recorded |

## Lifecycle

| Status | Meaning |
| --- | --- |
| `draft` | Being written |
| `in review` | Open for objections; product-owner questions taken to them |
| `approved` | Ready to build. Feature pull requests link this file |
| `implemented` | Delivered. Kept for history and for checking drift |

## Suggested first specifications

The pack proposes this build order. One specification per milestone is a sensible starting
granularity; split a milestone if its specification gets long.

| Milestone | What | Why this order (from the pack) |
| --- | --- | --- |
| M1 Foundations | Accounts and roles, camps, container registry, Base44 import, re-registration and claim flow | Re-registration emails must go out well before requests open |
| M2 Setup and requests | Coordinator setup, confirm-for-the-year, request wizard, payment recording | The request window is the first deadline camps feel |
| M3 Assignment | Auto-assign, assignment board, confirm and notify, slot responses, change requests | Runs right after the request deadline |
| M4 Operations (online) | Staging runs, build-week board, manifests, issues, coordinator overrides | Gives a working build week even if offline slips |
| M5 On-site (offline) | Driver app, collection person view, offline queue and sync | The hardest part. The pack asks for a one-week spike early, alongside M1 (record it under `ENG-001`) |
| M6 Post-event | Collection runs, year close-out, reports | Needed after the event, so it can land last |

Source: [`../requirements/scope/README.md`](../requirements/scope/README.md) §Suggested build order.

## File naming and template

`NN-short-title.md`, numbered in the order they are written: `01-foundations.md`.

```markdown
# NN — Title

| Field                  | Value |
| ---------------------- | ----- |
| **Category**           | Engineering Spec |
| **Doc status**         | Draft |
| **Normative language** | RFC 2119 / RFC 8174 applies |
| **Requirement IDs**    | Exhaustive — every requirement this spec satisfies is listed below |
| **Owner / Updated**    | <name>, <date> |

**Status:** draft | in review | approved | implemented
**Approved by:** <maintainer>, <date>

## Satisfies
**Requirement IDs:** …
**Pack sections:** docs/requirements/scope/<file> §<section> (only where not yet restated)
**Decision records:** …

## Depends on
Specifications that must be implemented first. Open questions this spec is blocked by.

## Behaviour
Exactly what each user can do and what the app does in return: states and transitions,
validation, errors, permissions (checked on the server), notifications, offline behaviour.
Every edge case the requirements leave open is closed here.

## Interpretation
Every place the requirements were silent or ambiguous, and how this spec reads them. Each
one a user would notice names the decision record that records the product owners'
feedback.

## Out of scope
What this spec deliberately does not cover.

## Acceptance
How we will know it works: the checks and tests, including negative access cases.
```

## Index

| Spec | Status | Satisfies (primary) | Depends on |
| --- | --- | --- | --- |
| _None yet_ | | | |
