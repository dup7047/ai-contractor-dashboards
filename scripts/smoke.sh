#!/usr/bin/env bash
# scripts/smoke.sh <url>  Post-deploy smoke against a deployed URL. Read-only for the server.
# Checks: health (each route 200), login (SMOKE_LOGIN_CMD or SKIP), one read (text on a page),
# one write + one core flow (Playwright spec in tests/smoke via playwright.smoke.config.ts).
# Env (project config, defaults fit this repo):
#   SMOKE_ROUTES      space-separated paths, default: the app routes
#   SMOKE_READ_PATH   default /ai-solutions/      SMOKE_READ_EXPECT  default "Command Center"
#   SMOKE_LOGIN_CMD   command run with the URL as $1; unset = SKIP (no auth in this project; waiver)
#   SMOKE_SKIP_FLOW=1 skip the Playwright part (health/read only)
set -uo pipefail
url=${1:?usage: smoke.sh <url>}
url=${url%/}
cd "$(git rev-parse --show-toplevel)" || exit 70
routes=${SMOKE_ROUTES:-"/ /ai-solutions/ /ai-solutions/business-development/ /ai-solutions/estimation/ /ai-solutions/project-management/ /ai-solutions/document-intelligence/ /ai-solutions/executive-assistant/ /roi-calculator/ /status/"}
fail=0
say() { printf 'smoke: %-6s %s\n' "$1" "$2"; }

for r in $routes; do
  code=$(curl -sS -o /dev/null -w '%{http_code}' --max-time 20 "$url$r" 2>/dev/null || echo 000)
  if [ "$code" = 200 ]; then say PASS "health $r 200"; else say FAIL "health $r $code"; fail=1; fi
done

if [ -n "${SMOKE_LOGIN_CMD:-}" ]; then
  if $SMOKE_LOGIN_CMD "$url"; then say PASS "login"; else say FAIL "login"; fail=1; fi
else
  say SKIP "login (no auth in this project; waiver in intake/ASSUMPTIONS.md)"
fi

rp=${SMOKE_READ_PATH:-/ai-solutions/}; rx=${SMOKE_READ_EXPECT:-Command Center}
if curl -sS --max-time 20 "$url$rp" 2>/dev/null | grep -qF "$rx"; then say PASS "read $rp contains \"$rx\""; else say FAIL "read $rp missing \"$rx\""; fail=1; fi

if [ "${SMOKE_SKIP_FLOW:-0}" = 1 ]; then
  say SKIP "write + core flow (SMOKE_SKIP_FLOW=1)"
elif SMOKE_URL="$url" npx playwright test -c playwright.smoke.config.ts; then
  say PASS "write + core flow (tests/smoke)"
else
  say FAIL "write + core flow (tests/smoke)"; fail=1
fi

if [ "$fail" -eq 0 ]; then echo "smoke: PASS $url"; else echo "smoke: FAIL $url"; fi
exit "$fail"
