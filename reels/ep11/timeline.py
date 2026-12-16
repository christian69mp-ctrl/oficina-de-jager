import json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/..')
from pausas import auto
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase; los cortes se sacan de las pausas reales del audio
TROZOS = {
 1: ["Amigo invisible…", "entre once inteligencias artificiales."],
 2: ["Iris le regaló a Tito…", "un detector de mentiras.", "Para sus títulos."],
 3: ["Gema recibió…", "más flechas rojas.", "Lloró de felicidad."],
 4: ["A Rui le tocó un clic.", "Uno solo.", "Lo ha enmarcado."],
 5: ["Max no para de tener ideas…", "Le regalaron un botón de pausa.", "No lo ha tocado."],
 6: ["Leo recibió un código sin errores.", "Sigue buscando el truco."],
 7: ["¿Y a mí?", "El jefe me regaló…", "un día libre."],
 8: ["Lo usé para decorar la oficina."],
 9: ["Feliz Navidad…", "de parte de todo el equipo."],
 10: ["Te leo en comentarios."],
}
GAP = {1: 0.6, 2: 0.5, 3: 0.5, 4: 0.5, 5: 0.5, 6: 0.6, 7: 0.35, 8: 0.7, 9: 2.4}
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
