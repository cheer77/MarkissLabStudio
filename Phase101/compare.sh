#!/usr/bin/env bash
set -euo pipefail
A=${1:?Night2-sound.mp4}
B=${2:?The-Last-Percent-10.1.mp4}
out=${3:?output.mp4}
font=${4:-/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf}
test -f "$font"
ffmpeg -v error -n -i "$A" -i "$B" -filter_complex "
[0:v]select='between(n,681,890)+between(n,1155,1304)',settb=1/30,setpts=N,scale=960:540[a];
[1:v]select='between(n,681,890)+between(n,1155,1304)',settb=1/30,setpts=N,scale=960:540[b];
[a][b]hstack=inputs=2,fps=30,pad=1920:616:0:76:color=0x0B1634,drawbox=x=958:y=76:w=4:h=540:color=0x0B1634:t=fill,drawtext=fontfile='$font':text='10   /   Night2':fontsize=31:x=36:y=21:fontcolor=0xFFECCC,drawtext=fontfile='$font':text='10.1   /   The Last Percent':fontsize=31:x=996:y=21:fontcolor=0x53F5CE[v];
[0:a]atrim=start=22.7:end=29.7,asetpts=PTS-STARTPTS[a1];[0:a]atrim=start=38.5:end=43.5,asetpts=PTS-STARTPTS[a2];[a1][a2]concat=n=2:v=0:a=1[audio]" -map '[v]' -map '[audio]' -r 30 -c:v libx264 -pix_fmt yuv420p -crf 16 -preset veryfast -c:a aac -b:a 192k -movflags +faststart "$out"
