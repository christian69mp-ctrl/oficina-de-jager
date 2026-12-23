#!/bin/bash
# qa.sh id -> hoja_<id>_fin.jpg + empalme + loudness
f=$1_3d.mp4
ffmpeg -v error -y -i $f -vf "fps=1/2.4,scale=180:-1,tile=13x2" -frames:v 1 hoja_$1_fin.jpg
python3 -c "
import subprocess, numpy as np
f='$f'
raw=lambda a: subprocess.run(['ffmpeg','-v','error']+a+['-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
a=np.frombuffer(raw(['-i',f,'-frames:v','1']),np.uint8).reshape(1920,1080,3).astype(float)
b=np.frombuffer(raw(['-sseof','-0.2','-i',f]),np.uint8)[-1920*1080*3:].reshape(1920,1080,3).astype(float)
print('empalme', round(np.abs(a[:1500]-b[:1500]).mean(),2))"
ffmpeg -nostats -i $f -af ebur128=peak=true -f null - 2>&1 | grep -E "^\s+(I:|Peak:)"
ffprobe -v error -show_entries format=duration -of csv=p=0 $f
