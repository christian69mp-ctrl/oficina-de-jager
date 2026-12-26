# audio estilo película: voz + música (ducking) + whoosh en cada corte + golpes. uso: python3 audcine.py id voz.wav estilo_musica out.wav [impacto,..]
import sys, json, subprocess, numpy as np
sys.path.insert(0, '/tmp/claude-0/s/057954182303/scratchpad/m3')
from audio3d import *
from scipy.signal import lfilter
ID, VOZ, EST, OUT = sys.argv[1:5]; IMP = sys.argv[5].split(',') if len(sys.argv) > 5 else []
TI = json.load(open(f'{ID}_tiempos.json')); PL = TI['planos']; dur = TI['dur']
L = int(dur * SR); X = int(2 * SR)
v = np.zeros(L + X)
if VOZ != '-':
    voz = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', VOZ, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    v[:min(L + X, len(voz))] = voz[:L + X]; v *= .95 / (np.abs(v[:L]).max() + 1e-6)
fx = np.zeros(L + X)
def put(s, t, g): i = int(max(0, t) * SR); fx[i:i + len(s)] += s[:max(0, L + X - i)] * g
put(impacto(1), 0, .5)
for k, (n, t0) in enumerate(PL):
    if k == 0: continue
    put(whoosh(.45, k, .25), t0 - .12, .35)
    if n in IMP: put(impacto(2), t0 + .03, .6)
DPL = dict(PL)
for x in IMP:   # «plano+segundos»: golpe dentro del plano (sello, confeti, marcapáginas)
    if '+' in x: n, o = x.split('+'); put(impacto(2), DPL[n] + float(o), .7)
m = musica(EST, dur + 2.5)[:L + X]
fo = np.cos(np.linspace(0, np.pi / 2, X)) ** 2
m[:X] = m[:X] * (1 - fo) + m[L:L + X] * fo; fx[:X] += fx[L:L + X]; v[:X] += v[L:L + X]
v, fx, m = v[:L], fx[:L], m[:L]
env = lfilter([.003], [1, -.997], np.abs(v)); g = lfilter([1 - np.exp(-1 / (.12 * SR))], [1, -np.exp(-1 / (.12 * SR))], (env > .015).astype(float))
a = v + fx * .55 + m * (.9 if VOZ != '-' else 1.3) * (1 - .8 * np.clip(g, 0, 1))
a = a * (.205 / (np.sqrt(np.mean(a ** 2)) + 1e-9)); a = np.tanh(a * 1.1) / np.tanh(1.1) * .8
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', OUT], input=a.astype(np.float32).tobytes(), check=True); print('audio', OUT)
