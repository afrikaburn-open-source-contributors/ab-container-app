<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
    e.g. docs(requirements): record the payment-mode decision
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)

This file is a ROUTER only. Pick a typed template below (or via gh):
  gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<type>.md
-->

## Pick a PR template

GitHub has no PR template chooser. Click the type that matches this change; the
compare page reloads with that body. Fill **Summary** yourself; the sections after
it may be filled by an agent (see CONTRIBUTING.md).

- [Feature](?expand=1&template=feature.md): new user-visible behaviour · links an **approved specification**
- [Fix](?expand=1&template=fix.md): correcting broken behaviour · proves the bug is real (**Regression proof**)
- [Security](?expand=1&template=security.md): access control, privacy, money, auth · proves the **server** boundary
- [Docs](?expand=1&template=docs.md): requirements, decisions, specifications, process
- [Chore](?expand=1&template=chore.md): dependencies, CI, tooling · proves behaviour is unchanged

If none fit, use **Feature** or **Chore** and say so under Notes for the Reviewer.
