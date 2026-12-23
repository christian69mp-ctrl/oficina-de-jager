#!/bin/bash
# uso: carril.sh "c2:mona:59.507 c4:zanzibar:58.093 ..."
cd /tmp/claude-0/s/057954182303/scratchpad/m3; A=/tmp/claude-0/s/057954182303/scratchpad/animado
for item in $1; do IFS=: read id voz dur <<< "$item"
  [ -f ${id}_3d.mp4.ok ] && continue
  until grep -q "UNIDO $id" log_$id.txt 2>/dev/null; do node grabar2.js $id $dur >> log_$id.txt 2>&1; sleep 3; done
  python3 post3d.py $id $A/voz_${voz}_bucle.wav $A/voz_${voz}_bucle.words.json >> log_$id.txt 2>&1 && touch ${id}_3d.mp4.ok && echo POST_OK >> log_$id.txt
done
