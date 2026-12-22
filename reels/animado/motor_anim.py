# Formato C «explicativo animado»: dibujos cartoon planos hechos por código, un dibujo por frase,
# subtítulos grandes palabra a palabra, voz delante, música muy baja. 1080x1920 30 fps.
import json, math, subprocess, sys, os
import numpy as np
from PIL import Image, ImageDraw, ImageFont
W, H, FPS, SR = 1080, 1920, 30, 44100
SS = 2  # supermuestreo para bordes suaves
FB = '/usr/share/fonts/opentype/inter/InterDisplay-Black.otf'
if not os.path.exists(FB): FB = '/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf'
_fc = {}
def F(s):
    if s not in _fc: _fc[s] = ImageFont.truetype(FB, s)
    return _fc[s]
TINTA = (34, 30, 52); BLANCO = (255, 255, 255); AMAR = (255, 214, 64); PIEL = (255, 205, 160)
PIEL2 = (240, 176, 130); ROSA = (255, 120, 140); AZUL = (90, 160, 255); VERDE = (90, 210, 140)
LILA = (170, 130, 255); NARANJA = (255, 150, 70); GRIS = (200, 205, 220)
FONDOS = [(255, 236, 200), (210, 236, 255), (225, 250, 220), (255, 220, 230), (235, 225, 255), (255, 244, 205)]

def eio(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)
def back(x):  # rebote al aparecer
    x = max(0., min(1., x)); c = 1.9; return 1 + (c + 1) * (x - 1) ** 3 + c * (x - 1) ** 2

class Lienzo:
    def __init__(self, fondo):
        self.im = Image.new('RGB', (W * SS, H * SS), fondo); self.d = ImageDraw.Draw(self.im)
    def S(self, v): return v * SS
    def elipse(self, cx, cy, rx, ry, fill, w=7, out=TINTA):
        S = self.S; self.d.ellipse([S(cx - rx), S(cy - ry), S(cx + rx), S(cy + ry)], fill=fill, outline=out, width=int(S(w)) if w else 0)
    def rect(self, x0, y0, x1, y1, fill, r=30, w=7, out=TINTA):
        S = self.S; self.d.rounded_rectangle([S(x0), S(y0), S(x1), S(y1)], S(r), fill=fill, outline=out, width=int(S(w)) if w else 0)
    def linea(self, pts, w=8, fill=TINTA):
        S = self.S; self.d.line([(S(x), S(y)) for x, y in pts], fill=fill, width=int(S(w)), joint='curve')
        for x, y in (pts[0], pts[-1]): self.d.ellipse([S(x - w / 2), S(y - w / 2), S(x + w / 2), S(y + w / 2)], fill=fill)
    def poli(self, pts, fill, w=7, out=TINTA):
        S = self.S; self.d.polygon([(S(x), S(y)) for x, y in pts], fill=fill, outline=out, width=int(S(w)) if w else 0)
    def arco(self, cx, cy, r, a0, a1, w=8, fill=TINTA):
        S = self.S; self.d.arc([S(cx - r), S(cy - r), S(cx + r), S(cy + r)], a0, a1, fill=fill, width=int(S(w)))
    def texto(self, x, y, t, s, fill=TINTA, stroke=0, sf=BLANCO, anchor='mm'):
        S = self.S; self.d.text((S(x), S(y)), t, font=F(S(s)), fill=fill, stroke_width=int(S(stroke)), stroke_fill=sf, anchor=anchor)
    def fin(self): return self.im.resize((W, H), Image.LANCZOS)

