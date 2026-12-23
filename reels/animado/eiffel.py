import math
# C1 v2: «Vendió la Torre Eiffel… dos veces» (historia real con giro, estilo referencia viral)
import sys, os, math, json, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from historia import *
from PIL import ImageFilter, Image

TEXTO = """En 1925, un hombre vendió la Torre Eiffel. Y no era suya. Se llamaba Victor Lustig, y leyó en el periódico que mantener la torre costaba una fortuna. Así que se hizo pasar por un alto cargo del gobierno francés. Reunió en secreto a varios chatarreros en un hotel de lujo, y les dijo: "La torre se va a desmontar. Y el hierro se lo vendo a uno de ustedes." Uno de ellos, André Poisson, se moría por quedársela. Pero su mujer sospechaba. Demasiado secreto. Demasiadas prisas. Y Lustig, en vez de huir, le confesó: "Tiene razón... soy un funcionario corrupto. Necesito un dinerito extra." Y Poisson se quedó tranquilo: si le pedía un soborno, tenía que ser de verdad. Así que le pagó la torre... y el soborno. Lustig cogió el dinero y se fue en tren a Viena. Pero lo más loco viene ahora: Poisson nunca lo denunció. Le daba demasiada vergüenza. Así que, poco después, Lustig volvió a París... a vender la Torre Eiffel otra vez. Esta vez el comprador sí fue a la policía, y Lustig se escapó por los pelos. Años después acabó en Alcatraz... pero por fabricar billetes falsos. Sígueme, que el sábado te cuento cómo robaron la Mona Lisa... y la tuvieron dos años debajo de una cama."""

LUSTIG = dict(ropa=(40, 40, 50), sombrero='copa', bigote=True)
POISSON = dict(ropa=(150, 110, 70), sombrero='gorra')
MUJER = dict(ropa=(200, 70, 120), pelo=(230, 140, 40), gafas=True)
CHATA = [dict(ropa=(120, 120, 90), sombrero='gorra'), dict(ropa=(90, 120, 140)), dict(ropa=(140, 90, 90), bigote=True)]

# Cada plano: palabra con la que empieza (índice en el texto), dibujo, cámara (zoom ini, zoom fin, centro x/y ini→fin), sfx al entrar
def P(desde, fn, z=(1.0, 1.12), c0=(700, 1245), c1=None, sfx='woosh'):
    return dict(desde=desde, fn=fn, z=z, c0=c0, c1=c1 or c0, sfx=sfx)

def s_hook(E, t, u):
    paris(E, t); torre(E, 700, CH - 560, 1.0)
    tipo(E, 1050, CH - 520, 1.15, cara='picaro', brazos='senala', t=t, **LUSTIG)
    if u > .55: sello(E, 700, 900, 'VENDIDA', s=150)
def s_noera(E, t, u):
    paris(E, t); torre(E, 700, CH - 560, 1.0); tipo(E, 1050, CH - 520, 1.15, cara='picaro', brazos='dinero', t=t, **LUSTIG)
    E.tx(700, 500, '¿¡SUYA!?', 160, fill=AMAR, stroke=12, sf=TINTA)
def s_nombre(E, t, u):
    paris(E, t); tipo(E, 700, CH - 520, 1.6, cara='picaro', brazos='cruzados', t=t, **LUSTIG)
    E.re(330, 470, 1070, 640, AMAR, r=24, w=9); E.tx(700, 555, 'VICTOR LUSTIG', 90, fill=TINTA)
def s_periodico(E, t, u): periodico(E, t)
def s_disfraz(E, t, u):
    oficina_casa(E, t)
    tipo(E, 700, CH - 560, 1.4, cara='picaro', brazos='abajo', t=t, **LUSTIG)
    E.re(380, 420, 1020, 600, (40, 60, 130), r=14, w=9); E.tx(700, 510, 'GOBIERNO', 100, fill=BLANCO)
def s_hotel(E, t, u):
    hotel(E, t)
    for i, ch in enumerate(CHATA): tipo(E, 330 + i * 370, CH - 760, .95, cara='normal', t=t + i, mira=1 - i, **ch)
    tipo(E, 700, CH - 400, 1.2, cara='picaro', brazos='senala', t=t, **LUSTIG)
