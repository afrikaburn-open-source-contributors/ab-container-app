# Firebase for the demo's feedback

The demo's Feedback panel sends what a product owner writes to Firebase. The browser writes
one Firestore record to `feedback/{id}` first and, if they added a screenshot, then uploads
it to `feedback/{id}/screenshot.png` (or `.jpg`, `.webp`) in Cloud Storage, at the path the
record names. A Cloud Function then files each record as a GitHub issue. Why, and what was
weighed:
[ENG-004](../../docs/engineering-decisions/eng-004-accepted-product-owner-feedback-through-firebase.md).

| File | What it is |
| --- | --- |
| `firestore.rules` | The browser may create a feedback record of exactly the right shape, and do nothing else. `meta/` is the function's alone. |
| `storage.rules` | The browser may upload the one screenshot a record names, after the record: 2 MB at most, an image, no custom metadata, and only while all screenshots together stay within 500 MB. Nothing else. |
| `firebase.json`, `.firebaserc` | The project (`ab-container-demo`), Firestore in `africa-south1`, the rules, the function and the emulators. |
| `firestore.indexes.json` | No indexes: nothing queries the records from the browser. |
| `functions/` | The Cloud Functions that file the issues, and replace each screenshot's download token and count its size. |
| `test/rules.test.ts` | The rules, tested against the Firestore and Storage emulators. |
| `package.json` | The test tooling only. Nothing here ships to the browser. |

The 500 MB quota is checked against a running total the function keeps in Firestore at
`meta/usage` (`bytes`): it adds each stored screenshot and takes off each one that is deleted.
Before the first screenshot there is no total, and uploads are allowed.

The record's shape and limits are set by [`../src/lib/feedback.ts`](../src/lib/feedback.ts).
The rules repeat them and the tests build their records with it, so a change there that
the rules don't accept fails the tests.

## Testing the rules

Needs Node 22.6 or later, pnpm and Java 21 or later (the emulators are Java, and
firebase-tools 15.39 needs 21). The first run downloads the emulators.

```bash
cd prototype/firebase
pnpm install --frozen-lockfile
pnpm test:rules      # starts both emulators, runs test/*.test.ts, stops them
pnpm typecheck
```

The Storage rules read Firestore (the record, the quota), which is why both emulators run
together.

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

Deploy the functions in the same sitting ([`functions/README.md`](functions/README.md)):
until they run, an uploaded screenshot keeps the download token its uploader was given and
nothing counts towards the 500 MB.

The Storage rules read Firestore, and in a real project that needs a permission the
first deploy offers to grant: say yes. It is offered only at an interactive terminal; a
deploy from a script skips it silently, and every upload is then refused. To grant it by
hand, give `service-<project number>@gcp-sa-firebasestorage.iam.gserviceaccount.com` the
role `roles/firebaserules.firestoreServiceAgent`. After deploying, upload one screenshot
through the demo to check it arrives.

The emulator is more lenient than the real service about what the Storage rules may read:
it treats `request.resource` as a plain map. The real service gives the rules only the
documented properties (`name`, `bucket`, `metadata`, `size`, `contentType`), and reading
anything else refuses the upload. So the rules use only those. And there `metadata` is null,
not an empty map, when an upload sets no custom metadata, so the rules check for null first.

App Check, which keeps out requests that don't come from the demo, is switched on in the
Firebase console. The rules can't check it.
