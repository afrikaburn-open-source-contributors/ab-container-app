# Firebase for the demo's feedback

The demo's Feedback panel sends what a product owner writes to Firebase: one Firestore
record in `feedback/{id}` and, if they add one, a screenshot at
`feedback/{id}/screenshot.png` (or `.jpg`, `.webp`) in Cloud Storage. A Cloud Function then
files each record as a GitHub issue. Why, and what was weighed:
[ENG-004](../../docs/engineering-decisions/eng-004-proposed-product-owner-feedback-through-firebase.md).

| File | What it is |
| --- | --- |
| `firestore.rules` | The browser may create a feedback record of exactly the right shape, and do nothing else. |
| `storage.rules` | The browser may upload one screenshot of 5 MB or less for a record, and do nothing else. |
| `firebase.json`, `.firebaserc` | The project (`ab-container-demo`), Firestore in `africa-south1`, the rules, the function and the emulators. |
| `firestore.indexes.json` | No indexes: nothing queries the records from the browser. |
| `functions/` | The Cloud Function that files the issues. |
| `test/rules.test.ts` | The rules, tested against the Firestore and Storage emulators. |
| `package.json` | The test tooling only. Nothing here ships to the browser. |

The record's shape and limits are set by [`../src/lib/feedback.ts`](../src/lib/feedback.ts).
The rules repeat them and the tests build their records with it, so a change there that
the rules don't accept fails the tests.

## Testing the rules

Needs Node 22.6 or later, pnpm and Java 11 or later (the emulators are Java). The first run
downloads the emulators.

```bash
cd prototype/firebase
pnpm install --frozen-lockfile
pnpm test:rules      # starts the emulators, runs test/*.test.ts, stops them
pnpm typecheck
```

The tests run against the made-up project `demo-ab-container`. A `demo-` project never
reaches a real one, so they need no sign-in and touch nothing live.

## Dependencies

All for the tests, all pinned to an exact version, none older than two days when chosen
(`pnpm-workspace.yaml` holds the cooldown).

| Package | Why |
| --- | --- |
| `firebase-tools` | Runs the Firestore and Storage emulators the tests run against. Google's own CLI. |
| `@firebase/rules-unit-testing` | Loads the rules into the emulators and checks a request is allowed or denied. Google's own. |
| `firebase` | The same client SDK, at the same version, as the demo; the tests make the requests the browser makes. |
| `typescript`, `@types/node` | Type-check the tests, at the demo's versions. |

## Deploying

A maintainer's step, done by hand from this folder after the change is merged:

```bash
npx firebase-tools@15.39.0 deploy --only firestore:rules,storage
```

App Check, which keeps out requests that don't come from the demo, is switched on in the
Firebase console. The rules can't check it.
