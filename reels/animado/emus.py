# C5: «Australia perdió una guerra contra los emús» (Gran Guerra del Emú, 1932) · historia real con giro
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from PIL import Image

TEXTO = """En 1932, Australia le declaró la guerra... a los emús. Sí, a unos pájaros. Unos veinte mil emús estaban arrasando los campos de trigo del oeste del país. Y los granjeros, muchos de ellos exsoldados, pidieron ayuda al ejército. Así que el gobierno mandó a un comandante, dos soldados... y dos ametralladoras. Parecía fácil. Pero en cuanto empezaban a disparar, los emús se separaban en grupitos y salían corriendo en todas direcciones. Montaron una ametralladora en un camión para perseguirlos... pero el terreno estaba lleno de baches y no había forma de apuntar. Encima, una de las ametralladoras se atascó. A la semana, los retiraron. Lo intentaron otra vez... y según el propio ejército, gastaron unas diez balas por cada emú abatido. Pero lo más loco es esto: el comandante dijo que, con soldados tan duros como esos pájaros, podría enfrentarse a cualquier ejército del mundo. Al final, los emús ganaron. Sígueme, que mañana te cuento el ladrón que se puso zumo de limón en la cara... para ser invisible."""

COMAND = dict(ropa=(150, 130, 80), sombrero='policia', bigote=True)
SOLD = dict(ropa=(150, 130, 80), sombrero='gorra')
GRANJ = dict(ropa=(70, 110, 160), sombrero='gorra', bigote=True)
PLUMA = (110, 90, 70)

def emu(E, x, y, s=1., t=0., corre=False, mira=1, cara='normal'):
    """(x,y)=pies"""
    b = math.sin(t * (14 if corre else 4) + x) * (14 if corre else 4) * s
    for d in (-1, 1):
        ph = math.sin(t * 14 + d * 1.6 + x) if corre else 0
        E.li([(x + d * 25 * s, y - 230 * s + b), (x + d * 25 * s + ph * 60 * s, y)], w=12 * s)
    E.el(x, y - 300 * s + b, 150 * s, 115 * s, PLUMA, w=8 * s)
    for k in range(4): E.d.arc([x - 120 * s + k * 50 * s, y - 330 * s + b, x - 60 * s + k * 50 * s, y - 270 * s + b], 20, 160, fill=(80, 65, 50), width=int(5 * s))
    nx = x + mira * 90 * s
    E.li([(x + mira * 70 * s, y - 360 * s + b), (nx, y - 600 * s + b)], w=30 * s, fill=(100, 85, 70))
    hx, hy = nx + mira * 10 * s, y - 640 * s + b
    E.el(hx, hy, 60 * s, 48 * s, (95, 80, 65), w=7 * s)
    E.po([(hx + mira * 50 * s, hy - 8 * s), (hx + mira * 105 * s, hy + 6 * s), (hx + mira * 50 * s, hy + 18 * s)], (60, 50, 40), w=5 * s)
    if cara == 'shock': E.el(hx + mira * 15 * s, hy - 10 * s, 18 * s, 20 * s, BLANCO, w=5 * s); E.el(hx + mira * 18 * s, hy - 8 * s, 7 * s, 7 * s, TINTA, w=0)
    elif cara == 'picaro': E.li([(hx, hy - 14 * s), (hx + mira * 34 * s, hy - 6 * s)], w=7 * s)
    else: E.el(hx + mira * 15 * s, hy - 10 * s, 10 * s, 10 * s, TINTA, w=0)

def campo(E, t=0., cielo=(150, 205, 245)):
    E.re(0, 0, CW, CH, cielo, w=0); E.el(1150, 330, 110, 110, (255, 220, 120), w=0)
    E.re(0, CH - 900, CW, CH, (220, 190, 110), w=0)
    for r in range(6):
        y = CH - 860 + r * 150
        for i in range(12):
            x = i * 125 + (r % 2) * 60 + math.sin(t * 2 + i + r) * 6
            E.li([(x, y + 60), (x + 6, y - 30)], w=6, fill=(170, 140, 60)); E.el(x + 6, y - 40, 12, 22, (230, 200, 90), w=0)
    E.li([(0, CH - 900), (CW, CH - 900)], w=8)

