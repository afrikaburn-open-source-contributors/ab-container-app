#!/usr/bin/env bash
# Tests for check-commit-title.sh. Run: scripts/check-commit-title.test.sh
# Every rule has a case that must FAIL, so a check that silently passes
# everything is caught.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
check="$here/check-commit-title.sh"
failures=0

expect() { # expect pass|fail "title"
  if "$check" "$2" 2>/dev/null; then got=pass; else got=fail; fi
  if [ "$got" != "$1" ]; then
    printf 'FAIL: expected %s, got %s: "%s"\n' "$1" "$got" "$2"
    failures=$((failures + 1))
  fi
}

expect pass "docs(requirements): record the payment-mode decision"
expect pass "docs(requirements,specs): split the request wizard spec"
expect pass "feat(repo)!: drop the legacy import"
expect pass "chore: tidy whitespace"
expect pass "ci(repo): pin the checkout action"
expect pass "Merge pull request #12 from someone/branch"
expect pass 'Revert "docs(specs): add the slot spec"'
expect pass "fixup! docs(specs): add the slot spec"

expect fail ""
expect fail "update docs"
expect fail "Docs(requirements): wrong case type"
expect fail "docs(accounts): scope that does not exist"
expect fail "docs(requirements) missing colon"
expect fail "docs(requirements):missing space"
expect fail "docs(requirements): Capitalised subject"
expect fail "docs(requirements): ends with a full stop."
expect fail "docs(requirements): $(printf 'x%.0s' $(seq 1 60))"
expect fail "feature(specs): not a type"

# --file reads the first non-comment line.
tmp="$(mktemp)"
printf '# a comment\n\ndocs(specs): add the slot spec\n\nbody text\n' > "$tmp"
"$check" --file "$tmp" || { echo "FAIL: --file with a good message"; failures=$((failures + 1)); }
printf 'Bad message\n' > "$tmp"
if "$check" --file "$tmp" 2>/dev/null; then echo "FAIL: --file with a bad message passed"; failures=$((failures + 1)); fi
rm -f "$tmp"

if [ "$failures" -gt 0 ]; then echo "$failures failure(s)"; exit 1; fi
echo "check-commit-title: all cases behave"
