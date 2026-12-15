<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)
Template: feature — new user-visible behaviour.
Prove: it implements an APPROVED specification, and who is affected.
Requirements: Implements only.
-->

<!-- ===== HUMAN START: Summary ===== -->
## Summary

<!-- Fill: why we are doing this. Reasoning only — not what changed. No length cap. -->

<!-- ===== HUMAN END: Summary ===== -->

<!-- ===== AGENT START ===== -->

<!-- What Changed: the capability a user gains, not the files touched. ≤3 sentences AND ≤500 characters. -->
### What Changed

<!-- Requirements: the requirement IDs, pack sections or decision records this change delivers. Implements only. -->
### Requirements
**Implements:**

<!-- Specification: an APPROVED file under docs/specifications/. Required. -->
### Specification
**Approved:** docs/specifications/<file>

<!-- Surfaces and audience. -->
### Surfaces
**Surfaces:** camp-lead · coordinator · collection-person · driver
**Audience:** camp leads | collection persons | coordinators | drivers

<!-- Risk Matrix — Privacy: none|own-camp|staff|third-party|public-path; Access: none|UI-only|server-check; Money: none|display|calculation|payment-status; Offline: none|queued-action|sync-rules; Data durability: none|additive|destructive; Rollback: easy|migrate-forward|hard. Delete any line that does not apply. Never write "n/a". -->
### Risk Matrix
**Privacy:**
**Access:**
**Money:**
**Offline:**
**Data durability:**
**Rollback:**

### Testing
**Gate:** [ ] the gate in AGENTS.md §Commands (none until ENG-001 is accepted)
**Access rules:** [ ] negative cases covered by:
**Offline:** [ ] queued-action / multi-day scenario covered by: (delete if not offline)

<!-- One short line of scope honesty. -->
### Deliberately not in this PR

### Notes for the Reviewer
None.

<!-- ===== AGENT END ===== -->
