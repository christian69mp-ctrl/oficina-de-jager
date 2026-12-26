# master.sh id : audio −14 LUFS / pico < −1.5 dBTP desde id_a.wav sobre id_cine.mp4 -> id_fin.mp4
id=$1; cd /tmp/claude-0/s/057954182303/scratchpad/m3
ffmpeg -v error -y -i ${id}_a.wav -af "acompressor=threshold=-22dB:ratio=3:attack=3:release=120:makeup=3,aresample=192000,alimiter=limit=0.5:attack=0.5:release=30:level=false,aresample=48000,loudnorm=I=-14:TP=-2.5:LRA=8" -ar 48000 ${id}_ln.wav
ffmpeg -v error -y -i ${id}_cine.mp4 -i ${id}_ln.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart ${id}_fin.mp4
ffmpeg -i ${id}_fin.mp4 -af loudnorm=print_format=summary -f null - 2>&1 | grep -E "Input Integrated|Input True" | tr '\n' ' '; echo
