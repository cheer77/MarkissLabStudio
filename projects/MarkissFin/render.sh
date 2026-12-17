#!/usr/bin/env bash
set -euo pipefail
base=$(cd "$(dirname "$0")" && pwd)
out="${1:-Fin-Panic-Markiss.mp4}"
width="${2:-1920}"
fps="${3:-60}"
voice="${4:-$base/audio}"
[[ ! -e "$out" && ! -e "${out%.*}.en.srt" ]] || { echo "Choose a new output name" >&2; exit 1; }
work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
bash "$base/picture.sh" "$work/silent.mp4" "$width" "$fps"
bash "$base/dub.sh" "$work/silent.mp4" "$out" "$voice"
