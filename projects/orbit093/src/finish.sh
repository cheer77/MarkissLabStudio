set -eu
d="results/Universal Core Proof"
p=projects/orbit093
t=temporary/orbit093
mkdir -p "$d"
ffmpeg -v error -n -i "$t/$1.mp4" -i "$p/audio/mix.wav" -i "$p/audio/en.srt" -map 0:v -map 1:a -map 2:s -c:v copy -c:a aac -b:a 192k -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart "$d/Universal Core Proof.mp4"
cp -n "$p/audio/en.srt" "$d/Universal Core Proof.en.srt"
ffmpeg -v error -n -i "$t/$1.mp4" -an -vf 'setpts=2*PTS,fps=30' -c:v libx264 -crf 16 -preset veryfast "$t/Half speed.mp4"
