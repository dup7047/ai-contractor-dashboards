#!/usr/bin/env bash
# Single integrator: merges gate-passed ledger tasks into MQ_TARGET, gating each.
# Usage: MQ_TARGET=<branch> LEDGER=<tasks.json> [GATE_CMD=...] bash scripts/merge-queue.sh
set -u

TARGET="${MQ_TARGET:-}"
LEDGER="${LEDGER:-}"
STATUS_DIR="${MQ_STATUS_DIR:-./status}"
GATE_CMD="${GATE_CMD:-bash /workspace/harness/scripts/gate.sh main}"

if [ -z "$TARGET" ] || [ -z "$LEDGER" ]; then
  echo "MQ: MQ_TARGET and LEDGER are required" >&2
  exit 64
fi
if { [ "$TARGET" = main ] || [ "$TARGET" = master ]; } && [ "${MQ_ALLOW_MAIN:-0}" != 1 ]; then
  echo "MQ: refusing to run against $TARGET (set MQ_ALLOW_MAIN=1)" >&2
  exit 64
fi
if [ -n "$(git status --porcelain)" ]; then
  echo "MQ: working tree is dirty" >&2
  exit 65
fi

exec 9>"${MQ_LOCK:-/tmp/acd-merge-queue.lock}"
if ! flock -n 9; then
  echo "MQ: another merge queue holds the lock" >&2
  exit 73
fi

mkdir -p "$STATUS_DIR"
STATUS_DIR="$(cd "$STATUS_DIR" && pwd)"   # absolute: gate.sh cds to the repo top level

# Atomically merge a jq object into one task. $1=id, $2=JSON patch.
update() {
  local tmp
  tmp="$(mktemp "${LEDGER}.XXXXXX")" || exit 1
  if jq --arg id "$1" --argjson patch "$2" \
    '(if type == "array" then . else .tasks end) |= map(if .id == $id then . + $patch else . end)' \
    "$LEDGER" >"$tmp"; then
    mv "$tmp" "$LEDGER"
  else
    rm -f "$tmp"
    exit 1
  fi
}

mapfile -t ROWS < <(jq -r '(if type == "array" then . else .tasks end)[] | select(.state == "gate-passed") | [.id, .branch] | @tsv' "$LEDGER")

bad=0
for row in "${ROWS[@]}"; do
  id="${row%%$'\t'*}"
  branch="${row#*$'\t'}"

  git checkout -q "$TARGET" || { echo "MQ: cannot checkout $TARGET" >&2; exit 1; }

  if ! git merge --no-ff --no-edit "$branch" >/dev/null 2>&1; then
    git merge --abort >/dev/null 2>&1
    update "$id" '{"state":"needs-human","mq_note":"merge conflict or merge failure"}'
    echo "MQ $id needs-human merge=- revert=-"
    bad=1
    continue
  fi
  merge_sha="$(git rev-parse HEAD)"

  gate_out="$STATUS_DIR/mq-$id.gate.json"
  set +e
  GATE_OUT="$gate_out" GATE_PORT="${GATE_PORT:-}" ORACLE_MANIFEST="${ORACLE_MANIFEST:-}" \
    bash -c "$GATE_CMD" >"$STATUS_DIR/mq-$id.gate.log" 2>&1
  rc=$?

  if [ "$rc" -eq 0 ]; then
    update "$id" "$(jq -n --arg m "$merge_sha" '{state: "merged", merge_commit: $m}')"
    echo "MQ $id merged merge=$merge_sha revert=-"
  elif git revert -m 1 --no-edit "$merge_sha" >/dev/null 2>&1; then
    revert_sha="$(git rev-parse HEAD)"
    update "$id" "$(jq -n --arg m "$merge_sha" --arg r "$revert_sha" --arg g "$gate_out" \
      '{state: "reverted", merge_commit: $m, revert_commit: $r, gate: $g}')"
    echo "MQ $id reverted merge=$merge_sha revert=$revert_sha"
    bad=1
  else
    git revert --abort >/dev/null 2>&1
    update "$id" "$(jq -n --arg m "$merge_sha" '{state: "needs-human", merge_commit: $m, mq_note: "gate red and revert failed"}')"
    echo "MQ $id needs-human merge=$merge_sha revert=-"
    bad=1
  fi
done

exit "$bad"
