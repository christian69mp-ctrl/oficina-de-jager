# Motor del formato PIXEL: genera vídeo 1080x1920 30 fps + audio (voz, chiptune, efectos).
import json, math, subprocess, sys, os, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from piezas import PIEZAS
try:
    from piezas2 import PIEZAS2; PIEZAS = {**PIEZAS, **PIEZAS2}
except ImportError: pass
import avatar2
W, H, FPS, SR = 1080, 1920, 30, 44100
PS = D + '/fonts/ps2p.ttf'; VT = D + '/fonts/vt323.ttf'
_fc = {}
def F(path, s):
    k = (path, s)
    if k not in _fc: _fc[k] = ImageFont.truetype(path, int(s * (1.3 if path == VT else 1)))
    return _fc[k]
NARANJA = (60, 225, 200); AMAR = (255, 211, 77); BLANCO = (245, 245, 255); ROJO = (255, 60, 80)
FONDO = (20, 22, 48); MORADO = (170, 110, 255); VERDE = (80, 220, 120)

# ---------- audio ----------
def leer(mp3):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768

def montar_voz(lineas, hueco=0.06):
    t = 0.12; pistas = []; L = []
    for i, ln in enumerate(lineas):
        a = leer(D + '/' + ln['mp3'])
        ws = [w for w in ln['words'] if w['type'] == 'word']
        fin = min(len(a) / SR, ws[-1]['end'] + 0.12)
        a = a[:int(fin * SR)]
        pal = [dict(txt=w['text'], t0=t + w['start'], t1=t + w['end']) for w in ws if not w['text'].startswith('[')]
        L.append(dict(t0=t, t1=t + fin, pal=pal, texto=ln['texto']))
        pistas.append((t, a)); t += fin + hueco
    dur = L[-1]['t1'] + 0.25
    voz = np.zeros(int(dur * SR) + SR, np.float32)
    for t0, a in pistas:
        s = int(t0 * SR); voz[s:s + len(a)] += a
    voz = voz[:int(dur * SR)]
    pk = np.max(np.abs(voz)) + 1e-6; voz *= 0.89 / pk
    return voz, L, dur

def sq(f, n, duty=.5):
    ph = (np.arange(n) * f / SR) % 1; return np.where(ph < duty, 1., -1.)
def tri(f, n):
    ph = (np.arange(n) * f / SR) % 1; return 4 * np.abs(ph - .5) - 1
def env(n, a=.005, r=.08):
    e = np.ones(n); na = max(1, int(a * SR)); nr = min(n, int(r * SR))
    e[:na] = np.linspace(0, 1, na); e[-nr:] *= np.linspace(1, 0, nr); return e