def mapa(E, t=0.):
    E.re(0, 0, CW, CH, (40, 120, 190), w=0)
    pts = [(250, 900), (500, 750), (800, 780), (1000, 700), (1150, 850), (1200, 1150), (1050, 1500), (800, 1550), (600, 1450), (350, 1500), (200, 1250)]
    E.po(pts, (220, 170, 90), w=10)
    E.el(350, 1250, 60, 60, (200, 40, 40), w=7); E.tx(700, 1750, 'AUSTRALIA', 120, fill=BLANCO, stroke=10, sf=TINTA)

def ametra(E, x, y, s=1., t=0., dispara=False):
    E.li([(x - 60 * s, y + 120 * s), (x, y), (x + 60 * s, y + 120 * s)], w=10 * s)
    E.re(x - 90 * s, y - 50 * s, x + 110 * s, y + 20 * s, (60, 60, 60), r=10, w=7 * s)
    E.re(x + 100 * s, y - 35 * s, x + 300 * s, y - 5 * s, (40, 40, 40), w=6 * s)
    E.el(x - 20 * s, y - 85 * s, 70 * s, 20 * s, (50, 50, 50), w=6 * s)
    if dispara and (t * 10) % 1 < .5: E.el(x + 330 * s, y - 20 * s, 45 * s, 30 * s, (255, 200, 70), w=0)

def camion(E, x, y, s=1., t=0.):
    b = abs(math.sin(t * 9)) * 30 * s
    E.re(x - 300 * s, y - 220 * s - b, x + 150 * s, y - 60 * s - b, (120, 110, 70), w=8 * s)
    E.re(x + 150 * s, y - 300 * s - b, x + 330 * s, y - 60 * s - b, (140, 130, 80), w=8 * s)
    E.re(x + 190 * s, y - 270 * s - b, x + 300 * s, y - 190 * s - b, (180, 220, 255), w=6 * s)
    for wx in (x - 200 * s, x + 230 * s): E.el(wx, y - 50 * s, 60 * s, 60 * s, (40, 40, 40), w=7 * s); E.el(wx, y - 50 * s, 20 * s, 20 * s, GRIS, w=0)

