#!/usr/bin/env bash
set -euo pipefail

BOT="${BOT:-$HOME/benstack-public}"
DEST="public/bot/demo"
F="$DEST/index.html"

if [ ! -d "$BOT/dashboard" ]; then
  echo "Chat-Bot dashboard not found at $BOT/dashboard" >&2
  exit 1
fi

rm -rf "$DEST"
mkdir -p "$DEST"
cp -r "$BOT/dashboard/." "$DEST/"
rm -f "$DEST/logs.js" "$DEST/logs.css"
cp demo-overrides/demo-shim.js demo-overrides/demo.css "$DEST/"

sed -i \
  -e 's|{{DASHBOARD_TITLE}}|Chat Bot Demo|g' \
  -e '/logs\.css/d' \
  -e '/logs\.js/d' \
  -e 's|<head>|<head>\n    <base href="/bot/demo/">|' \
  -e 's|</head>|    <link rel="stylesheet" href="demo.css">\n</head>|' \
  -e 's|<body>|<body>\n    <div class="demo-banner">Demo with sample data. Changes reset on reload. <a href="/bot/">About</a> \&middot; <a href="https://github.com/SaltyDev531/Chat-Bot">Source</a></div>|' \
  -e '/<script src="app\.js"/i\    <script src="demo-shim.js"></script>' \
  "$F"

if grep -q '{{' "$F"; then
  echo "Unreplaced placeholder left in $F" >&2
  exit 1
fi

pnpm exec prettier --write "$F" >/dev/null 2>&1 || true
echo "Demo synced."