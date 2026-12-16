# Feedback to GitHub issues

Three Cloud Functions (2nd gen, Node 22) for the clickable demo's feedback button
([ENG-004](../../../docs/engineering-decisions/eng-004-accepted-product-owner-feedback-through-firebase.md)).
The record's shape is set by [`prototype/src/lib/feedback.ts`](../../src/lib/feedback.ts).

- **`feedbackToIssue`**: when the demo writes a record to Firestore at `feedback/{id}`,
  file it as an issue in this repository and write the issue's number back on the record.
- **`feedbackScreenshotFinalized`**: when a screenshot lands in Storage, replace the
  download token the uploader was given with one only this function knows, so the bucket
  cannot be used to host files, and add the file's size to the running total in
  `meta/usage` that `storage.rules` checks against the 500 MB limit.
- **`feedbackScreenshotDeleted`**: take a deleted screenshot's size off that total.

| Kind | Issue title | Labels |
| --- | --- | --- |
| `bug` (Something is wrong) | `Feedback: <title>` | `type: bug`, `needs-triage` |
| `missing` (Something is missing) | `Feature request: <title>` | `type: feature`, `needs-triage` |
| `proposal` (an answer to a "Proposed" tag) | the record's title (`Decide: …`) | `type: question`, `needs-decision`, `needs-triage` |

Anyone who opens the demo can send feedback, and the issue is public, so nothing a sender
typed is rendered as Markdown ([`src/issue.ts`](src/issue.ts)): the note and the proposal
go in fenced code blocks that nothing inside can close, every other field goes in inline
code, and in the title `@`-mentions, `#1`-style references and URLs are broken. The name
is shown as "Name given (not verified)", and a proposal's answer carries a reminder to
confirm it with the product owner before a decision is recorded
([`docs/triage.md`](../../../docs/triage.md)).

### What happens to a record

The demo writes the record first and uploads its screenshot after it, so the function
waits up to 45 seconds for the screenshot, then files the issue without it (saying one
could not be attached). Retries are off. The record ends with one `status`:

| Status | Meaning | What a maintainer does |
| --- | --- | --- |
| `filed` | The issue exists: `issueNumber`, `issueUrl`. | Nothing. |
| `held` | Filing it would have gone over **30 issues in a day** (South African time), so it was not. | Read it in the console; file it by hand if it is real. |
| `failed` | Something went wrong; `error` says what (no secret ever appears in it). | Fix the cause, then file it by hand, or delete the record and create it again with the same id and fields and `status: "new"`, which runs the function again. |
| `filing` | Claimed; the run is in progress, or died part way. | If it stays so for more than a few minutes, check the issues before filing it again. |

The day's count is in `meta/daily-YYYY-MM-DD`. It is counted when a record is claimed,
so a failed record still uses up one of the day's 30.

### Taking something down

If someone sends something that must not stay public (abuse, a real person's details):

1. Delete the GitHub issue (a repository admin), or edit it to remove the text. Editing
   leaves the old text in the issue's history; deleting does not.
2. In the Firebase console, delete `feedback/{id}/screenshot.*` in Storage (its link stops
   working at once) and the `feedback/{id}` record in Firestore.

The function never deletes anything itself.

## Configuration

Three secrets, held in Cloud Secret Manager, never in this repository:

| Secret | What it is |
| --- | --- |
| `GITHUB_APP_ID` | The GitHub App's App ID (or client ID). |
| `GITHUB_APP_PRIVATE_KEY` | The App's private key, the whole `.pem` file. |
| `GITHUB_APP_INSTALLATION_ID` | The number at the end of the installation's settings URL. |

Two parameters, with defaults that suit this repository:

| Parameter | Default |
| --- | --- |
| `GITHUB_REPO` | `afrikaburn-open-source-contributors/ab-container-app` |
| `DEMO_URL` | `https://afrikaburn-open-source-contributors.github.io/ab-container-app` |

The function runs in `africa-south1`; a Firestore trigger must be in the same region as
the Firestore database.

### The GitHub App

- Repository permissions: **Issues: read and write**, **Metadata: read**. Nothing else.
- Webhooks: off.
- Installed only on `afrikaburn-open-source-contributors/ab-container-app`.
- The labels in the table above must exist in the repository.

Even so, each token the function asks GitHub for is narrowed to this one repository and
to those two permissions ([`src/github.ts`](src/github.ts)), so the App being given more
later does not give the function more.

### Its service account (optional)

By default the functions run as the project's default compute service account, which can
do far more than they need. To narrow it, create a service account with only **Cloud
Datastore User** and **Storage Object Admin** on the project and
**Secret Manager Secret Accessor** on the three secrets, plus what Google's 2nd-gen event
triggers need of the account they run as (**Eventarc Event Receiver** and **Cloud Run
Invoker**), and name it in each function's options (`serviceAccount`). It is not done here because it adds setup for a throwaway
demo whose project holds nothing else.

## Deploying (a maintainer)

```bash
cd prototype/firebase
npx firebase-tools@15.39.0 functions:secrets:set GITHUB_APP_ID
npx firebase-tools@15.39.0 functions:secrets:set GITHUB_APP_PRIVATE_KEY --data-file path/to/app.private-key.pem
npx firebase-tools@15.39.0 functions:secrets:set GITHUB_APP_INSTALLATION_ID
npx firebase-tools@15.39.0 deploy --only functions
```

`firebase.json` builds the function before deploying (`npm run build`, into `lib/`) and
uploads only `lib/`, `package.json` and `package-lock.json`. Delete the key file once the
secret is set.

## Developing

```bash
cd prototype/firebase/functions
npm ci --ignore-scripts   # no package's install script runs, as in CI
npm run typecheck   # the source, and the tests
npm test            # node:test, no Firebase or GitHub needed
npm run build       # TypeScript to lib/
```

The tests never call GitHub or Firebase: GitHub's `fetch` and the Firestore and Storage
steps are passed in. `test/drift.test.ts` fails if the labels, limits and screenshot paths
copied into [`src/record.ts`](src/record.ts) no longer match `feedback.ts` and
`storage.rules`.

## Dependencies

This package uses **npm**, not the demo's pnpm: Cloud Functions' build installs from
`package-lock.json`. Every version is exact.

| Package | Version | Why |
| --- | --- | --- |
| `firebase-functions` | 7.4.0 | Defines the Firestore and Storage triggers, secrets and parameters. |
| `firebase-admin` | 14.6.0 | Reads and writes the record, the counts and the screenshot's metadata. |
| `typescript` (dev) | 6.0.3 | Compiles `src/` to `lib/`; the same version as the demo. |
| `@types/node` (dev) | 22.20.8 | Types for the Node 22 runtime. |

GitHub is called with `node:crypto` (to sign the App's token) and the built-in `fetch`, so
there is no Octokit.

The lock file was made with `npm install --before=2026-12-13`, so no package published in
the two days before it was resolved. Use the same `--before` cooldown (two days before
the day you run it) when updating it.

`npm install` warns that `@firebase/util@1.15.4` wants Node 24.12. That copy comes in
through `@firebase/database-types`, which holds only type definitions, so it is never
loaded; the copy the function loads is 1.15.3, which supports Node 20 and later.
