#!/usr/bin/env bash
set -euo pipefail
out=${1:?Destination in a temporary directory, new MP4}
[[ ! -e "$out" ]] || exit 1
base=$(cd "$(dirname "$0")" && pwd)
dir=$(mktemp -d "$(dirname "$out")/stress-XXXXXXXX")
node "$base/src/audio.cjs" | ffmpeg -loglevel error -n -f s16le -ar 48000 -ac 2 -i - "$dir/bed.wav"
node "$base/stress.cjs" | ffmpeg -v error -nostdin -n -f rawvideo -pix_fmt rgba -s 640x360 -framerate 30 -i - -stream_loop -1 -i "$dir/bed.wav" -t 720 -c:v libx264 -threads 3 -crf 26 -preset ultrafast -pix_fmt yuv420p -c:a aac -b:a 96k "$out"
ffmpeg -v error -xerror -nostdin -i "$out" -f null -
ffprobe -v error -show_entries stream=codec_type,width,height,duration,nb_frames -of csv "$out"
