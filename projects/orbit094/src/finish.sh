set -eu
d="results/Universal Core Proof - 09.4"
t=temporary/orbit094
p=projects/orbit094
original="results/Universal Core Proof/Universal Core Proof.mp4"
target="$d/Universal Core Proof 09.4.mp4"
mkdir -p "$d"
test ! -e "$target"
ffmpeg -v error -n -i "$t/$1.mp4" -i "$p/audio/mix.m4a" -i "$p/audio/en.srt" -map 0:v -map 1:a -map 2:s -c copy -c:s mov_text -metadata:s:s:0 language=eng -movflags +faststart "$target"
cp -n "$p/audio/en.srt" "$d/Universal Core Proof 09.4.en.srt"
for factor in 1 2 4; do
  audio="-an"
  if [ "$factor" -eq 1 ]; then audio="-map 0:a -c:a copy"; fi
  frames=$((300*factor))
  ffmpeg -v error -n -i "$original" -i "$target" -filter_complex "[0:v]scale=960:540,setsar=1[l];[1:v]scale=960:540,setsar=1[r];[l][r]hstack=shortest=1,setpts=$factor*PTS,tpad=stop_mode=clone:stop=4,fps=30,trim=end_frame=$frames[v]" -map '[v]' $audio -c:v libx264 -preset veryfast -crf 15 -movflags +faststart "$t/compare-$factor.mp4"
done
