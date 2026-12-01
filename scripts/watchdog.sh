#!/usr/bin/env bash
# watchdog.sh  (resume: when the 5h window has reset, relaunch running and queued tasks)
# Usage: bash watchdog.sh                    one pass, as before
#        WATCHDOG_LOOP=1 bash watchdog.sh    poll until WATCHDOG_MAX_POLLS (default: forever), no human input
# Env: WATCHDOG_POLL_SEC (300), WATCHDOG_MAX_POLLS (0 = forever), LAUNCH_CMD (bash $HARNESS/launch-worker.sh),
#      LEDGER, USAGE_CMD (read by budget-gate.sh)
# Respects tasks.json depends_on, max_parallel, and budget_check (exit 75 over budget, 76 usage unreadable).
set -euo pipefail

HARNESS=${HARNESS:-$(cd "$(dirname "$0")" && pwd)}
LEDGER=${LEDGER:-"$HARNESS/tasks.json"}
LAUNCH_CMD=${LAUNCH_CMD:-"bash $HARNESS/launch-worker.sh"}
POLL_SEC=${WATCHDOG_POLL_SEC:-300}
MAX_POLLS=${WATCHDOG_MAX_POLLS:-0}

GATE="$HARNESS/scripts/budget-gate.sh"
[ -f "$GATE" ] || GATE="$HARNESS/budget-gate.sh"
# shellcheck disable=SC1090
source "$GATE"

log() { printf '%s %s\n' "$(date -u +%Y-%m-%dT%H:%M:%SZ)" "$*"; }

ready_ids() {
  jq -r '
    def done: .state == "merged" or .state == "gate-passed";
    . as $root
    | .tasks[]
    | select(.state == "queued" or .state == "running")
    | . as $t
    | if (($t.depends_on // []) | all( . as $d | any($root.tasks[]; .id == $d and done) ))
      then $t.id else empty end
  ' "$LEDGER"
}

# One poll. Returns 0 if the budget was fine (tasks launched or none ready), 75/76 if blocked.
poll_once() {
  local rc=0 max_parallel launched=0 id
  local -a launch
  budget_check || rc=$?
  case $rc in
    0) ;;
    75) log "watchdog: over budget, waiting for reset"; return 75 ;;
    *) log "watchdog: usage unreadable (rc=$rc), failing closed"; return "$rc" ;;
  esac

  read -r -a launch <<< "$LAUNCH_CMD"
  max_parallel=$(jq -r '.limits.max_parallel // 4' "$LEDGER")
  while read -r id; do
    [ -n "$id" ] || continue
    [ "$launched" -lt "$max_parallel" ] || break
    log "watchdog: relaunch $id"
    "${launch[@]}" "$id" &
    launched=$((launched + 1))
  done < <(ready_ids)

  if [ "$launched" -eq 0 ]; then
    log "watchdog: nothing to relaunch"
    return 0
  fi
  wait
}

if [ "${WATCHDOG_LOOP:-0}" != "1" ]; then
  rc=0
  poll_once || rc=$?
  exit "$rc"
fi

polls=0
while :; do
  polls=$((polls + 1))
  poll_once || true
  if [ "$MAX_POLLS" -gt 0 ] && [ "$polls" -ge "$MAX_POLLS" ]; then
    log "watchdog: reached max polls ($MAX_POLLS), exiting"
    exit 0
  fi
  sleep "$POLL_SEC"
done
