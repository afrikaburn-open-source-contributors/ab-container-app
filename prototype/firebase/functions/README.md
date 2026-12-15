# Feedback to GitHub issues

A Cloud Function (2nd gen, Node 22) for the clickable demo's feedback button
([ENG-004](../../../docs/engineering-decisions/eng-004-proposed-product-owner-feedback-through-firebase.md)). When a product owner sends feedback, the
demo writes a record to Firestore at `feedback/{id}`; this function, `feedbackToIssue`,
turns it into an issue in this repository and writes the issue's number back on the
record. The record's shape is set by [`prototype/src/lib/feedback.ts`](../../src/lib/feedback.ts).

| Kind | Issue title | Labels |
| --- | --- | --- |
| `bug` (Something is wrong) | `Feedback: <title>` | `type: bug`, `needs-triage` |
| `missing` (Something is missing) | `Feature request: <title>` | `type: feature`, `needs-triage` |
| `proposal` (an answer to a "Proposed" tag) | the record's title (`Decide: …`) | `needs-decision`, `needs-triage` |

Everything in a record was typed in a browser and the issue is public, so the function
checks the record again, breaks `@`-mentions, escapes HTML and quotes the note
([`src/issue.ts`](src/issue.ts)). A screenshot, if there is one, is shown in the issue
through a Firebase Storage download URL with an unguessable token.

After a run the record says `status: "filed"` with `issueNumber` and `issueUrl`, or
`status: "failed"` with a short `error`. Retries are off. To file a failed record again, a
maintainer either files it by hand or, in the Firebase console, deletes the record and
creates it again with the same id and fields and `status: "new"`, which runs the function
again.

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
npm ci
npm run typecheck   # the source, and the tests
npm test            # node:test, no Firebase or GitHub needed
npm run build       # TypeScript to lib/
```

The tests never call GitHub or Firebase: GitHub's `fetch` and the Firestore and Storage
steps are passed in. `test/drift.test.ts` fails if the labels and limits copied into
[`src/record.ts`](src/record.ts) no longer match `feedback.ts`.

## Dependencies

This package uses **npm**, not the demo's pnpm: Cloud Functions' build installs from
`package-lock.json`. Every version is exact.

| Package | Version | Why |
| --- | --- | --- |
| `firebase-functions` | 7.4.0 | Defines the Firestore trigger, secrets and parameters. |
| `firebase-admin` | 14.6.0 | Reads and writes the record and the screenshot. |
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
