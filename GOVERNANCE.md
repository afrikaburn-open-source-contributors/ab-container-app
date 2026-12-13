# Governance

How this project makes decisions, who holds what authority, and how that changes.
[`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md) governs behaviour;
[`CONTRIBUTING.md`](CONTRIBUTING.md) governs the day-to-day process of making a
change; this file governs the process itself.

## What this project is

The AfrikaBurn Container App is a volunteer-built, open-source project. It is
**self-governing**: its requirements, decisions and engineering rules live in this
repository and nowhere else.

It is not official AfrikaBurn tooling unless and until AfrikaBurn says so.

### Relationship to other repositories

This repository was seeded on 2026-12-13 with the documentation structure and
working practices of
[`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app)
(the AfrikaBurn Contributors App). Nothing there binds this repository, and the
two are expected to drift apart.

Decision records in other repositories describe how *those* projects see this
one. They are context, not authority. When this app integrates with another
system, the integration is decided and recorded here, from this app's side.

## Three kinds of decision

| Decision | What it covers | Where it is recorded | Who decides |
| --- | --- | --- | --- |
| **Product (WHAT / WHY)** | What the app must do, for whom, and why | [`docs/requirements/`](docs/requirements/README.md): `requirements.md` and decision records | **The product owners** |
| **Specification** | How one piece of the app will work, before it is built | [`docs/specifications/`](docs/specifications/README.md) | Drafted by a maintainer from the requirements; approved by a product owner |
| **Engineering (HOW)** | Stack, hosting, subsystem design, delivery tactics | [`docs/engineering-decisions/`](docs/engineering-decisions/README.md) | The maintainers |

**Nothing in this repository may assert a product position that contradicts an
accepted requirement or decision record.** No new behaviour ships without an
approved specification.

### Interpreting requirements

Requirements are written by people, and some will be ambiguous. The maintainer
building the app interprets them. An interpretation is written down, never left
implicit:

- in the specification, under **Interpretation**, citing the requirement it reads;
- and, if it changes what the app does for a user, as a `needs-decision` issue
  for the product owners, before the code that depends on it is merged.

### Open questions and who answers them

Many questions can only be answered by someone outside the project: a supplier,
an AfrikaBurn department, a site lead. They are listed with their owners in
[`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md).
The person named answers the question; **the product owners record the decision**.

## The neutrality rule

This app serves every camp the same way. Camp names may appear as realistic
fixtures and demo cast, but **no feature, default or product decision may exist
for the sole benefit of one camp.** A camp that is a convenient test case is fine;
a camp getting a feature because someone on the project runs it is not, and is
flagged in review.

## Roles

- **Contributors**: anyone opening an issue or a pull request. No approval needed.
- **Maintainers**: listed in [`MAINTAINERS.md`](MAINTAINERS.md). Review and merge
  pull requests, triage issues, write specifications, and hold the infrastructure
  accounts. Added or removed by consensus among existing maintainers. Ownership is
  flat: any maintainer may review any path.
- **Product owners**: listed in [`MAINTAINERS.md`](MAINTAINERS.md). Decide product
  questions, accept or reject decision records, and approve specifications.
- **Stakeholders**: the people and organisations the app serves or depends on.
  They answer open questions and review what affects them. They do not need
  repository access.

## Branch protection

**Off, by maintainer decision on 2026-12-13**, while there is a single maintainer:
a required approving review would mean no pull request could ever merge.

Every change still goes through a pull request ([`CONTRIBUTING.md`](CONTRIBUTING.md)
§Review). When a second maintainer joins, turn on, for `main`:

- require a pull request, with at least one approving review;
- dismiss stale approvals, and require approval of the most recent push;
- apply the rules to administrators;
- block force-pushes and deletion;
- once CI exists, require its aggregate status check.

## Infrastructure and secret custody

Nothing is deployed yet, so there is nothing to hold. When something is (hosting,
database, email provider, domains, API keys), **at least two maintainers must be
able to recover each item**, and who holds what is recorded in
[`MAINTAINERS.md`](MAINTAINERS.md), never in code comments or chat.

## Licensing

No licence has been chosen. It is a product decision (open question L1 in
[`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md)).
Until one is chosen, the repository is public but not licensed for reuse.

## Changing this document

`GOVERNANCE.md` changes by pull request like everything else. Material changes
(roles, branch protection, licensing) are called out in the pull request
description and need a product owner's approval as well as a maintainer's.
