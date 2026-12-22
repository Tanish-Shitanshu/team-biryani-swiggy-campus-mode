#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT_DIR"

CHROME="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
HTML_PATH="$ROOT_DIR/docs/deck/deck.html"
OUT_PDF="$ROOT_DIR/docs/deck/TEAM_BIRYANI_YourCollege.pdf"

if [[ ! -f "$HTML_PATH" ]]; then
  echo "ERROR: $HTML_PATH not found." >&2
  exit 1
fi

"$CHROME" --headless=new --no-sandbox --disable-gpu \
  --user-data-dir=/tmp/tb-deck-profile \
  --no-pdf-header-footer \
  --print-to-pdf="$OUT_PDF" \
  "file://$HTML_PATH" 2>/dev/null || true

rm -rf /tmp/tb-deck-profile
python3 "$ROOT_DIR/scripts/build-pptx.py"
ls -lh "$OUT_PDF" "$ROOT_DIR/docs/deck/TEAM_BIRYANI_YourCollege.pptx"
