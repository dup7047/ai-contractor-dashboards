# scripts/gate.sh  (authoritative. Run the HARNESS-OWNED copy, with cwd inside the checkout to judge:
#   GATE_PORT=4102 ORACLE_MANIFEST=... GATE_OUT=status/T02.gate.json bash /workspace/harness/scripts/gate.sh worker estimation
#   ... bash /workspace/harness/scripts/gate.sh main      # on merged main, in a clean checkout)
set -uo pipefail
mode=${1:-}; module=${2:-}
case "$mode" in
  worker) [ -n "$module" ] || { echo "gate: worker mode needs a module" >&2; exit 64; }
          spec="tests/acceptance/$module.spec.ts" ;;
  main)   spec="tests/acceptance" ;;
  *)      echo "usage: gate.sh worker <module> | gate.sh main" >&2; exit 64 ;;
esac
: "${GATE_PORT:?}" "${ORACLE_MANIFEST:?}" "${GATE_OUT:?}"
here=$(cd "$(dirname "$0")" && pwd) || exit 70          # harness copy of the scripts, not the worktree's
cd "$(git rev-parse --show-toplevel)" || exit 70
logs="${GATE_OUT%.json}.logs"; mkdir -p "$logs" || exit 70
base="http://127.0.0.1:$GATE_PORT"; steps=""; failed=0
record() { [ "$2" -eq 0 ] || failed=1; steps="$steps $1=$2"; }
step() { local name=$1 t=$2; shift 2; timeout "$t" "$@" > "$logs/$name.log" 2>&1; record "$name" $?; }

step oracle 60 bash "$here/oracle-lock.sh" verify
step tsc 300 npx tsc --noEmit
step build 900 npm run build
setsid npm run start -- --port "$GATE_PORT" > "$logs/server.log" 2>&1 &
srv=$!; trap 'kill -- -"$srv" 2>/dev/null' EXIT
up=1
for _ in $(seq 1 30); do
  if curl -fsS -o /dev/null --max-time 2 "$base/" 2>/dev/null; then up=0; break; fi
  sleep 2
done
record server "$up"
if [ "$up" -eq 0 ]; then
  step acceptance 900 env PW_BASE_URL="$base" npx playwright test "$spec" --forbid-only --reporter=line
  step sweep 1200 env PW_BASE_URL="$base" npx playwright test tests/sweep --forbid-only --reporter=line
else
  record acceptance 1; record sweep 1                    # server down is a failure, never a skip
fi
pass=true; [ "$failed" -eq 0 ] || pass=false
jq -n --arg mode "$mode" --arg module "$module" --arg commit "$(git rev-parse HEAD)" --arg at "$(date -u +%FT%TZ)" \
  --arg steps "${steps# }" --argjson pass "$pass" \
  '{mode: $mode, module: $module, commit: $commit, at: $at, pass: $pass, steps: $steps}' > "$GATE_OUT" || exit 70
[ "$failed" -eq 0 ] || { echo "GATE FAIL ($mode $module):$steps  logs: $logs" >&2; exit 1; }
echo "GATE PASS ($mode $module)"
