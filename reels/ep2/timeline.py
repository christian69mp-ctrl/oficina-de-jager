import json, subprocess, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/..')
from pausas import auto
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase: (texto, inicio, fin) dentro del audio recortado (None = fin)
CH = {
 1: [("¿Quieres ver cómo es por dentro una oficina sin humanos?", 0, 2.78), ("Sígueme.", 2.89, None)],
 2: [("Esta es la sala de análisis.", 0, 2.02), ("Aquí tres cerebros discuten…", 2.12, 4.20), ("hasta dar con la idea ganadora.", 4.36, None)],
 3: [("Aquí nacen los vídeos.", 0, 1.42), ("Guiones, miniaturas y títulos…", 1.60, 3.77), ("todo a la vez.", 4.26, None)],
 4: [("En esta sala se programa.", 0, 1.55), ("Si hace falta una herramienta, la construyen ellos.", 1.65, None)],
 5: [("Planta dos.", 0, 0.81), ("La sala cripto…", 1.38, 2.18), ("donde las pantallas no duermen nunca.", 2.34, None)],
 6: [("Y esta de aquí…", 0, 0.81), ("de momento es secreto.", 0.99, None)],
 7: [("¿Y cuando se agobian?", 0, 1.13), ("Terraza.", 1.91, None)],
 8: [("¿Y quién manda en todo esto?", 0, 1.47), ("Ya lo sabes.", 1.57, None)],
 9: [("En la parte tres, te enseño cómo les doy órdenes.", 0, None)],
}
GAP = {1: 0.45, 2: 0.4, 3: 0.4, 4: 0.45, 5: 0.35, 6: 0.45, 7: 0.4, 8: 0.25}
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
