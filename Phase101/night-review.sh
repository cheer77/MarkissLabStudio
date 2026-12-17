#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
input=${1:-inputs/night-track.m4a}
test -f "$input"
mkdir -p temporary/last-percent
job=$(mktemp -d "temporary/last-percent/review.XXXXXX")
out="$job/The-Last-Percent-10.1.mp4"
node src/night.cjs pipe 1920 | ffmpeg -loglevel error -nostdin -n -f rawvideo -pix_fmt rgba -s 1920x1080 -framerate 30 -i - -i "$input" -map 0:v:0 -map 1:a:0 -c:a copy -c:v libx264 -threads 6 -preset veryfast -crf 16 -vf 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p' -colorspace bt709 -color_trc bt709 -color_primaries bt709 -movflags +faststart "$out"
ffmpeg -v error -xerror -nostdin -i "$out" -f null -
echo "$out"
