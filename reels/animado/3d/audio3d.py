# Música y efectos distintos para cada historia (todo sintetizado, gratis)
import numpy as np
from scipy.signal import lfilter
SR = 44100
hz = lambda n: 440 * 2 ** ((n - 69) / 12)
def lp(x, c): return lfilter([c], [1, -(1 - c)], x)
def hp(x, c): return x - lp(x, c)
def env(n, a=.005, r=.1, sus=1.0):
    e = np.ones(n) * sus; A = max(1, int(a * SR)); e[:A] = np.linspace(0, 1, A); R = min(n, max(1, int(r * SR))); e[-R:] *= np.linspace(1, 0, R); return e
def ruido(n, seed): return np.random.RandomState(seed).randn(n)
# --- instrumentos ---
def kick(g=1): x = np.arange(int(.32 * SR)) / SR; return np.sin(2 * np.pi * (48 + 90 * np.exp(-x * 35)) * x) * np.exp(-x * 9) * g
def snare(seed=1): x = np.arange(int(.2 * SR)) / SR; return (hp(ruido(len(x), seed), .3) * np.exp(-x * 22) * .7 + np.sin(2 * np.pi * 190 * x) * np.exp(-x * 30) * .5)
def hat(seed=2, d=.05): x = np.arange(int(d * SR)) / SR; return hp(ruido(len(x), seed), .6) * np.exp(-x * 80) * .5
def shaker(seed=3): x = np.arange(int(.08 * SR)) / SR; return hp(ruido(len(x), seed), .4) * np.sin(np.pi * x / x[-1]) * .35
def tom(f=110, d=.5): x = np.arange(int(d * SR)) / SR; return np.sin(2 * np.pi * f * (1 + .5 * np.exp(-x * 20)) * x) * np.exp(-x * 7)
def taiko(): x = np.arange(int(.9 * SR)) / SR; return (np.sin(2 * np.pi * 62 * (1 + .6 * np.exp(-x * 14)) * x) * np.exp(-x * 4.5) + lp(ruido(len(x), 4), .05) * np.exp(-x * 12) * .6)
def ks(f, d=.6, brillo=.5, seed=0):  # cuerda pulsada (Karplus-Strong vectorizado por periodos)
    N = int(d * SR); P = max(2, int(SR / f)); buf = ruido(P, seed) * .8; out = np.zeros(N); i = 0
    while i < N:
        m = min(P, N - i); out[i:i + m] = buf[:m]; nb = (1 - brillo * .5) * .5 * (buf + np.roll(buf, -1)) * .996 + brillo * .5 * buf * .99; buf = nb; i += P
    return out * env(N, .001, .05)
def piano(f, d=1.2): x = np.arange(int(d * SR)) / SR; return sum(np.sin(2 * np.pi * f * h * x) / h ** 1.3 * np.exp(-x * (2 + h)) for h in range(1, 6)) * env(len(x), .003, .1)
def saw(f, d, det=.1): x = np.arange(int(d * SR)) / SR; return sum(2 * ((x * f * (1 + dd / 100)) % 1) - 1 for dd in (-det * 10, 0, det * 10)) / 3
def metal(f, d=.35): return lp(saw(f, d, .05), .12) * env(int(d * SR), .03, .12)
def pad(fs, d): return lp(sum(saw(f, d, .15) for f in fs), .05) * env(int(d * SR), .5, .8) * .5
def flauta(f, d): x = np.arange(int(d * SR)) / SR; return (np.sin(2 * np.pi * f * x + .4 * np.sin(2 * np.pi * 5.5 * x) * np.clip(x * 3, 0, 1)) + lp(ruido(len(x), 9), .2) * .08) * env(len(x), .06, .15)
def slap(f, d=.25): x = np.arange(int(d * SR)) / SR; return (np.tanh(3 * np.sin(2 * np.pi * f * x)) * np.exp(-x * 9) + np.sin(2 * np.pi * f * 4 * x) * np.exp(-x * 60) * .4)
def clav(f, d=.12): x = np.arange(int(d * SR)) / SR; return np.sign(np.sin(2 * np.pi * f * x)) * np.exp(-x * 40) * .3
def pon(a, s, t, g=1.):
    i = int(t * SR)
    if i >= len(a) or i < 0: return
    m = min(len(s), len(a) - i); a[i:i + m] += s[:m] * g