def chiptune(dur, semilla, raiz=57):
    rng = random.Random(semilla); bpm = 112; paso = 60 / bpm / 4; n = int(dur * SR) + SR
    out = np.zeros(n); prog = [[0, 3, 7], [-4, 0, 3], [-9, -5, -2], [-2, 2, 5]]
    rng.shuffle(prog)
    hz = lambda m: 440 * 2 ** ((m - 69) / 12)
    k = 0; t = 0.
    while t < dur + 1:
        ac = prog[(k // 16) % 4]; s = int(t * SR); m = int(paso * SR)
        nota = raiz + 12 + ac[k % 3] + (12 if (k % 8) in (6, 7) else 0)
        v = sq(hz(nota), m, .25) * env(m, .002, paso * .7) * .16; out[s:s + m] += v[:len(out) - s]
        if k % 4 == 0:
            mb = int(paso * 4 * SR); b = tri(hz(raiz - 12 + ac[0]), mb) * env(mb, .005, .3) * .32; out[s:s + mb] += b[:len(out) - s]
        if k % 2 == 1:
            mh = int(.03 * SR); hh = np.random.default_rng(k).uniform(-1, 1, mh) * env(mh, .001, .025) * .07; out[s:s + mh] += hh[:len(out) - s]
        if k % 8 == 4:
            ms = int(.12 * SR); sn = np.random.default_rng(k + 9).uniform(-1, 1, ms) * env(ms, .001, .1) * .16; out[s:s + ms] += sn[:len(out) - s]
        k += 1; t += paso
    return out[:int(dur * SR)]
def sfx(kind):
    if kind == 'tecla':
        n = int(.018 * SR); return sq(1300 + random.randint(-150, 150), n, .5) * env(n, .001, .012) * .08
    if kind == 'pop':
        n = int(.09 * SR); f = np.linspace(500, 1300, n); ph = np.cumsum(f) / SR % 1
        return np.where(ph < .5, 1., -1.) * env(n, .002, .06) * .22
    if kind == 'whoosh':
        n = int(.22 * SR); x = np.random.default_rng(3).uniform(-1, 1, n)
        y = np.convolve(x, np.ones(12) / 12, 'same'); return y * np.sin(np.linspace(0, np.pi, n)) ** 2 * .35
    if kind == 'sello':
        n = int(.18 * SR); return (sq(90, n) * .6 + np.random.default_rng(5).uniform(-1, 1, n) * .4) * env(n, .001, .15) * .32
    if kind == 'ding':
        n = int(.5 * SR); return (sq(1568, n, .25) * .5 + sq(2093, n, .25) * .5) * env(n, .002, .45) * .14
    if kind == 'flash':
        n = int(.12 * SR); return np.random.default_rng(7).uniform(-1, 1, n) * env(n, .001, .1) * .25
    return np.zeros(1)

# ---------- dibujo ----------
def caja(d, xy, fill, borde=None, w=6):
    x0, y0, x1, y1 = xy
    d.rectangle(xy, fill=fill)
    if borde: d.rectangle(xy, outline=borde, width=w)
def texto_c(d, xy, t, f, fill, stroke=0, sf=(0, 0, 0), anchor='mm'):
    d.text(xy, t, font=f, fill=fill, stroke_width=stroke, stroke_fill=sf, anchor=anchor)
def envolver(t, f, ancho):
    out, cur = [], ''
    for w in t.split(' '):
        p = (cur + ' ' + w).strip()
        if f.getlength(p) <= ancho: cur = p
        else:
            if cur: out.append(cur)
            cur = w
    if cur: out.append(cur)
    return out
def eio(x): x = max(0, min(1, x)); return x * x * (3 - 2 * x)
def pop(tl, t0, dur=.22):
    k = (tl - t0) / dur
    if k <= 0: return 0
    if k >= 1: return 1
    return 1 + math.sin(k * math.pi) * .25 * (1 - k) if k > .5 else eio(k * 2) * 1.15

def icono(nombre, s=10):
    G = {
     'escudo': ["..kkkkkk..", ".kggggggk.", ".kgggwggk.", ".kggwwwgk.", ".kgggwggk.", "..kggggk..", "...kggk...", "....kk...."],
     'enviar': ["k.........", "kkk.......", "kbbkk.....", "kbbbbkk...", "kbbbbbbkk.", "kbbbbkk...", "kbbkk.....", "kkk.......", "k........."],
     'cubo':   ["...kkkk...", ".kkooookk.", "kooooooook", "kkoooookkk", "kbbkookyyk", "kbbbkkyyyk", "kbbbkyyyyk", ".kbbkyyyk.", "...kkkk..."],
     'guardar':["kkkkkkkk..", "kwwwwwwkk.", "kwwwwwwwkk", "kwwwwwwwwk", "kbbbbbbbbk", "kbwwwwwwbk", "kbwkkkkwbk", "kbwwwwwwbk", "kkkkkkkkkk"],
     'flecha': ["...kkkk...", "...kyyk...", "...kyyk...", "...kyyk...", "kkkkyykkkk", ".kyyyyyyk.", "..kyyyyk..", "...kyyk...", "....kk...."],
    }[nombre]
    C = {'k': (12, 12, 20), 'g': VERDE, 'w': BLANCO, 'b': (90, 160, 255), 'o': NARANJA, 'y': AMAR}
    im = Image.new('RGBA', (len(G[0]), len(G)), (0, 0, 0, 0))
    for y, r in enumerate(G):
        for x, c in enumerate(r):
            if c in C: im.putpixel((x, y), C[c] + (255,))
    return im.resize((im.width * s, im.height * s), Image.NEAREST)

class Fondo:
    def __init__(self, tema):
        self.tema = tema; self.cache = {}
        random.seed(11); self.est = [(random.randrange(270), random.randrange(300), random.random()) for _ in range(70)]
    def get(self, t):
        k = int(t * FPS) % 30
        if k in self.cache: return self.cache[k]
        w, h = 270, 480; im = Image.new('RGB', (w, h)); d = ImageDraw.Draw(im)
        for y in range(h):
            u = y / h; d.line([(0, y), (w, y)], fill=(int(12 + 26 * u), int(8 + 8 * u), int(30 + 40 * u)))
        for x, y, b in self.est:
            if (b * 30 + k) % 30 > 4: d.point((x, y), fill=(190, 190, 255))
        hz = 330; c = tuple(int(v * .55 + 40) for v in self.tema)
        for i in range(-12, 13): d.line([(w / 2 + i * 9, hz), (w / 2 + i * 60, h)], fill=c)
        off = k / 30; y = hz; s = 3.
        ys = []
        z = 0
        while y < h + 40: ys.append(y); s *= 1.22; y += s
        for j in range(len(ys) - 1):
            yy = ys[j] + (ys[j + 1] - ys[j]) * off
            d.line([(0, yy), (w, yy)], fill=c)
        d.line([(0, hz), (w, hz)], fill=self.tema)
        big = im.resize((W, H), Image.NEAREST)
        self.cache[k] = big; return big

AV = {}
def avatar(pose, esc=11):
    k = (pose, esc)
    if k not in AV:
        AV[k] = avatar2.render(avatar2.var(pose), esc)
    return AV[k]

# ---------- paneles ----------
PX0, PY0, PX1, PY1 = 50, 470, 1030, 1250
def ventana(im, d, titulo='MODO IA'):
    caja(d, (PX0 - 8, PY0 - 8, PX1 + 8, PY1 + 8), None, MORADO, 8)
    caja(d, (PX0, PY0, PX1, PY1), FONDO)
    d.text((PX0 + 34, PY0 + 30), titulo, font=F(PS, 40), fill=NARANJA)
    for i, c in enumerate([(255, 95, 86), (255, 189, 46), (39, 201, 63)]):
        d.rectangle((PX1 - 150 + i * 44, PY0 + 34, PX1 - 124 + i * 44, PY0 + 60), fill=c)
    for x in range(PX0 + 30, PX1 - 30, 24): d.rectangle((x, PY0 + 100, x + 12, PY0 + 104), fill=NARANJA)

def caja_input(d, txt, prog, y0, resalta=False, cursor=True, t=0):
    f = F(VT, 72); lineas = envolver(txt, f, PX1 - PX0 - 160)
    n = int(len(txt) * prog); vis = []; c = 0
    for ln in lineas:
        vis.append(ln[:max(0, n - c)]); c += len(ln) + 1
    hh = max(1, len(lineas)) * 96 + 50
    caja(d, (PX0 + 30, y0, PX1 - 30, y0 + hh), (28, 30, 64) if not resalta else (60, 50, 10), AMAR if resalta else NARANJA, 5)
    d.text((PX0 + 52, y0 + 22), '>', font=f, fill=NARANJA)
    for i, ln in enumerate(vis):
        d.text((PX0 + 92, y0 + 16 + i * 96), ln, font=f, fill=AMAR if resalta else BLANCO)
    if cursor and int(t * 3) % 2 == 0:
        li = max(0, len([v for v in vis if v]) - 1); x = PX0 + 92 + f.getlength(vis[li] if vis else '')
        d.rectangle((x + 4, y0 + 30 + li * 96, x + 26, y0 + 108 + li * 96), fill=BLANCO)
    return y0 + hh

def burbuja(d, txt, x0, y0, ancho, color, fg=BLANCO, f=None):
    f = f or F(VT, 58); ls = envolver(txt, f, ancho - 50); hh = len(ls) * 76 + 36
    caja(d, (x0, y0, x0 + ancho, y0 + hh), color, (12, 12, 20), 5)
    for i, l in enumerate(ls): d.text((x0 + 24, y0 + 12 + i * 76), l, font=f, fill=fg)
    return y0 + hh

def sello(im, txt, color, k, cx, cy):
    if k <= 0: return
    f = F(PS, 52); w = int(f.getlength(txt)) + 60
    s = Image.new('RGBA', (w, 110), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.rectangle((4, 4, w - 4, 106), outline=color, width=10); d.text((w / 2, 57), txt, font=f, fill=color, anchor='mm')
    sc = 1 + (1 - min(1, k)) * 1.5; s = s.resize((int(w * sc), int(110 * sc)), Image.NEAREST).rotate(-8, expand=True, resample=Image.NEAREST)
    im.paste(s, (int(cx - s.width / 2), int(cy - s.height / 2)), s)

def panel(im, d, esc, ln, tl, prev, ev, T):
    tipo = esc['tipo']; dur = ln['t1'] - ln['t0']
    pal = [dict(p, t0=p['t0'] - ln['t0'], t1=p['t1'] - ln['t0']) for p in ln['pal']]
    def at(i):
        if not pal: return 0
        if isinstance(i, str):
            lw = lambda w: w.lower().strip('¡!¿?.,:;…«»"')
            i = next((j for j, p in enumerate(pal) if lw(p['txt']).startswith(i)), len(pal) - 1)
        return pal[min(i, len(pal) - 1)]['t0']
    def evento(kind, tt):
        ev.add((round(ln['t0'] + tt, 3), kind))
    if tipo == 'sms':
        caja(d, (230, PY0 - 10, 850, PY1 + 10), (10, 10, 16), (90, 90, 110), 8)
        caja(d, (250, PY0 + 10, 830, PY1 - 10), (240, 240, 245))
        d.text((540, PY0 + 60), 'Mensajes', font=F(PS, 28), fill=(40, 40, 60), anchor='mm')
        d.line((250, PY0 + 100, 830, PY0 + 100), fill=(200, 200, 210), width=3)
        txt = esc['sms']; prog = 1
        if esc.get('escribir'):
            prog = min(1, tl / max(.5, (pal[-1]['t1'] if pal else dur) * .95))
            if int(prog * len(txt)) % 2 == 0 and prog < 1: evento('tecla', tl)
        vis = txt[:int(len(txt) * prog)]
        f = F(VT, 54); ls = envolver(vis, f, 480)
        y = PY0 + 140; hh = (len(ls) + 2) * 72 + 40
        caja(d, (280, y, 800, y + hh), (225, 225, 232), (190, 190, 200), 3)
        for i, l in enumerate(ls): d.text((304, y + 16 + i * 72), l, font=f, fill=(30, 30, 40))
        if prog >= 1:
            ly = y + 16 + len(ls) * 72 + 10
            for i, l in enumerate(envolver(esc['link'], F(VT, 46), 480)):
                d.text((304, ly + i * 62), l, font=F(VT, 46), fill=(30, 90, 230))
                d.line((304, ly + 56 + i * 62, 304 + F(VT, 46).getlength(l), ly + 56 + i * 62), fill=(30, 90, 230), width=3)
            # dedo / cursor
            cx, cy = 600 + math.sin(T * 6) * 10, ly + 90
            d.polygon([(cx, cy), (cx + 40, cy + 70), (cx + 18, cy + 64), (cx + 8, cy + 98), (cx - 6, cy + 94), (cx + 4, cy + 60), (cx - 18, cy + 66)], fill=BLANCO, outline=(0, 0, 0))
        if 'stop' in esc:
            k = (tl - at(esc['stop'])) / .25
            if k > 0:
                if k < .2: evento('sello', tl)
                sello(im, '¡NO PULSES!', ROJO, k, 540, PY0 + 560)
        return
    ventana(im, d)
    if tipo == 'prompt':
        txt = esc['texto']
        if esc.get('vacio'):
            caja_input(d, '', 1, PY0 + 520, t=T); d.text((PX0 + 60, PY0 + 200), '¿Qué le pido hoy?', font=F(PS, 40), fill=BLANCO); return
        if esc.get('ya'): prog = 1
        else:
            if pal:
                qi = [j for j, p in enumerate(pal) if '«' in p['txt']]; qf = [j for j, p in enumerate(pal) if '»' in p['txt']]
                pq = pal[qi[0]:qf[0] + 1] if qi and qf and qf[0] >= qi[0] else pal   # solo la frase entre comillas
                k = sum(1 for p in pq if p['t0'] <= tl); cur = pq[max(0, k - 1)]
                fr = min(1, max(0, (tl - cur['t0']) / max(.05, cur['t1'] - cur['t0']))) if k else 0
                prog = min(1, (max(0, k - 1) + fr) / len(pq)) if k else 0
            else: prog = 1
            if prog < 1 and int(T * FPS) % 2 == 0: evento('tecla', tl)
        d.text((PX0 + 60, PY0 + 190), 'Tú escribes:', font=F(PS, 34), fill=(150, 150, 200))
        y1 = caja_input(d, txt, prog, PY0 + 270, resalta=esc.get('resalta'), t=T)
        if esc.get('tachado'):
            k = min(1, tl / .5)
            d.line((PX0 + 40, PY0 + 330, PX0 + 40 + (PX1 - PX0 - 80) * k, y1 - 40), fill=ROJO, width=16)
            d.line((PX1 - 40, PY0 + 330, PX1 - 40 - (PX1 - PX0 - 80) * k, y1 - 40), fill=ROJO, width=16)
            if 0 < tl < .1: evento('sello', tl)
        if esc.get('resalta') and prog >= 1:
            texto_c(d, (540, y1 + 120), '¡LA FRASE CLAVE!', F(PS, 40), AMAR, 4)
        return
    if tipo == 'captura':
        k = tl / .15
        burbuja(d, '[captura.png]  mensaje del paquete', PX0 + 40, PY0 + 160, 860, (40, 44, 90))
        oy = 70
        caja(d, (PX0 + 300, PY0 + 290 + oy, PX0 + 600, PY0 + 700 + oy), (240, 240, 245), (90, 90, 110), 6)
        caja(d, (PX0 + 330, PY0 + 360 + oy, PX0 + 570, PY0 + 520 + oy), (225, 225, 232))
        for i in range(4): d.rectangle((PX0 + 350, PY0 + 380 + oy + i * 30, PX0 + 540 - (i % 2) * 60, PY0 + 392 + oy + i * 30), fill=(120, 120, 130))
        d.rectangle((PX0 + 350, PY0 + 500 + oy, PX0 + 520, PY0 + 508 + oy), fill=(30, 90, 230))
        if k < 1:
            if k < .3: evento('flash', tl)
            im.paste(Image.new('RGB', (W, H), (255, 255, 255)), (0, 0), Image.new('L', (W, H), int(230 * (1 - k))))
        return
    if tipo == 'pensando':
        y = burbuja(d, prev or '', PX0 + 200, PY0 + 150, 740, (60, 50, 120))
        n = int(T * 4) % 4
        caja(d, (PX0 + 40, y + 50, PX0 + 330, y + 160), (40, 44, 90), (12, 12, 20), 5)
        for i in range(3):
            c = AMAR if i < n else (90, 90, 130); d.rectangle((PX0 + 90 + i * 70, y + 90, PX0 + 120 + i * 70, y + 120), fill=c)
        return
    if tipo in ('lista', 'resp'):
        titulo = esc.get('titulo', 'RESPUESTA:'); color = esc.get('color', (90, 200, 255))
        d.text((PX0 + 50, PY0 + 160), titulo, font=F(PS, 38), fill=color)
        items = esc.get('items') or esc.get('lineas')
        if 'ats' in esc: tiempos = [at(i) for i in esc['ats']]
        else:
            n = esc['n']; tiempos = [-9] * (n - 1) + [0.05] + [99] * (len(items) - n)
        y = PY0 + 250; cur = -1
        for i, it in enumerate(items):
            k = pop(tl, tiempos[i])
            if tiempos[i] >= 0 and 0 < tl - tiempos[i] < .05: evento('pop', tl)
            if k <= 0: continue
            cur = i
            hh = 150 if tipo == 'lista' else 130
            sc = k
            box = Image.new('RGBA', (880, hh), (0, 0, 0, 0)); bd = ImageDraw.Draw(box)
            act = (i == max(j for j in range(len(items)) if pop(tl, tiempos[j]) > 0))
            bd.rectangle((0, 0, 879, hh - 1), fill=(40, 44, 90) if not act else (70, 50, 110), outline=color if act else (90, 90, 140), width=5)
            if tipo == 'lista':
                bd.rectangle((14, 14, hh - 14, hh - 14), fill=color); bd.text(((hh) / 2, hh / 2), str(i + 1), font=F(PS, 48), fill=(10, 10, 20), anchor='mm')
                fs = 60
                while F(VT, fs).getlength(it) > 880 - hh - 30 and fs > 30: fs -= 2
                bd.text((hh + 10, hh / 2), it, font=F(VT, fs), fill=BLANCO, anchor='lm')
            else:
                fs = 64
                while F(VT, fs).getlength(it) > 830 and fs > 30: fs -= 2
                bd.text((24, hh / 2), it, font=F(VT, fs), fill=BLANCO, anchor='lm')
            if sc != 1: box = box.resize((max(1, int(880 * sc)), max(1, int(hh * sc))), Image.NEAREST)
            im.paste(box, (int(540 - box.width / 2), int(y + hh / 2 - box.height / 2)), box)
            y += hh + 26
        if esc.get('sello'):
            t0 = max(tiempos[-1] + .5, dur - .9); k = (tl - t0) / .25
            if 0 < k < .25: evento('sello', tl)
            sello(im, esc['sello'][0], esc['sello'][1], k, 600, PY1 - 110)
        return cur
    if tipo == 'banner':
        k = pop(tl, 0.02, .3)
        if 0 < tl < .05: evento('pop', tl)
        ic = icono(esc['icono'], 22 if esc.get('grande') else 18)
        if k > 0:
            ic2 = ic.resize((max(1, int(ic.width * k)), max(1, int(ic.height * k))), Image.NEAREST)
            im.paste(ic2, (int(540 - ic2.width / 2), int(PY0 + 330 - ic2.height / 2)), ic2)
        fs = 68 if esc.get('grande') else 56
        f1 = F(PS, fs)
        while f1.getlength(esc['l1']) > 900: fs -= 4; f1 = F(PS, fs)
        if tl > .15: texto_c(d, (540, PY0 + 560), esc['l1'], f1, AMAR, 6)
        if tl > .35:
            for i, l in enumerate(envolver(esc['l2'], F(VT, 66), 880)): texto_c(d, (540, PY0 + 670 + i * 86), l, F(VT, 66), BLANCO, 3)
        return
    if tipo == 'iconos':
        d.text((PX0 + 60, PY0 + 190), '¿Qué le pido hoy?', font=F(PS, 40), fill=BLANCO)
        t0 = at(esc['at']) - .1; nombres = [('CALCU', (255, 120, 200)), ('LISTA', VERDE), ('JUEGO', ROJO), ('GRÁFICO', (90, 200, 255)), ('AGENDA', AMAR), ('QUIZ', MORADO)]
        for i, (n, c) in enumerate(nombres):
            k = pop(tl, t0 + i * .09)
            if 0 < tl - (t0 + i * .09) < .04: evento('pop', tl)
            if k <= 0: continue
            cx = PX0 + 180 + (i % 3) * 310; cy = PY0 + 420 + (i // 3) * 300; s = int(110 * k)
            d.rectangle((cx - s, cy - s, cx + s, cy + s), fill=c, outline=(12, 12, 20), width=6)
            if k > .8: texto_c(d, (cx, cy), n, F(PS, 26), (12, 12, 20))
        return
    if tipo == 'app':
        fase = esc['fase']
        caja(d, (PX0 + 60, PY0 + 140, PX1 - 60, PY1 - 40), (236, 236, 244), (12, 12, 20), 6)
        d.rectangle((PX0 + 60, PY0 + 140, PX1 - 60, PY0 + 220), fill=(90, 200, 255))
        d.text((540, PY0 + 180), 'GASTOS DEL PISO', font=F(PS, 36), fill=(12, 12, 20), anchor='mm')
        filas = [('Luz', 60), ('Internet', 30), ('Compra', 150)]
        if fase == 'construir':
            prog = max(0, min(1, tl / max(.5, dur * .85)))
            if int(T * FPS) % 3 == 0 and prog < 1: evento('tecla', tl)
            nb = int(prog * 6)
            for i in range(nb):
                y = PY0 + 250 + i * 80; d.rectangle((PX0 + 100, y, PX1 - 100 - (i % 2) * 120, y + 50), fill=(200, 200, 215))
            d.rectangle((PX0 + 100, PY1 - 110, PX0 + 100 + (PX1 - PX0 - 200) * prog, PY1 - 80), fill=VERDE)
            if prog >= 1:
                k = (tl - dur * .85) / .25; sello(im, '¡HECHA!', VERDE, k, 540, PY0 + 500)
                if 0 < k < .25: evento('sello', tl)
            return
        ats = esc.get('ats', [])
        def vis(i): return fase != 'rellenar' or tl >= at(ats[i])
        y = PY0 + 260
        for i, (n, v) in enumerate(filas):
            d.text((PX0 + 110, y), n, font=F(VT, 64), fill=(30, 30, 50))
            caja(d, (PX1 - 360, y - 6, PX1 - 110, y + 64), (255, 255, 255), (150, 150, 170), 4)
            if vis(i):
                if fase == 'rellenar' and 0 < tl - at(ats[i]) < .05: evento('pop', tl)
                d.text((PX1 - 130, y + 2), f'{v} €', font=F(VT, 64), fill=(30, 30, 50), anchor='ra')
            y += 84 if fase == 'deudas' else 104
        d.line((PX0 + 100, y, PX1 - 100, y), fill=(150, 150, 170), width=4); y += 20
        if fase == 'construir_no': pass
        elif fase != 'deudas' and (fase != 'rellenar' or tl >= at(ats[3])):
            if fase == 'rellenar' and 0 < tl - at(ats[3]) < .05: evento('pop', tl)
            d.text((PX0 + 110, y), 'Total: 240 €', font=F(VT, 60), fill=(30, 30, 50))
            caja(d, (PX0 + 100, y + 76, PX1 - 100, y + 166), VERDE, (12, 12, 20), 5)
            d.text((540, y + 121), 'CADA UNO: 80 €', font=F(PS, 40), fill=(12, 12, 20), anchor='mm')
        if fase == 'deudas':
            for i, (txt, c) in enumerate([('Ana pagó 150: recibe 70', (30, 120, 60)), ('Leo pagó 90: recibe 10', (30, 120, 60)), ('Tú pagaste 0: debes 80', (200, 40, 60))]):
                t0 = at(ats[1]) + i * .25
                if tl >= t0:
                    if tl - t0 < .05: evento('pop', tl)
                    caja(d, (PX0 + 100, y + 10 + i * 66, PX1 - 100, y + 70 + i * 66), (220, 245, 225) if i < 2 else (255, 225, 230))
                    d.text((PX0 + 120, y + 40 + i * 66), txt, font=F(VT, 50), fill=c, anchor='lm')
            if tl < at(ats[1]) + .1:
                caja(d, (PX0 + 40, PY0 + 120, PX1 - 40, PY0 + 230), (28, 30, 64), NARANJA, 5)
                q = '¿Quién debe a quién?'; n = int(len(q) * max(0, min(1, tl / max(.3, at(ats[0]) + .3))))
                d.text((PX0 + 70, PY0 + 175), '> ' + q[:n], font=F(VT, 60), fill=BLANCO, anchor='lm')
        return
    if tipo == 'tarjeta':
        k = pop(tl, .02, .3)
        if 0 < tl < .05: evento('pop', tl)
        ic = icono('guardar', 16)
        im.paste(ic, (540 - ic.width // 2, PY0 + 150), ic)
        f = F(VT, 64); ls = envolver(esc['texto'], f, 780)
        y = PY0 + 330
        caja(d, (PX0 + 70, y, PX1 - 70, y + len(ls) * 90 + 50), (60, 50, 10), AMAR, 6)
        for i, l in enumerate(ls): texto_c(d, (540, y + 70 + i * 90), l, f, AMAR)
        if tl > .3: texto_c(d, (540, PY1 - 110), esc['l1'], F(PS, 64), BLANCO, 6)
        return


# ---------- dirección v2 ----------
COMP = {'p22': (90, 200, 255), 'p02': (255, 120, 200), 'p11': (255, 211, 77)}
def director(P):
    ciclo = ['izq', 'asoma', 'der', 'presenta']; out = []; j = 0
    for esc in P['escenas']:
        if esc['tipo'] == 'pensando': out.append(('reaccion', '?'))
        elif esc['tipo'] == 'banner': out.append(('reaccion', '!'))
        else:
            m = ciclo[j % 4]
            if out and out[-1][0] == m: j += 1; m = ciclo[j % 4]
            out.append((m, None)); j += 1
    return out
_BU = {}
def burst(t, col):
    k = (int(t * FPS) % 20, col)
    if k not in _BU:
        w, h = 270, 480; im = Image.new('RGB', (w, h), tuple(int(c * .18) for c in col)); d = ImageDraw.Draw(im)
        cx, cy = w / 2, h * .62; a0 = k[0] / 20 * (math.pi / 12)
        for i in range(24):
            a = a0 + i * math.pi / 12
            if i % 2: d.polygon([(cx, cy), (cx + math.cos(a) * 600, cy + math.sin(a) * 600), (cx + math.cos(a + .13) * 600, cy + math.sin(a + .13) * 600)], fill=tuple(int(c * .42) for c in col))
        _BU[k] = im.resize((W, H), Image.NEAREST)
    return _BU[k].copy()
def emote(im, ch, x, y, k):
    if k <= 0: return
    s = Image.new('RGBA', (150, 170), (0, 0, 0, 0)); d = ImageDraw.Draw(s)
    d.rectangle((6, 6, 144, 130), fill=BLANCO, outline=(12, 12, 20), width=8)
    d.polygon([(30, 128), (60, 128), (26, 164)], fill=(12, 12, 20))
    d.text((75, 70), ch, font=F(PS, 80), fill=ROJO if ch == '!' else (70, 90, 255), anchor='mm')
    z = max(.05, k); s = s.resize((max(1, int(150 * z)), max(1, int(170 * z))), Image.NEAREST)
    im.paste(s, (int(x), int(y - s.height)), s)

# ---------- subtítulos ----------
def bloques(L):
    out = []
    for li, ln in enumerate(L):
        cur = []
        for p in ln['pal']:
            cur.append(p)
            txt = ' '.join(x['txt'] for x in cur)
            if len(cur) >= 3 or len(txt) > 15 or p['txt'][-1] in '.,:?!…»':
                out.append(cur); cur = []
        if cur: out.append(cur)
    for i, b in enumerate(out):
        b0 = b[0]['t0']; b1 = out[i + 1][0]['t0'] if i + 1 < len(out) else b[-1]['t1'] + .3
        out[i] = dict(pal=b, t0=b0, t1=min(b1, b[-1]['t1'] + .5))
    return out
def limpiar(w): return w.replace('«', '').replace('»', '').upper()

def subtitulo(d, b, t):
    f = F(PS, 60); palabras = [limpiar(p['txt']) for p in b['pal']]
    lineas = envolver(' '.join(palabras), f, 960)
    k = min(1, (t - b['t0']) / .08); y0 = 300 - (len(lineas) - 1) * 40
    idx = 0
    for li, l in enumerate(lineas):
        ws = l.split(' '); tot = f.getlength(l); x = 540 - tot / 2
        for w in ws:
            p = b['pal'][min(idx, len(b['pal']) - 1)]
            c = AMAR if p['t0'] <= t < p['t1'] + .08 else BLANCO
            d.text((x, y0 + li * 84 + (1 - k) * 20), w, font=f, fill=c, stroke_width=7, stroke_fill=(0, 0, 0), anchor='lm')
            x += f.getlength(w + ' '); idx += 1

_BR = {}
def _brillo(t, col):
    k = (int(t * FPS) % 20, col)
    if k not in _BR:
        w, h = 270, 480; im = Image.new('RGB', (w, h), tuple(int(c * .55) for c in col)); d = ImageDraw.Draw(im)
        cx, cy = w / 2, h * .45; a0 = k[0] / 20 * (math.pi / 12)
        for i in range(24):
            a = a0 + i * math.pi / 12
            if i % 2: d.polygon([(cx, cy), (cx + math.cos(a) * 600, cy + math.sin(a) * 600), (cx + math.cos(a + .13) * 600, cy + math.sin(a + .13) * 600)], fill=tuple(min(255, int(c * .95 + 20)) for c in col))
        _BR[k] = im.resize((W, H), Image.NEAREST)
    return _BR[k]
def gancho(im, d, g, t, tema):
    a = 1 if t < 2.0 else max(0, 1 - (t - 2.0) / .2)
    if a <= 0: return
    # primer fotograma LUMINOSO (orden de Jager): rayos de color vivos, sin fundido a negro
    bri = _brillo(t, tema); im.paste(bri, (0, 0), Image.new('L', (W, H), int(235 * a)))
    s = 1 + max(0, .25 - t) * .8
    c2 = AMAR if tema[0] > 200 and tema[1] < 120 else ROJO
    for i, (txt, c, fs, y) in enumerate([(g[0], BLANCO, 92, 760), (g[1], c2, 92, 880)]):
        f = F(PS, int(fs * s))
        while f.getlength(txt) > 1000: fs -= 4; f = F(PS, int(fs * s))
        texto_c(d, (540, y), txt, f, c, 9)
    f = F(PS, 40); w = f.getlength(g[2]) + 60
    caja(d, (540 - w / 2, 970, 540 + w / 2, 1050), AMAR, (0, 0, 0), 5)
    texto_c(d, (540, 1012), g[2], f, (12, 12, 20))

def render(clave, salida):
    P = PIEZAS[clave]; V = json.load(open(D + '/voces.json'))[clave]
    voz, L, dur = montar_voz(V)
    B = bloques(L); fondo = Fondo(P['tema']); ev = set()
    n = int(dur * FPS)
    rms = np.array([np.sqrt(np.mean(voz[int(i / FPS * SR):int((i + 1) / FPS * SR)] ** 2) + 1e-9) for i in range(n)])
    pr = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', salida + '.v.mp4'], stdin=subprocess.PIPE)
    prev_prompt = None
    LAY = director(P); fondo2 = Fondo(COMP.get(clave, P.get('comp', (255, 120, 200))))
    NUEVO = [i == 0 or P['escenas'][i]['tipo'] != P['escenas'][i - 1]['tipo'] for i in range(len(P['escenas']))]
    for fi in range(n):
        t = fi / FPS
        li = max([i for i, ln in enumerate(L) if ln['t0'] - .08 <= t] or [0])
        ln = L[li]; esc = P['escenas'][li]; tl = t - ln['t0']
        prompts = [P['escenas'][j].get('texto') for j in range(li) if P['escenas'][j]['tipo'] == 'prompt' and P['escenas'][j].get('texto')]
        prev = prompts[-1] if prompts else None
        im = fondo.get(t).copy(); d = ImageDraw.Draw(im)
        if t < .1 and fi == 0: pass
        if li > 0 and 0 <= tl < .03: ev.add((round(t, 3), 'whoosh'))
        # --- dirección v2: el panel se dibuja en su capa y se mueve con «cámara»; Jager cambia de sitio y de gesto
        capa = Image.new('RGBA', (W, H), (0, 0, 0, 0)); dc = ImageDraw.Draw(capa)
        cur = panel(capa, dc, esc, ln, tl, prev, ev, t)
        modo, emo = LAY[li]; dl = ln['t1'] - ln['t0']; k = min(1, max(0, tl / max(dl, .1)))
        if modo == 'reaccion':
            im = burst(t, P['tema'] if li % 2 else COMP.get(clave, P.get('comp', (255, 120, 200)))); d = ImageDraw.Draw(im)
        elif li % 2: im = fondo2.get(t).copy(); d = ImageDraw.Draw(im)
        base_s, ox, oy = {'izq': (1.0, 0, 0), 'der': (1.0, 0, 0), 'asoma': (.96, 0, -60),
                          'presenta': (.86, 70, -40), 'reaccion': (.9, 0, -90)}[modo]
        kb = .05 * (k if li % 2 == 0 else 1 - k)
        punch = 0.07 * pop(tl, dl * .5, .25) if dl > 2.6 else 0
        sc = base_s + kb + punch
        if NUEVO[li] and tl < .22 and esc['tipo'] != 'captura':
            ox += (1 - eio(tl / .22)) * (700 if li % 2 else -700)
        elif li > 0 and tl < .2: sc += .06 * (1 - tl / .2)
        cw, ch = int(W * sc), int(H * sc)
        cz = capa.resize((cw, ch), Image.NEAREST)
        im.paste(cz, (int(540 - 540 * sc + ox), int(860 - 860 * sc + oy)), cz)
        # Jager
        hab = rms[fi] > .03 and (fi // 3) % 2 == 0
        parp = (t % 3.3) < .12
        if modo == 'reaccion': pose = 'sorpresa' if emo == '!' else 'piensa'
        elif modo == 'presenta' or esc.get('grande'): pose = 'saluda'
        else: pose = 'base'
        if parp and pose in ('base', 'saluda'): pose = 'parpadeo'
        elif hab: pose = {'saluda': 'hablar_saluda', 'piensa': 'piensa'}.get(pose, 'hablar') if pose != 'sorpresa' or (fi // 4) % 2 else pose
        bob = math.sin(t * 4) * 6; salto = max(0, 1 - tl / .25) * 40 if li > 0 else 0
        if modo == 'izq': esc_a, ax, ay, esp = 11, 40, 1290, False
        elif modo == 'der': esc_a, ax, ay, esp = 11, W - 40 - 352, 1290, True
        elif modo == 'asoma': esc_a, ax, ay, esp = 17, W - 520, 1330, True
        elif modo == 'presenta': esc_a, ax, ay, esp = 14, -30, 1300, False
        else: esc_a, ax, ay, esp = 17, 268, 1275, li % 2 == 1
        av = avatar(pose, esc_a)
        if esp: av = av.transpose(Image.FLIP_LEFT_RIGHT)
        ent = (1 - eio(tl / .25)) * 500 if (li > 0 and tl < .25 and LAY[li - 1][0] != modo) else 0
        axx = ax + (ent if ax > 400 else -ent)
        im.paste(av, (int(axx), int(ay + bob - salto)), av)
        if emo and tl > .1:
            ex, ey = (ax + av.width * .74, ay + av.height * .2)
            emote(im, emo, ex, ey + math.sin(t * 9) * 8, pop(tl, .1))
        # contador / etiqueta, siempre en el lado libre
        lado = 300 if modo in ('der', 'asoma') else 760
        items = esc.get('items') or (esc.get('lineas') if esc.get('contador') else None)
        if modo != 'reaccion':
            if items and cur is not None and cur >= 0:
                texto_c(d, (lado, 1480), f'{cur + 1}/{len(items)}', F(PS, int(110 * (1 + .3 * (1 - min(1, tl / .2))))), AMAR, 8)
            elif modo != 'presenta':
                caja(d, (lado - 280, 1420, lado + 280, 1520), (20, 22, 48), P['tema'], 5)
                texto_c(d, (lado, 1470), 'TRUCO DE IA', F(PS, 36), P['tema'])
        # barra de progreso
        d.rectangle((0, 0, int(W * t / dur), 14), fill=P['tema'])
        # subtítulos
        if t >= 2.15:
            b = [x for x in B if x['t0'] - .05 <= t < x['t1']]
            if b: subtitulo(d, b[-1], t)
        gancho(im, d, P['gancho'], t, P['tema'])
        if t < 2.05:   # gancho: Jager enorme y sorprendido
            g = avatar('sorpresa' if (fi // 4) % 2 or rms[fi] < .03 else 'hablar', 15)
            sal = (1 - eio(t / .3)) * 220
            im.paste(g, (int(540 - g.width / 2), int(1150 + sal + math.sin(t * 6) * 8)), g)
            emote(im, '!', 540 + g.width * .36, 1150 + g.height * .2 + sal, pop(t, .25))
        # temblor en sellos y golpes
        tiembla = any(0 <= t - tt < .22 for tt, kd in ev if kd in ('sello', 'flash')) or (modo == 'reaccion' and emo == '!' and tl < .2) or t < .25
        if tiembla:
            dx, dy = random.randint(-14, 14), random.randint(-14, 14)
            im = Image.fromarray(np.roll(np.roll(np.asarray(im), dy, 0), dx, 1))
        pr.stdin.write(im.tobytes())
    pr.stdin.close(); pr.wait()
    # audio
    N = len(voz); mus = chiptune(dur, clave)[:N]
    # mezcla: voz delante, música muy por debajo (−17 dB) y bajada a −29 dB mientras se habla
    rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
    hab = np.abs(voz) > .02
    voz = voz * (.12 / rms(voz[hab] if hab.any() else voz))
    mus = mus * (.12 * 10 ** (-17 / 20) / rms(mus))
    def media(x, w):
        c = np.cumsum(np.concatenate([[0.], x])); i = np.arange(len(x))
        a = np.clip(i - w // 2, 0, len(x)); b = np.clip(i + w // 2, 0, len(x))
        return (c[b] - c[a]) / np.maximum(1, b - a)
    act = np.clip(media((np.abs(voz) > .02).astype(float), int(.25 * SR)) * 4, 0, 1); act = media(act, int(.15 * SR))
    duck = 1 - act * (1 - 10 ** (-12 / 20))
    mix = voz + mus * duck
    random.seed(1); ult = {}
    for tt, kind in sorted(ev):
        if kind == 'tecla' and tt - ult.get(kind, -1) < .06: continue
        if kind != 'tecla' and tt - ult.get(kind, -1) < .2: continue
        ult[kind] = tt; s = sfx(kind) * .5; i = int(tt * SR); mix[i:i + len(s)] += s[:max(0, N - i)]
    mix = np.clip(mix / max(1, np.max(np.abs(mix)) / .95), -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', salida + '.wav'], input=(mix * 32767).astype(np.int16).tobytes(), check=True)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', salida + '.v.mp4', '-i', salida + '.wav', '-map', '0:v', '-map', '1:a', '-c:v', 'copy', '-af', 'loudnorm=I=-14:TP=-1.5:LRA=11', '-ar', '48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', salida], check=True)
    os.remove(salida + '.v.mp4'); os.remove(salida + '.wav')
    json.dump([dict(t0=l['t0'], t1=l['t1'], texto=l['texto']) for l in L], open(salida + '.tl.json', 'w'), ensure_ascii=False, indent=1)
    print('OK', clave, round(dur, 2))

if __name__ == '__main__':
    render(sys.argv[1], sys.argv[2])
