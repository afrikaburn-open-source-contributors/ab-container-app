# Contributing

Thanks for being here. This repository is for the AfrikaBurn Container App, the app that runs AfrikaBurn's theme camp container transport: a container registry kept from year to year, yearly transport requests, slot assignment, build-week delivery with offline tools on site, and post-event collection. It is
volunteer-built and open source.

**It is at the requirements stage. There is no app code yet.** (The clickable demo in
[`prototype/`](prototype/README.md) is a throwaway for product owners, not the app.) The most useful work right now
is reading the requirements and pointing at what is missing, ambiguous or contradictory.
Writing a specification, or answering one of the developer questions in the scope pack, is
the next most useful.

This project follows a [`CODE_OF_CONDUCT.md`](CODE_OF_CONDUCT.md). See
[`GOVERNANCE.md`](GOVERNANCE.md) for how decisions get made and
[`MAINTAINERS.md`](MAINTAINERS.md) for who reviews and merges.

**Never put real personal data in this repository**: not in an issue, a pull request, a
fixture or an example. That includes names, email addresses and phone numbers of real camp
members. This repository is public. [`SECURITY.md`](SECURITY.md) says more, and it is the
one rule with no exceptions.

## Requirements first, then specifications

```
docs/requirements/   what the app must do and why: the frozen scope pack, requirements.md,
      ↓              decision records. User-story level.     ← product owners decide
docs/specifications/ exactly what to build to satisfy them: every state, rule and edge
      ↓              case. Airtight.                          ← engineers write
docs/engineering-decisions/ + code   how it is built          ← maintainers
```

A specification cites the requirements it satisfies: a requirement ID, a section of the
scope pack, or a decision record. A pull request that adds behaviour links an approved
specification. Nothing gets built that cannot be traced back to a requirement.
[`docs/README.md`](docs/README.md) has the full rules.

The product owners don't work in this repository. Engineers take questions to them and
record their decisions as decision records ([`GOVERNANCE.md`](GOVERNANCE.md)).

## Where things live

```
docs/README.md              start here: the docs index and its conventions
docs/requirements/          requirements.md, decision records, change record, minutes
docs/requirements/scope/    the v1.0 scope pack (frozen; part of the requirements)
docs/specifications/        specifications (airtight; one per piece of work)
docs/engineering-decisions/ how we build it: stack, hosting, subsystem design
docs/compliance-and-incident-response.md   POPIA and incident runbooks
docs/triage.md              how issues are labelled
scripts/                    check-commit-title.sh, check-docs.py, and their tests
AGENTS.md                   the operating guide for AI agents (humans welcome too)
```

## The house rule

**Nothing in this product may claim something that isn't true.**

It sounds abstract and is very concrete in review. A disabled button says why it is
disabled. A screen never shows a placeholder that reads like real data. A "saved" message
appears only after something was actually saved. And because nothing on site is real-time, a delivery status that is only as fresh as the driver's last pass through the gate says "as of [time]", never "now".

## Working on an issue

Say so on the issue before you start, so two people don't build the same thing. Small pull
requests get reviewed quickly; large ones sit. If a change is getting big, open it early as
a draft and ask.

Read the labels first. The taxonomy is in [`docs/triage.md`](docs/triage.md); two of them
change how you should read an issue:

- **`needs-triage`**: nobody has reviewed it yet. The `type:` may be wrong and there is no
  agreed priority.
- **`needs-decision`**: it waits on a product-owner decision. Don't build around a guess;
  an engineer takes it to the product owners and records the answer first.

If an issue contains personal information that should not be public, **say so privately**
([`SECURITY.md`](SECURITY.md)) rather than commenting on it. Editing it out is not enough:
GitHub keeps the edit history.

## Commit and pull-request titles

