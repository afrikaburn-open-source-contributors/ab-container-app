# Clickable demo

A clickable demo of the AfrikaBurn Container App, for the product owners to try before
the app exists. It follows the [wireframes and design system](../docs/design/README.md),
the frozen [scope pack](../docs/requirements/scope/README.md) and the
[decision records](../docs/requirements/decisions-record.md).

**This is not the app.** It has no sign-in, no server, no database and no real data. It is
a throwaway, and none of its code is meant to become the app
([ENG-003](../docs/engineering-decisions/eng-003-accepted-a-clickable-demo-on-github-pages.md)).
The one exception is the **Feedback** button: what a product owner sends from it goes to a
Firebase project of its own and becomes a GitHub issue
([ENG-004](../docs/engineering-decisions/eng-004-accepted-product-owner-feedback-through-firebase.md)).
Specifications, not this demo, say what the app does.

Once a maintainer turns GitHub Pages on, `main` publishes it at
<https://afrikaburn-open-source-contributors.github.io/ab-container-app/>.

## What you can do in it

The start page lists 21 journeys for four people, all from the repository's fictional
cast ([`AGENTS.md`](../AGENTS.md) §Cast):

| Person | Who you are | Journeys |
| --- | --- | --- |
| Project lead | Alice Hatter, on a phone | Sign in, register and confirm containers, request transport, see the slot outcome and ask for changes, build week and after, claim containers from 2026 |
| Collection person | Ren Notfound, on a phone, offline | Delivery day: find the container, check it in, mark it packed |
| Driver | Jabu, on a phone, offline | Delivery, staging and collection runs |
| Coordinator | Kim van Zyl, on a desktop | Set up the edition, requests, slot assignment, staging, build week, after the event, registry, payments and messages, the 2026 migration, reports and access |

The bar at the top of every screen lets you:

- **switch person**, to see the same moment from someone else's side;
- **jump to a moment of the year**: setup, requests open, requests closed, slots sent,
  build week, after the event. Each loads sample data for that moment;
- **move the clock on** 15 minutes at a time;
- **read the emails** the app would send, which never leave the browser;
- **read the open questions**. Screens that depend on one carry a tag with its code;
  switches let you try each answer. A switch is not an answer.

The driver's and collection person's phones have their own online switch: their taps wait
on the phone and reach the coordinator when the phone is back online.

Everything you do in the journeys is kept in this browser only (`localStorage`). Open a second tab to play
two people at once. **Reset** in the bar starts the moment over, and **Night** switches to the dark theme.

## Giving feedback

**Feedback** in the bar lets a product owner point at anything on a screen and say what is
wrong or missing. Hover outlines what you would pick and a click picks it (with a keyboard:
Tab to it and press Enter; Esc cancels), or choose **The whole page**. Each **Proposed**
tag also has **Decide on this proposal**, to say whether the app should do it.

What you send becomes a **public** GitHub issue on this repository, labelled for triage
(`needs-decision` for proposals). The page, the person you are playing, the moment of the
year and the picked element are added for you, and so are your browser and window size
("Chrome 131 on macOS", "1280×800"); an input's contents never are. A screenshot is
optional: capture this tab, or attach a picture. Either is redrawn before it is sent, so
a photo's location data stays on your device. The name you give is shown on the issue as
not verified.

Without the `NEXT_PUBLIC_FIREBASE_*` settings (a local copy, a fork) the panel says feedback
isn't switched on and sends nothing. Don't point a local copy at the real project to try
it: every message would file a real, public issue and use up one of the day's 30, and once
App Check is enforced the project refuses writes from anywhere but the published demo
anyway. Test the rules with the emulators instead. The Firebase rules, their tests and the
functions that file the issues are in [`firebase/`](firebase/README.md).

## What it leaves out

- Sign-in. The sign-in screens are there, but every way in just lets you in.
- Payments. Card payments and recorded payments change the sample data and nothing else.
- Access rules, money totals and offline sync done properly. The app does these on the
  server ([`AGENTS.md`](../AGENTS.md) §Hard rules); the demo fakes them in the browser.
- Anything the wireframes and the scope pack don't show. Where the demo has to fill a gap,
  the screen says it is proposed.

## Run it

You need Node 22.6 or later and pnpm 10.

```bash
cd prototype
pnpm install --frozen-lockfile
pnpm dev      # http://localhost:3100
pnpm check    # types, tests and the static build, as CI runs them
```

The tests in [`test/`](test/) cover the status rules the journeys rely on, such as slot
capacity, changes, unpaid containers and the offline queue.

## Stack

The same frontend stack as the Contributors App, for parity: Next.js 16 as a static export,
React 19, Tailwind CSS 4 and TypeScript 6. The reasons for each dependency are in
[ENG-003](../docs/engineering-decisions/eng-003-accepted-a-clickable-demo-on-github-pages.md).
The fonts are Barlow Semi Condensed, under the [SIL Open Font License](src/app/fonts/OFL.txt).

| Where | What |
| --- | --- |
| [`src/app/`](src/app/) | One folder per person: `camp/`, `collection/`, `driver/`, `coordinator/` |
| [`src/lib/`](src/lib/) | The sample data, the moments of the year and the rules that change state |
| [`src/components/`](src/components/) | The demo bar, phone and desktop frames, and shared pieces |

## Publishing

[`.github/workflows/pages.yml`](../.github/workflows/pages.yml) builds the demo and
publishes it to GitHub Pages whenever `main` changes it. To turn it on once, a maintainer
sets **Settings → Pages → Source** to **GitHub Actions**.
