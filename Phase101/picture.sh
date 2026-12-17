#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mode=${1:-portrait}; w=${2:-1080}; fps=${3:-60}
out=${4:?choose a new path}
if [[ "$mode" == portrait ]];then h=$((w*16/9));else h=$((w*9/16));fi
[[ ! -e "$out" ]] || { echo "exists: $out" >&2; exit 1; }
node src/film.cjs pipe "$mode" "$w" "$fps" "${5:-0}" ${6:+"$6"} | ffmpeg -nostdin -loglevel error -n -f rawvideo -pix_fmt rgba -s "${w}x${h}" -framerate "$fps" -i - -map 0:v -c:v libx264 -threads 6 -preset veryfast -crf 17 -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart "$out"