def s_dijo(E, t, u):
    hotel(E, t); tipo(E, 700, CH - 400, 1.4, cara='picaro', brazos='senala', t=t, **LUSTIG)
    bocadillo(E, 700, 1100, 'La torre se va a desmontar.' if u < .5 else 'Y el hierro… se lo vendo.', s=88, ancho=900)
def s_poisson(E, t, u):
    hotel(E, t); tipo(E, 700, CH - 450, 1.6, cara='feliz', brazos='arriba', t=t, **POISSON)
    E.re(380, 420, 1020, 580, AMAR, r=24, w=9); E.tx(700, 500, 'ANDRÉ POISSON', 76, fill=TINTA)
    torre(E, 1180, 1100, .25)
def s_mujer(E, t, u):
    oficina_casa(E, t); tipo(E, 450, CH - 560, 1.3, cara='sospecha', brazos='cruzados', t=t, mira=1, **MUJER)
    tipo(E, 1000, CH - 560, 1.1, cara='feliz', t=t, **POISSON)
    E.tx(450, 700, '¿?', 160, fill=LILA, stroke=12, sf=TINTA)
def s_prisas(E, t, u):
    oficina_casa(E, t); tipo(E, 700, CH - 560, 1.8, cara='sospecha', brazos='cruzados', t=t, mira=-1, **MUJER)
    E.tx(700, 520, 'DEMASIADO SECRETO' if u < .5 else 'DEMASIADAS PRISAS', 84, fill=BLANCO, stroke=10, sf=TINTA)
def s_confiesa(E, t, u):
    hotel(E, t); tipo(E, 450, CH - 450, 1.2, cara='picaro', brazos='abajo', t=t, **LUSTIG); tipo(E, 1000, CH - 450, 1.2, cara='shock', t=t, mira=-1, **POISSON)
    bocadillo(E, 520, 1200, 'Soy un funcionario corrupto…' if u < .55 else 'Necesito un dinerito extra.', s=84, ancho=860)
def s_tranquilo(E, t, u):
    hotel(E, t); tipo(E, 700, CH - 450, 1.6, cara='feliz', brazos='abajo', t=t, **POISSON)
    E.tx(700, 560, '¡ES DE VERDAD!', 120, fill=VERDE, stroke=10, sf=TINTA)
def s_paga(E, t, u):
    hotel(E, t); billetes(E, t, 14)
    tipo(E, 450, CH - 450, 1.2, cara='feliz', brazos='dinero', t=t, **POISSON); tipo(E, 1000, CH - 450, 1.2, cara='picaro', brazos='arriba', t=t, **LUSTIG)
    if u > .5: sello(E, 700, 800, '+ SOBORNO', col=(30, 140, 60), s=110)
def s_tren(E, t, u):
    tren(E, t); E.tx(700, 500, 'VIENA →', 140, fill=BLANCO, stroke=12, sf=TINTA)
    tipo(E, 520, CH - 900, .55, cara='feliz', t=t, **LUSTIG)
def s_loco(E, t, u):
    oficina_casa(E, t); E.tx(700, 560, 'LO MÁS LOCO…', 130, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 560, 1.6, cara='triste', brazos='abajo', t=t, **POISSON)
def s_verguenza(E, t, u):
    oficina_casa(E, t); tipo(E, 700, CH - 560, 1.8, cara='triste', brazos='cruzados', t=t, **POISSON)
    for d in (-1, 1): E.el(700 + d * 70 * 1.8, CH - 560 - 400 * 1.8 + 40, 30, 18, (255, 120, 140), w=0)
    sello(E, 700, 600, 'NO DENUNCIA', s=110)
def s_vuelve(E, t, u):
    paris(E, t); torre(E, 700, CH - 560, 1.0); tipo(E, 1050, CH - 520, 1.15, cara='picaro', brazos='senala', t=t, **LUSTIG)
    E.tx(700, 420, '¡OTRA VEZ!', 150, fill=AMAR, stroke=12, sf=TINTA)
