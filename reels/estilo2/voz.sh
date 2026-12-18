#!/bin/bash
# Voces de un reel del estilo 2. Nyx: servidor de la oficina (ElevenLabs). Jager: se generan aparte con la voz
# «Manu Arias – Español Viral» de ElevenLabs y se guardan como voz/jN.mp3; este script solo las recorta.
# Uso: bash reels/estilo2/voz.sh ep12    (después: python3 reels/estilo2/tl.py ep12)
export LC_ALL=C.UTF-8 PYTHONUTF8=1
set -e; D="$(cd "$(dirname "$0")/.." && pwd)/$1"; mkdir -p "$D/voz"
recorta() { ffmpeg -nostdin -v error -y -i "$1" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" -ar 44100 -ac 1 "$2"; }
i=0
paste -d'\t' "$D/quien.txt" "$D/frases.txt" | while IFS=$'\t' read -r q l; do [ -z "$l" ] && continue; i=$((i+1))
  if [ "$q" = "jager" ]; then
    if [ -f "$D/voz/j$i.mp3" ]; then recorta "$D/voz/j$i.mp3" "$D/voz/t$i.wav"; rm -f "$D/voz/t$i.wav.prov"; echo "frase $i (Jager): lista"; else echo "frase $i (Jager): FALTA voz/j$i.mp3 → «$l»"; fi
    continue; fi
  [ -f "$D/voz/t$i.wav" ] && [ ! -f "$D/voz/t$i.wav.prov" ] && { echo "frase $i: ya estaba"; continue; }
  python3 -c 'import json,sys;open(sys.argv[2],"w",encoding="utf-8").write(json.dumps({"prompt":sys.argv[1]},ensure_ascii=False))' "$l" "$D/voz/p.json"
  curl -sS -m 90 -X POST https://oficina-jager.jagerbomb.workers.dev/voz -H 'Content-Type: application/json' ${OFICINA_TOKEN:+-H "X-Oficina-Token: $OFICINA_TOKEN"} --data-binary @"$D/voz/p.json" -o "$D/voz/f$i.mp3"
  if ! ffprobe -v error "$D/voz/f$i.mp3" >/dev/null 2>&1; then echo "frase $i: ERROR del servidor → $(head -c 200 "$D/voz/f$i.mp3")"; rm -f "$D/voz/f$i.mp3"; continue; fi
  recorta "$D/voz/f$i.mp3" "$D/voz/t$i.wav"; rm -f "$D/voz/t$i.wav.prov"
  echo "frase $i: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/voz/t$i.wav") s"
done; rm -f "$D/voz/p.json"
