#!/usr/bin/env bash
# Checks one commit or pull-request title against the convention in
# CONTRIBUTING.md §Commit and pull-request titles:
#
#   type(scope): imperative subject      lowercase start, no full stop, <= 72 chars
#
# No dependencies, on purpose: this repository installs nothing.
#
#   scripts/check-commit-title.sh "docs(requirements): record the payment decision"
#   scripts/check-commit-title.sh --file .git/COMMIT_EDITMSG    # first non-comment line (the hook)
#   scripts/check-commit-title.sh --pr-title "<title>"          # strict: what CI checks
#
# --pr-title allows none of the exemptions below. Pull requests are squash-merged, so
# the pull-request title becomes the commit on main and must always conform.
#
# Keep TYPES and SCOPES in step with CONTRIBUTING.md. When code arrives, add its
# workspaces to SCOPES in the pull request that creates them.
set -euo pipefail

# Character ranges such as [A-Z] follow the locale. Under en_US.UTF-8, macOS's bash 3.2
# matches lowercase letters with [A-Z], which rejected almost every valid title. Pin the
# locale so the rules mean the same thing on every machine.
export LC_ALL=C

TYPES="feat|fix|perf|refactor|test|docs|build|ci|chore|revert"
SCOPES="requirements|specs|eng|repo|prototype"
MAX=72

strict=0
case "${1:-}" in
  --file)
    [ -n "${2:-}" ] || { echo "usage: $0 --file <message-file>" >&2; exit 2; }
    # One awk process, no pipe: a pipe into an early-exiting reader dies of SIGPIPE when
    # the message is large (git commit -v appends the whole diff).
    title="$(awk '!/^#/ && NF { print; exit }' "$2")"
    ;;
  --pr-title)
    strict=1
    title="${2:-}"
    ;;
  *)
    title="${1:-}"
    ;;
esac
# Trailing whitespace is never meaningful in a title.
title="$(printf '%s' "$title" | sed 's/[[:space:]]*$//')"

fail() {
  printf 'Bad title: "%s"\n  %s\n  Expected: type(scope): imperative subject  (see CONTRIBUTING.md)\n' "$title" "$1" >&2
  exit 1
}

# Written by git, not by a person, and squashed away on merge. Never allowed in a
# pull-request title.
if [ "$strict" -eq 0 ]; then
  case "$title" in
    "Merge "* | 'Revert "'* | "fixup! "* | "squash! "* | "amend! "*) exit 0 ;;
  esac
fi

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
  [ABCDEFGHIJKLMNOPQRSTUVWXYZ]*) fail "The subject starts with a capital letter. Use lowercase." ;;
  *.) fail "The subject ends with a full stop." ;;
esac
exit 0
