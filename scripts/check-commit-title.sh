#!/usr/bin/env bash
# Checks one commit or pull-request title against the convention in
# CONTRIBUTING.md §Commit and pull-request titles:
#
#   type(scope): imperative subject      lowercase start, no full stop, <= 72 chars
#
# No dependencies, on purpose: this repository installs nothing.
#
#   scripts/check-commit-title.sh "docs(requirements): record the payment decision"
#   scripts/check-commit-title.sh --file .git/COMMIT_EDITMSG     # first non-comment line
#
# Keep TYPES and SCOPES in step with CONTRIBUTING.md. When code arrives, add its
# workspaces to SCOPES in the pull request that creates them.
set -euo pipefail

TYPES="feat|fix|perf|refactor|test|docs|build|ci|chore|revert"
SCOPES="requirements|specs|eng|sources|repo"
MAX=72

if [ "${1:-}" = "--file" ]; then
  title="$(grep -v '^#' "$2" | sed -n '/[^[:space:]]/{p;q;}')"
else
  title="${1:-}"
fi
# Trailing whitespace is never meaningful in a title.
title="$(printf '%s' "$title" | sed 's/[[:space:]]*$//')"

fail() {
  printf 'Bad title: "%s"\n  %s\n  Expected: type(scope): imperative subject  (see CONTRIBUTING.md)\n' "$title" "$1" >&2
  exit 1
}

# Written by git or GitHub, not by a person, and squashed away on merge.
case "$title" in
  "Merge "* | 'Revert "'* | "fixup! "* | "squash! "* | "amend! "*) exit 0 ;;
esac

[ -n "$title" ] || fail "The title is empty."
[ "${#title}" -le "$MAX" ] || fail "It is ${#title} characters; the limit is $MAX."

scope_list="($SCOPES)(,($SCOPES))*"
pattern="^($TYPES)(\(${scope_list}\))?!?: (.+)$"
if ! printf '%s' "$title" | grep -Eq "$pattern"; then
  if printf '%s' "$title" | grep -Eq "^($TYPES)\([^)]*\)!?: "; then
    fail "Unknown scope. Allowed: ${SCOPES//|/, } (comma-separate several)."
  fi
  fail "It does not start with one of: ${TYPES//|/, }, an optional (scope) and \": \"."
fi

subject="${title#*: }"
case "$subject" in
  [A-Z]*) fail "The subject starts with a capital letter. Use lowercase." ;;
  *.) fail "The subject ends with a full stop." ;;
esac
exit 0
