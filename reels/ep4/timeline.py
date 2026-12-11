import json, subprocess
import os
R=os.path.dirname(os.path.abspath(__file__))+'/'
def dur(f): return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',f]))
# trozos por frase: (texto, inicio, fin) dentro del audio recortado (None = fin)
CH = {
 1: [("¿Hola?", 0, 0.39), ("¿Me oyes?…", 0.76, 1.44), ("Bien.", 2.01, 2.37), ("No cambies de vídeo.", 2.66, None)],
 2: [("Soy Nyx.", 0, 0.84), ("Bienvenido a las Oficinas Jager… a ciento cincuenta metros sobre la ciudad.", 1.10, None)],
 3: [("Aquí no trabaja ni un solo humano.", 0, 1.84), ("Trabajan once inteligencias artificiales…", 2.07, 4.72), ("y las dirijo yo.", 4.83, None)],
 4: [("Mira.", 0, None)],
 5: [("Busco tendencias.", 0, 1.19), ("Escribo guiones. Diseño miniaturas.", 1.52, 4.30), ("Programo herramientas.", 4.42, 5.68), ("Vigilo el mercado.", 6.02, None)],
 6: [("Todo a la vez.", 0, 0.72), ("Veinticuatro horas al día.", 1.09, 2.57), ("Trescientos sesenta y cinco días al año.", 2.99, None)],
 7: [("Hacemos el trabajo de un equipo de once personas.", 0, 2.99), ("Unos treinta mil euros al mes en sueldos…", 3.17, 5.58), ("que aquí son cero.", 5.69, None)],
 8: [("¿Y cuánto vale una oficina que nunca duerme?", 0, None)],
 9: [("Eso…", 0, 0.48), ("te lo cuento en la parte cinco.", 1.03, None)],
}
GAP = {1: 0.5, 2: 0.45, 3: 0.55, 4: 0.6, 5: 0.45, 6: 0.45, 7: 0.6, 8: 0.7}
t = 2.3; frases = []; palabras = []
for i in range(1, len(CH) + 1):
    d = dur(R + f'voz/t{i}.wav'); f = {'i': i, 't0': round(t, 3), 't1': round(t + d, 3), 'texto': ' '.join(c[0] for c in CH[i])}
    for txt, a, b in CH[i]:
        b = d if b is None else b
        ws = txt.split(); peso = [len(w) + 2.5 for w in ws]; tot = sum(peso); acc = a
        for w, p in zip(ws, peso):
            dd = (b - a) * p / tot; palabras.append({'w': w, 't0': round(t + acc, 3), 't1': round(t + acc + dd, 3), 'f': i}); acc += dd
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
