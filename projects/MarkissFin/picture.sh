#!/usr/bin/env bash
# from anywhere: bash picture.sh /absolute/path/picture.mp4 [width] [fps]
set -euo pipefail
out="${1:?Enter a new picture path}"
width="${2:-1920}"
fps="${3:-60}"
[[ ! -e "$out" ]] || { echo "Already exists: $out" >&2; exit 1; }
basedir=$(cd "$(dirname "$0")" && pwd)
node "$basedir/src/film.cjs" pipe "$width" "$fps" | ffmpeg -nostdin -loglevel error -n -f rawvideo -pix_fmt rgba -s "${width}x$((width*9/16))" -framerate "$fps" -i - -map 0:v -c:v libx264 -threads 5 -preset veryfast -crf 18 -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart "$out"
