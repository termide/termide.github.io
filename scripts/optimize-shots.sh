#!/usr/bin/env bash
# Make the light copies of the landing's screenshots that the page actually loads, next to the
# originals (which stay: the main repository's README and docs link them by URL):
#   <name>.png -> <name>.webp           lossy WebP, ~4x smaller, text stays sharp (sharp_yuv)
#   <name>.gif -> <name>.mp4            H.264, ~2x smaller, plays muted on a loop
#                 <name>-poster.webp    its first frame, shown until the video plays
# Only files whose original is newer than the copy are redone. Needs cwebp (brew install webp)
# and ffmpeg. sync-shots.sh runs it after copying new screenshots.
#   scripts/optimize-shots.sh [dir]   (default: public/assets/screenshots)
set -euo pipefail

here=$(cd "$(dirname "$0")/.." && pwd)
dir=${1:-"$here/public/assets/screenshots"}
for tool in cwebp ffmpeg; do
  command -v "$tool" >/dev/null || { echo "$tool not found (brew install webp ffmpeg)" >&2; exit 1; }
done

stale() { [ ! -f "$2" ] || [ "$1" -nt "$2" ]; }
kb() { echo $(( $(stat -f%z "$1" 2>/dev/null || stat -c%s "$1") / 1024 )); }

shopt -s nullglob
for png in "$dir"/*.png; do
  out=${png%.png}.webp
  stale "$png" "$out" || continue
  cwebp -quiet -q 85 -m 6 -sharp_yuv "$png" -o "$out"
  echo "$(basename "$png") $(kb "$png") KB -> $(basename "$out") $(kb "$out") KB"
done

for gif in "$dir"/*.gif; do
  mp4=${gif%.gif}.mp4 poster=${gif%.gif}-poster.webp
  if stale "$gif" "$mp4"; then
    ffmpeg -loglevel error -y -i "$gif" -an -c:v libx264 -preset veryslow -tune animation -crf 24 \
      -pix_fmt yuv420p -vf 'scale=trunc(iw/2)*2:trunc(ih/2)*2' -movflags +faststart "$mp4"
    echo "$(basename "$gif") $(kb "$gif") KB -> $(basename "$mp4") $(kb "$mp4") KB"
  fi
  if stale "$gif" "$poster"; then
    tmp=$(mktemp -t posterXXXX).png
    ffmpeg -loglevel error -y -i "$gif" -frames:v 1 "$tmp"
    cwebp -quiet -q 85 -m 6 -sharp_yuv "$tmp" -o "$poster"
    rm -f "$tmp"
  fi
done
