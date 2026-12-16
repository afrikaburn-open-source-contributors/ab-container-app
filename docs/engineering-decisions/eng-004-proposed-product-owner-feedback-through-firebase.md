# ENG-004: Product owner feedback from the demo, through Firebase, as GitHub issues
Date: 2026-12-15
Owner: Beyers (maintainer)
Status: proposed
Related: [ENG-003](eng-003-accepted-a-clickable-demo-on-github-pages.md) (the demo this changes), [`AGENTS.md`](../../AGENTS.md) §Requirements and specifications ("Proposed items go to the product owners for feedback"), [`docs/triage.md`](../triage.md) (`needs-decision`), [`../compliance-and-incident-response.md`](../compliance-and-incident-response.md)

## Context

The product owners now try the clickable demo ([ENG-003](eng-003-accepted-a-clickable-demo-on-github-pages.md)).
What they find has to reach the maintainers as something that can be tracked: a bug in the
demo, something the app will need that the demo doesn't show, or an answer to one of the
demo's "Proposed" tags (things the scope pack only proposed, which need a yes or no from
the product owners).

The product owners don't work in the repository ([`AGENTS.md`](../../AGENTS.md) §Read this
first, rule 5) and may not have GitHub accounts. ENG-003 made the demo a static site with
no server. Creating a GitHub issue needs a credential, and a credential in a public static
site can be read by anyone.

## Decision

- **A Feedback button in the demo bar.** It starts a picker: hovering outlines an element,
  clicking picks it (with a keyboard: Tab to it, Enter), Esc cancels, and "The whole page"
  skips picking. A panel then asks for the kind of feedback (something is wrong, something
  is missing), a title, a note, an optional name, and an optional screenshot (capture this
  tab, or attach a picture). The page, the person being played, the moment of the year,
  the demo clock and the picked element are added automatically. An input's contents are
  never captured, only its label.
- **Every "Proposed" tag gets "Decide on this proposal".** It opens the same panel with the
  proposal's own words quoted, and asks for an answer: yes, build it; no, leave it out; or
  not sure, let's discuss it. The issue is labelled `needs-decision`. The panel never
  records a decision itself: an open question is still answered by a recorded decision,
  never by the demo. Anyone can type any name, so the issue says the name is not verified,
  and a maintainer confirms the answer with that product owner outside GitHub before
  recording it ([`docs/triage.md`](../triage.md) §Feedback from the demo).
- **Firebase, in a project of its own: `ab-container-demo`.** It holds nothing but this
  feedback, so nothing in it can mix with the real app's backend (`ENG-001`).
  - **Firestore** (`africa-south1`) holds one document per piece of feedback in
    `feedback/{id}`.
  - **Cloud Storage** (the same region) holds an optional screenshot at
    `feedback/{id}/screenshot.(png|jpg|webp)`.
  - **A Cloud Function** (2nd gen, `africa-south1`) runs when a document is created, files
    a GitHub issue on this repository, and writes the issue number back. Retries are off,
    so a failure can't file the same issue twice; a failed document says why, and a
    maintainer re-runs it by hand. It files **at most 30 issues a day** (South African
    time); the rest are kept as `status: "held"` for a maintainer, so a flood of feedback
    can't flood the issue queue.
  - **Two Storage functions** keep the screenshots honest. When one lands, its download
    token is replaced with one only the function knows, so the bucket can't be used to
    host files for anyone else, and its size is added to a running total that the
    Storage rules cap at **500 MB**. A deleted screenshot comes off the total.
- **The browser can only add, never read.** The security rules in
  [`prototype/firebase/`](../../prototype/firebase/) allow two things:
  - creating a feedback document of exactly the shape in
    [`prototype/src/lib/feedback.ts`](../../prototype/src/lib/feedback.ts), with every
    field within its limit and `createdAt` set to the server's time;
  - then, only if that document exists and names it, uploading its one screenshot: a PNG,
    JPEG or WebP of at most 2 MB, with no metadata of its own, while the total stays
    under 500 MB. The document is written first so a file can't be uploaded with nothing
    to show for it.

  Nobody can read, list, change or delete anything from a browser. The rules have
  emulator tests.
- **App Check (reCAPTCHA v3)** limits writes to the real demo site. It is registered and
  enforced **before** the demo is given the Firebase settings (§Follow-up), so the
  project never accepts writes from scripts while the settings are public.
- **The GitHub credential is a GitHub App, held only by the function.** Its permissions are
  Issues (read and write) and Metadata (read), installed on this repository only, with no
  webhooks. Its key lives in Google Secret Manager. Each token the function asks for is
  narrowed again to this repository and those two permissions. The function signs the
  App's token with Node's own `crypto`, so there is no GitHub client library.
- **Nothing a sender typed is rendered.** The issue is public and its contents come from
  anyone, so the note and the proposal go in fenced code blocks, every other field in
  inline code, and the title has its `@`-mentions, `#` references and links broken. No
  one can be pinged, linked or impersonated through an issue body.
- **Pictures are redrawn in the browser** to at most 1920 pixels a side and 2 MB before
  upload. Only pixels survive, so a phone photo's EXIF data (where and when it was taken)
  never leaves the device.
- **The Firebase web settings are public, and that is by design.** They name the project;
  they don't unlock it. They reach the build as `NEXT_PUBLIC_FIREBASE_*` repository
  variables. Without them the demo boots and the panel says feedback isn't switched on
  ([`AGENTS.md`](../../AGENTS.md) rule 14). The Firebase SDK is loaded only when someone
  opens the panel, so the rest of the demo is unchanged.
