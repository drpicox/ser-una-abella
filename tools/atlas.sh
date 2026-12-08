#!/bin/sh
# Builds assets/img/rusc-objectes.webp: the things in the game, in one picture.
# 8 columns x 7 rows of 160 px squares, in the order of ATLAS in assets/js/rusc.js.
# Pictures: Microsoft Fluent Emoji (3D), MIT licence — see assets/img/LLICENCIA-FLUENT-EMOJI.txt
#
# Needs curl and ImageMagick 7 (magick). Usage: sh tools/atlas.sh [work-folder]

set -eu
cd "$(dirname "$0")/.."
WORK="${1:-$(mktemp -d)}"
mkdir -p "$WORK/png" "$WORK/cells"
BASE="https://raw.githubusercontent.com/microsoft/fluentui-emoji/main/assets"

NAMES="Socks|T-shirt|Jeans|Scarf|Gloves|Womans hat|Running shoe|\
Hot beverage|Teapot|Cooking|Bowl with spoon|Salt|Basket|Spoon|\
Toothbrush|Sponge|Roll of paper|Mirror|Razor|Hair pick|Lotion bottle|\
Books|Pencil|Paperclip|Notebook|Glasses|Light bulb|Scissors|\
Teddy bear|Camera|Love letter|Wrapped gift|Puzzle piece|Yo-yo|Framed picture|\
Potted plant|Key|Umbrella|Candle|Alarm clock|Package|Yarn|Kite|Soccer ball|Broom|\
Honeybee|Honey pot|Blossom|Sunflower|Sparkles|Tulip|Hibiscus|Cherry blossom"

i=0
OLDIFS=$IFS; IFS='|'
for name in $NAMES; do
  IFS=$OLDIFS
  file=$(printf '%s' "$name" | tr 'A-Z ' 'a-z_')
  dir=$(printf '%s' "$name" | sed 's/ /%20/g')
  n=$(printf '%02d' "$i")
  [ -f "$WORK/png/$file.png" ] || curl -sfL "$BASE/$dir/3D/${file}_3d.png" -o "$WORK/png/$file.png"
  magick "$WORK/png/$file.png" -resize 152x152 -background none -gravity center -extent 160x160 "$WORK/cells/$n.png"
  i=$((i + 1))
  IFS='|'
done
IFS=$OLDIFS

while [ "$i" -lt 56 ]; do
  magick -size 160x160 xc:none "$WORK/cells/$(printf '%02d' "$i").png"
  i=$((i + 1))
done

for r in 0 1 2 3 4 5 6; do
  set --
  for c in 0 1 2 3 4 5 6 7; do set -- "$@" "$WORK/cells/$(printf '%02d' $((r * 8 + c))).png"; done
  magick "$@" +append "$WORK/row$r.png"
done
magick "$WORK/row0.png" "$WORK/row1.png" "$WORK/row2.png" "$WORK/row3.png" "$WORK/row4.png" "$WORK/row5.png" "$WORK/row6.png" \
  -append -define webp:alpha-quality=90 -quality 84 assets/img/rusc-objectes.webp
echo "assets/img/rusc-objectes.webp: $(wc -c < assets/img/rusc-objectes.webp | tr -d ' ') bytes"
