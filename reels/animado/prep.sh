#!/bin/bash
# uso: prep.sh modulo url_mp3  -> voz_<modulo>.mp3, voz_<modulo>.words.json, c_<modulo>.mp4
set -e; M=$1; cd "$(dirname "$0")"
curl -sS -o voz_${M}_raw.mp3 "$2"
ffmpeg -v error -y -i voz_${M}_raw.mp3 -filter:a atempo=1.1 -c:a libmp3lame -b:a 192k voz_${M}_r.mp3
LEAD=$(ffmpeg -i voz_${M}_r.mp3 -af silencedetect=n=-35dB:d=0.1 -f null - 2>&1 | grep -oE "silence_(start|end): [0-9.]+" | head -2 | awk 'NR==1{s=$2} NR==2{if(s<0.05) print $2-0.2; else print 0}')
LEAD=${LEAD:-0}; python3 -c "import sys; print(max(0,float('$LEAD')))" > /dev/null
ffmpeg -v error -y -ss $(python3 -c "print(max(0,float('$LEAD')))") -i voz_${M}_r.mp3 -c:a libmp3lame -b:a 192k voz_${M}.mp3
python3 alinear.py $M voz_${M}.mp3 voz_${M}.words.json
python3 $M.py voz_${M}.mp3 voz_${M}.words.json c_${M}.mp4
ffmpeg -v error -y -i c_${M}.mp4 -vf "fps=1/3,scale=216:-1,tile=8x3" -frames:v 1 hoja_${M}.jpg
