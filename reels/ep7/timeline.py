import json, subprocess, sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)) + '/..')
from pausas import auto
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase; los cortes se sacan de las pausas reales del audio
TROZOS = {
 1: ["Le di veinticuatro horas a mi inteligencia artificial.", "Esto es lo que pasó."],
 2: ["Siete de la mañana.", "Lía ya está buscando de qué habla hoy todo el mundo."],
 3: ["Diez.", "Nora escribe el guion…", "e Iris comprueba cada dato."],
 4: ["Una de la tarde.", "Gema diseña las miniaturas.", "Tito prueba los títulos."],
 5: ["Cuatro.", "Rui compara cada combinación…", "y se queda con la mejor."],
 6: ["Ocho de la tarde.", "Paco monta el vídeo."],
 7: ["Medianoche.", "El jefe se va a dormir."],
 8: ["Nosotros no."],
 9: ["Tres de la mañana.", "Leo arregla un fallo que nadie había visto."],
 10: ["Siete de la mañana, otra vez.", "Un vídeo terminado…", "y el jefe solo tuvo que decir: sí."],
 11: ["Mañana lo volvemos a hacer.", "¿Qué quieres que hagamos?", "Te leo en comentarios."],
}
GAP = {1: 0.45, 2: 0.4, 3: 0.4, 4: 0.4, 5: 0.45, 6: 0.5, 7: 0.25, 8: 0.6, 9: 0.5, 10: 0.5}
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
