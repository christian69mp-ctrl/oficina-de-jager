# Formato C v2 «historias con giro»: personajes de cuerpo-píldora y cabeza redonda, escenarios con fondo,
# cámara con zoom/paneo, plano nuevo cada ~2,5 s, subtítulos blancos con borde negro de 1-3 palabras, SFX en cada acción.
import sys, os, math, json, subprocess, random
import numpy as np
from PIL import Image, ImageDraw, ImageFont
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from motor_anim import F, eio, back, leer, TINTA, BLANCO, AMAR, ROSA, AZUL, VERDE, LILA, NARANJA, GRIS
W, H, FPS, SR = 1080, 1920, 30, 44100
CW, CH = 1400, 2490   # lienzo de escena (más grande que la pantalla para poder hacer zoom/paneo)
SS = 1

import re as _re
_NUM = _re.compile(r'(\d{1,3}(?:\.\d{3})+|\d+)')
def _contar(txt, p):
    """cifras que cuentan: '38 MINUTOS' -> '0..38 MINUTOS' según p (0-1); años desde -40; horas (9:00) no"""
    if ':' in txt or p >= 1: return txt
    def f(m):
        g = m.group(0); v = int(g.replace('.', ''))
        if v == 0: return g
        a = v - 40 if (len(g) == 4 and 1700 <= v <= 2100) else 0
        n = int(round(a + (v - a) * p)); return f'{n:,}'.replace(',', '.') if '.' in g else str(n)
    return _NUM.sub(f, txt)

class Esc:
    m2 = False   # MOTOR 2.0: capas con profundidad + tipografía cinética
    def __init__(self, fondo=(200, 220, 255)):
        self.im = Image.new('RGB', (CW, CH), fondo); self.d = ImageDraw.Draw(self.im)
        self.fg = None; self.ku = 99.; self.ntx = 0
    def capa_fg(self):
        if self.fg is None: self.fg = Image.new('RGBA', (CW, CH), (0, 0, 0, 0)); self.fgd = ImageDraw.Draw(self.fg)
        self.d = self.fgd
    def el(self, cx, cy, rx, ry, fill, w=8, out=TINTA): self.d.ellipse([cx - rx, cy - ry, cx + rx, cy + ry], fill=fill, outline=out if w else None, width=int(w))
    def re(self, x0, y0, x1, y1, fill, r=0, w=8, out=TINTA): self.d.rounded_rectangle([x0, y0, x1, y1], int(r), fill=fill, outline=out if w else None, width=int(w))
    def li(self, pts, w=10, fill=TINTA): self.d.line(pts, fill=fill, width=int(w), joint='curve')
    def po(self, pts, fill, w=8, out=TINTA): self.d.polygon(pts, fill=fill, outline=out if w else None, width=int(w))
    def tx(self, x, y, t, s, fill=TINTA, stroke=0, sf=BLANCO, anchor='mm'):
        if not self.m2: self.d.text((x, y), t, font=F(int(s)), fill=fill, stroke_width=int(stroke), stroke_fill=sf, anchor=anchor); return
        prev = self.d; self.capa_fg(); i = self.ntx; self.ntx += 1
        k = back((self.ku - .07 * i) / .28) if s >= 70 else min(1., max(0., (self.ku - .07 * i) / .15))  # títulos rebotan; letra pequeña aparece
        if k > .03:
            t2 = _contar(t, eio((self.ku - .07 * i) / .7)) if s >= 70 else t
            self.d.text((x, y), t2, font=F(max(8, int(s * k))), fill=fill, stroke_width=int(stroke * min(1, k)), stroke_fill=sf, anchor=anchor)
        self.d = prev

