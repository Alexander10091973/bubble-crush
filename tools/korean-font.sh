#!/usr/bin/env bash
# Baut fonts/jua.woff2 nur mit den koreanischen Zeichen, die im Spiel vorkommen (src/lang.js).
# Benötigt: pip install fonttools brotli. Aufruf: tools/korean-font.sh Jua-Regular.ttf (github.com/google/fonts, ofl/jua)
set -euo pipefail
cd "$(dirname "$0")/.."
grep -oP '\p{Hangul}' src/lang.js | sort -u | tr -d '\n' > fonts/jua-zeichen.txt
pyftsubset "$1" --text-file=fonts/jua-zeichen.txt --flavor=woff2 --no-hinting --layout-features="" --output-file=fonts/jua.woff2