# ---------- personajes ----------
def cara(L, cx, cy, r, bost=0., piel=PIEL, ojos='normal', pelo=None, rubor=True, mira=0):
    """bost: 0 boca normal .. 1 bostezo enorme"""
    L.elipse(cx, cy, r, r * 1.02, piel)
    if pelo: L.poli([(cx - r * .95, cy - r * .25), (cx - r * .7, cy - r * .95), (cx, cy - r * 1.12), (cx + r * .7, cy - r * .95), (cx + r * .95, cy - r * .25), (cx + r * .5, cy - r * .6), (cx - r * .2, cy - r * .55)], pelo)
    ey = cy - r * .18; ex = r * .38
    for s in (-1, 1):
        x = cx + s * ex
        if ojos == 'cerrados' or bost > .55:
            L.arco(x, ey + r * .02, r * .13, 200, 340, w=max(5, r * .05))
        else:
            L.elipse(x, ey, r * .13, r * .16, BLANCO, w=max(4, r * .04))
            L.elipse(x + mira * r * .05, ey + r * .02, r * .065, r * .08, TINTA, w=0)
        if bost > .3: L.linea([(x - r * .16, ey - r * .26 - bost * r * .06), (x + r * .14, ey - r * .3)], w=max(4, r * .04))
    if rubor:
        for s in (-1, 1): L.elipse(cx + s * r * .58, cy + r * .2, r * .12, r * .07, (255, 150, 150), w=0)
    my = cy + r * .42
    if bost < .08:
        L.arco(cx, my - r * .12, r * .2, 30, 150, w=max(5, r * .05))
    else:
        h = r * (.06 + .42 * bost); w_ = r * (.14 + .16 * bost)
        L.elipse(cx, my, w_, h, (120, 30, 50), w=max(4, r * .045))
        L.elipse(cx, my + h * .55, w_ * .6, h * .32, ROSA, w=0)

def perro(L, cx, cy, r, bost=0.):
    for s in (-1, 1): L.elipse(cx + s * r * .85, cy - r * .1, r * .3, r * .6, (150, 100, 60))
    L.elipse(cx, cy, r, r * .95, (215, 160, 100))
    L.elipse(cx, cy + r * .35, r * .5, r * .38, (245, 215, 175))
    for s in (-1, 1):
        if bost > .55: L.arco(cx + s * r * .38, cy - r * .2, r * .12, 200, 340, w=7)
        else: L.elipse(cx + s * r * .38, cy - r * .2, r * .09, r * .11, TINTA, w=0)
    L.elipse(cx, cy + r * .17, r * .14, r * .1, TINTA, w=0)
    if bost > .08:
        h = r * (.05 + .3 * bost); L.elipse(cx, cy + r * .45, r * .2, h, (120, 30, 50), w=6); L.elipse(cx, cy + r * .45 + h * .5, r * .1, h * .3, ROSA, w=0)
    else: L.arco(cx, cy + r * .3, r * .14, 30, 150, w=6)

def cerebro(L, cx, cy, r, brillo=0.):
    col = (255, 170, 190)
    for i, (dx, dy, rr) in enumerate([(-.45, -.15, .55), (.45, -.15, .55), (-.2, -.45, .45), (.2, -.45, .45), (-.5, .25, .45), (.5, .25, .45), (0, .15, .55)]):
        L.elipse(cx + dx * r, cy + dy * r, rr * r, rr * r * .9, col)
    L.linea([(cx, cy - r * .8), (cx, cy + r * .5)], w=7)
    for s in (-1, 1):
        L.arco(cx + s * r * .45, cy - r * .1, r * .25, 180 if s < 0 else 270, 360 if s < 0 else 90, w=6)
        L.arco(cx + s * r * .35, cy + r * .3, r * .2, 0, 180, w=6)
    if brillo > 0:
        for k in range(8):
            a = k * math.pi / 4 + brillo; x0 = cx + math.cos(a) * r * 1.2; y0 = cy + math.sin(a) * r * 1.15
            L.linea([(x0, y0), (cx + math.cos(a) * r * (1.35 + .1 * math.sin(brillo * 3)), cy + math.sin(a) * r * 1.3)], w=9, fill=AMAR)

