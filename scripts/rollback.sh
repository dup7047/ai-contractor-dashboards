#!/usr/bin/env bash
# scripts/rollback.sh  Restore the previous release, then smoke it.
#   local (default): repoint $SITE_ROOT/current at the release before the current one (from releases.log).
#   pages: dispatch pages.yml at the previous release tag. Dry run unless DRY_RUN=0 AND DEPLOY_CONFIRM=deploy-production.
# Runs scripts/smoke.sh against SMOKE_URL when set.
set -uo pipefail
target=${DEPLOY_TARGET:-local}
dry=${DRY_RUN:-1}
cd "$(git rev-parse --show-toplevel)" || exit 70
log() { echo "rollback: $*"; }

case "$target" in
  local)
    SITE_ROOT=${SITE_ROOT:?set SITE_ROOT for DEPLOY_TARGET=local}
    cur=$(basename "$(readlink "$SITE_ROOT/current")")
    prev=$(awk '{print $1}' "$SITE_ROOT/releases.log" | grep -vxF "$cur" | tail -n 1)
    if [ -z "$prev" ] || [ ! -d "$SITE_ROOT/releases/$prev" ]; then log "no previous release to restore"; exit 66; fi
    ln -sfn "releases/$prev" "$SITE_ROOT/current.new" && mv -T "$SITE_ROOT/current.new" "$SITE_ROOT/current"
    echo "$prev rollback-from-$cur $(date -u +%FT%TZ)" >> "$SITE_ROOT/rollbacks.log"
    log "current: $cur -> $prev"
    ;;
  pages)
    prev=$(git tag --list 'rel-*' --sort=-creatordate | sed -n 2p)
    [ -n "$prev" ] || { log "no previous rel-* tag"; exit 66; }
    if [ "$dry" != 0 ] || [ "${DEPLOY_CONFIRM:-}" != deploy-production ]; then
      log "DRY RUN (pages). Would run:"; printf '  %s\n' "gh workflow run pages.yml --ref $prev" "gh run watch"; exit 0
    fi
    gh workflow run pages.yml --ref "$prev" || exit 74
    log "dispatched pages deploy of $prev"
    ;;
  *) log "unknown DEPLOY_TARGET $target"; exit 64 ;;
esac

if [ -n "${SMOKE_URL:-}" ]; then
  bash scripts/smoke.sh "$SMOKE_URL" || { log "smoke FAILED after rollback"; exit 75; }
fi
