#!/usr/bin/env bash
# Replace narration without decoding or rerendering the animation.
set -euo pipefail
picture="${1:?Input MP4}"
out="${2:?Output MP4 under a new name}"
base=$(cd "$(dirname "$0")" && pwd)
voice="${3:-$base/audio}"
srt="${out%.*}.en.srt"
[[ ! -e "$out" && ! -e "$srt" ]] || { echo "Output or subtitles already exist. Choose a new name." >&2; exit 1; }
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
node "$base/src/voice.cjs" "$voice" "$work"
ffmpeg -nostdin -loglevel error -n -i "$picture" -f s16le -ar 48000 -ac 2 -i "$work/mix.pcm" -f s16le -ar 48000 -ac 2 -i "$work/ME.pcm" -i "$work/en.srt" \
 -map 0:v:0 -map 1:a:0 -map 2:a:0 -map 3:s:0 -map_metadata -1 -c:v copy -c:a aac -b:a 192k -c:s mov_text \
 -metadata title="Fin Panic • The Markiss Experiment" -metadata:s:a:0 language=eng -metadata:s:a:0 handler_name="English narration" -metadata:s:a:1 language=zxx -metadata:s:a:1 handler_name="Music and effects" -metadata:s:s:0 language=eng -metadata:s:s:0 handler_name="English" \
 -disposition:a:0 default -disposition:a:1 0 -disposition:s:0 0 -movflags +faststart "$out"
cp "$work/en.srt" "$srt"
