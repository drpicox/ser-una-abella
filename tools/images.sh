#!/bin/sh
# Draws the icons and the sharing pictures from tools/images.html with headless Chrome.
#   sh tools/images.sh
# Needs Google Chrome and ImageMagick; it starts its own local server on port 8766.
set -e
cd "$(dirname "$0")/.."
CHROME="${CHROME:-/Applications/Google Chrome.app/Contents/MacOS/Google Chrome}"
PROFILE="$(mktemp -d)"
python3 -m http.server 8766 --bind 127.0.0.1 >/dev/null 2>&1 &
SERVER=$!
trap 'kill $SERVER' EXIT
sleep 1
shot() { # url width height file
  "$CHROME" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
    --default-background-color=00000000 --window-size="$2,$3" --virtual-time-budget=3000 \
    --screenshot="$4" "http://127.0.0.1:8766/tools/images.html$1" >/dev/null 2>&1
  echo "wrote $4"
}
# Sharing pictures go out as JPEG: WhatsApp skips previews over about 300 KB.
for l in ca es en; do
  shot "?pic=og&lang=$l" 1200 630 "$PROFILE/og-$l.png"
  magick "$PROFILE/og-$l.png" -strip -quality 86 "assets/img/og-$l.jpg" && echo "wrote assets/img/og-$l.jpg"
done
shot "?pic=touch" 180 180 apple-touch-icon.png
shot "?pic=fav" 64 64 favicon.png