def s_policia(E, t, u):
    comisaria(E, t); tipo(E, 450, CH - 560, 1.2, cara='shock', brazos='senala', t=t, **CHATA[1])
    tipo(E, 1000, CH - 560, 1.2, cara='sospecha', brazos='cruzados', t=t, mira=-1, sombrero='policia', ropa=(40, 60, 130))
def s_escapa(E, t, u):
    paris(E, t, noche=True); x = 300 + u * 900
    tipo(E, x, CH - 520, 1.0, cara='shock', brazos='arriba', t=t * 3, **LUSTIG)
    for k in range(3): E.li([(x - 200 - k * 60, CH - 900 + k * 80), (x - 120 - k * 60, CH - 900 + k * 80)], w=10)
def s_alcatraz(E, t, u):
    alcatraz(E, t)
    if u > .5: billetes(E, t, 10); sello(E, 700, 1150, 'BILLETES FALSOS', s=90)
def s_cta(E, t, u):
    E.re(0, 0, CW, CH, (150, 120, 90), w=0); E.re(320, 500, 1080, 1450, (210, 170, 70), r=10, w=14)
    E.re(380, 560, 1020, 1390, (110, 120, 80), w=6); E.el(700, 850, 150, 190, (200, 160, 110), w=6); E.d.chord([620, 900, 780, 990], 0, 180, fill=(90, 50, 30), outline=TINTA, width=5)
    E.tx(700, 330, '¿DEBAJO DE UNA CAMA?', 84, fill=AMAR, stroke=10, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

# planos: (primeras palabras exactas donde entran, función, cámara, sfx)
COLA = .7
M2 = False   # MOTOR 2.0 (D-ESTUDIO-042)  # segundos tras la última palabra (en bucles, menos)
LOOP = False  # bucle perfecto: el último fotograma = el primero, audio continuo
PLANOS = [
    ('En 1925', s_hook, (1.25, 1.0), (700, 1300), (700, 1250), 'golpe'),
    ('Y no era', s_noera, (1.0, 1.35), (900, 1500), (1000, 1700), 'boing'),
    ('Se llamaba', s_nombre, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('leyó en', s_periodico, (1.0, 1.4), (700, 1200), (700, 950), 'papel'),
    ('Así que se hizo', s_disfraz, (1.3, 1.05), (700, 1300), None, 'woosh'),
    ('Reunió en', s_hotel, (1.0, 1.1), (700, 1500), (700, 1400), 'puerta'),
    ('y les dijo', s_dijo, (1.1, 1.3), (700, 1400), (700, 1250), 'woosh'),
    ('Uno de ellos', s_poisson, (1.0, 1.25), (700, 1450), (700, 1300), 'caja'),
    ('Pero su mujer', s_mujer, (1.0, 1.35), (700, 1400), (450, 1300), 'tension'),
    ('Demasiado secreto', s_prisas, (1.2, 1.45), (700, 1250), (700, 1150), 'tictac'),
    ('Y Lustig, en vez', s_confiesa, (1.0, 1.2), (700, 1450), (550, 1400), 'woosh'),
    ('Y Poisson se quedó', s_tranquilo, (1.3, 1.05), (700, 1300), None, 'ding'),
    ('Así que le pagó', s_paga, (1.0, 1.2), (700, 1350), None, 'caja'),
    ('Lustig cogió', s_tren, (1.0, 1.15), (700, 1500), (900, 1500), 'tren'),
    ('Pero lo más loco', s_loco, (1.2, 1.0), (700, 1250), None, 'golpe'),
    ('Le daba demasiada', s_verguenza, (1.0, 1.35), (700, 1300), (700, 1100), 'triste'),
    ('Así que, poco', s_vuelve, (1.25, 1.0), (1000, 1600), (700, 1250), 'woosh'),
    ('Esta vez el comprador', s_policia, (1.0, 1.15), (700, 1400), None, 'sirena'),
    ('y Lustig se escapó', s_escapa, (1.1, 1.1), (500, 1700), (1000, 1700), 'woosh'),
    ('Años después', s_alcatraz, (1.0, 1.25), (700, 1300), (700, 1150), 'golpe'),
    ('Sígueme', s_cta, (1.25, 1.0), (700, 1150), (700, 1250), 'ding'),
]

def norm(w): return ''.join(ch for ch in w.lower() if ch.isalnum())

def asignar(words):
    """devuelve tiempo de entrada de cada plano buscando su frase en las palabras con tiempos"""
    ws = [norm(w['text']) for w in words]; out = []; pos = 0
    for frase, *_ in PLANOS:
        f = [norm(x) for x in frase.split()]
        for i in range(pos, len(ws)):
            if ws[i:i + len(f)] == f: out.append(words[i]['start']); pos = i + 1; break
        else: raise SystemExit('no encuentro: ' + frase)
    return out

def subt(img, words, t):
    """1-3 palabras en blanco con borde negro, tercio inferior"""
    d = ImageDraw.Draw(img); act = [i for i, w in enumerate(words) if w['start'] <= t + .02]
    if not act: return
    k = act[-1]
    if t > words[k]['end'] + .6: return
    g0 = k
    while g0 > 0 and k - g0 < 2 and not words[g0 - 1]['text'].rstrip().endswith(('.', ',', ':', '?', '!', '…', '"')) and (k - (g0 - 1)) < 3: g0 -= 1
    g0 = k - ((k - g0) % 3) if False else g0
    txt = ' '.join(w['text'].strip('"«»') for w in words[g0:k + 1]).upper()
    s = 96; f = F(s)
    while f.getlength(txt) > 960: s -= 6; f = F(s)
    pop = 1 + .1 * (1 - eio((t - words[k]['start']) / .1))
    f = F(int(s * pop))
    d.text((W / 2, 1660), txt, font=f, fill=BLANCO, stroke_width=11, stroke_fill=TINTA, anchor='mm')

def camara(E, z, c):
    zw, zh = W / z * (CW / W) * (W / CW) * 1.0, None
    vw = CW / z * (W / CW) * (CW / W)  # ancho visible en coords de escena
    vw = W / (W / CW * z) if False else CW / z * (W / CW) / (W / CW)
    vw = CW / z; vh = vw * H / W
    x0 = min(max(c[0] - vw / 2, 0), CW - vw); y0 = min(max(c[1] - vh / 2, 0), CH - vh)
    return E.im.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + vw, y0 + vh))

