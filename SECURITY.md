# Security

This repository is public. The app it describes will hold real personal information:
names, email addresses and phone numbers of camp contacts and collection persons, and photos and signatures captured as proof of delivery. Please read this before you go looking for anything.

## Reporting a vulnerability

**Use GitHub's private vulnerability reporting**: the _Security_ tab → _Report a
vulnerability_. It opens a private thread visible only to the maintainers.

Don't open a public issue for a security or privacy problem, and don't post it in a
pull request, a discussion or a chat group. If private reporting is unavailable, contact
a maintainer in [`MAINTAINERS.md`](MAINTAINERS.md) and say only that you have something
to report; wait for a private channel before sending details.

Include, as far as you can: what an attacker could do (one sentence), the steps to
reproduce it, which part of the app it affects, and whether you think it has been
exploited.

This is a volunteer project: expect an acknowledgement in days rather than hours.

## Never test against a live deployment

There is no deployment of the app yet. The clickable demo on GitHub Pages holds no real
data: it keeps made-up data in your own browser. When the app is deployed, it will hold
real people's data, and:

- never create accounts or any other records on it to test a theory;
- never try to reach another person's data there, even to show that you can;
- never run scanners, fuzzers or load tests against it;
- if you stumble into someone else's data by accident, stop, don't save it, and report it.

Run it locally, with fictional data.

## What we consider in scope

Anything that lets someone:

- read a phone number, email or delivery photo they should not see: another camp's data, or a delivery that is not theirs
- act as another account, or raise their own role (collection person to camp lead, camp lead to coordinator)
- claim someone else's containers, or reuse a claim or invite link
- mark a container delivered, or change a request, price or payment status, without the right role
- replay or forge a queued offline action so the server applies it twice, or for the wrong person

Out of scope: missing security headers with no demonstrated impact, rate-limit tuning
opinions, findings that need an already-compromised device, and anything only reachable
by someone who legitimately holds the permission.

## For contributors

- **Never commit a secret**: API keys, database URLs, tokens. If you do, say so
  immediately. Rotating it is quick; force-pushing over it does not remove it from
  copies other people already fetched.
- **Never commit real personal data or a raw export.** The 2026 Base44 export in particular is held privately and never committed.
- **Access is enforced on the server.** Hiding a control is never the boundary.
- **Don't weaken a check to make a test pass.** If a check is in your way, it is
  probably there for a reason; ask.
- **Dependencies are deliberate.** Each one is checked before it is added
  ([`AGENTS.md`](AGENTS.md) §Hard rules). GitHub Actions are pinned to a commit.

Privacy rules and incident runbooks:
[`docs/compliance-and-incident-response.md`](docs/compliance-and-incident-response.md).

## Repository settings

Set by a maintainer in _Settings_, not by a pull request:

- **Private vulnerability reporting**: on.
- **Secret scanning with push protection**: on. Push protection blocks a commit that
  contains a known secret format, rather than reporting it afterwards.
- **Dependabot alerts and security updates**: on.
- **Branch protection on `main`**: off while there is one maintainer; the target
  configuration is in [`GOVERNANCE.md`](GOVERNANCE.md) §Branch protection.
