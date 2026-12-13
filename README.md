# AfrikaBurn Container App

An app to run AfrikaBurn's theme camp container transport: camps register their shipping containers once,
request transport each year, and AfrikaBurn assigns delivery slots, delivers during build week (with offline
tools on site) and returns containers to storage after the event. It replaces the 2026 app built on Base44.

**Status: scoping.** There is no code here yet. This repository holds the build scope.

## Start here

- [`scope/README.md`](scope/README.md): the build scope, how to read it, and the suggested build order.
- [`scope/DECISIONS.md`](scope/DECISIONS.md): what's decided and what's still open. It overrides the rest of the
  scope.
- [`scope/10-developer-questions.md`](scope/10-developer-questions.md): questions for whoever builds it.
- Wireframes: `scope/Container App — Flows.html` and `scope/Container App — Camp Lead Flows.html`. Download one
  and open it in a browser.

## Related

- [ab-gas-app](https://github.com/afrikaburn-open-source-contributors/ab-gas-app): the Gas App scope, which
  reuses this app's offline and sign-off patterns.
- [ab-contributors-app](https://github.com/afrikaburn-open-source-contributors/ab-contributors-app): the
  AfrikaBurn Contributors App (Quagga Portal), whose login, camps and roles this app may share
  (`DECISIONS.md` Q8).

## Personal data

The 2026 Base44 export contains names, email addresses and phone numbers. It is **never** committed to this
repository. See [`scope/migration/base44-export/README.md`](scope/migration/base44-export/README.md).
