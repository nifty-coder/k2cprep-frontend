#!/usr/bin/env bash
# Renders og-image.html to public/og-image.png (1200×630) with a headless Chromium browser.
# Needs a network connection for the Inter font. Set CHROME=/path/to/browser to override.
set -euo pipefail

here="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
out="$here/../../public/og-image.png"

if [[ -z "${CHROME:-}" ]]; then
    for candidate in \
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" \
        "/Applications/Chromium.app/Contents/MacOS/Chromium" \
        "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge" \
        "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"; do
        if [[ -x "$candidate" ]]; then CHROME="$candidate"; break; fi
    done
fi
[[ -n "${CHROME:-}" ]] || { echo "No Chromium-based browser found." >&2; exit 1; }

tmp="$(mktemp -d)"
trap 'rm -rf "$tmp"' EXIT

flags=(--headless=new --hide-scrollbars --force-device-scale-factor=1
    --window-size=1200,630 --default-background-color=00000000
    --virtual-time-budget=5000 --user-data-dir="$tmp/profile")
url="file://$here/og-image.html"

"$CHROME" "${flags[@]}" --dump-dom "$url" 2>/dev/null > "$tmp/dom.html"
grep -q 'data-inter="loaded"' "$tmp/dom.html" || { echo "Inter did not load; image not updated." >&2; exit 1; }

"$CHROME" "${flags[@]}" --screenshot="$tmp/og-image.png" "$url" 2>/dev/null
mv "$tmp/og-image.png" "$out"
echo "Wrote $out"
