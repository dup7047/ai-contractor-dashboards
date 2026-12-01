# scripts/stop-gate.sh  (Stop hook. Exit 2 blocks and feeds stderr to Claude. Never exits 1, which would not block.)
set -uo pipefail
MAX=3
STATE=${GATE_STATE_DIR:-/tmp/acd-gate}        # launcher sets this to a dir outside the worktree
mkdir -p "$STATE"
input=$(cat)
sid=$(jq -r '.session_id // "nosid"' <<<"$input" 2>/dev/null) || sid=nosid
active=$(jq -r '.stop_hook_active // false' <<<"$input" 2>/dev/null) || active=unknown
sid=$(printf '%s' "$sid" | tr -cd 'A-Za-z0-9_-'); sid=${sid:-nosid}
cnt="$STATE/$sid.blocks"; log="$STATE/$sid.log"; status="$STATE/${WORKER_ID:-$sid}.stop.json"
n=$(cat "$cnt" 2>/dev/null); case "$n" in ''|*[!0-9]*) n=0 ;; esac
: > "$log"
write_status() {   # $1 state, $2 reason (plain text, no quotes)
  printf '{"state":"%s","session":"%s","module":"%s","blocks":%s,"reason":"%s","at":"%s"}\n' \
    "$1" "$sid" "${WORKER_MODULE:-}" "$n" "$2" "$(date -u +%FT%TZ)" > "$status"
}
fail() {
  # stop_hook_active is logged, not used as a pass: the cap is the per-session counter file.
  if [ "$n" -ge "$MAX" ]; then
    write_status FAILED "$1"
    echo "stop-gate: FAILED after $MAX blocks: $1" >&2
    exit 0                                    # allow the stop; gate.sh will still fail the task
  fi
  n=$((n + 1)); echo "$n" > "$cnt"
  write_status blocked "$1"
  echo "STOP-GATE BLOCK $n/$MAX (stop_hook_active=$active): $1" >&2
  tail -n 40 "$log" >&2
  echo "Fix the cause in your own files, then finish. Never edit tests/acceptance, oracle/ or scripts/." >&2
  exit 2
}
cd "${CLAUDE_PROJECT_DIR:-.}" || fail "cannot cd to project dir"
[ -n "${WORKER_MODULE:-}" ] || fail "WORKER_MODULE unset, refusing to pass (launcher fault: report it)"
spec="tests/acceptance/$WORKER_MODULE.spec.ts"
[ -f "$spec" ] || fail "locked spec $spec is missing"
[ -n "${PORT:-}" ] || fail "PORT unset (launcher fault: report it)"
base="http://127.0.0.1:$PORT"
curl -fsS -o /dev/null --max-time 5 "$base/" 2>>"$log" || fail "dev server unreachable at $base"
# Inner timeouts total 575s, under the 600s hook timeout, so a timeout is always our exit 2, not the harness's.
timeout 150 npx tsc --noEmit >"$log" 2>&1 || fail "tsc failed or timed out (150s)"
PW_BASE_URL="$base" timeout 420 npx playwright test "$spec" --forbid-only --reporter=line >"$log" 2>&1
rc=$?
[ "$rc" -ne 124 ] || fail "acceptance run hit the 420s timeout (counted as a failure)"
[ "$rc" -eq 0 ] || fail "acceptance failed for $WORKER_MODULE (rc=$rc)"
write_status passed ok
exit 0