# ---------------- personajes ----------------
def tipo(E, x, y, s=1., ropa=(200, 60, 60), cara='normal', sombrero=None, bigote=False, brazos='abajo', t=0., mira=0, gafas=False, pelo=None):
    """Personaje: cuerpo-píldora, cabeza redonda blanca, brazos de palo. (x,y)=pies."""
    if E.m2: E.capa_fg()   # personajes y todo lo que va delante: capa nítida
    bob = math.sin(t * 6) * 4 * s
    cy = y - 230 * s + bob; hy = cy - 170 * s
    # piernas
    for d in (-1, 1): E.li([(x + d * 30 * s, y - 60 * s), (x + d * 34 * s, y)], w=12 * s)
    # brazos
    sh = [(x - 70 * s, cy - 50 * s), (x + 70 * s, cy - 50 * s)]
    if brazos == 'arriba': ends = [(x - 150 * s, cy - 210 * s), (x + 150 * s, cy - 210 * s)]
    elif brazos == 'dinero': ends = [(x - 120 * s, cy + 30 * s), (x + 170 * s, cy - 90 * s + math.sin(t * 10) * 10)]
    elif brazos == 'senala': ends = [(x - 110 * s, cy + 60 * s), (x + 190 * s, cy - 120 * s)]
    elif brazos == 'cruzados': ends = [(x + 40 * s, cy), (x - 40 * s, cy)]
    else: ends = [(x - 100 * s, cy + 80 * s), (x + 100 * s, cy + 80 * s)]
    for a, b in zip(sh, ends): E.li([a, b], w=12 * s)
    # cuerpo píldora
    E.re(x - 85 * s, cy - 110 * s, x + 85 * s, y - 50 * s, ropa, r=80 * s, w=8 * s)
    if brazos == 'dinero':
        bx, by = ends[1]; E.re(bx - 40 * s, by - 26 * s, bx + 40 * s, by + 26 * s, (120, 200, 110), r=6, w=6 * s); E.tx(bx, by, '$', 40 * s, fill=TINTA)
    # cabeza
    E.el(x, hy, 115 * s, 115 * s, BLANCO, w=8 * s)
    if pelo: E.po([(x - 112 * s, hy - 20 * s), (x - 80 * s, hy - 95 * s), (x, hy - 120 * s), (x + 80 * s, hy - 95 * s), (x + 112 * s, hy - 20 * s), (x + 40 * s, hy - 70 * s), (x - 30 * s, hy - 60 * s)], pelo, w=6 * s)
    ex = 40 * s; ey = hy - 5 * s
    if cara == 'shock':
        for d in (-1, 1): E.el(x + d * ex, ey, 30 * s, 34 * s, BLANCO, w=6 * s); E.el(x + d * ex + mira * 6 * s, ey + 4 * s, 9 * s, 9 * s, TINTA, w=0)
        E.el(x, hy + 55 * s, 22 * s, 28 * s, (110, 30, 40), w=6 * s)
    elif cara == 'picaro':
        for d in (-1, 1): E.li([(x + d * ex - 22 * s, ey - 4 * s), (x + d * ex + 22 * s, ey + 4 * s * d)], w=8 * s)
        E.d.arc([x - 50 * s, hy + 5 * s, x + 50 * s, hy + 75 * s], 10, 170, fill=TINTA, width=int(8 * s))
    elif cara == 'feliz':
        for d in (-1, 1): E.d.arc([x + d * ex - 22 * s, ey - 18 * s, x + d * ex + 22 * s, ey + 18 * s], 200, 340, fill=TINTA, width=int(8 * s))
        E.d.chord([x - 50 * s, hy + 15 * s, x + 50 * s, hy + 90 * s], 0, 180, fill=(110, 30, 40), outline=TINTA, width=int(6 * s))
    elif cara == 'sospecha':
        for d in (-1, 1): E.el(x + d * ex + mira * 8 * s, ey, 16 * s, 8 * s, TINTA, w=0); E.li([(x + d * ex - 25 * s, ey - 30 * s + d * 8 * s), (x + d * ex + 25 * s, ey - 30 * s - d * 8 * s)], w=8 * s)
        E.li([(x - 30 * s, hy + 55 * s), (x + 30 * s, hy + 50 * s)], w=8 * s)
    elif cara == 'triste':
        for d in (-1, 1): E.el(x + d * ex, ey, 9 * s, 11 * s, TINTA, w=0)
        E.d.arc([x - 40 * s, hy + 45 * s, x + 40 * s, hy + 95 * s], 200, 340, fill=TINTA, width=int(8 * s))
        E.el(x + 62 * s, ey + 30 * s, 10 * s, 16 * s, (120, 180, 255), w=0)
    else:
        for d in (-1, 1): E.el(x + d * ex + mira * 8 * s, ey, 10 * s, 12 * s, TINTA, w=0)
        E.d.arc([x - 30 * s, hy + 25 * s, x + 30 * s, hy + 65 * s], 20, 160, fill=TINTA, width=int(7 * s))
    if gafas:
        for d in (-1, 1): E.el(x + d * ex, ey, 28 * s, 24 * s, None, w=6 * s)
        E.li([(x - 12 * s, ey), (x + 12 * s, ey)], w=6 * s)
    if bigote: E.po([(x - 55 * s, hy + 38 * s), (x, hy + 25 * s), (x + 55 * s, hy + 38 * s), (x, hy + 45 * s)], TINTA, w=0)
    if sombrero == 'copa':
        E.re(x - 110 * s, hy - 112 * s, x + 110 * s, hy - 88 * s, TINTA, r=8, w=0); E.re(x - 70 * s, hy - 250 * s, x + 70 * s, hy - 100 * s, TINTA, r=10, w=0)
        E.re(x - 70 * s, hy - 140 * s, x + 70 * s, hy - 115 * s, (180, 40, 50), w=0)
    elif sombrero == 'policia':
        E.re(x - 105 * s, hy - 115 * s, x + 105 * s, hy - 85 * s, TINTA, r=8, w=0); E.re(x - 85 * s, hy - 175 * s, x + 85 * s, hy - 105 * s, (40, 60, 130), r=20, w=6 * s)
        E.el(x, hy - 140 * s, 16 * s, 16 * s, AMAR, w=4 * s)
    elif sombrero == 'gorra':
        E.d.chord([x - 105 * s, hy - 150 * s, x + 105 * s, hy - 30 * s], 180, 360, fill=(90, 90, 100), outline=TINTA, width=int(6 * s))

