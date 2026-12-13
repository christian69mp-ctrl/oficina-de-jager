import json, subprocess, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/..')
from pausas import auto
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase: (texto, inicio, fin) dentro del audio recortado (None = fin)
CH = {
 1: [("Mi jefe no me manda correos.", 0, 1.57), ("Me habla.", 1.78, None)],
 2: [("Me dice qué quiere…", 0, 1.10), ("y yo lo convierto en un encargo.", 1.57, None)],
 3: [("Primero, la sala de análisis decide si la idea merece la pena.", 0, None)],
 4: [("Si la aprueban,", 0, 0.96), ("el encargo vuela a la sala de vídeos…", 1.13, 3.29), ("y cada uno hace su parte.", 3.40, None)],
 5: [("Yo lo reviso todo.", 0, 1.17), ("Si algo no está perfecto,", 1.27, 2.37), ("vuelve atrás.", 2.50, None)],
 6: [("Y cuando está listo, le llega al jefe.", 0, 1.83), ("Él solo tiene que decir:", 2.37, 3.64), ("sí.", 3.89, None)],
 7: [("¿Lo mejor?", 0, 0.62), ("Mientras él duerme, la oficina sigue trabajando.", 1.05, None)],
 8: [("En la parte cuatro, te enseño un encargo real, de principio a fin.", 0, None)],
}
GAP = {1: 0.45, 2: 0.45, 3: 0.4, 4: 0.45, 5: 0.45, 6: 0.55, 7: 0.45}
t = 0.3; frases = []; palabras = []
for i in range(1, len(CH) + 1):
    d = dur(R + f'voz/t{i}.wav'); f = {'i': i, 't0': round(t, 3), 't1': round(t + d, 3), 'texto': ' '.join(c[0] for c in CH[i])}
    for txt, a, b in auto(CH[i], R + f'voz/t{i}.wav', d):
        b = d if b is None else b
        ws = txt.split(); peso = [len(w) + 2.5 for w in ws]; tot = sum(peso); acc = a
        for w, p in zip(ws, peso):
            dd = (b - a) * p / tot; palabras.append({'w': w, 't0': round(t + acc, 3), 't1': round(t + acc + dd, 3), 'f': i}); acc += dd
    frases.append(f); t += d + GAP.get(i, 0)
fin = round(t + 2.8, 2)
json.dump({'frases': frases, 'palabras': palabras, 'fin': fin}, open(R + 'timeline.json', 'w'), ensure_ascii=False, indent=1)
for f in frases: print(f['i'], f['t0'], f['t1'], f['texto'][:50])
print('fin', fin, 'palabras', len(palabras))