# --- estilos ---
ESTILOS = {
 'c2': dict(nombre='misterio jazz', bpm=96, acordes=[(50, 53, 57, 60), (55, 59, 62, 65), (48, 52, 55, 59), (57, 61, 64, 67)]),
 'c3': dict(nombre='épico emotivo', bpm=76, acordes=[(57, 60, 64), (53, 57, 60), (48, 52, 55), (55, 59, 62)]),
 'c4': dict(nombre='marcha militar', bpm=112, acordes=[(50, 53, 57), (46, 50, 53), (48, 52, 55), (45, 49, 52)]),
 'c5': dict(nombre='country cómico', bpm=124, acordes=[(55, 59, 62), (48, 52, 55), (50, 54, 57), (55, 59, 62)]),
 'c6': dict(nombre='funk cómico', bpm=104, acordes=[(52, 55, 59, 62), (57, 61, 64, 67)]),
 'c7': dict(nombre='tensión selva', bpm=88, acordes=[(45, 48, 52), (43, 47, 50), (41, 45, 48), (40, 44, 47)]),
}
def musica(id_, dur):
    E = ESTILOS[id_]; b = 60 / E['bpm']; L = int(dur * SR); m = np.zeros(L); nb = int(dur / b) + 2; AC = E['acordes']
    ac = lambda bt: AC[(bt // 8) % len(AC)]
    if id_ == 'c2':  # jazz con swing: contrabajo caminando, escobillas, piano a contratiempo
        for bt in range(nb):
            t = bt * b; c = ac(bt); pon(m, ks(hz(c[bt % 3] - 24), .5, .2, bt), t, .9)
            pon(m, hat(bt, .09), t, .25); pon(m, hat(bt + 50, .06), t + b * .66, .18)
            if bt % 2 == 1: pon(m, sum(piano(hz(n), .5) for n in c) * .25, t + b * .66, .5)
            if bt % 4 == 0: pon(m, kick(.5), t)
    elif id_ == 'c3':  # épico: taikos, piano en arpegio, colchón
        for bt in range(nb):
            t = bt * b; c = ac(bt)
            if bt % 2 == 0: pon(m, taiko(), t, .8)
            if bt % 8 == 7: pon(m, taiko(), t + b * .5, .5)
            for j in range(2): pon(m, piano(hz(c[(bt * 2 + j) % 3] + 12), .9), t + j * b / 2, .22)
            if bt % 8 == 0: pon(m, pad([hz(n) for n in c], 8 * b), t, .35)
    elif id_ == 'c4':  # marcha: caja con redobles, bombo, metales
        for bt in range(nb):
            t = bt * b; c = ac(bt); pon(m, kick(.8), t) if bt % 2 == 0 else None
            pon(m, snare(bt), t + (b / 2 if bt % 2 else 0), .5)
            if bt % 4 == 3: [pon(m, snare(bt * 7 + r), t + r * b / 6, .25) for r in range(6)]
            if bt % 4 in (0, 2): pon(m, sum(metal(hz(n), .3) for n in c) * .5, t, .6)
            pon(m, ks(hz(c[0] - 24), .4, .1, bt), t, .6)
    elif id_ == 'c5':  # country: bum-cha, banjo en rollos
        for bt in range(nb):
            t = bt * b; c = ac(bt); raiz = c[0] - 24 + (7 if bt % 4 == 2 else 0)
            if bt % 2 == 0: pon(m, ks(hz(raiz), .4, .2, bt), t, .9); pon(m, kick(.6), t)
            else: pon(m, sum(ks(hz(n), .25, .6, bt + n) for n in c) * .4, t, .8); pon(m, snare(bt), t, .25)
            for j in range(4): pon(m, ks(hz(c[(j + bt) % 3] + 12), .3, .8, bt * 4 + j), t + j * b / 4, .22)
    elif id_ == 'c6':  # funk: bajo slap sincopado, clav, batería
        pat = [0, .75, 1.5, 2, 2.75, 3.25]
        for bar in range(nb // 4 + 1):
            t0 = bar * 4 * b; c = AC[bar % 2]
            for p in pat: pon(m, slap(hz(c[0] - 24 + (12 if p in (1.5, 3.25) else 0))), t0 + p * b, .6)
            for bt in range(4):
                pon(m, kick(.8), t0 + bt * b) if bt in (0, 2) else pon(m, snare(bar * 4 + bt), t0 + bt * b, .55)
                for j in range(4): pon(m, hat(bar * 16 + bt * 4 + j, .03), t0 + (bt + j / 4) * b, .15)
                pon(m, sum(clav(hz(n + 12)) for n in c) * .5, t0 + (bt + .5) * b, .5)
    elif id_ == 'c7':  # selva: tambores tribales, maraca, flauta pentatónica, drone
        pent = [57, 60, 62, 64, 67, 69, 72]; r = np.random.RandomState(7)
        for bt in range(nb):
            t = bt * b; c = ac(bt)
            pon(m, tom(98 if bt % 2 else 73, .45), t, .7); pon(m, tom(147, .3), t + b * .5, .35) if bt % 4 == 3 else None
            for j in range(4): pon(m, shaker(bt * 4 + j), t + j * b / 4, .5)
            if bt % 8 == 0: pon(m, pad([hz(c[0] - 12), hz(c[0])], 8 * b), t, .4)
            if bt % 4 == 1: pon(m, flauta(hz(pent[r.randint(len(pent))]), b * 1.8), t, .22)
    return m / (np.abs(m).max() + 1e-9) * .5
# --- efectos: familias distintas por historia ---
def whoosh(d=.45, seed=3, col=.25):
    x = np.arange(int(d * SR)) / SR; e = np.sin(np.pi * x / x[-1]) ** 2; r = ruido(len(x), seed); out = np.zeros_like(r); n = 1024
    for i in range(0, len(r), n): c = .03 + col * (i / len(r)); out[i:i + n] = lp(r[i:i + n], c)
    return out * e * 1.6
def swipe(seed=5): x = np.arange(int(.18 * SR)) / SR; return hp(ruido(len(x), seed), .2) * np.sin(np.pi * x / x[-1]) ** 2 * .9
def flashsnd(): x = np.arange(int(.5 * SR)) / SR; return hp(ruido(len(x), 8), .5) * np.exp(-x * 60) * .8 + np.sin(2 * np.pi * 1760 * x) * np.exp(-x * 8) * .25
def glitchsnd(seed=6): x = np.arange(int(.22 * SR)) / SR; s = np.sign(np.sin(2 * np.pi * (300 + 900 * np.random.RandomState(seed).rand()) * x)) * .3; return lp(np.round(s * 4) / 4 * (np.random.RandomState(seed).rand(len(x)) > .3), .35)
def riser(d=1.2): x = np.arange(int(d * SR)) / SR; f = 200 + 1800 * (x / d) ** 2; return (lp(ruido(len(x), 5), .15) * .7 + np.sin(2 * np.pi * np.cumsum(f) / SR) * .15) * (x / d) ** 2
def impacto(v=0):
    x = np.arange(int(1.2 * SR)) / SR; sub = np.sin(2 * np.pi * (40 + 60 * np.exp(-x * 8)) * x) * np.exp(-x * 3)
    if v == 1: sn = snare(11); return sub * 1.2 + np.pad(sn, (0, len(x) - len(sn))) * 1.2
    if v == 2: return sub * 1.3 + np.pad(taiko(), (0, max(0, len(x) - len(taiko()))))[:len(x)]
    return sub * 1.2 + lp(ruido(len(x), 9), .1) * np.exp(-x * 5) * 1.5
def pop(p=900): x = np.arange(int(.09 * SR)) / SR; return np.sin(2 * np.pi * (p - 600 * x / x[-1]) * x) * np.exp(-x * 40) * .5
def boing(): x = np.arange(int(.5 * SR)) / SR; return np.sin(2 * np.pi * (180 + 120 * np.sin(x * 40) * np.exp(-x * 4)) * x) * np.exp(-x * 5) * .6
def ding(): x = np.arange(int(1 * SR)) / SR; return (np.sin(2 * np.pi * 1318 * x) + .5 * np.sin(2 * np.pi * 2637 * x)) * np.exp(-x * 4) * .35
SFX_TR = [lambda k: whoosh(.45, k, .25), lambda k: swipe(k), lambda k: flashsnd(), lambda k: glitchsnd(k)]
EXTRA_ID = {'c2': dict(imp=1, pop=1100), 'c3': dict(imp=2, pop=700), 'c4': dict(imp=0, pop=900), 'c5': dict(imp=0, pop=1300, extra=boing), 'c6': dict(imp=1, pop=1000, extra=ding), 'c7': dict(imp=2, pop=800)}
