# Reviewing pull requests in ab-container-app

The part of [`review-pr`](SKILL.md) that is about this repository. It points at the rules; it
doesn't replace them. When a rule moves, fix the pointer here.

**There is no app yet.** Most pull requests are documents, and a wrong sentence here becomes
wrong code later, so review documents as carefully as code. The demo in `prototype/` is a
throwaway with made-up data. The exception is its feedback backend, `prototype/firebase/`,
which takes input from anyone on the internet and files public GitHub issues.

When app code arrives, update this file in the same pull request.

## Which passes to run

| The PR changes | OCR | Guidance | Architecture |
| --- | --- | --- | --- |
| Only documents | no | yes | no |
| `prototype/src` | yes | yes | no: it is a throwaway |
| `prototype/firebase/` | yes | yes | yes |
| Only `scripts/`, CI or dependency versions | yes, if OCR lists reviewable files | yes | no |
| App code, once it exists | yes | yes | yes |

## What to read

Always: `AGENTS.md`, `CONTRIBUTING.md` §The house rule, and `docs/README.md` §Precedence.

| The PR touches | Also read |
| --- | --- |
| `docs/requirements/` | `docs/requirements/AGENTS.md`, `docs/requirements/decisions-record.md`, and the pack section in `docs/requirements/scope/` that the change cites |
| `docs/specifications/` | `docs/specifications/README.md`, and every requirement and decision the specification says it satisfies |
| `docs/engineering-decisions/` | `docs/engineering-decisions/README.md` |
| `prototype/` | `prototype/README.md`, ENG-003, and the requirements behind the screens it changes |
| `prototype/firebase/` | `prototype/firebase/README.md`, `prototype/firebase/functions/README.md`, and ENG-004 |
| `.github/`, `scripts/`, dependencies | `SECURITY.md` |
| Personal data, access | `docs/compliance-and-incident-response.md`, `docs/requirements/requirements.md` §Access control and §Personal data |

Architecture pass: the accepted records in `docs/engineering-decisions/`, and
`docs/build-spec.md` once it exists. `ENG-001` (the stack) is not written yet, so don't
hold a PR to a stack nobody has chosen.

## What to look for

**In requirements and decision records**

- **Restating is not deciding.** Compare the new wording with its source, word by word.
  Softened, strengthened or tidied wording changes the product. **Proposed** markers and open
  questions must survive.
- **Every claim cites its source**, and the source says that.
- **Someone decided it.** An accepted record names who decided and how it reached us. An
  answer from the demo's feedback button doesn't count until a maintainer has confirmed it.
- **The change is complete.** A decision that changes a requirement also updates
  `requirements.md`, the change record and the index. Search `docs/` for other places that
  still state the old rule, `AGENTS.md` and `SECURITY.md` included.
- **It doesn't contradict** an accepted decision, unless it supersedes it and says so.
- **`docs/requirements/scope/` is frozen.** Any edit is High.
- **Requirement IDs** are never renumbered, reused or deleted.

**In specifications**

- Every state, permission, refusal, error and offline case is covered. Try to find one that
  isn't.
- Where the requirement is silent, the reading is marked **Interpretation**, and anything a
  user would notice goes to the product owners.

**In the demo**

- It follows the latest decision, not the pack's older wireframes. A gap it fills itself is
  tagged **Proposed**.
- In `prototype/firebase/`: the rules accept only the one valid shape and refuse the rest,
  with a test for each. What a stranger types can't break out of the issue it is filed in,
  and no key or token is committed.

**Everywhere**

- No real personal data, secrets or raw exports. The repository is public and keeps its
  history. Examples use the fictional cast in `AGENTS.md`, never a real business in a bad light.
- A new dependency has a written reason, and GitHub Actions are pinned to a commit.
- No feature exists for one camp's benefit (`GOVERNANCE.md` §The neutrality rule).

**Rules of this app** (`AGENTS.md` §Specific to this app has the full list and sources)

- "Delivered" needs a photo or signature from the driver's device, or a coordinator override
  with a reason (decision 006).
- "Ready to receive" never blocks anything.
- Phone numbers are visible only to the person, their camp's leads, coordinators and, for one
  delivery, its driver and collection person.
- No accounts are created on anyone's behalf. The migration creates invitations.
- The 2026 Base44 export is never committed, not even in part.
- Exports with personal data are for coordinators only, and every export is logged.
- Offline actions are applied once and never lost, and printed manifests keep working.

## Severity here

- **Critical**: real personal data or a secret is committed; the feedback backend can be used
  to read, change or publish something it shouldn't.
- **High**: a requirement changed with no decision behind it; an edit to the frozen pack; two
  accepted documents left contradicting each other; a rule that would show a
  phone number or a delivery to the wrong person.
- **Medium**: a missing source; an uncovered case in a specification; a stale statement of an
  old rule; a demo screen that contradicts a decision.
- **Low**: wording that could be misread but isn't wrong.

## What CI already covers

Don't report these. Read the check results instead: links and anchors, requirement IDs and the
index, decision record names and statuses, the PR title, and the demo's types, tests and build,
with the feedback backend's rules and function tests.

CI doesn't check: whether a citation supports the claim, whether a decision was really made,
or whether documents agree with each other. Branch protection is off here, so say clearly when
a check is red.
