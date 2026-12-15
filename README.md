# AfrikaBurn Container App

An app to run AfrikaBurn's theme camp container transport. Camps register their
shipping containers once and request transport each year. AfrikaBurn assigns
delivery slots, delivers during build week (with offline tools on site, where there
is no signal), and returns containers to storage after the event. It replaces the
2026 app built on Base44.

**Status: requirements and decisions.** There is no app code yet. A throwaway clickable
demo for product owners lives in [`prototype/`](prototype/README.md) and is published on
GitHub Pages ([ENG-003](docs/engineering-decisions/eng-003-accepted-a-clickable-demo-on-github-pages.md)).

## Start here

| If you want to… | Read |
| --- | --- |
| Understand what the app must do | [`docs/requirements/requirements.md`](docs/requirements/requirements.md) |
| See what's decided and what's still open | [`docs/requirements/decisions-record.md`](docs/requirements/decisions-record.md) |
| Read the original scope, flows and wireframes | [`docs/requirements/scope/`](docs/requirements/scope/README.md) (frozen) |
| Write or review a specification | [`docs/specifications/`](docs/specifications/README.md) |
| Answer the developer questions (stack, hosting, offline) | [`docs/engineering-decisions/`](docs/engineering-decisions/README.md) |
| See the design system, its tokens and the clickable wireframes | [`docs/design/`](docs/design/README.md) |
| Contribute | [`CONTRIBUTING.md`](CONTRIBUTING.md), then [`docs/README.md`](docs/README.md) |
| Work on it as an AI agent | [`AGENTS.md`](AGENTS.md) |

The wireframes are HTML files in `docs/requirements/scope/`. Download one and open it in a
browser.

## How it is run

Self-governing ([`GOVERNANCE.md`](GOVERNANCE.md)): the product owners decide what the
app does, a maintainer interprets that into specifications and builds it. People:
[`MAINTAINERS.md`](MAINTAINERS.md).

**Never put real personal data in this repository.** The 2026 Base44 export in
particular is held privately and never committed. Security and privacy problems are
reported privately: [`SECURITY.md`](SECURITY.md).

## Related

- [`ab-gas-app`](https://github.com/afrikaburn-open-source-contributors/ab-gas-app):
  the Gas App, which reuses this app's offline and sign-off patterns.
- [`ab-contributors-app`](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app):
  the AfrikaBurn Contributors App, the source of sign-in and camp data
  ([ENG-002](docs/engineering-decisions/eng-002-accepted-sign-in-and-camp-data-from-the-contributors-app.md)).

## Licence

None chosen yet (open question L1). The repository is public but not yet licensed
for reuse.