def flecha(L, x0, y0, x1, y1, col=TINTA, w=10):
    L.linea([(x0, y0), (x1, y1)], w=w, fill=col); a = math.atan2(y1 - y0, x1 - x0)
    L.poli([(x1 + math.cos(a) * 26, y1 + math.sin(a) * 26), (x1 + math.cos(a + 2.4) * 30, y1 + math.sin(a + 2.4) * 30), (x1 + math.cos(a - 2.4) * 30, y1 + math.sin(a - 2.4) * 30)], col, w=0)

def corazon(L, cx, cy, r, col=ROSA):
    L.elipse(cx - r * .5, cy - r * .2, r * .55, r * .55, col, w=6); L.elipse(cx + r * .5, cy - r * .2, r * .55, r * .55, col, w=6)
    L.poli([(cx - r * 1.03, cy - r * .05), (cx + r * 1.03, cy - r * .05), (cx, cy + r * 1.05)], col, w=6)
    L.elipse(cx - r * .5, cy - r * .2, r * .5, r * .5, col, w=0); L.elipse(cx + r * .5, cy - r * .2, r * .5, r * .5, col, w=0)

def zzz(L, x, y, t, col=LILA):
    for i in range(3):
        k = (t * .8 + i / 3) % 1; L.texto(x + i * 40 + k * 30, y - k * 160, 'Z', int(40 + 30 * i), fill=col, stroke=4, sf=TINTA)

# ---------- tiempos: frases por silencios, palabras por longitud ----------
def leer(mp3, sr=SR):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 's16le', '-ac', '1', '-ar', str(sr), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768

def tiempos(voz, frases):
    hop = int(SR * .01); e = np.array([np.sqrt((voz[i:i + hop] ** 2).mean()) for i in range(0, len(voz) - hop, hop)])
    act = e > max(.012, e.max() * .04)
    # huecos de silencio > 0.18 s
    huecos = []; i = 0
    while i < len(act):
        if not act[i]:
            j = i
            while j < len(act) and not act[j]: j += 1
            if (j - i) >= 18 and i > 0 and j < len(act): huecos.append(((i + j) / 2 * .01, (j - i) * .01))
            i = j
        else: i += 1
    ini = np.argmax(act) * .01; fin = (len(act) - np.argmax(act[::-1])) * .01
    n = len(frases) - 1
    cortes = sorted(sorted(huecos, key=lambda h: -h[1])[:n]); cortes = [c for c, _ in cortes]
    bordes = [ini] + cortes + [fin]
    out = []
    for k, fr in enumerate(frases):
        t0, t1 = bordes[k] + (.06 if k else 0), bordes[k + 1] - (.06 if k < n else 0)
        ps = fr.split(); pesos = np.array([len(p) + 2.5 for p in ps], float); c = np.concatenate([[0], np.cumsum(pesos)]) / pesos.sum()
        out.append(dict(t0=t0, t1=t1, texto=fr, pal=[dict(txt=p, t0=t0 + (t1 - t0) * c[i], t1=t0 + (t1 - t0) * c[i + 1]) for i, p in enumerate(ps)]))
    return out, len(huecos)

def subtitulo(L, fr, t, y=1430):
    pals = fr['pal']; k = max([i for i, p in enumerate(pals) if p['t0'] <= t] or [0])
    # bloques de máx 3 palabras
    ini = (k // 3) * 3; blo = pals[ini:ini + 3]
    txt = [p['txt'].upper().strip('¿?¡!,.:') if False else p['txt'].upper() for p in blo]
    s = 92; G = 30
    def ancho(s): return sum(F(s * SS).getlength(w) / SS + G for w in txt) - G
    tot = ancho(s)
    while tot > 980: s -= 6; tot = ancho(s)
    x = W / 2 - tot / 2
    for i, w in enumerate(txt):
        wl = F(s * SS).getlength(w) / SS; act = (ini + i) == k
        p = pals[ini + i]; sc = 1 + .12 * (1 - eio((t - p['t0']) / .12)) if act else 1
        L.texto(x + wl / 2, y, w, int(s * sc), fill=AMAR if act else BLANCO, stroke=9, sf=TINTA)
        x += wl + G
