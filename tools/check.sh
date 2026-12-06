#!/usr/bin/env bash
# Before EVERY push from a session (owner 7 Dec 2026, shared/RELIABILITY_PLAN.md): the secrets scan, the regression
# tests and the push-time rule. Exit 1 = do not push.
#   bash tools/check.sh
set -uo pipefail
cd "$(dirname "$0")/.."
fail=0
bash tools/scan.sh || fail=1
out="$(node --test "ci/test/*.test.mjs" 2>&1)"
echo "$out" | grep -E "^ℹ (pass|fail|skipped)"
echo "$out" | grep -q "^ℹ fail 0" || { echo "$out" | grep -E -A12 "^✖|not ok" | head -60; echo "TESTS FAILED. Do not push."; fail=1; }
m=$(( ( 10#$(date -u +%H) * 60 + 10#$(date -u +%M) + 420 ) % 1440 ))
if [ "$m" -ge 1110 ] && [ "$m" -lt 1410 ]; then echo "18:30-23:30 WIB: no push now (owner rule)."; fail=1; fi
[ "$fail" = 0 ] && echo "check: all clear (also confirm no episode or Reels run is active before pushing)"
exit $fail
