<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)
Template: chore — dependencies, CI, tooling, refactors with no behaviour change.
Prove: this is not a behaviour change in disguise.
Requirements: Exempt only.
-->

<!-- ===== HUMAN START: Summary ===== -->
## Summary

<!-- Fill: why we are doing this. Reasoning only — not what changed. No length cap. -->

<!-- ===== HUMAN END: Summary ===== -->

<!-- ===== AGENT START ===== -->

<!-- What Changed: tooling / deps / CI / refactor. ≤3 sentences AND ≤500 characters. Behaviour changed? Use feature or fix. -->
### What Changed

### Requirements
**Exempt:**

### Kind
deps | CI | tooling | refactor | repo-hygiene

<!-- Deps PRs: was the package and its publisher checked? Delete otherwise. -->
### Dependency check
**Packages:**
**Checked:**

<!-- LOAD-BEARING. accidental-risk → say what you ran under Testing. -->
### Behaviour unchanged
affirmed | accidental-risk

### Testing
**Gate:** [ ] the gate in AGENTS.md §Commands (none until ENG-001 is accepted)

### Notes for the Reviewer
None.

<!-- ===== AGENT END ===== -->