[Conventional Commits](https://www.conventionalcommits.org/):

```
type(scope): imperative subject
```

- **lowercase**, **imperative** ("add", not "adds" or "added"), **no full stop**
- **72 characters or fewer**: GitHub truncates the rest in list views
- the scope is optional for repo-wide changes; `!` before the colon marks a breaking change

### Types

| type       | for                                                          |
| ---------- | ------------------------------------------------------------ |
| `feat`     | a capability that did not exist                              |
| `fix`      | behaviour that was wrong                                     |
| `perf`     | same behaviour, measurably faster                            |
| `refactor` | same behaviour, different shape                              |
| `test`     | tests only, including making a test actually test something  |
| `docs`     | documentation and comments only                              |
| `build`    | build, bundling, dependencies                                |
| `ci`       | GitHub Actions and CI scripts                                |
| `chore`    | repo plumbing that is none of the above                      |
| `revert`   | reverting a previous commit                                  |

### Scopes

| scope          | for                                                                   |
| -------------- | --------------------------------------------------------------------- |
| `requirements` | `docs/requirements/`: requirements, decision records, minutes         |
| `specs`        | `docs/specifications/`                                                |
| `eng`          | `docs/engineering-decisions/`                                         |
| `repo`         | root files, `.github/`, scripts, other docs                           |
| `prototype`    | `prototype/`: the clickable demo for product owners, not the app      |

Several: comma-separate, most-affected first (`docs(requirements,specs): …`). When code
arrives, its workspaces become scopes too, added in the same pull request that creates
them.

### Enforcement

[`scripts/check-commit-title.sh`](scripts/check-commit-title.sh) holds the rules. It has no
dependencies, on purpose: the checks for docs and commits install nothing. Only the demo
in `prototype/` has packages.

| where | what | |
| --- | --- | --- |
| `.githooks/commit-msg` | your commit message, as you write it | turn on with `git config core.hooksPath .githooks` |
| `.github/workflows/checks.yml` | the pull-request title, with `--pr-title` | runs on every pull request |

Pull requests are squash-merged, and the pull-request title becomes the commit on `main`.
So CI checks the title strictly: none of the exemptions the hook allows for git-generated
messages (`Merge …`, `fixup! …`) apply to it. Branch protection is off for now
([`GOVERNANCE.md`](GOVERNANCE.md)), so a red check warns rather than blocks: don't merge red.

## Pull request descriptions

`.github/pull_request_template.md` is a **router**: GitHub has no template chooser, so the
default body links to a typed template under `.github/PULL_REQUEST_TEMPLATE/` (`feature`,
`fix`, `security`, `docs`, `chore`). Click the matching type on the compare page, or from
the CLI:

```
gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<type>.md
```

- **Summary** is written by a human: why we are doing this. It is the only section a human
  must write.
- **Everything after Summary** may be filled by an agent, following the typed template.
  **What Changed** is three sentences and 500 characters at most.
- **Requirements**: cite requirement IDs, pack sections or decision records.
  **Implements**, **Modifies** and **Exempt** are mutually exclusive.
- **New behaviour** uses the **feature** template and links an **approved** specification.
- **A change of product intent** cites the decision record that records the product
  owners' decision.
- Under **Risk Matrix**, delete a line that does not apply; never write "n/a". "None."
  under a section means you checked; an empty section does not.

## Before you push

```
python3 scripts/check-docs.py        # links, requirement IDs, the index
scripts/check-docs.test.sh           # if you changed check-docs.py
scripts/check-commit-title.test.sh   # if you changed check-commit-title.sh
```

When code arrives, its gate command is added to [`AGENTS.md`](AGENTS.md) §Commands by the
same pull request that introduces it, and runs in CI.

## Review

Every change goes through a pull request, even while branch protection is off. Ownership is
flat: any maintainer may review any path.

A pull request that changes **product intent** (requirements, a decision record, behaviour
in a specification that a user would notice) must cite the decision record that records the
product owners' decision. The product owners don't review on GitHub.

Expect questions about _why_, not just _what_. Reasoning written down is how a volunteer
project survives people leaving.

## Licensing of contributions

No licence has been chosen yet (open question L1 in
[`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md)).
