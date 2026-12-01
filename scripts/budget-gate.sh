# scripts/budget-gate.sh  (source from launch-worker.sh; needs bash >= 4.1 and flock)
# In launch-worker.sh:  source scripts/budget-gate.sh; budget_check || exit $?; acquire_slot || exit $?
#                       set +e; run_worker "$PROMPT" > "$STATUS_DIR/w$k.result.json" 2>> "$log"; rc=$?; set -e
# Exit codes: 75 over budget (requeue), 76 usage unreadable (fail closed), 73 no slot within the wait, 74 lock dir error.
SLOT_DIR=${SLOT_DIR:-/tmp/acd-slots}
SLOT_WAIT_MIN=${SLOT_WAIT_MIN:-30}
MAX_TURNS=${MAX_TURNS:-120}
USAGE_CMD=${USAGE_CMD:-/workspace/ai-dashboards-notes/usage-5h.sh}   # prints "<5h> <7d>" as fractions, e.g. "0.42 0.05"

budget_check() {
  local u5='' u7='' num='^[0-9]+([.][0-9]+)?$'
  read -r u5 u7 < <("$USAGE_CMD" 2>/dev/null) || true
  [[ $u5 =~ $num && $u7 =~ $num ]] || return 76
  if awk -v a="$u5" -v b="$u7" 'BEGIN { exit !(a >= 0.70 || b >= 0.85) }'; then return 75; fi
  return 0
}

acquire_slot() {   # 4 slot files, one flock each; the lock lives as long as this launcher process
  local i f deadline=$(( SECONDS + SLOT_WAIT_MIN * 60 ))
  mkdir -p "$SLOT_DIR" || return 74
  while :; do
    for i in 1 2 3 4; do
      f=$SLOT_DIR/slot-$i.lock
      exec {SLOT_FD}> "$f" || return 74
      # shellcheck disable=SC2034  # SLOT_ID is read by the launcher that sources this file
      if flock -n "$SLOT_FD"; then SLOT_ID=$i; return 0; fi
      exec {SLOT_FD}>&-
    done
    if [ "$SECONDS" -ge "$deadline" ]; then return 73; fi
    sleep 20
  done
}

run_worker() {     # $1 = prompt text. The slot fd is closed for the child so an orphaned process cannot hold a slot.
  stdbuf -oL -eL ~/.local/bin/claude -p "$1" --model "${WORKER_MODEL:-sonnet}" --effort "${WORKER_EFFORT:-medium}" \
    --permission-mode dontAsk --max-turns "$MAX_TURNS" --output-format json {SLOT_FD}>&-
}
