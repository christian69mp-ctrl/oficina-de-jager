#!/bin/bash
# Genera la voz de Nyx frase a frase con el servidor de la oficina (ElevenLabs) y recorta silencios.
# Uso: bash reels/voz.sh ep1     (lee reels/ep1/frases.txt, una frase por línea)
# Necesita la cabecera de acceso del servidor en OFICINA_TOKEN si llamas desde fuera de la oficina.
export LC_ALL=C.UTF-8 PYTHONUTF8=1
set -e; D="$(cd "$(dirname "$0")" && pwd)/$1"; mkdir -p "$D/voz"; i=0
while IFS= read -r l; do [ -z "$l" ] && continue; i=$((i+1))
  python3 -c 'import json,sys;L=[x for x in open(sys.argv[1],encoding="utf-8").read().split("\n") if x.strip()];open(sys.argv[3],"w",encoding="utf-8").write(json.dumps({"prompt":L[int(sys.argv[2])-1]},ensure_ascii=False))' "$D/frases.txt" "$i" "$D/voz/p.json"
  curl -sS -m 90 -X POST https://oficina-jager.jagerbomb.workers.dev/voz -H 'Content-Type: application/json' ${OFICINA_TOKEN:+-H "X-Oficina-Token: $OFICINA_TOKEN"} --data-binary @"$D/voz/p.json" -o "$D/voz/f$i.mp3"
  ffmpeg -nostdin -v error -y -i "$D/voz/f$i.mp3" -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" -ar 44100 -ac 1 "$D/voz/t$i.wav"
  echo "frase $i: $(ffprobe -v error -show_entries format=duration -of csv=p=0 "$D/voz/t$i.wav") s"
done < "$D/frases.txt"; rm -f "$D/voz/p.json"
