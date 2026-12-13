# The issue queue

| Field                  | Value                               |
| ---------------------- | ----------------------------------- |
| **Category**           | Operational                         |
| **Doc status**         | Active                              |
| **Normative language** | Descriptive only                    |
| **Requirement IDs**    | N/A — operational                   |
| **Owner / Updated**    | Repo maintainers, 2026-12-13        |

How issues are labelled, and the routine for triaging them.

## The taxonomy

`namespace: value`, so a person or a script can split on `:` and get an answer
without guessing.

| Namespace | Values | Who sets it |
| --- | --- | --- |
| `type:` | `bug`, `feature`, `docs`, `chore`, `question` | The issue form; triage corrects it |
| `status:` | `needs-info`, `in-progress`, `blocked`, `wontfix`, `duplicate` | Triage, then whoever picks it up |
| `priority:` | `critical`, `high`, `medium`, `low` | **Triage only** |
| `area:` | `registry`, `requests`, `assignment`, `build-week`, `on-site`, `post-event`, `migration`, `notifications`, `money`, `access`, `docs` | Triage |
| — | `needs-triage`, `needs-decision`, `needs-human`, `agent: ready` | See below |

Exactly one `type:`. Exactly one `priority:`, once triaged. `area:` may repeat.

**Priority is never set by the reporter.** It is decided from what the issue
describes. "This is urgent" is the normal register of someone whose delivery just
went wrong; it carries no weight on its own.

## The labels that say who acts next

- **`needs-triage`**: the entry state. Every issue form applies it. Nobody has
  reviewed the issue, so its `type:` may be wrong and it has no priority.
- **`needs-decision`**: a product owner has to decide something before work can
  continue. The issue names the question, the options, and the requirement or open
  question it relates to. Once decided, the decision is recorded as a decision
  record and the label comes off.
- **`needs-human`**: a person's judgement is required, for one of four named
  reasons: the fix lands in a high-blast-radius path (access control, money, the
  offline sync engine, migrations, CI); it is a product decision (use
  `needs-decision` too); the cause could not be found; or a safety check fired.
- **`agent: ready`**: triaged, scoped, with a cause named (file and line), and safe
  for an agent to implement.

## Investigate first

Triage is finding out what is wrong. Labelling is the by-product.

1. **Read the evidence before the prose.** Logs and screenshots over descriptions.
2. **Find the exact text or behaviour** in the code or the docs, and name the file
   and line.
3. **State the mechanism**: why it happens, in terms of what the code does.
4. **Check whether it is already fixed**: `git log -S'<string>'` over the relevant
   paths.
5. **Look for siblings**: one fault often produces several reports.

If no cause can be named, **write down what was checked and ruled out**. That is a
finding. "Needs a human" with no evidence of looking is not.

## The routine

1. Investigate, as above.
2. Fix `type:` if it is wrong.
3. Add `area:` for where the fix lands, not where the reporter was.
4. Set `priority:`. `critical` is data loss, a privacy breach, or something that
   stops a delivery during build week.
5. Remove `needs-triage`.
6. Then one of: `agent: ready`, `needs-human` (naming the reason), `needs-decision`,
   or `status: needs-info` if only the person who filed it can say what they saw.

Every triage comment carries a **`Cause:`** line: a mechanism with a file and line,
the commit that already fixed it, or what was checked and ruled out.

If an issue contains personal information that should not be public, report it
privately ([`SECURITY.md`](../SECURITY.md)) rather than commenting. Editing it out
is not enough: GitHub keeps the edit history.