_DUR = [60.]
def camara2(E, z, c, t):
    """2.5D: fondo con paralaje (se mueve menos), algo desenfocado y con deriva de cámara;
    personajes/rótulos nítidos delante con sombra de contacto -> profundidad real."""
    w = 2 * math.pi / _DUR[0]; n1, n2 = max(1, round(_DUR[0] * .55 / 6.283)), max(1, round(_DUR[0] * .41 / 6.283))
    dx, dy = 18 * math.sin(t * w * n1), 12 * math.sin(t * w * n2)   # cámara en mano lenta, periódica: vuelve al punto de partida (bucle)
    zb = 1 + (z - 1) * .55; cb = (CW / 2 + (c[0] - CW / 2) * .7 + dx * .5, CH / 2 + (c[1] - CH / 2) * .7 + dy * .5)
    fondo = camara(E, zb * 1.06, cb).filter(ImageFilter.GaussianBlur(2.2 if E.fg is not None else 0))
    if E.fg is None: return fondo
    vw = CW / z; vh = vw * H / W
    x0 = min(max(c[0] + dx - vw / 2, 0), CW - vw); y0 = min(max(c[1] + dy - vh / 2, 0), CH - vh)
    fg = E.fg.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + vw, y0 + vh))
    a = fg.getchannel('A'); som = Image.new('RGBA', (W, H), (20, 15, 40, 0)); som.putalpha(a.point(lambda v: v * .38).filter(ImageFilter.GaussianBlur(14)))
    fondo = fondo.convert('RGBA'); fondo.alpha_composite(som, (10, 18)); fondo.alpha_composite(fg)
    return fondo.convert('RGB')

