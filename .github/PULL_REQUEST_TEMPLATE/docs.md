<!--
TITLE: Conventional Commits with a scope — see CONTRIBUTING.md.
    type(scope): imperative subject, lowercase, no full stop, <=72 chars
Scopes: requirements · specs · eng · repo · prototype (+ code workspaces once they exist)
Template: docs — requirements, decisions, specifications, process. No runtime behaviour.
Requirements: Modifies (requirements / decisions) OR Implements (a specification citing IDs) OR Exempt (process / hygiene).
  Fill EXACTLY ONE and delete the other two. Never mix Implements and Modifies.
Product intent changed → cite the decision record that records the product owners' decision (GOVERNANCE.md).
-->

<!-- ===== HUMAN START: Summary ===== -->
## Summary

<!-- Fill: why we are doing this. Reasoning only — not what changed. No length cap. -->

<!-- ===== HUMAN END: Summary ===== -->

<!-- ===== AGENT START ===== -->

<!-- What Changed: which docs, and the effect for a reader. ≤3 sentences AND ≤500 characters. -->
### What Changed

### Requirements
**Modifies:**
**Implements:**
**Exempt:**

### Corpus
requirements | decision-record | specifications | engineering-decisions | process

<!-- Required when Requirements = Modifies. -->
### Change record
**Entry:** (date and title in requirements-change-record.md / N/A — decision only / N/A — not Modifies)

<!-- Required when product intent changes: the decision record (and minutes) recording the product owners' decision. -->
### Product-owner decision
**Changes product intent:** yes | no
**Recorded in:**

### Reader impact
none | contributors | maintainers | product owners | stakeholders

### Testing
**Docs checks:** [ ] `python3 scripts/check-docs.py` passes
**Docs review:** [ ] accuracy; every claim cites its source

### Notes for the Reviewer
None.

<!-- ===== AGENT END ===== -->
