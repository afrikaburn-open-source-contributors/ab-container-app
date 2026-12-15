# Governance

How this project makes decisions, who holds what authority, and how that changes.
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) governs behaviour;
[`CONTRIBUTING.md`](CONTRIBUTING.md) governs the day-to-day process of making a change;
this file governs the process itself.

## What this project is

The AfrikaBurn Container App is a volunteer-built, open-source project. It is
**self-governing**: its requirements, decisions and engineering rules live in this
repository and nowhere else.

It is not official AfrikaBurn tooling unless and until AfrikaBurn says so.

### Relationship to other repositories

This repository was seeded on 2026-12-13 with the documentation structure and working
practices of
[`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app)
(the AfrikaBurn Contributors App). Nothing there binds this repository, and the two are
expected to drift apart.

Decision records in other repositories describe how *those* projects see this one. They
are context, not authority. When this app integrates with another system, the
integration is decided and recorded here, from this app's side.

## Who decides what

| Decision | What it covers | Who decides | Where it is recorded |
| --- | --- | --- | --- |
| **Product** | What the app must do, for whom, and why | **The product owners** | [`docs/requirements/`](docs/requirements/README.md): decision records and `requirements.md`, written by the engineers |
| **Specification** | Exactly what to build to satisfy the requirements | **The engineers**; product owners give feedback on anything a user would notice | [`docs/specifications/`](docs/specifications/README.md) |
| **Engineering** | Stack, hosting, subsystem design, delivery tactics | **The maintainers** | [`docs/engineering-decisions/`](docs/engineering-decisions/README.md) |
| **Process** | How the repository and its records are kept | **The maintainers** | This file, [`CONTRIBUTING.md`](CONTRIBUTING.md), and decision records for the requirements corpus |

**Nothing in this repository may assert a product position that contradicts the
requirements or an accepted decision record.** No new behaviour ships without an approved
specification.

### The product owners don't work in the repository

The product owners decide; the engineers do the work in the repository. Decisions reach
the engineers in meetings, messages, or reviews of proposed decision records, and an
engineer writes each one down as a decision record that says **who decided** and **how the
decision reached us** (and adds meeting minutes when it came from a meeting). That record
is the evidence a pull request cites; nobody needs the product owners to act on GitHub.

### Interpreting requirements

Requirements are written at user-story level, and will be silent or ambiguous about many
details. The engineers interpret them, and every interpretation is written down in the
specification under **Interpretation**, citing the requirement it reads. An interpretation
that changes what a user experiences is taken to the product owners for feedback before
the code that depends on it is merged, and their answer is recorded.

### Proposed decisions and open questions

Proposed decision records, and the open questions in
[`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md), are taken
to the product owners for feedback. Some questions can only be answered by someone outside
the project (a supplier, an AfrikaBurn department); where the scope pack names who, the
table says so. The product owners make the decision; an engineer records it.

## The neutrality rule

This app serves every camp the same way. Camp names may appear in examples, but **no
feature, default or product decision may exist for the sole benefit of one camp.** A camp
that is a convenient test case is fine; a camp getting a feature because someone on the
project runs it is not, and is flagged in review.

## Roles

- **Product owners**: listed in [`MAINTAINERS.md`](MAINTAINERS.md). Decide product
  questions and give feedback on proposed decisions and on interpretations. They don't
  need repository access.
- **Maintainers**: listed in [`MAINTAINERS.md`](MAINTAINERS.md). Review and merge pull
  requests, triage issues, decide engineering and process questions, and hold the
  infrastructure accounts. Added or removed by consensus among existing maintainers.
  Ownership is flat: any maintainer may review any path.
- **Engineers**: maintainers and contributors who write specifications and code, and who
  record the product owners' decisions.
- **Contributors**: anyone opening an issue or a pull request. No approval needed.
- **Stakeholders**: the people and organisations the app serves or depends on. They answer
  open questions and review what affects them, outside the repository.

## Branch protection

**Off, by maintainer decision on 2026-12-13.** It is too early: there is one maintainer
and no app code. Every change still goes through a pull request
([`CONTRIBUTING.md`](CONTRIBUTING.md) §Review), and CI still runs on every pull request; it
just doesn't block a merge.

When it is turned on, the intended rules for `main` are: require a pull request; require
the CI checks to pass; block force-pushes and deletion; and, once there is a second
maintainer, require an approving review (with stale approvals dismissed) and apply the
rules to administrators.

## Infrastructure and secret custody

Only the clickable demo is deployed, to GitHub Pages from this repository; it holds no
secrets and no real data. When the app is deployed (hosting,
database, email provider, domains, API keys), **at least two maintainers must be able to
recover each item**, and who holds what is recorded in [`MAINTAINERS.md`](MAINTAINERS.md),
never in code comments or chat.

## Licensing

No licence has been chosen yet (open question L1 in
[`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md)). Until one
is, the repository is public but not licensed for reuse.

## Changing this document

`GOVERNANCE.md` changes by pull request like everything else. Material changes (roles,
branch protection, licensing) are called out in the pull request description, and a change
to the product owners' authority is discussed with them first.
