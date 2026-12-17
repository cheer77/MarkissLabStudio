#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
mode=${1:-wide}
input=${2:-inputs/first-class-tracks.mp4}
case "$mode" in
 wide) w=1920; fps=30 ;;
 portrait) w=1080; fps=60 ;;
 *) exit 2 ;;
esac
test -f "$input"
mkdir -p temporary/first-class
job=$(mktemp -d "temporary/first-class/$mode.XXXXXX")
bash picture.sh "$mode" "$w" "$fps" "$job/picture.mp4"
ffmpeg -v error -n -i "$job/picture.mp4" -i "$input" -map 0:v:0 -map 1:a -map '1:s?' -c copy -movflags +faststart "$job/First-Class-$mode-10.1.mp4"
echo "$job/First-Class-$mode-10.1.mp4"
