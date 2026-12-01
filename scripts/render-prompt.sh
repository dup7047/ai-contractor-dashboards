#!/usr/bin/env bash
# render-prompt.sh VARS.json OUT.md [TEMPLATE]
# Renders templates/prompt-slice.md from a JSON vars file (needs jq).
# Keys: id module owns port contract_path a b branch mockup_path ref1 ref2 scenarios_file
# scenarios_file is read relative to the vars file's directory unless absolute.
set -euo pipefail

vars=${1:-}; out=${2:-}
if [ -z "$vars" ] || [ -z "$out" ]; then echo "usage: render-prompt.sh VARS.json OUT.md [TEMPLATE]" >&2; exit 64; fi
[ -f "$vars" ] || { echo "render-prompt: no such vars file: $vars" >&2; exit 66; }
command -v jq >/dev/null || { echo "render-prompt: jq is required" >&2; exit 69; }

here=$(cd "$(dirname "$0")" && pwd)
tpl=${3:-$here/../templates/prompt-slice.md}
[ -f "$tpl" ] || { echo "render-prompt: no such template: $tpl" >&2; exit 66; }

sf=$(jq -er '.scenarios_file' "$vars") || { echo "render-prompt: scenarios_file missing in $vars" >&2; exit 65; }
case "$sf" in /*) ;; *) sf=$(dirname "$vars")/$sf ;; esac
[ -f "$sf" ] || { echo "render-prompt: scenarios file not found: $sf" >&2; exit 66; }

# Drop the leading HTML comment block, then substitute.
body=$(awk 'BEGIN{c=0} NR==1 && /^<!--/ {c=1} c==1 { if ($0 ~ /-->/) c=2; next } {print}' "$tpl")

for k in id module owns port contract_path a b branch mockup_path ref1 ref2; do
  v=$(jq -er --arg k "$k" '.[$k] | tostring' "$vars") || { echo "render-prompt: key missing: $k" >&2; exit 65; }
  body=${body//"{{$k}}"/$v}
done

scen=$(cat "$sf")
body=${body//"{{scenarios}}"/$scen}

printf '%s\n' "$body" > "$out"
