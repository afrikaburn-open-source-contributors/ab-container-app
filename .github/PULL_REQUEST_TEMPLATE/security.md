<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)
Template: security — access control, privacy, money, auth, sessions, offline credentials.
Prove: the SERVER boundary. Hiding something in the UI is never the boundary.
Requirements: Implements OR Exempt — delete the unused line.
-->

<!-- ===== HUMAN START: Summary ===== -->
## Summary

<!-- Fill: why we are doing this. Reasoning only — not what changed. No length cap. -->

<!-- ===== HUMAN END: Summary ===== -->

<!-- ===== AGENT START ===== -->

<!-- What Changed: access / privacy / money behaviour. ≤3 sentences AND ≤500 characters. -->
### What Changed

### Requirements
**Implements:**
**Exempt:**

### Boundary
server-check | session | data-projection | audit | offline-credential

<!-- LOAD-BEARING. Which server-side check, which data, which audience. -->
### Check / audience
**Check(s):**
**Data:**
**Audience:**

<!-- One sentence: what someone acting in bad faith cannot do after this change. -->
### What a malicious user cannot do after this

<!-- Privacy and Access are REQUIRED here. Others optional. -->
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
**Negative access cases:** [ ] covered by: (user A cannot see camp B's data, and so on)

### Notes for the Reviewer
None.

<!-- ===== AGENT END ===== -->