# ---------------- escenarios ----------------
def torre(E, x, y, s=1., col=(140, 110, 90)):
    """Torre de hierro estilizada; (x,y) = base."""
    h = 1500 * s
    E.po([(x - 330 * s, y), (x - 40 * s, y - h * .62), (x - 18 * s, y - h), (x + 18 * s, y - h), (x + 40 * s, y - h * .62), (x + 330 * s, y)], col, w=9 * s)
    E.d.chord([x - 200 * s, y - 330 * s, x + 200 * s, y + 70 * s], 180, 360, fill=(170, 210, 255), outline=TINTA, width=int(8 * s))
    for f in (.3, .62):
        yy = y - h * f; ww = 330 * s * (1 - f * .92)
        E.re(x - ww - 30 * s, yy - 22 * s, x + ww + 30 * s, yy + 22 * s, (110, 85, 70), r=4, w=7 * s)
    for k in range(9):
        f0 = k / 9; f1 = (k + 1) / 9; a0 = 330 * s * (1 - f0 * .95); a1 = 330 * s * (1 - f1 * .95)
        E.li([(x - a0, y - h * .62 * f0), (x + a1, y - h * .62 * f1)], w=4 * s, fill=(90, 70, 60)); E.li([(x + a0, y - h * .62 * f0), (x - a1, y - h * .62 * f1)], w=4 * s, fill=(90, 70, 60))
    E.li([(x, y - h), (x, y - h - 90 * s)], w=8 * s)

