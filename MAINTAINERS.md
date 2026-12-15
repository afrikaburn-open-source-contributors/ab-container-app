# Maintainers

See [`GOVERNANCE.md`](GOVERNANCE.md) for what each role does and how it changes. Contact
maintainers through GitHub: a private [security advisory](../../security/advisories/new)
for anything sensitive, or an @-mention in an issue or pull request for anything else.
There is no published email alias.

## Product owners

Decide product questions. They don't work in this repository: the engineers take
questions and proposed decisions to them, and record their answers.

| Name | Role |
| --- | --- |
| Finlay (Fin) | Wrote the v1.0 scope pack |
| Graeme | Project liaison; Container and Gas project lead |

## Maintainers

Review and merge pull requests, write specifications, interpret the requirements, record
the product owners' decisions, and build the app.

| Handle | Areas | Notes |
| --- | --- | --- |
| [@BeyersNel](https://github.com/BeyersNel) | All | Sole maintainer at time of writing |

## Infrastructure custody

| Item | Who can recover it | Notes |
| --- | --- | --- |
| Clickable demo on GitHub Pages | Maintainers with admin on this repository | Built by `.github/workflows/pages.yml`; no secrets, no real data |

The app itself is not deployed yet. When it is, list here who can recover each account and
secret. [`GOVERNANCE.md`](GOVERNANCE.md) requires at least two people for each.

## Becoming a maintainer

A contributor with a sustained, trusted record (code, review, specifications or triage)
may be proposed by a maintainer and added by consensus, in a pull request that updates
this file.
