<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)
Template: fix — correcting broken behaviour.
Prove: the bug is real and cannot return silently (Regression proof).
Requirements: Implements OR Exempt — delete the unused line.
-->

<!-- ===== HUMAN START: Summary ===== -->
## Summary

<!-- Fill: why we are doing this. Reasoning only — not what changed. No length cap. -->

<!-- ===== HUMAN END: Summary ===== -->

<!-- ===== AGENT START ===== -->

<!-- What Changed: what was broken and what the fix does. ≤3 sentences AND ≤500 characters. -->
### What Changed

### Requirements
**Implements:**
**Exempt:**

### Severity
user-blocking | wrong-data | wrong-money | cosmetic | tooling-only

<!-- LOAD-BEARING: the test that fails without this change and passes with it. Break the fix on purpose and watch it go red. -->
### Regression proof

### Reproduced on main
**Yes / no:**
**How:**

### Surfaces
**Surfaces:** camp-lead · coordinator · collection-person · driver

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
**Regression named above:** [ ] covered by:

### Notes for the Reviewer
None.

<!-- ===== AGENT END ===== -->
