# AGENTS.md

Operating guide for AI agents working in this repository. Humans are welcome to read
it too. It is a **digest**: the rules an agent needs on hand, distilled from the
sources of truth below. It never overrides them.

- **What the app must do:** [`docs/requirements/`](docs/requirements/README.md)
  (requirements and decision records). Requirements win over everything here.
- **What may be built next:** approved specifications in
  [`docs/specifications/`](docs/specifications/README.md). No new behaviour without one.
- **How decisions get made:** [`GOVERNANCE.md`](GOVERNANCE.md). **How to make a
  change:** [`CONTRIBUTING.md`](CONTRIBUTING.md).
- **How it is built:** [`docs/engineering-decisions/`](docs/engineering-decisions/README.md).
- **The docs rulebook:** [`docs/README.md`](docs/README.md).

## Read this first

1. **There is no code and no deployment yet.** This repository holds the
   requirements, the decisions and the frozen scope pack. Most work right now is
   documentation: specifications, decision records, engineering decisions.
2. **Real personal data never enters this repository.** The 2026 Base44 export (names, email addresses and phone numbers of 2026's camp contacts) is held privately by Fin and the developer, and is deleted once the migration is closed ([decision 008](docs/requirements/decisions-record/decision-008-accepted-migrate-from-base44-and-camps-claim-their-containers.md)). It is never committed, not even in part. Its structure is already documented without the data in [`base44-schema.md`](docs/sources/scope/migration/base44-schema.md).
   Fixtures, examples, screenshots and test data are always fictional (§Cast).
3. **The repository is public.** Anything committed is published, and stays in the
   history even after it is deleted.
4. **Branch, open a pull request, never commit to `main`.** Branch protection is
   off for now ([`GOVERNANCE.md`](GOVERNANCE.md) §Branch protection); the rule is not.
5. **You do not make product decisions.** The product owners do. If a requirement
   is ambiguous, write down your interpretation in the specification and raise a
   `needs-decision` issue; don't build around a guess.

If you find a security or privacy problem, report it privately: [`SECURITY.md`](SECURITY.md).

## What this is

The AfrikaBurn Container App: the app that runs AfrikaBurn's theme camp container transport: a container registry kept from year to year, yearly transport requests, slot assignment, build-week delivery with offline tools on site, and post-event collection.

```
docs/sources/scope/         the v1.0 scope pack: frozen, cited, never edited
docs/requirements/          requirements.md (PREFIX-NNN IDs), decision records, open questions
docs/specifications/        one approved spec per piece of work
docs/engineering-decisions/ ENG-NNN: stack, hosting, subsystem design (ENG-001 = stack, not yet written)
scripts/                    check-commit-title.sh and its tests
```

## How work flows

```
sources → requirements + decision records → specifications → engineering decisions → code
```

- **The pack is frozen** ([decision 002](docs/requirements/decisions-record/decision-002-accepted-freeze-the-scope-pack-as-a-source.md)).
  Never edit `docs/sources/`. Cite it: `docs/sources/scope/02-data-model.md` §Pricing rules.
- **Requirements change only on a product-owner decision**, logged in the change
  record. Never edit a requirement to match something already built.
- **Specifications are generated from the pack**, scoped to one milestone or part of
  one, citing requirement IDs. Template and lifecycle:
  [`docs/specifications/README.md`](docs/specifications/README.md).
- **An open question is answered by a decision record**, never by code.

## Commands

```bash
scripts/check-commit-title.sh "docs(specs): add the foundations spec"   # check a title
scripts/check-commit-title.test.sh                                      # test the checker
git config core.hooksPath .githooks                                     # check commits as you write them
```

There is no build, test or lint gate yet. **When code arrives, the pull request that
introduces it adds the gate command here and runs it in CI**, after `ENG-001` (stack
and hosting) is accepted.

## Hard rules

### For every change

1. **Every claim cites its source**: a requirement ID, a decision record, or a pack
   file and section. A rule without a source is an invention.
2. **Requirement IDs are append-only.** Never renumber or reuse; strike through and
   annotate ([`docs/README.md`](docs/README.md) §Requirement IDs).
3. **No secrets, no real personal data, no raw exports**, in any file, issue or pull
   request. `.gitignore` blocks `*.csv`, `*.xlsx` and `.env*` as a backstop, not as
   the control.
4. **No dependency without a reason written down.** This repository installs nothing
   today. The first dependency comes with the stack decision (`ENG-001`), and each one
   after is a deliberate choice: check the package, its publisher and its age.
   GitHub Actions are pinned to a commit, not a tag.

### For the app, once code exists

Stack-neutral, from the requirements. Each is a constraint on whatever stack
`ENG-001` chooses.

5. **Access is checked on the server, on every request.** Hiding something in the UI
   is never the boundary. Write the access tests first, with negative cases.
6. **Money is whole cents, totalled on the server**, never in the browser, and prices
   are snapshotted when submitted. An amount sent from a browser is never trusted.
7. **Offline actions are applied exactly once.** Every queued action carries a unique
   ID made on the device, the device time and the user; the server ignores a repeat.
   A queued action is never lost: not on restart, not when a photo upload fails.
8. **Nothing claims to be live when it isn't.** Anything that depends on a sync shows
   "as of [time]".
9. **Times are stored in UTC** and shown in South African time; offline events keep
   both device and server time.
10. **Collect the minimum personal data**, show it only to the roles the requirements
    name, and log every export.
11. **Every bug fix comes with a regression test**, and the test is seen to fail
    without the fix.
12. **Prefer a well-maintained existing component** to hand-rolling a solved problem
    (phone input, date picker, signature capture, QR scanning).
13. **Schema changes are generated and append-only** once a database exists: never
    hand-write a migration, never edit one that has been merged.
14. **It boots without configuration**, to an honest "not configured" state, so anyone
    can run it on day one.

### Specific to this app

15. **Phone numbers** are visible only to the person, their own camp's leads, coordinators and, for one delivery, its driver and collection person (PRIV-003).
16. **"Delivered" is set only on the driver's device**, with a photo or a signature (decision 006, RULE-004). A typed name is not proof.
17. **"Ready to receive" never blocks anything** (RULE-008).
18. **Container codes are upper case and unique** across all camps (RULE-006).
19. **No accounts are created on people's behalf.** The migration creates invitations (PRIV-009).
20. **Offline machinery stays out of the camp lead and coordinator surfaces** (OFFLINE-001).
21. **Printable manifests must keep working.** They are the build-week fallback (REL-004).

## Verification (how to be right, not just confident)

These lessons were learned in
[`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app),
where this guide was seeded from. Nearly every expensive mistake there had the same
shape: a plausible belief, stated as fact, never measured.

- A migration verified against a live database (inserts, both uniqueness rules, the
  cascade) still broke every questionnaire write in the product, because the
  verification never ran the kind of query the app actually used. _Proving a
  constraint behaves is not proving the queries that depend on it still run._
- Documents described a file format as "encrypted", in three places, taken from a
  tool's own description. `file` said JSON. Nobody had run `file`.
- Three wrong diagnoses of the same CI failure, each argued well. The answer came from
  a **timestamp**: a real build takes minutes, and these were dying in one second.

So, here:

- **Measure before you claim.** If you are about to write "this is because…", run
  the thing that would show it.
- **Attribute before you blame.** A failing check on your branch is not automatically
  yours, and not automatically flaky. Run it on `main`, and run it more than once.
- **A test that cannot fail proves nothing.** After writing one, break the thing on
  purpose and watch it go red. (`scripts/check-commit-title.test.sh` was checked this
  way.)
- **A test that passes for the wrong reason is worse than none.** Assert something
  that is *present* before asserting an absence, and build fixtures from the real
  vocabulary (the statuses, roles and products the requirements define), then check
  the fixture actually moves the number.
- **Report what happened.** If a step was skipped, say so. "Verified" is read
  literally.

## Process

- **Spec first.** No new behaviour without an approved specification.
- **Adversarial review.** A non-trivial build ends with an independent review hunting
  for access holes, privacy leaks and spec violations. Findings are fixed with
  regression tests before the pull request is merged.
- **Pull requests use a typed template.** `.github/pull_request_template.md` routes to
  `.github/PULL_REQUEST_TEMPLATE/<type>.md`; fill only that template. **Summary** is for
  a human; the agent fills the sections after it. **What Changed** is three sentences
  and 500 characters at most.
- **Product-intent changes wait for a product owner's approval** on the pull request.
- **Issues:** `needs-triage` means unreviewed; `needs-decision` means a product owner
  must decide first. Taxonomy: [`docs/triage.md`](docs/triage.md).
- **No new tooling layers without discussion.** Suggest, don't add.

## Git

```bash
git checkout main && git pull --ff-only
git checkout -b <type>-<short-description>      # e.g. docs-foundations-spec
# …work…
git push -u origin <branch>
gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<type>.md
```

- **Titles are Conventional Commits with a scope**, checked in CI:
  `docs(requirements): record the payment-mode decision`. Lowercase, imperative, no
  full stop, 72 characters at most. Scopes: `requirements` · `specs` · `eng` ·
  `sources` · `repo`. Full rules: [`CONTRIBUTING.md`](CONTRIBUTING.md).
- Pull requests are squash-merged; the title becomes the commit on `main`.

## Cast, for realistic copy

Fixtures, mockups, examples and tests only. **All fictional.**

- **Camps and projects:** Mad Hatters, Camp 404, Karoo Kombuis, Dust Bunnies, The Long Drop Inn, Vuurvlieg Collective, Stofpad Saloon.
- **People:** Alice Hatter, Ren Notfound, Jabu, Kim van Zyl. Emails `@example.com`; phone numbers like `+27 82 000 0000`.
- **Containers and places:** codes such as `MAH-1`; ERFs such as "DHA · 2ish Binnekring"; storage at Quaggafontein or Dani's Yard (real places, fine to use).
- **Edition:** AfrikaBurn 2027.

A real camp's name as cast is fine. A feature for one camp's sole benefit is not ([`GOVERNANCE.md`](GOVERNANCE.md) §The neutrality rule). Never name a real business in a negative example (a late truck, a dispute): use a fictional one such as LosKop Transport.
