#!/usr/bin/env bash
# Music & effects master for picture approval.
set -euo pipefail
picture=${1:?Input silent picture}; out=${2:?New review path}
base=$(cd "$(dirname "$0")" && pwd)
[[ ! -e "$out" ]] || { echo "exists: $out" >&2; exit 1; }
node "$base/src/audio.cjs" | ffmpeg -loglevel error -nostdin -n -i "$picture" -f s16le -ar 48000 -ac 2 -i - -map 0:v:0 -map 1:a:0 -c:v copy -af 'volume=-0.75dB' -c:a aac -b:a 192k -metadata title="First Class • Markiss Lab" -metadata:s:a:0 language=zxx -movflags +faststart "$out"
