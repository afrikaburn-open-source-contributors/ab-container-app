#!/usr/bin/env bash
# Tests for check-docs.py: copies the repository, checks the copy passes, then breaks it in
# one way at a time and expects a failure each time. Run: scripts/check-docs.test.sh
set -uo pipefail
root="$(cd "$(dirname "$0")/.." && pwd)"
failures=0
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT

fresh() { rm -rf "$work/repo"; mkdir -p "$work/repo"; (cd "$root" && tar --exclude=.git -cf - .) | (cd "$work/repo" && tar -xf -); }
check() { python3 "$work/repo/scripts/check-docs.py" >/dev/null 2>&1; }
expect_fail() { # expect_fail "<what>" <python that edits files under repo/>
  fresh
  (cd "$work/repo" && python3 -c "$2") || { echo "FAIL: could not apply: $1"; failures=$((failures + 1)); return; }
  if check; then echo "FAIL: not caught: $1"; failures=$((failures + 1)); fi
}

fresh
check || { echo "FAIL: the unmodified repository does not pass"; python3 "$work/repo/scripts/check-docs.py"; exit 1; }

R=docs/requirements/requirements.md
expect_fail "a broken link" "open('docs/README.md','a').write('\n[x](does-not-exist.md)\n')"
expect_fail "a missing anchor" "open('docs/README.md','a').write('\n[x](requirements/requirements.md#no-such-heading)\n')"
expect_fail "a duplicate ID" "
import re; t=open('$R').read(); m=re.search(r'^- \*\*([A-Z]+-\d{3})\*\* .*\$', t, re.M)
open('$R','w').write(t.replace(m.group(0), m.group(0)+'\n'+m.group(0), 1))"
expect_fail "a gap in the numbering" "
import re; t=open('$R').read(); m=re.search(r'^- \*\*(GOAL-001)\*\*', t, re.M)
open('$R','w').write(t.replace('**GOAL-001**', '**GOAL-000**', 1))"
expect_fail "the index out of step" "
t=open('$R').read(); open('$R','w').write(t.replace('**GOAL-001** ', '**GOAL-001** Edited. ', 1))"
expect_fail "a cited ID that does not exist" "open('docs/triage.md','a').write('\nSee GOAL-999.\n')"
expect_fail "a prefix that does not exist" "open('docs/triage.md','a').write('\nSee ZZZ-* for more.\n')"
expect_fail "a decision status that disagrees with its filename" "
import glob; p=sorted(glob.glob('docs/requirements/decisions-record/decision-001-*.md'))[0]
t=open(p).read(); open(p,'w').write(t.replace('Status: accepted','Status: proposed'))"

if [ "$failures" -gt 0 ]; then echo "$failures failure(s)"; exit 1; fi
echo "check-docs: all cases behave"
