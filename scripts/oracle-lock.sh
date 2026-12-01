# scripts/oracle-lock.sh  (usage: ORACLE_MANIFEST=/path/outside/worktree bash scripts/oracle-lock.sh write|verify)
set -euo pipefail
cd "$(git rev-parse --show-toplevel)"
MANIFEST=${ORACLE_MANIFEST:?set ORACLE_MANIFEST to a path outside the worktree}
list() {   # every locked file, NUL-separated, stable order; a missing path makes find fail
  find tests/acceptance tests/sweep oracle/controls-inventory.json oracle/editable-fields.json oracle/allowlist.json \
    .claude/settings.json playwright.config.ts scripts/stop-gate.sh scripts/gate.sh scripts/oracle-lock.sh \
    -type f -print0 | LC_ALL=C sort -z
}
case "${1:-}" in
  write)
    list | xargs -0 sha256sum > "$MANIFEST.tmp"
    mv "$MANIFEST.tmp" "$MANIFEST"
    echo "oracle locked: $(wc -l < "$MANIFEST") files -> $MANIFEST" ;;
  verify)
    [ -s "$MANIFEST" ] || { echo "ORACLE FAIL: manifest missing or empty: $MANIFEST" >&2; exit 1; }
    if ! diff <(list 2>&1 | xargs -0 sha256sum 2>&1) "$MANIFEST" >&2; then
      echo "ORACLE FAIL: locked files added, removed or changed (diff above)" >&2; exit 1
    fi
    echo "oracle ok" ;;
  *) echo "usage: oracle-lock.sh write|verify" >&2; exit 64 ;;
esac
