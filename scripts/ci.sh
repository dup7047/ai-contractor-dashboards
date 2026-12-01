#!/usr/bin/env bash
# scripts/ci.sh  Agent-free CI entry point. Used by .github/workflows/ci.yml and by a local fresh-clone run.
# Runs the authoritative gate on this checkout with no Claude credentials. Exit code = gate result.
# Env: GATE_PORT (default 4100), GATE_OUT (default ci-out/gate.json), ORACLE_MANIFEST (default .github/oracle.sha256)
set -uo pipefail
cd "$(git rev-parse --show-toplevel)" || exit 70

# Refuse to run with agent credentials present: CI must not depend on them.
for v in ANTHROPIC_API_KEY ANTHROPIC_AUTH_TOKEN CLAUDE_CODE_OAUTH_TOKEN; do
  if [ -n "${!v:-}" ]; then echo "ci: $v is set; CI must run without Claude credentials" >&2; exit 78; fi
done
echo "ci: no Claude credentials in environment"

export GATE_PORT=${GATE_PORT:-4100}
export GATE_OUT=${GATE_OUT:-$PWD/ci-out/gate.json}
export ORACLE_MANIFEST=${ORACLE_MANIFEST:-$PWD/.github/oracle.sha256}
mkdir -p "$(dirname "$GATE_OUT")"

npm ci --no-audit --no-fund || exit 71
if [ "${CI:-}" = "true" ]; then npx playwright install --with-deps chromium || exit 72; fi

bash scripts/gate.sh main
rc=$?
echo "ci: gate.sh main rc=$rc"
cat "$GATE_OUT" 2>/dev/null
exit "$rc"