- **Dependencies, each pinned exactly and at least two days old:**

  | Package | Where | Why |
  | --- | --- | --- |
  | `firebase` | `prototype/` | The browser SDK: Firestore, Storage and App Check, loaded on demand |
  | `firebase-functions`, `firebase-admin` | `prototype/firebase/functions/` | The function's trigger, and its access to Firestore and Storage |
  | `firebase-tools`, `@firebase/rules-unit-testing` | `prototype/firebase/` | The emulators and helpers that test the security rules; never shipped |

  The function's dependencies are installed with npm, not pnpm, because Cloud Functions
  builds from `package-lock.json`. Its lock file is made with `npm install --before` so that
  nothing newer than two days is resolved, the same cooldown as the demo's
  `minimumReleaseAge`.
- **It is still not the app.** Everything in ENG-003 about the demo stays true, except that
  it now has this one backend, for feedback only.

## Alternatives considered

- **A prefilled GitHub "new issue" link**, opened in a new tab, which the product owner
  submits. No backend and no secret, but every product owner needs a GitHub account and
  must be signed in, a link can't carry a screenshot, and links have a length limit.
  Rejected because the product owners may not have accounts.
- **A relay on another host** (a Cloudflare Worker or Vercel function) holding a GitHub
  token. It works, but adds a host and a vendor the maintainers don't otherwise use, and
  still needs somewhere to keep screenshots. Firebase is already the intended backend for
  the real app (ENG-003), so the maintainers learn one platform.
- **A scheduled GitHub Actions job** that reads new feedback from Firestore and files the
  issues. It would avoid the function and its billing, but needs Google credentials in
  the repository's Actions settings and makes product owners wait. The project is on the
  Blaze plan, so the function is available.
- **Collecting feedback in Firestore only**, with no issues. Feedback would sit outside the
  place the maintainers triage everything else.
- **A third-party feedback widget.** It would send what product owners see on screen to
  another company, and it doesn't know the demo's context (person, moment, clock).

## Consequences

- Positive:
  - Product owners give feedback from the screen they are looking at, with no account, and
    it arrives as a labelled issue with enough context to reproduce it.
  - "Proposed" items in the demo now have a direct route to a `needs-decision` issue.
- Negative:
  - The demo gains a backend, a billing account (Blaze) and a credential to look after.
  - Feedback issues are **public**, as is their screenshot link. So are the browser and
    window size added to each one ("Chrome 131 on macOS", "1280×800"), which the panel
    says before sending. The demo uses only the fictional cast (§Cast), but a product
    owner could type a real person's details into a note. Taking one down is in
    [the function's README](../../prototype/firebase/functions/README.md) §Taking
    something down.
- Risks:
  - **Spam.** Anyone who finds the demo can write feedback. App Check makes scripting it
    harder; the daily cap means at most 30 issues a day reach the queue whatever happens;
    the 500 MB cap bounds the storage bill; the functions run at most two instances each.
    A budget alert on the project (§Follow-up) says if any of that fails. If it happens,
    turning the function off stops the issues, and the rules still accept nothing but the
    one shape.
  - **A forged answer.** Anyone can answer a proposal under a product owner's name. The
    issue says the name is unverified, and triage confirms the answer with the product
    owner before it becomes a decision ([`docs/triage.md`](../triage.md)).
  - **Personal data.** A product owner's name is optional, and shown on the issue if given.
    Nothing else about the person is collected. Feedback documents stay in the demo's
    Firestore until the demo is retired, when the project is deleted. Record this in
    [`../compliance-and-incident-response.md`](../compliance-and-incident-response.md) if
    the demo is kept past the 2027 edition.
  - **The cost of a mistake in the rules.** The rules are the boundary. They have emulator
    tests in CI, and a change to them gets the same review as app code.

## Follow-up

A maintainer, once this is accepted, in this order (the demo gets the Firebase settings
last, so nothing is open to the public before it is protected):

1. **Creates the GitHub App** on the organisation: Issues read and write, Metadata read, no
   webhooks; installs it on this repository only; notes its App ID and installation ID and
   generates a private key. Checks the labels the function uses exist (`type: bug`,
   `type: feature`, `type: question`, `needs-decision`, `needs-triage`).
2. **Sets the function's secrets** (`firebase functions:secrets:set` for `GITHUB_APP_ID`,
   `GITHUB_APP_INSTALLATION_ID` and `GITHUB_APP_PRIVATE_KEY`), then deletes the downloaded
   key.
3. **Deploys the rules and the functions** from `prototype/firebase/`
   (see [its README](../../prototype/firebase/README.md)). The first deploy asks to let
   the Storage rules read Firestore; say yes.
4. **Sets a budget alert** on the project's billing account (a few dollars a month is
   plenty for this demo).
5. **Registers App Check** for the web app with a reCAPTCHA v3 key for the Pages domain,
   and **enforces it** for Firestore and Storage.
6. **Adds the repository variables** `NEXT_PUBLIC_FIREBASE_API_KEY`,
   `NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN`, `NEXT_PUBLIC_FIREBASE_PROJECT_ID`,
   `NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET`, `NEXT_PUBLIC_FIREBASE_APP_ID` and
   `NEXT_PUBLIC_FIREBASE_APPCHECK_SITE_KEY` (Settings → Secrets and variables → Actions →
   Variables), and re-runs the demo workflow.
7. Sends one piece of feedback of each kind and checks the issues.

Optional: run the functions as a service account of their own, with only the roles they
need, instead of the project's default one (the function's README says which).
