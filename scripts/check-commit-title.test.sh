#!/usr/bin/env bash
# Tests for check-commit-title.sh. Run: scripts/check-commit-title.test.sh
# Every rule has a case that must FAIL, so a check that silently passes everything is
# caught. The whole suite runs under several locales, because the first version passed
# under C.UTF-8 and failed under en_US.UTF-8.
set -uo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
check="$here/check-commit-title.sh"
failures=0

run() { # run pass|fail <locale> <args...>
  local want="$1" loc="$2"; shift 2
  if LC_ALL="$loc" LANG="$loc" "$check" "$@" >/dev/null 2>&1; then got=pass; else got=fail; fi
  if [ "$got" != "$want" ]; then
    printf 'FAIL [%s]: expected %s, got %s: %s\n' "$loc" "$want" "$got" "$*"
    failures=$((failures + 1))
  fi
}

seventy_two="docs(requirements): $(printf 'x%.0s' $(seq 1 52))"   # exactly 72 characters
seventy_three="${seventy_two}x"

for loc in C en_US.UTF-8 en_ZA.UTF-8; do
  run pass "$loc" "docs(requirements): record the payment-mode decision"
  run pass "$loc" "docs(requirements,specs): split the request wizard spec"
  run pass "$loc" "feat(repo)!: drop the legacy import"
  run pass "$loc" "chore: tidy whitespace"
  run pass "$loc" "ci(repo): pin the checkout action"
  run pass "$loc" "docs(specs): add the zone b slot rules"
  run pass "$loc" "feat(prototype): add the coordinator day board"
  run pass "$loc" "$seventy_two"
  run fail "$loc" "$seventy_three"

  # Git-generated titles: allowed for commits, never for a pull-request title.
  run pass "$loc" "Merge pull request #12 from someone/branch"
  run pass "$loc" 'Revert "docs(specs): add the slot spec"'
  run pass "$loc" "fixup! docs(specs): add the slot spec"
  run fail "$loc" --pr-title "Merge anything goes here, at any length at all, well past the limit"
  run fail "$loc" --pr-title "fixup! anything goes"
  run fail "$loc" --pr-title 'Revert "docs(specs): add the slot spec"'
  run pass "$loc" --pr-title "docs(repo): seed the repository"

  run fail "$loc" ""
  run fail "$loc" "update docs"
  run fail "$loc" "Docs(requirements): wrong case type"
  run fail "$loc" "docs(accounts): scope that does not exist"
  run fail "$loc" "docs(sources): a scope that was removed"
  run fail "$loc" "docs(requirements) missing colon"
  run fail "$loc" "docs(requirements):missing space"
  run fail "$loc" "docs(requirements): Capitalised subject"
  run fail "$loc" "docs(requirements): ends with a full stop."
  run fail "$loc" "feature(specs): not a type"
done

# --file reads the first non-comment line, and survives a very large message
# (git commit -v appends the diff, uncommented, after a scissors line).
tmp="$(mktemp)"
printf '# a comment\n\ndocs(specs): add the slot spec\n\nbody text\n' > "$tmp"
run pass C --file "$tmp"
printf 'Bad message\n' > "$tmp"
run fail C --file "$tmp"
{ echo "docs(specs): add a spec"; echo; echo "# ------------------------ >8 ------------------------"
  for i in $(seq 1 40000); do echo "+diff line $i padding the message out to a large size"; done; } > "$tmp"
run pass C --file "$tmp"
run pass en_US.UTF-8 --file "$tmp"
rm -f "$tmp"
run fail C --file

if [ "$failures" -gt 0 ]; then echo "$failures failure(s)"; exit 1; fi
echo "check-commit-title: all cases behave"