def paris(E, t=0., noche=False):
    cielo = (40, 50, 100) if noche else (150, 200, 255)
    E.re(0, 0, CW, CH, cielo, w=0)
    for i in range(6): E.el((i * 300 + t * 20) % (CW + 300) - 150, 300 + (i % 3) * 140, 140, 55, (230, 240, 255) if not noche else (70, 80, 130), w=0)
    for i in range(9):  # edificios
        x0 = i * 170 - 40; hh = 380 + (i * 97) % 220
        E.re(x0, CH - 600 - hh, x0 + 160, CH - 560, [(240, 220, 190), (225, 205, 180), (235, 215, 200)][i % 3], w=7)
        E.po([(x0 - 6, CH - 600 - hh), (x0 + 80, CH - 680 - hh), (x0 + 166, CH - 600 - hh)], (90, 110, 140), w=7)
        for r in range(int(hh / 130)):
            for c in range(2): E.re(x0 + 25 + c * 70, CH - 560 - hh + 40 + r * 130, x0 + 65 + c * 70, CH - 560 - hh + 110 + r * 130, AMAR if noche else (150, 190, 230), w=5)
    E.re(0, CH - 560, CW, CH, (130, 170, 100), w=0)

def periodico(E, t=0.):
    E.re(0, 0, CW, CH, (90, 70, 60), w=0)
    E.re(200, 500, 1200, 1900, (245, 240, 225), r=10, w=9)
    E.tx(700, 620, 'LE JOURNAL', 110, fill=TINTA)
    E.li([(250, 700), (1150, 700)], w=8)
    E.tx(700, 800, 'LA TORRE EIFFEL', 80, fill=TINTA); E.tx(700, 900, '¡CUESTA UNA FORTUNA!', 70, fill=(180, 40, 40))
    E.re(300, 980, 700, 1500, (210, 205, 190), w=6); torre(E, 500, 1480, .3)
    for i in range(10): E.li([(760, 1000 + i * 50), (1120, 1000 + i * 50)], w=6, fill=(150, 150, 150))

def hotel(E, t=0.):
    E.re(0, 0, CW, CH, (120, 40, 50), w=0)
    for i in range(7): E.re(i * 210, 0, i * 210 + 30, CH - 700, (140, 55, 65), w=0)
    E.el(700, 380, 180, 70, AMAR, w=8); [E.li([(700 + k * 60, 450), (700 + k * 60, 520)], w=6) for k in (-2, -1, 0, 1, 2)]
    E.re(0, CH - 700, CW, CH, (90, 50, 40), w=0)
    pass

def oficina_casa(E, t=0.):
    E.re(0, 0, CW, CH, (250, 225, 180), w=0); E.re(0, CH - 650, CW, CH, (170, 120, 80), w=0)
    E.re(900, 500, 1250, 900, (180, 220, 255), w=9); E.li([(1075, 500), (1075, 900)], w=8); E.li([(900, 700), (1250, 700)], w=8)

def tren(E, t=0.):
    E.re(0, 0, CW, CH, (255, 200, 150), w=0)
    for i in range(5): E.po([(i * 400 - (t * 300 % 400), CH - 700), (i * 400 + 200 - (t * 300 % 400), CH - 1100), (i * 400 + 400 - (t * 300 % 400), CH - 700)], (200, 150, 120), w=0)
    E.re(0, CH - 700, CW, CH, (150, 140, 120), w=0)
    for k in range(-1, 9): E.re(k * 180 - (t * 900 % 180), CH - 560, k * 180 + 60 - (t * 900 % 180), CH - 520, (100, 80, 60), w=0)
    x = 150; E.re(x, CH - 1150, x + 1100, CH - 600, (40, 110, 70), r=40, w=10)
    for k in range(4): E.re(x + 60 + k * 260, CH - 1080, x + 240 + k * 260, CH - 880, (200, 230, 255), r=16, w=8)
    for k in range(4): E.el(x + 150 + k * 270, CH - 590, 70, 70, (60, 60, 70), w=8)
    for k in range(3):
        f = (t * 1.2 + k / 3) % 1; E.el(x + 1050 - f * 300, CH - 1250 - f * 300, 50 + f * 70, 40 + f * 50, (235, 235, 240), w=0)

def comisaria(E, t=0.):
    E.re(0, 0, CW, CH, (200, 210, 230), w=0); E.re(0, CH - 650, CW, CH, (110, 110, 130), w=0)
    E.re(380, 350, 1020, 600, (40, 60, 130), r=14, w=9); E.tx(700, 475, 'POLICE', 110, fill=BLANCO)
    a = (math.sin(t * 12) > 0)
    E.el(300, 330, 70, 70, (255, 60, 60) if a else (90, 30, 30), w=8); E.el(1100, 330, 70, 70, (60, 120, 255) if not a else (30, 40, 90), w=8)

