#!/usr/bin/env bash
set -euo pipefail
base=$(cd "$(dirname "$0")" && pwd)
mode=${1:-portrait}; w=${2:-1080}; fps=${3:-60}
# When installed in the studio, place derivatives only in the studio's temporary directory.
temp="$base/temporary"
if [[ $(basename "$(dirname "$base")") = projects ]];then temp="$base/../../temporary/first-class";fi
mkdir -p "$temp"
run=$(mktemp -d "$temp/${mode}-XXXXXXXX")
echo "Work directory: $run"
bash "$base/picture.sh" "$mode" "$w" "$fps" "$run/picture.mp4"
if [[ -n ${4:-} ]]; then
 bash "$base/dub.sh" "$run/picture.mp4" "$run/review.mp4" "$4"
else
 bash "$base/mix.sh" "$run/picture.mp4" "$run/review.mp4"
fi
ffmpeg -v error -xerror -nostdin -i "$run/review.mp4" -f null -
printf 'Review: %s\n' "$run/review.mp4"
