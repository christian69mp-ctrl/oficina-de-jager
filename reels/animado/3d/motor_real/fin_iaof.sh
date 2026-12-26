# post del motor real: desenfoque de movimiento + franja + audio + película + máster
cd /tmp/claude-0/s/057954182303/scratchpad/m3; L=../lotef
for id in ia1 ia2 ia3 ia4 ia5 ia6; do
  until grep -q "HECHO $id" $L/cola_iaof.log 2>/dev/null; do sleep 20; done
  ffmpeg -v error -y -i $L/${id}_of_raw.mp4 -vf "tmix=frames=3:weights='1 2 1',scale=1080:608:flags=lanczos,eq=gamma=1.05,pad=1080:1920:0:656" -c:v libx264 -crf 15 -pix_fmt yuv420p ${id}_3d_v.mp4
  python3 audcine.py $id ${id}_voz.wav t1 ${id}_a.wav "mala+1.0,buena+1.2,guarda+0.7" && python3 cine.py $id ${id}_a.wav ${id}_words.json ${id}_cine.mp4 && bash master.sh $id && echo LISTO $id
done
