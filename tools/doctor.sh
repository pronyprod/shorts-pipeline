#!/usr/bin/env bash
# The doctor, run by a session on the laptop (report only, changes nothing): bash tools/doctor.sh
# Also: bash tools/doctor.sh dispatch ... -> node ci/dispatch.mjs ... with the same credentials.
# Credentials: the GitHub token from git's credential helper, the sheet key from the secrets folder next to the repo.
# Nothing is printed or written.
set -uo pipefail
cd "$(dirname "$0")/.."
S="$(cd .. && pwd)/shorts-pipeline-secrets"
GH_TOKEN="$(printf 'protocol=https\nhost=github.com\n\n' | git credential fill 2>/dev/null | sed -n 's/^password=//p')"
[ -n "$GH_TOKEN" ] || { echo "doctor: no GitHub token from git credential fill"; exit 1; }
SA=""
for f in "$S"/*.json; do grep -q '"type": *"service_account"' "$f" 2>/dev/null && SA="$f" && break; done
[ -n "$SA" ] || { echo "doctor: no service-account key in the secrets folder"; exit 1; }
export GH_TOKEN GITHUB_REPOSITORY="pronyprod/shorts-pipeline"
GOOGLE_SA_JSON="$(cat "$SA")"; SHEET_ID="$(tr -d '\r\n' < "$S/SHEET_ID.txt")"; export GOOGLE_SA_JSON SHEET_ID
# the cloud's PAUSED_CHANNELS, so paused channels are skipped the same way
PAUSED_CHANNELS="$(curl -s -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/$GITHUB_REPOSITORY/actions/variables/PAUSED_CHANNELS" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{console.log(JSON.parse(d).value??"")}catch{console.log("")}})')"
export PAUSED_CHANNELS
# FAKTA_VOICE_B (owner 10 Dec 2026): the door counts voice A only while voice B is off (ci/rules.mjs geminiLeft)
FAKTA_VOICE_B="$(curl -s -H "Authorization: Bearer $GH_TOKEN" "https://api.github.com/repos/$GITHUB_REPOSITORY/actions/variables/FAKTA_VOICE_B" | node -e 'let d="";process.stdin.on("data",c=>d+=c).on("end",()=>{try{console.log(JSON.parse(d).value??"off")}catch{console.log("off")}})')"
export FAKTA_VOICE_B
git fetch -q origin main 2>/dev/null
if [ "$(git rev-parse HEAD)" != "$(git rev-parse origin/main)" ]; then
  echo "doctor: note: this checkout is not at origin/main (state files may be old); git pull first for exact results"
fi
if [ "${1:-}" = dispatch ]; then shift; exec node ci/dispatch.mjs "$@"; fi
exec node ci/doctor.mjs --local "$@"
