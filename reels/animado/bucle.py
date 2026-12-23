# Convierte una historia del formato C en BUCLE PERFECTO sin regrabar la voz:
#  - quita el «Sígueme, que mañana te cuento…» final
#  - mete «Sígueme.» (clip corto) justo antes de «Pero lo más…»
#  - termina con una frase puente que se completa con la primera frase del vídeo
#  - motor en LOOP: último fotograma = primero, música/efectos continuos, sin barra de progreso
# uso: python3 bucle.py <modulo> <puente: porque|dicen|cuando>
import sys, os, json, re, importlib, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from motor_anim import leer
SR = 44100
CLIPS = {'sig': (0.0, 0.66, 'Sígueme.'), 'porque': (1.04, 2.50, 'Y todo empezó porque...'),
         'dicen': (2.80, 4.10, 'Por eso dicen que...'), 'cuando': (4.44, 6.0, 'Y todo empezó cuando...')}

def clip(p, key):
    a, b, txt = CLIPS[key]; x = p[int(a * SR):int(b * SR)].copy(); f = int(.012 * SR)
    x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); return x, txt

def preparar(M, puente):
    mod = importlib.import_module(M)
    words = json.load(open(f'{D}/voz_{M}.words.json')); voz = leer(f'{D}/voz_{M}.mp3'); p = leer(f'{D}/puentes.wav')
    norm = lambda w: ''.join(c for c in w.lower() if c.isalnum())
    ws = [norm(w['text']) for w in words]
    j = next(i for i in range(len(ws) - 2) if ws[i:i + 3] == ['pero', 'lo', 'más'])
    k = max(i for i, w in enumerate(ws) if w == 'sígueme')
    t_ins = (words[j - 1]['end'] + words[j]['start']) / 2; t_fin = words[k - 1]['end'] + .06
    sg, _ = clip(p, 'sig'); br, txt_br = clip(p, puente)
    pausa = lambda s: np.zeros(int(s * SR), np.float32)
    lead = max(0., .22 - np.argmax(np.abs(voz) > .02) / SR)  # respiro inicial igual en todos (empalme natural)
    nueva = np.concatenate([pausa(lead), voz[:int(t_ins * SR)], pausa(.12), sg * 1.0, pausa(.3), voz[int(t_ins * SR):int(t_fin * SR)], pausa(.25), br])
    r = (np.sqrt(np.mean(voz ** 2)) / (np.sqrt(np.mean(np.concatenate([sg, br]) ** 2)) + 1e-9))  # iguala volumen de los clips
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', f'{D}/voz_{M}_bucle.wav'], input=nueva.astype(np.float32).tobytes(), check=True)
    # texto nuevo
    T = mod.TEXTO; T = T[:T.rfind('Sígueme,')].rstrip()
    i = T.find('Pero lo más'); T = T[:i] + 'Sígueme. ' + T[i:] + ' ' + txt_br
    return T, txt_br

if __name__ == '__main__':
    M, puente = sys.argv[1], sys.argv[2]
    T, txt_br = preparar(M, puente); clave = ' '.join(txt_br.split()[:3])
    open(f'{D}/{M}_bucle.py', 'w').write(f'''# versión BUCLE de {M} (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import {M} as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = {T!r}
def s_sigueme(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0)
    s = back(min(1, u / .25)); E.re(700 - 380 * s, 1150 - 110 * s, 700 + 380 * s, 1150 + 110 * s, ROSA, r=110, w=12)
    if s > .7: E.tx(700, 1150, '+ SÍGUEME', 120, fill=BLANCO, stroke=8, sf=TINTA)
    E.tx(700, 1450, '↓', 160, fill=BLANCO, stroke=10, sf=TINTA)
P = list(_M.PLANOS[:-1])
i = next(n for n, pl in enumerate(P) if pl[0].startswith('Pero lo más'))
P.insert(i, ('Sígueme.', s_sigueme, (1.2, 1.0), (700, 1250), None, 'ding'))
z0, c0 = _M.PLANOS[0][2], _M.PLANOS[0][3]
P.append(({clave!r}, P[0][1], (z0[0] * .85, z0[0]), c0, c0, 'tension'))
PLANOS = P
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.LOOP = True; base.COLA = .12
if __name__ == '__main__': base.render(*sys.argv[1:4])
''')
    print(T[-160:])
