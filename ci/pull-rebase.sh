#!/usr/bin/env bash
# Pull with rebase for the commit steps: bash ci/pull-rebase.sh <remote> <branch>   (exit 0 = rebased, ready to push)
# The held-stock lists change in several jobs at once; a conflict there is merged entry by entry (ci/merge-held.mjs;
# 21 Dec 2026: it had thrown away a finished episode's commit). Any other conflict: the rebase is undone, exit 1.
# GIT = the git command to use (with extra settings), default "git".
G="${GIT:-git}"
$G pull -q --rebase "$1" "$2" && exit 0
for i in $(seq 1 20); do
  files=$(git diff --name-only --diff-filter=U)
  [ -n "$files" ] || break
  for f in $files; do
    case "$f" in
      ci/stock/held.json|ci/stock/emergency.json) node ci/merge-held.mjs "$f" || { git rebase --abort; exit 1; } ;;
      *) echo "conflict in $f" >&2; git rebase --abort; echo "could not rebase: conflict in $f" >&2; exit 1 ;;
    esac
  done
  # (a commit that became empty is skipped)
  if git diff --cached --quiet; then git rebase --skip >/dev/null && exit 0; else GIT_EDITOR=true git rebase --continue >/dev/null && exit 0; fi
done
git rebase --abort 2>/dev/null
exit 1