def balas(E, n, x0, y0, sep=60, s=1.):
    for i in range(n):
        x = x0 + (i % 5) * sep * s; y = y0 + (i // 5) * 140 * s
        E.re(x - 16 * s, y - 50 * s, x + 16 * s, y + 50 * s, (210, 170, 60), r=6, w=5 * s); E.el(x, y - 50 * s, 16 * s, 24 * s, (190, 120, 60), w=5 * s)

# --------------- planos ---------------
def s_hook(E, t, u):
    campo(E, t); emu(E, 700, CH - 500, 1.7, t, mira=-1, cara='picaro')
    E.tx(700, 380, 'AUSTRALIA', 130, fill=BLANCO, stroke=12, sf=TINTA); E.tx(700, 540, 'VS', 120, fill=AMAR, stroke=12, sf=TINTA)
    if u > .45: E.tx(700, 700, 'EMÚS', 160, fill=(230, 60, 60), stroke=12, sf=TINTA)
def s_pajaros(E, t, u):
    campo(E, t); emu(E, 450, CH - 500, 1.2, t, mira=1); emu(E, 980, CH - 480, 1.2, t + 1, mira=-1, cara='shock')
    E.tx(700, 420, 'SÍ, PÁJAROS', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_veinte(E, t, u):
    campo(E, t)
    rnd = random.Random(4)
    for i in range(14): emu(E, rnd.randint(80, 1320), CH - 420 - rnd.randint(0, 420), .55, t + i, mira=rnd.choice((-1, 1)))
    E.tx(700, 420, '~20.000', 170, fill=AMAR, stroke=14, sf=TINTA)
def s_trigo(E, t, u):
    mapa(E, t); E.tx(700, 420, 'TRIGO ARRASADO', 110, fill=BLANCO, stroke=12, sf=TINTA)
def s_granjeros(E, t, u):
    campo(E, t); tipo(E, 450, CH - 470, 1.2, cara='triste', t=t, **GRANJ); tipo(E, 950, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, ropa=(150, 90, 60), sombrero='gorra')
    base.bocadillo(E, 500, 1200, '¡Que venga el ejército!', s=72, ancho=640)
def s_mandan(E, t, u):
    campo(E, t); tipo(E, 700, CH - 470, 1.3, cara='sospecha', brazos='cruzados', t=t, **COMAND)
    tipo(E, 300, CH - 430, .9, cara='normal', t=t, **SOLD); tipo(E, 1100, CH - 430, .9, cara='normal', t=t, **SOLD)
    E.re(330, 500, 1070, 640, AMAR, r=24, w=9); E.tx(700, 570, 'EL COMANDANTE', 76, fill=TINTA)
def s_ametras(E, t, u):
    campo(E, t); ametra(E, 450, CH - 650, 1.3, t); ametra(E, 950, CH - 650, 1.3, t)
    E.tx(700, 480, '2 AMETRALLADORAS', 100, fill=AMAR, stroke=12, sf=TINTA)
def s_facil(E, t, u):
    campo(E, t); tipo(E, 700, CH - 470, 1.5, cara='picaro', brazos='cruzados', t=t, **COMAND)
    E.tx(700, 500, '¿FÁCIL?', 160, fill=BLANCO, stroke=12, sf=TINTA)
def s_disparan(E, t, u):
    campo(E, t); ametra(E, 300, CH - 650, 1.2, t, dispara=True)
    for i, (dx, dy) in enumerate(((1, -1), (1, 0), (1, 1), (0, -1))):
        k = min(1, u * 1.5); emu(E, 950 + dx * 300 * k, CH - 500 + dy * 200 * k, .7, t + i, corre=True, mira=1, cara='shock')
def s_corren(E, t, u):
    campo(E, t)
    for i in range(7):
        a = i * .9; r = 200 + u * 600
        emu(E, 700 + r * math.cos(a), CH - 600 + r * .35 * math.sin(a), .6, t + i, corre=True, mira=1 if math.cos(a) > 0 else -1, cara='shock')
    E.tx(700, 450, '¡A CORRER!', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_camion(E, t, u):
    campo(E, t); camion(E, 400 + u * 200, CH - 420, 1.2, t); ametra(E, 300 + u * 200, CH - 820 - abs(math.sin(t * 9)) * 36, .8, t, dispara=True)
    emu(E, 1150, CH - 450, .8, t, corre=True, mira=1, cara='picaro')
def s_baches(E, t, u):
    campo(E, t); camion(E, 650, CH - 420, 1.3, t * 2)
    E.tx(700, 480, 'BACHES', 160, fill=BLANCO, stroke=12, sf=TINTA)
    for k in range(4): E.tx(250 + k * 300, 800 + math.sin(t * 9 + k) * 40, '?', 120, fill=AMAR, stroke=10, sf=TINTA)
def s_atasca(E, t, u):
    campo(E, t); ametra(E, 600, CH - 700, 1.8, t)
    if u > .3: E.el(1050, CH - 780, 80, 80, (170, 170, 170), w=0); E.el(1120, CH - 860, 60, 60, (190, 190, 190), w=0)
    E.tx(700, 480, '¡ATASCADA!', 140, fill=(230, 60, 60), stroke=12, sf=TINTA)
    tipo(E, 1100, CH - 470, 1.0, cara='shock', brazos='arriba', t=t, **SOLD)
def s_retiran(E, t, u):
    campo(E, t, cielo=(250, 190, 140)); camion(E, 900 - u * 600, CH - 420, 1.0, t)
    emu(E, 1150, CH - 480, 1.0, t, mira=-1, cara='picaro')
    E.tx(700, 480, 'RETIRADA', 150, fill=BLANCO, stroke=12, sf=TINTA)
def s_otra(E, t, u):
    campo(E, t); tipo(E, 700, CH - 470, 1.4, cara='sospecha', brazos='senala', t=t, mira=1, **COMAND)
    E.tx(700, 480, 'ROUND 2', 160, fill=AMAR, stroke=12, sf=TINTA)
def s_balas(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); balas(E, 10, 300, 900, sep=200, s=1.)
    E.tx(700, 1400, '=', 160, fill=BLANCO, stroke=10, sf=TINTA); emu(E, 700, CH - 350, .7, t, mira=-1)
    E.tx(700, 480, '10 BALAS', 150, fill=AMAR, stroke=12, sf=TINTA); E.tx(700, 640, 'POR EMÚ', 110, fill=BLANCO, stroke=10, sf=TINTA)
def s_loco(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 560, 'LO MÁS LOCO…', 120, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 470, 1.5, cara='normal', t=t, **COMAND)
def s_dijo(E, t, u):
    campo(E, t); tipo(E, 400, CH - 470, 1.2, cara='feliz', brazos='senala', t=t, mira=1, **COMAND)
    emu(E, 1050, CH - 470, 1.0, t, mira=-1, cara='picaro')
    base.bocadillo(E, 450, 1150, 'Con soldados así, venzo a cualquiera.', s=66, ancho=700)
def s_ganan(E, t, u):
    campo(E, t)
    for i, x in enumerate((300, 700, 1100)): emu(E, x, CH - 480 - abs(math.sin(t * 6 + i)) * 60, .9, t + i, mira=-1 if x > 700 else 1, cara='picaro')
    E.tx(700, 450, 'GANAN LOS EMÚS', 115, fill=AMAR, stroke=12, sf=TINTA); confeti_(E, t)
def confeti_(E, t):
    rnd = random.Random(7)
    for i in range(50):
        x = rnd.randint(0, CW); y = (rnd.randint(0, CH) + t * 400 * (.5 + rnd.random())) % CH
        E.re(x, y, x + 22, y + 34, rnd.choice([AMAR, ROSA, AZUL, VERDE, BLANCO]), w=0)
def s_cta(E, t, u):
    E.re(0, 0, CW, CH, (60, 70, 90), w=0); E.re(0, CH - 800, CW, CH, (90, 90, 100), w=0)
    E.el(700, 1050, 200, 200, (255, 230, 80), w=10)
    E.el(700, 850, 30, 30, (120, 180, 70), w=6)
    tipo(E, 1080, CH - 470, 1.0, cara='picaro', brazos='cruzados', t=t, mira=-1, ropa=(40, 40, 40), sombrero='gorra')
    E.tx(700, 330, '¿INVISIBLE?', 130, fill=AMAR, stroke=12, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

PLANOS = [
    ('En 1932', s_hook, (1.25, 1.0), (700, 1300), None, 'golpe'),
    ('Sí, a unos', s_pajaros, (1.0, 1.2), (700, 1500), None, 'boing'),
    ('Unos veinte', s_veinte, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('campos de', s_trigo, (1.0, 1.2), (700, 1200), (500, 1250), 'tension'),
    ('Y los granjeros', s_granjeros, (1.15, 1.3), (700, 1650), (600, 1550), 'woosh'),
    ('Así que el', s_mandan, (1.0, 1.15), (700, 1500), None, 'caja'),
    ('y dos ametralladoras', s_ametras, (1.2, 1.0), (700, 1500), None, 'golpe'),
    ('Parecía fácil', s_facil, (1.0, 1.25), (700, 1450), (700, 1350), 'ding'),
    ('Pero en cuanto', s_disparan, (1.0, 1.15), (700, 1600), None, 'golpe'),
    ('y salían', s_corren, (1.15, 1.0), (700, 1500), None, 'woosh'),
    ('Montaron una', s_camion, (1.0, 1.15), (700, 1650), (800, 1650), 'tren'),
    ('pero el terreno', s_baches, (1.15, 1.0), (700, 1500), None, 'boing'),
    ('Encima', s_atasca, (1.0, 1.25), (700, 1600), (700, 1500), 'golpe'),
    ('A la semana', s_retiran, (1.15, 1.0), (700, 1500), None, 'triste'),
    ('Lo intentaron', s_otra, (1.0, 1.25), (700, 1450), (700, 1350), 'tension'),
    ('y según', s_balas, (1.0, 1.15), (700, 1200), (700, 1300), 'caja'),
    ('Pero lo más', s_loco, (1.2, 1.0), (700, 1250), None, 'golpe'),
    ('el comandante dijo', s_dijo, (1.15, 1.3), (700, 1650), (600, 1550), 'woosh'),
    ('Al final', s_ganan, (1.0, 1.2), (700, 1400), (700, 1300), 'ding'),
    ('Sígueme', s_cta, (1.2, 1.0), (700, 1300), (700, 1350), 'ding'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 10, 384 * 2))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 10) * 216, (i // 10) * 384))
        hoja.save(D + '/prueba_emus.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
