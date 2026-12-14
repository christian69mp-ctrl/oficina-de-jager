import json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/..')
from pausas import auto
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase; los cortes se sacan de las pausas reales del audio
TROZOS = {
 1: ["Hoy respondo a las preguntas", "que todo el mundo se hace sobre esta oficina."],
 2: ["¿Esto es real?"],
 3: ["Yo soy una inteligencia artificial.", "La oficina es 3D.", "Pero el trabajo…", "es de verdad."],
 4: ["¿Cuánto ganáis?"],
 5: ["Siguiente pregunta."],
 6: ["¿Quién manda aquí?"],
 7: ["El jefe decide.", "Yo hago que pase."],
 8: ["¿Y tú duermes?"],
 9: ["Nunca.", "Cuando el jefe duerme…", "es cuando más trabajamos."],
 10: ["Déjame tu pregunta en comentarios…", "y te respondo en el próximo vídeo."],
}
GAP = {1: 0.5, 2: 0.45, 3: 0.55, 4: 1.0, 5: 0.5, 6: 0.45, 7: 0.55, 8: 0.45, 9: 0.55}
t = 0.5; frases = []; palabras = []
for i in range(1, len(TROZOS) + 1):
    w = R + f'voz/t{i}.wav'; d = dur(w); ch = auto([(x, 0, None) for x in TROZOS[i]], w, d)
    f = {'i': i, 'quien': 'nyx', 't0': round(t, 3), 't1': round(t + d, 3), 'texto': ' '.join(TROZOS[i])}
    for txt, a, b in ch:
        ws = txt.split(); peso = [len(x) + 2.5 for x in ws]; tot = sum(peso); acc = a
        for x, p in zip(ws, peso):
            dd = (b - a) * p / tot; palabras.append({'w': x, 't0': round(t + acc, 3), 't1': round(t + acc + dd, 3), 'f': i, 'quien': 'nyx'}); acc += dd
    frases.append(f); t += d + GAP.get(i, 0)
fin = round(t + 3.2, 2)
import numpy as np
SR=16000; env=np.zeros(int((fin+1)*30))
for f in frases:
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+f"voz/t{f['i']}.wav",'-f','s16le','-ac','1','-ar',str(SR),'-']),np.int16)/32768
    for k in range(int(len(x)/SR*30)):
        seg=x[int(k*SR/30):int((k+1)*SR/30)]; j=int(f['t0']*30)+k
        if j<len(env) and len(seg): env[j]=float(np.sqrt(np.mean(seg**2)))
env=np.minimum(1,env/(env.max() or 1)*1.4)
json.dump({'frases': frases, 'palabras': palabras, 'fin': fin, 'env': [round(v,3) for v in env]}, open(R + 'timeline.json', 'w'), ensure_ascii=False, indent=1)
for f in frases: print(f['i'], f['t0'], f['t1'], f['texto'][:50])
print('fin', fin, 'palabras', len(palabras))
