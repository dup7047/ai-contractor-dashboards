#!/usr/bin/env bash
# simulate-reset.sh: prove watchdog auto-resume with stubs only (no Claude calls).
# Usage: bash simulate-reset.sh   (works from /workspace/harness/scripts or the repo scripts/ dir)
set -euo pipefail

DIR=$(cd "$(dirname "$0")" && pwd)
WD="$DIR/../watchdog.sh"
[ -f "$WD" ] || WD="$DIR/watchdog.sh"
HARNESS_DIR=$(cd "$(dirname "$WD")" && pwd)

T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT

cat > "$T/tasks.json" <<'EOF'
{"limits":{"max_parallel":2},"tasks":[{"id":"t1","state":"queued","depends_on":[]}]}
EOF

cat > "$T/usage.sh" <<EOF
#!/usr/bin/env bash
n=\$(cat "$T/calls" 2>/dev/null || echo 0)
n=\$((n + 1))
echo "\$n" > "$T/calls"
if [ "\$n" -le 2 ]; then echo "1.0 0.10"; else echo "0.05 0.10"; fi
EOF

cat > "$T/launch.sh" <<EOF
#!/usr/bin/env bash
id=\${*: -1}
echo "relaunched \$id at \$(date -u +%H:%M:%S)" >> "$T/relaunched.txt"
jq --arg id "\$id" '(.tasks[] | select(.id == \$id) | .state) = "gate-passed"' "$T/tasks.json" > "$T/tasks.tmp"
mv "$T/tasks.tmp" "$T/tasks.json"
EOF
chmod +x "$T/usage.sh" "$T/launch.sh"
: > "$T/relaunched.txt"

HARNESS="$HARNESS_DIR" LEDGER="$T/tasks.json" USAGE_CMD="$T/usage.sh" LAUNCH_CMD="$T/launch.sh" \
  WATCHDOG_LOOP=1 WATCHDOG_POLL_SEC=1 WATCHDOG_MAX_POLLS=6 \
  bash "$WD" > "$T/watchdog.log" 2>&1 || true

lines=$(wc -l < "$T/relaunched.txt" | tr -d ' ')
if [ "$lines" -eq 1 ]; then echo "PASS: exactly one relaunch"; rc=0; else echo "FAIL: expected 1 relaunch, got $lines"; rc=1; fi
echo "--- relaunch file"; cat "$T/relaunched.txt"
echo "--- watchdog log"; cat "$T/watchdog.log"
exit "$rc"
