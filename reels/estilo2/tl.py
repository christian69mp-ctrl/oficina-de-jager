# Tiempos de un reel del estilo 2 a partir de guion.txt
# Formato de guion.txt: una frase por línea, «N: trozo / trozo» (Nyx) o «J: trozo» (Jager). Líneas con # = comentario.
# Uso: python3 reels/estilo2/tl.py ep12 [--provisional]
#   --provisional: si falta la voz, crea un audio de relleno con la duración estimada (para montar sin créditos)
import json, subprocess, sys, os
import numpy as np
AQ = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, AQ + '/..')
from pausas import auto
ep = sys.argv[1]; PROV = '--provisional' in sys.argv
R = os.path.join(AQ, '..', ep) + '/'
def dur(f): return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', f]))
QUIEN = {'N': 'nyx', 'J': 'jager'}
L = []
for l in open(R + 'guion.txt', encoding='utf-8'):
    l = l.strip()
    if not l or l.startswith('#'): continue
    q, txt = l.split(':', 1); trozos = [x.strip() for x in txt.split(' / ') if x.strip()]
    L.append((QUIEN[q.strip()], trozos))
# frases.txt (lo que se manda a la voz) y quien.txt
open(R + 'frases.txt', 'w', encoding='utf-8').write('\n'.join(' '.join(t) for _, t in L) + '\n')
open(R + 'quien.txt', 'w', encoding='utf-8').write('\n'.join(q for q, _ in L) + '\n')
os.makedirs(R + 'voz', exist_ok=True)
SR = 44100; rng = np.random.default_rng(3)
for i, (q, tr) in enumerate(L, 1):
    w = R + f'voz/t{i}.wav'
    if os.path.exists(w) and not os.path.exists(w + '.prov'): continue
    if not PROV and not os.path.exists(w): sys.exit(f'falta la voz {w} (usa --provisional)')
    # relleno: ruido modulado por sílabas, con un silencio entre trozos
    partes = []
    for k, x in enumerate(tr):
        d = max(.45, len(x) / (13.5 if q == 'nyx' else 14.5)); n = int(d * SR); t = np.arange(n) / SR
        s = rng.standard_normal(n) * (.25 + .2 * np.abs(np.sin(2 * np.pi * 3.2 * t))) * np.minimum(1, np.minimum(t, d - t) / .05)
        partes.append(s * .3)
        if k < len(tr) - 1: partes.append(np.zeros(int(.32 * SR)))
    y = np.concatenate(partes).astype(np.float32)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', w], input=y.tobytes(), check=True)
    open(w + '.prov', 'w').write('relleno')
GAP = 0.28
t = 0.15; frases = []; palabras = []
for i, (q, tr) in enumerate(L, 1):
    w = R + f'voz/t{i}.wav'; d = dur(w); ch = auto([(x, 0, None) for x in tr], w, d)
    frases.append({'i': i, 'quien': q, 't0': round(t, 3), 't1': round(t + d, 3), 'texto': ' '.join(tr), 'trozos': [[x, round(t + a, 3), round(t + b, 3)] for x, a, b in ch]})
    for txt, a, b in ch:
        ws = txt.split(); peso = [len(x) + 2.5 for x in ws]; tot = sum(peso); acc = a
        for x, p in zip(ws, peso):
            dd = (b - a) * p / tot; palabras.append({'w': x, 't0': round(t + acc, 3), 't1': round(t + acc + dd, 3), 'f': i, 'quien': q}); acc += dd
    t += d + GAP
fin = round(t + 2.6, 2)
SR2 = 16000; env = np.zeros(int((fin + 1) * 30))
for f in frases:
    x = np.frombuffer(subprocess.check_output(['ffmpeg', '-v', 'error', '-i', R + f"voz/t{f['i']}.wav", '-f', 's16le', '-ac', '1', '-ar', str(SR2), '-']), np.int16) / 32768
    for k in range(int(len(x) / SR2 * 30)):
        seg = x[int(k * SR2 / 30):int((k + 1) * SR2 / 30)]; j = int(f['t0'] * 30) + k
        if j < len(env) and len(seg): env[j] = float(np.sqrt(np.mean(seg ** 2)))
env = np.minimum(1, env / (env.max() or 1) * 1.4)
prov = any(os.path.exists(R + f'voz/t{i}.wav.prov') for i in range(1, len(L) + 1))
json.dump({'frases': frases, 'palabras': palabras, 'fin': fin, 'provisional': prov, 'env': [round(v, 3) for v in env]}, open(R + 'timeline.json', 'w'), ensure_ascii=False, indent=1)
for f in frases: print(f['i'], f['quien'], f['t0'], f['t1'], f['texto'][:60])
print('fin', fin, 'palabras', len(palabras), '(PROVISIONAL)' if prov else '')