# ---------------- sonido ----------------
def sfx(kind):
    n = lambda s: np.arange(int(s * SR)) / SR
    if kind == 'woosh':
        x = n(.35); r = np.random.RandomState(1).randn(len(x)); e = np.sin(np.pi * x / x[-1]) ** 2
        return np.convolve(r, np.ones(30) / 30, 'same') * e * .5
    if kind == 'golpe':
        x = n(.5); return (np.sin(2 * np.pi * 55 * x) * np.exp(-x * 7) + np.random.RandomState(2).randn(len(x)) * np.exp(-x * 30) * .3) * .9
    if kind == 'boing':
        x = n(.45); return np.sin(2 * np.pi * (220 + 180 * np.sin(x * 25) * np.exp(-x * 4)) * x) * np.exp(-x * 5) * .5
    if kind == 'caja':
        x = n(.6); a = np.sin(2 * np.pi * 1320 * x) * np.exp(-x * 6) * .4 + np.sin(2 * np.pi * 1760 * x) * np.exp(-x * 7) * .3
        a[:int(.05 * SR)] += np.random.RandomState(3).randn(int(.05 * SR)) * .3; return a
    if kind == 'ding':
        x = n(.8); return (np.sin(2 * np.pi * 1047 * x) + .5 * np.sin(2 * np.pi * 2094 * x)) * np.exp(-x * 5) * .35
    if kind == 'papel':
        x = n(.3); return np.random.RandomState(4).randn(len(x)) * (np.random.RandomState(5).rand(len(x)) > .7) * np.exp(-x * 8) * .35
    if kind == 'tictac':
        x = n(1.6); a = np.zeros_like(x)
        for k in range(4):
            s = int(k * .4 * SR); y = np.arange(int(.03 * SR)) / SR; a[s:s + len(y)] += np.sin(2 * np.pi * (2000 if k % 2 else 1500) * y) * np.exp(-y * 120) * .5
        return a
    if kind == 'tension':
        x = n(1.5); return np.sin(2 * np.pi * 110 * x) * np.sin(2 * np.pi * 116 * x) * np.minimum(x / .3, 1) * np.exp(-x * 1.2) * .5
    if kind == 'tren':
        x = n(1.2); return (np.sin(2 * np.pi * 523 * x) + np.sin(2 * np.pi * 659 * x)) * np.minimum(x / .05, 1) * np.exp(-x * 2) * .25
    if kind == 'triste':
        x = n(1.0); return np.sin(2 * np.pi * (300 - 120 * x) * x) * np.exp(-x * 2.5) * .35
    if kind == 'sirena':
        x = n(1.4); return np.sin(2 * np.pi * np.cumsum(700 + 250 * np.sign(np.sin(2 * np.pi * 2.5 * x))) / SR) * np.minimum(x / .1, 1) * np.exp(-x * 1.2) * .25
    if kind == 'puerta':
        x = n(.5); return (np.sin(2 * np.pi * 90 * x) * np.exp(-x * 12) + np.random.RandomState(6).randn(len(x)) * np.exp(-x * 25) * .2) * .7
    return np.zeros(10)

