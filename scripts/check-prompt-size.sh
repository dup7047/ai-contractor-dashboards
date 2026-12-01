#!/usr/bin/env bash
# check-prompt-size.sh FILE...
# Fails (exit 1) if any file is over 6144 bytes or over 120 lines.
set -uo pipefail

[ "$#" -ge 1 ] || { echo "usage: check-prompt-size.sh FILE..." >&2; exit 64; }
max_bytes=6144; max_lines=120; bad=0

for f in "$@"; do
  if [ ! -f "$f" ]; then echo "FAIL $f: not a file" >&2; bad=1; continue; fi
  bytes=$(wc -c < "$f" | tr -d ' ')
  lines=$(wc -l < "$f" | tr -d ' ')
  if [ "$bytes" -gt "$max_bytes" ] || [ "$lines" -gt "$max_lines" ]; then
    echo "FAIL $f: $bytes bytes (max $max_bytes), $lines lines (max $max_lines)"
    bad=1
  else
    echo "OK $f $bytes bytes $lines lines"
  fi
done
exit "$bad"
