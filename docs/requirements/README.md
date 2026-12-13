# Requirements

The **source of truth** for what the Container App must do, for whom, and why. Product
owners decide what goes in it ([`GOVERNANCE.md`](../../GOVERNANCE.md)).

> **Authoritative file:** [`requirements.md`](requirements.md)
>
> Upstream: the frozen scope pack in [`../sources/`](../sources/README.md).
> Downstream: [`../specifications/`](../specifications/README.md), then code.
> Full precedence: [`../README.md`](../README.md).

## When Requirements may change

Only when the product owners decide something that affects what the app must do:
in a meeting, a discussion, or by accepting a decision record. Make the change in a
pull request, append the change record, and get a product owner's approval. Never
change a requirement to match code that was built without one.

## Layout

| Path | Role |
| ---- | ---- |
| `requirements.md` | The requirements, each with a stable `PREFIX-NNN` ID |
| `requirement-index.md` | Every ID, one row each |
| `requirements-change-record.md` | Append-only log of changes to `requirements.md` only |
| `decisions-record.md` + `decisions-record/` | Product decisions (WHAT / WHY) and the open questions list |
| `member-list.md`, `links.md` | People (by role) and references |
| `meeting-minutes/` | Notes from product-owner and stakeholder meetings |
| `AGENTS.md` | How to edit **this** folder |
