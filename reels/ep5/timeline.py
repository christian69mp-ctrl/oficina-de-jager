import json, subprocess
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase: (texto, inicio, fin) dentro del audio recortado (None = fin)
CH = {
 1: [("¿Qué pasa, Nyx?", 0, 0.91), ("¿Cómo va todo hoy?", 1.21, None)],
 2: [("Buenos días, jefe.", 0, 1.18), ("Todo bajo control.", 1.44, None)],
 3: [("Hoy dejamos cuatro vídeos programados,", 0, 2.29), ("doce miniaturas hechas", 2.43, 3.76), ("y treinta títulos probados.", 3.87, None)],
 4: [("¿Y los números?", 0, None)],
 5: [("El CTR medio está por encima del cinco por ciento…", 0, 3.14), ("y la retención, en un sesenta y dos.", 3.61, None)],
 6: [("¿Y lo que hemos ganado?", 0.11, None)],
 7: [("Eso…", 0, 0.62), ("mejor no lo digo delante de toda esta gente.", 0.9, None)],
 8: [("Vale, vale…", 0.53, 1.31), ("¿Algo más?", 1.93, None)],
 9: [("Ciro dice que el mercado se ha movido esta noche…", 0, 2.42), ("y la sala secreta ya casi está lista.", 2.77, None)],
 10: [("Perfecto.", 0, 0.71), ("Sigue así.", 0.98, None)],
 11: [("Siempre, jefe.", 0, None)],
}
QUIEN = {1: 'jefe', 2: 'nyx', 3: 'nyx', 4: 'jefe', 5: 'nyx', 6: 'jefe', 7: 'nyx', 8: 'jefe', 9: 'nyx', 10: 'jefe', 11: 'nyx'}
GAP = {1: 0.35, 2: 0.25, 3: 0.3, 4: 0.3, 5: 0.35, 6: 0.3, 7: 0.35, 8: 0.35, 9: 0.35, 10: 0.35}
t = 1.6; frases = []; palabras = []
for i in range(1, len(CH) + 1):
    d = dur(R + f'voz/t{i}.wav'); f = {'i': i, 'quien': QUIEN[i], 't0': round(t, 3), 't1': round(t + d, 3), 'texto': ' '.join(c[0] for c in CH[i])}
    for txt, a, b in CH[i]:
        b = d if b is None else b
        ws = txt.split(); peso = [len(w) + 2.5 for w in ws]; tot = sum(peso); acc = a
        for w, p in zip(ws, peso):
            dd = (b - a) * p / tot; palabras.append({'w': w, 't0': round(t + acc, 3), 't1': round(t + acc + dd, 3), 'f': i, 'quien': QUIEN[i]}); acc += dd
    frases.append(f); t += d + GAP.get(i, 0)
fin = round(t + 2.8, 2)
import numpy as np
SR=16000; env=np.zeros(int((fin+1)*30))
for f in frases:
    x=np.frombuffer(subprocess.check_output(['ffmpeg','-v','error','-i',R+f"voz/t{f['i']}.wav",'-f','s16le','-ac','1','-ar',str(SR),'-']),np.int16)/32768
    for k in range(int(len(x)/SR*30)):
        seg=x[int(k*SR/30):int((k+1)*SR/30)]
        j=int(f['t0']*30)+k
        if j<len(env) and len(seg): env[j]=float(np.sqrt(np.mean(seg**2)))
env=np.minimum(1,env/ (env.max() or 1)*1.4)
json.dump({'frases': frases, 'palabras': palabras, 'fin': fin, 'env': [round(v,3) for v in env]}, open(R + 'timeline.json', 'w'), ensure_ascii=False, indent=1)
for f in frases: print(f['i'], f['t0'], f['t1'], f['texto'][:50])
print('fin', fin, 'palabras', len(palabras))