def musica(dur):
    """bajo de misterio en pizzicato + golpecitos, muy por debajo de la voz"""
    a = np.zeros(int(dur * SR)); notas = [45, 48, 52, 50, 45, 48, 53, 52]; paso = .42
    for i in range(int(dur / paso)):
        f0 = 440 * 2 ** ((notas[(i // 2) % 8] - 69) / 12) * (1 if i % 2 == 0 else 2); s = int(i * paso * SR); x = np.arange(int(.38 * SR)) / SR
        seg = np.sin(2 * np.pi * f0 * x) * np.exp(-x * 9) * (.8 if i % 2 == 0 else .35)
        a[s:s + len(seg)] += seg[:max(0, len(a) - s)]
        if i % 4 == 2:
            y = np.arange(int(.05 * SR)) / SR; h = np.random.RandomState(i).randn(len(y)) * np.exp(-y * 90) * .25; a[s:s + len(h)] += h[:max(0, len(a) - s)]
    return a * .09

def render(voz_mp3, words_json, salida, desde=0, hasta=None, solo_video=False):
    words = json.load(open(words_json)); voz = leer(voz_mp3)
    t_in = asignar(words); t_in[0] = 0.0
    dur = words[-1]['end'] + COLA; N = int(dur * FPS)
    tmp = salida + '.v.mp4'; _DUR[0] = dur
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          *(['-vf', f"lut3d={D}/jager.cube,vignette=PI/6"] if M2 else []),
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    Esc.m2 = M2
    prev = None
    for n in range(int(desde * FPS), int((hasta or dur) * FPS)):
        t = n / FPS; k = max(i for i, x in enumerate(t_in) if x <= t)
        a = t_in[k]; b = t_in[k + 1] if k + 1 < len(t_in) else dur; u = (t - a) / (b - a)
        _, fn, z, c0, c1, _ = PLANOS[k]; c1 = c1 or c0
        E = Esc(); E.ku = 99. if (k == 0 or (LOOP and k == len(PLANOS) - 1)) else t - a
        if LOOP and k == len(PLANOS) - 1:  # plano de cierre: vuelve al primer fotograma
            _, f0, z0, p0, _, _ = PLANOS[0]; f0(E, t - dur, 0.0); z = (z[0], z0[0]); c1 = p0
        else: fn(E, t, u)
        e = eio(u); zz = z[0] + (z[1] - z[0]) * e
        if t - a < .18 and not (LOOP and k == 0): zz *= 1 + .08 * (1 - (t - a) / .18)  # golpe de entrada
        cc = (c0[0] + (c1[0] - c0[0]) * e, c0[1] + (c1[1] - c0[1]) * e)
        img = camara2(E, zz, cc, t) if M2 else camara(E, zz, cc)
        if M2:  # desenfoque de movimiento (antes de los subtítulos, que van nítidos); nunca entre planos distintos
            if prev is not None and prev[0] == k: img = Image.blend(img, prev[1], .33)
            prev = (k, img.copy())
        subt(img, words, t)
        if not LOOP: ImageDraw.Draw(img).rectangle([0, 0, W * t / dur, 12], fill=NARANJA)
        if t - a < .07 and k > 0: img = Image.blend(img, Image.new('RGB', (W, H), BLANCO), .5 * (1 - (t - a) / .07))
        p.stdin.write(img.tobytes())
    p.stdin.close(); p.wait()
    if solo_video: return
    L = int(dur * SR); X = int(2.0 * SR)
    v = np.zeros(L + X); v[:min(L + X, len(voz))] = voz[:L + X]; v *= .92 / (np.abs(v[:L]).max() + 1e-6)
    if not LOOP: v[L:] = 0
    fx = np.zeros(L + X)
    for n_pl, ((fr, fn, z, c0, c1, kind), ti) in enumerate(zip(PLANOS, t_in)):
        if LOOP and n_pl == 0: continue  # nada de golpe justo en el empalme
        s = sfx(kind); i = int(max(0, ti - .05) * SR); fx[i:i + len(s)] += s[:max(0, L + X - i)]
    m = musica(dur + 2.5)[:L + X]
    if LOOP:  # lo que sonaría después del final se pliega sobre el principio: el salto final→inicio es continuo
        fo = np.cos(np.linspace(0, np.pi / 2, X)) ** 2
        m[:X] = m[:X] * (1 - fo) + m[L:L + X] * fo; fx[:X] += fx[L:L + X]; v[:X] += v[L:L + X]
    v, fx, m = v[:L], fx[:L], m[:L]
    env = np.convolve(np.abs(v), np.ones(4410) / 4410, 'same'); duck = np.where(env > .02, .55, 1.0)
    a = v + fx * .45 + m * duck
    if LOOP:  # ganancia fija (loudnorm dinámico cambiaría el nivel justo en el empalme)
        a = a * (.165 / (np.sqrt(np.mean(a ** 2)) + 1e-9)); a = np.tanh(a * 1.1) / np.tanh(1.1) * .8  # ~-14 LUFS, pico < -1,5 dBTP
    a = np.clip(a, -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-af', 'anull' if LOOP else 'loudnorm=I=-14:TP=-1', '-shortest', '-movflags', '+faststart', salida], input=(a * 32767).astype(np.int16).tobytes(), check=True)
    os.remove(tmp); print('ok', salida, round(dur, 1))

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':  # hoja de contacto con tiempos falsos
        PL = PLANOS; ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PL):
            E = Esc(); fn(E, 1.0, .7); ims.append(camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 7, 384 * 3))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 7) * 216, (i // 7) * 384))
        hoja.save(D + '/prueba_eiffel.jpg', quality=85)
    else: render(*sys.argv[1:4])
