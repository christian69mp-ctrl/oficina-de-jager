import json, subprocess, sys
sys.path.insert(0, __import__('os').path.dirname(__import__('os').path.abspath(__file__)) + '/..')
from pausas import auto
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase: (texto, inicio, fin) dentro del audio recortado (None = fin)
CH = {
 1: [("Esta oficina no tiene ni un solo empleado humano.", 0, None)],
 2: [("Mi jefe hacía sus vídeos él solo:", 0, 2.20), ("guiones, miniaturas, títulos…", 2.35, 4.52), ("hasta las tres de la mañana.", 4.65, None)],
 3: [("Hasta que un día dijo:", 0, 1.24), ("¡basta!", 1.31, None)],
 4: [("Y en vez de contratar a nadie… se construyó una oficina entera.", 0, 3.90), ("Con código.", 4.10, None)],
 5: [("Claude escribe los guiones. Gemini pinta las miniaturas.", 0, 3.30), ("Y ChatGPT afina los títulos.", 3.43, None)],
 6: [("¿Y yo?", 0, 0.39), ("Soy Nyx. La que manda aquí.", 0.57, None)],
 7: [("Bienvenido a la oficina de Jager. Esto solo acaba de empezar.", 0, None)],
}
GAP = {1: 0.35, 2: 0.35, 3: 0.75, 4: 0.35, 5: 0.4, 6: 0.35}
t = 0.3; frases = []; palabras = []
for i in range(1, 8):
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
