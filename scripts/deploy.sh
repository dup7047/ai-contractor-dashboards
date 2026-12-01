#!/usr/bin/env bash
# scripts/deploy.sh [ref]  One-command, repeatable release of <ref> (default HEAD), tagged with its commit.
# Targets (DEPLOY_TARGET):
#   local  (default) build the static export of <ref> into $SITE_ROOT/releases/<tag>/ and point
#          $SITE_ROOT/current at it. Used for the rollback drill. Touches nothing remote.
#   pages  GitHub Pages: push the release tag and dispatch .github/workflows/pages.yml at it.
#          Dry run unless DRY_RUN=0 AND DEPLOY_CONFIRM=deploy-production (Dante approves production).
# Optional: DEPLOY_GATE_JSON=<gate.json>; refuses unless pass is true for the same commit.
# After a local deploy it runs scripts/smoke.sh against SMOKE_URL when set.
set -uo pipefail
ref=${1:-HEAD}
target=${DEPLOY_TARGET:-local}
dry=${DRY_RUN:-1}
repo=$(git rev-parse --show-toplevel) || exit 70
cd "$repo" || exit 70
commit=$(git rev-parse --verify "$ref^{commit}") || { echo "deploy: unknown ref $ref" >&2; exit 64; }
short=${commit:0:7}
tag=${DEPLOY_TAG:-rel-$(date +%Y%m%d-%H%M%S)-$short}
log() { echo "deploy: $*"; }

if [ -n "${DEPLOY_GATE_JSON:-}" ]; then
  jq -e --arg c "$commit" '.pass == true and .commit == $c' "$DEPLOY_GATE_JSON" >/dev/null \
    || { log "gate file $DEPLOY_GATE_JSON is not a pass for $commit; refusing"; exit 65; }
  log "gate pass confirmed for $short"
fi

case "$target" in
  local)
    SITE_ROOT=${SITE_ROOT:?set SITE_ROOT for DEPLOY_TARGET=local}
    mkdir -p "$SITE_ROOT/releases" "$SITE_ROOT/www"
    src=$(mktemp -d)
    trap 'rm -rf "$src"' EXIT
    git archive "$commit" | tar -x -C "$src" || exit 71
    log "building $short in $src"
    ( cd "$src" && npm ci --no-audit --no-fund >/dev/null 2>&1 && GITHUB_PAGES=1 npm run build >"$SITE_ROOT/build-$tag.log" 2>&1 ) \
      || { log "build failed, see $SITE_ROOT/build-$tag.log"; exit 72; }
    rel="$SITE_ROOT/releases/$tag"
    cp -r "$src/out" "$rel" || exit 73
    jq -n --arg tag "$tag" --arg commit "$commit" --arg at "$(date -u +%FT%TZ)" '{tag: $tag, commit: $commit, at: $at}' > "$rel/release.json"
    ln -sfn "releases/$tag" "$SITE_ROOT/current.new" && mv -T "$SITE_ROOT/current.new" "$SITE_ROOT/current"
    ln -sfn ../current "$SITE_ROOT/www/ai-contractor-dashboards"
    echo "$tag $commit $(date -u +%FT%TZ)" >> "$SITE_ROOT/releases.log"
    if [ "${DEPLOY_GIT_TAG:-0}" = 1 ]; then git tag -f "$tag" "$commit" >/dev/null; fi   # local tag only, opt-in; never pushed here
    log "released $tag -> $SITE_ROOT/current"
    ;;
  pages)
    cmds=("git tag $tag $commit" "git push origin $tag" "gh workflow run pages.yml --ref $tag" "gh run watch")
    if [ "$dry" != 0 ] || [ "${DEPLOY_CONFIRM:-}" != deploy-production ]; then
      log "DRY RUN (pages). Would run:"; printf '  %s\n' "${cmds[@]}"; exit 0
    fi
    git tag "$tag" "$commit" && git push origin "$tag" && gh workflow run pages.yml --ref "$tag" || exit 74
    log "dispatched pages deploy for $tag"
    ;;
  *) log "unknown DEPLOY_TARGET $target"; exit 64 ;;
esac

if [ -n "${SMOKE_URL:-}" ]; then
  bash scripts/smoke.sh "$SMOKE_URL" || { log "smoke FAILED after deploy of $tag; run scripts/rollback.sh"; exit 75; }
fi