def alcatraz(E, t=0.):
    E.re(0, 0, CW, CH, (60, 70, 100), w=0)
    E.re(0, CH - 900, CW, CH, (40, 80, 120), w=0)
    for i in range(6): E.li([(i * 260 + (t * 40 % 260), CH - 700 + (i % 2) * 120), (i * 260 + 120 + (t * 40 % 260), CH - 700 + (i % 2) * 120)], w=8, fill=(90, 140, 180))
    E.po([(150, CH - 900), (350, CH - 1300), (1100, CH - 1300), (1300, CH - 900)], (110, 105, 100), w=9)
    E.re(450, CH - 1650, 1050, CH - 1300, (200, 195, 185), w=9)
    for k in range(5): E.re(500 + k * 110, CH - 1580, 560 + k * 110, CH - 1420, (60, 60, 70), w=5)
    E.re(1000, CH - 1950, 1060, CH - 1650, (200, 195, 185), w=8); E.re(970, CH - 2000, 1090, CH - 1950, (230, 220, 120), w=8)
    E.tx(700, 600, 'ALCATRAZ', 120, fill=BLANCO, stroke=10, sf=TINTA)

def billetes(E, t=0., n=10):
    rnd = random.Random(3)
    for i in range(n):
        x = rnd.randint(100, 1300); y = (rnd.randint(-300, 2400) + t * 500 * (0.6 + rnd.random())) % 2700 - 150; a = math.sin(t * 3 + i) * .3
        pts = [(x + dx * math.cos(a) - dy * math.sin(a), y + dx * math.sin(a) + dy * math.cos(a)) for dx, dy in ((-80, -40), (80, -40), (80, 40), (-80, 40))]
        E.po(pts, (130, 205, 120), w=6); E.tx(x, y, '$', 50, fill=TINTA)

def bocadillo(E, x, y, txt, s=60, ancho=700):
    f = F(int(s)); palabras = txt.split(); lin = []; cur = ''
    for p in palabras:
        if f.getlength((cur + ' ' + p).strip()) > ancho: lin.append(cur); cur = p
        else: cur = (cur + ' ' + p).strip()
    lin.append(cur); hh = len(lin) * s * 1.25 + 60; ww = max(f.getlength(l) for l in lin) + 80
    E.re(x - ww / 2, y - hh, x + ww / 2, y, BLANCO, r=40, w=8); E.po([(x - 30, y - 4), (x + 30, y - 4), (x - 10, y + 60)], BLANCO, w=0)
    E.li([(x - 30, y), (x - 10, y + 60), (x + 30, y)], w=8)
    for i, l in enumerate(lin): E.tx(x, y - hh + 30 + s * .62 + i * s * 1.25, l, s, fill=TINTA)

def sello(E, x, y, txt, col=(220, 40, 50), s=110, ang=-12):
    f = F(int(s)); w = f.getlength(txt) + 80; im = Image.new('RGBA', (int(w), int(s * 1.7)), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    d.rounded_rectangle([4, 4, w - 4, s * 1.7 - 4], 20, outline=col, width=12); d.text((w / 2, s * .85), txt, font=f, fill=col, anchor='mm')
    k = back((E.ku - .1) / .3) if E.m2 else 1.
    if k < .05: return
    im = im.resize((max(1, int(im.width * (1 + 1.5 * (1 - min(1, k))))), max(1, int(im.height * (1 + 1.5 * (1 - min(1, k)))))))  # sello que cae y golpea
    im = im.rotate(ang, expand=True, resample=Image.BICUBIC)
    if E.m2: E.capa_fg(); E.fg.alpha_composite(im, (max(0, int(x - im.width / 2)), max(0, int(y - im.height / 2))))
    else: E.im.paste(im, (int(x - im.width / 2), int(y - im.height / 2)), im)
