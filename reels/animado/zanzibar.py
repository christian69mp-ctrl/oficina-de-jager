# C4: «La guerra más corta de la historia: 38 minutos» (Guerra anglo-zanzibariana, 27-8-1896) · historia real con giro
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from PIL import Image

TEXTO = """La guerra más corta de la historia duró treinta y ocho minutos. Fue en 1896, en Zanzíbar, una isla frente a la costa de África. El sultán murió de repente... y su primo, Khalid, se encerró en el palacio y se proclamó sultán. Pero había un problema: los británicos querían a otro. Así que le dieron un ultimátum: "Sal del palacio antes de las nueve de la mañana." Khalid no salió. Reunió a casi tres mil hombres... y preparó los cañones. A las nueve en punto, los barcos británicos abrieron fuego. Los cañones del palacio quedaron destrozados en minutos. El único barco de guerra de Zanzíbar... se hundió. Y a los treinta y ocho minutos, la bandera del palacio cayó. Se acabó la guerra. ¿Y Khalid? Se escapó y se refugió en el consulado alemán. En el lado británico, solo hubo un marinero herido. Pero lo más loco es esto: después de la guerra, los británicos le pasaron a Zanzíbar... la factura de los proyectiles que habían disparado. Sígueme, que mañana te cuento la guerra que Australia perdió... contra unos pájaros."""

KHALID = dict(ropa=(245, 245, 235), bigote=True)
ALMIR = dict(ropa=(30, 40, 80), sombrero='policia', bigote=True)
BRIT = dict(ropa=(30, 40, 80), sombrero='gorra')
ZAN = dict(ropa=(200, 60, 50), sombrero='gorra')
ROJO = (200, 30, 40)

def turbante(E, x, y, s=1.):
    hy = y - 230 * s - 170 * s
    E.el(x, hy - 95 * s, 120 * s, 60 * s, (240, 240, 230), w=7 * s); E.el(x, hy - 140 * s, 70 * s, 40 * s, (240, 240, 230), w=6 * s)
def khalid(E, x, y, s=1., **k):
    tipo(E, x, y, s, **{**KHALID, **k}); turbante(E, x, y, s)

def mar(E, t=0., cielo=(150, 210, 250), agua=(40, 120, 190), nivel=None):
    nivel = nivel or CH - 800
    E.re(0, 0, CW, CH, cielo, w=0)
    for i in range(4): E.el((i * 380 + t * 20) % (CW + 300) - 150, 260 + (i % 2) * 140, 150, 50, (245, 250, 255), w=0)
    E.re(0, nivel, CW, CH, agua, w=0)
    for k in range(6):
        yy = nivel + 80 + k * 110; o = math.sin(t * 3 + k) * 30
        for i in range(5): E.d.arc([i * 300 + o - 60, yy - 20, i * 300 + o + 60, yy + 20], 200, 340, fill=(200, 230, 255), width=6)

def muelle(E):
    E.re(0, CH - 640, CW, CH, (150, 110, 70), w=0)
    for k in range(8): E.li([(k * 190, CH - 640), (k * 190, CH)], w=6, fill=(110, 80, 50))
    E.li([(0, CH - 640), (CW, CH - 640)], w=10)

def isla(E, t=0.):
    mar(E, t, nivel=1200)
    E.el(700, 1500, 480, 190, (230, 210, 150), w=9); E.el(700, 1470, 360, 130, (110, 170, 90), w=0)
    for x in (520, 760, 880):
        E.li([(x, 1450), (x + 20, 1220)], w=16, fill=(120, 80, 50))
        for a in range(5): E.li([(x + 20, 1220), (x + 20 + 110 * math.cos(a * 1.25 + .3), 1220 + 60 * math.sin(a * 1.25 + .3) - 20)], w=14, fill=(50, 140, 60))
    E.tx(700, 1820, 'ÁFRICA ←', 90, fill=BLANCO, stroke=10, sf=TINTA)

def bandera_roja(E, x, y, s=1., t=0., caida=0.):
    E.li([(x, y), (x, y + 500 * s)], w=10 * s, fill=(90, 70, 50))
    yy = y + caida * 380 * s; o = math.sin(t * 5) * 10 * s
    E.re(x, yy + o, x + 240 * s, yy + 150 * s + o, ROJO, w=5 * s)

def palacio(E, t=0., roto=0., cielo=(150, 210, 250), bandera=True, caida=0.):
    E.re(0, 0, CW, CH, cielo, w=0); E.re(0, CH - 650, CW, CH, (220, 200, 160), w=0)
    if roto < 1:
        E.re(200, 900, 1200, CH - 650, (245, 240, 225), w=10)
        E.re(150, 850, 1250, 930, (230, 220, 200), w=9)
        for r in range(3):
            for c in range(5): E.re(270 + c * 190, 1000 + r * 280, 370 + c * 190, 1160 + r * 280, (120, 90, 60), r=40, w=6)
        E.re(600, CH - 900, 800, CH - 650, (110, 70, 40), r=60, w=8)
        if bandera: bandera_roja(E, 700, 350, 1.0, t, caida)
    if roto > 0:
        rnd = random.Random(3)
        for i in range(int(40 * roto)):
            x = rnd.randint(150, 1250); y = rnd.randint(1300, CH - 650)
            E.po([(x, y), (x + rnd.randint(40, 140), y + rnd.randint(-40, 40)), (x + rnd.randint(0, 80), y - rnd.randint(40, 120))], (200, 190, 170), w=6)
        for i in range(6):
            r = 80 + 40 * math.sin(t * 3 + i); E.el(250 + i * 180, 1000 - i % 2 * 120 - t * 30 % 200, r, r, (120, 120, 120), w=0)

def barco(E, x, y, s=1., t=0., fuego=False, col=(70, 75, 85)):
    b = math.sin(t * 2 + x) * 8 * s
    E.po([(x - 300 * s, y + b), (x + 300 * s, y + b), (x + 230 * s, y + 110 * s + b), (x - 230 * s, y + 110 * s + b)], col, w=8 * s)
    E.re(x - 150 * s, y - 120 * s + b, x + 100 * s, y + b, (200, 200, 200), w=7 * s)
    E.re(x - 90 * s, y - 230 * s + b, x - 30 * s, y - 120 * s + b, (60, 60, 60), w=6 * s)
    E.li([(x + 100 * s, y - 60 * s + b), (x + 330 * s, y - 130 * s + b)], w=22 * s)
    if fuego:
        f = (t * 4) % 1
        if f < .5:
            E.el(x + 360 * s, y - 140 * s + b, 70 * s * (1 + f), 50 * s * (1 + f), (255, 190, 60), w=0)
            E.el(x + 360 * s, y - 140 * s + b, 35 * s, 25 * s, (255, 255, 200), w=0)
        E.el(x + 420 * s + f * 200 * s, y - 180 * s + b - f * 60 * s, 60 * s, 60 * s, (170, 170, 170), w=0)

def reloj(E, x, y, r, minutos, t=0.):
    E.el(x, y, r, r, BLANCO, w=12)
    for k in range(12): a = k * math.pi / 6; E.li([(x + .85 * r * math.sin(a), y - .85 * r * math.cos(a)), (x + .95 * r * math.sin(a), y - .95 * r * math.cos(a))], w=8)
    a = minutos / 60 * 2 * math.pi; E.li([(x, y), (x + .8 * r * math.sin(a), y - .8 * r * math.cos(a))], w=12, fill=(200, 40, 40))
    E.li([(x, y), (x + .5 * r * math.sin(9 / 12 * 2 * math.pi), y - .5 * r * math.cos(9 / 12 * 2 * math.pi))], w=16)
    E.el(x, y, 18, 18, TINTA, w=0)

def factura(E, x, y, s=1.):
    E.re(x - 330 * s, y - 450 * s, x + 330 * s, y + 450 * s, (250, 250, 240), w=9 * s)
    E.tx(x, y - 360 * s, 'FACTURA', 90 * s, fill=TINTA)
    for k in range(5):
        yy = y - 220 * s + k * 110 * s
        E.el(x - 230 * s, yy, 26 * s, 26 * s, (120, 120, 120), w=5 * s); E.li([(x - 170 * s, yy), (x + 120 * s, yy)], w=6 * s, fill=(150, 150, 150)); E.tx(x + 220 * s, yy, '£', 60 * s, fill=TINTA)
    E.li([(x - 270 * s, y + 340 * s), (x + 270 * s, y + 340 * s)], w=8 * s); E.tx(x, y + 400 * s, 'TOTAL: ???', 60 * s, fill=(200, 40, 40))

# --------------- planos ---------------
def s_hook(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); reloj(E, 700, 1150, 380, 38 * min(1, u * 1.3), t)
    E.tx(700, 420, 'LA GUERRA', 130, fill=BLANCO, stroke=12, sf=TINTA); E.tx(700, 580, 'MÁS CORTA', 150, fill=AMAR, stroke=12, sf=TINTA)
def s_38(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); reloj(E, 700, 1150, 380, 38, t)
    E.tx(700, 500, '38 MINUTOS', 170, fill=AMAR, stroke=14, sf=TINTA)
def s_isla(E, t, u):
    isla(E, t); E.re(380, 330, 1020, 430, (200, 40, 50), r=14, w=7); E.tx(700, 380, '1896', 70, fill=BLANCO)
    E.tx(700, 560, 'ZANZÍBAR', 150, fill=BLANCO, stroke=12, sf=TINTA)
def s_muere(E, t, u):
    palacio(E, t, bandera=False, cielo=(90, 90, 120)); E.tx(700, 500, 'EL SULTÁN MURIÓ', 110, fill=BLANCO, stroke=12, sf=TINTA)
    sello(E, 700, 700, '✝ 1896', col=(60, 60, 60), s=90) if False else None
def s_khalid(E, t, u):
    palacio(E, t); khalid(E, 700, CH - 470, 1.4, cara='picaro', brazos='cruzados', t=t)
    E.re(330, 560, 1070, 700, AMAR, r=24, w=9); E.tx(700, 630, 'KHALID', 90, fill=TINTA)
def s_sultan(E, t, u):
    palacio(E, t); khalid(E, 700, CH - 470, 1.4, cara='feliz', brazos='arriba', t=t)
    if u > .3: E.tx(700, 650, '¡SULTÁN!', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_problema(E, t, u):
    mar(E, t); barco(E, 700, 1500, 1.2, t); muelle(E)
    tipo(E, 700, CH - 470, 1.3, cara='sospecha', brazos='cruzados', t=t, **ALMIR)
    E.tx(700, 420, 'PERO…', 150, fill=AMAR, stroke=12, sf=TINTA)
def s_otro(E, t, u):
    mar(E, t); barco(E, 700, 1500, 1.0, t); muelle(E); tipo(E, 450, CH - 470, 1.2, cara='sospecha', brazos='senala', t=t, mira=1, **ALMIR)
    tipo(E, 1000, CH - 470, 1.2, cara='feliz', t=t, ropa=(120, 150, 200)); turbante(E, 1000, CH - 470, 1.2)
    base.bocadillo(E, 500, 1200, 'Queremos a ESTE.', s=74, ancho=600)
def s_ultimatum(E, t, u):
    E.re(0, 0, CW, CH, (230, 220, 190), w=0); E.re(250, 500, 1150, 1600, (250, 245, 230), w=10)
    E.tx(700, 650, 'ULTIMÁTUM', 110, fill=(200, 40, 40)); reloj(E, 700, 1120, 300, 0, t)
    E.tx(700, 1520, 'ANTES DE LAS 9:00', 70, fill=TINTA)
def s_nosale(E, t, u):
    palacio(E, t); khalid(E, 700, CH - 470, 1.4, cara='sospecha', brazos='cruzados', t=t)
    if u > .3: sello(E, 700, 650, 'NO', col=(200, 40, 40), s=200)
def s_hombres(E, t, u):
    palacio(E, t)
    for i in range(9): tipo(E, 120 + i * 145, CH - 430 - (i % 2) * 60, .65, cara='sospecha', t=t + i, **ZAN)
    E.tx(700, 600, '~3.000', 160, fill=AMAR, stroke=12, sf=TINTA)
def s_canones(E, t, u):
    palacio(E, t)
    for x in (350, 1050):
        E.el(x - 80, CH - 560, 60, 60, (90, 60, 40), w=8); E.re(x - 160, CH - 700, x + 140, CH - 600, (60, 60, 60), r=40, w=8)
    khalid(E, 700, CH - 470, 1.1, cara='picaro', brazos='senala', t=t)
def s_nueve(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); reloj(E, 700, 1150, 380, 0, t)
    E.tx(700, 500, '9:00', 200, fill=AMAR, stroke=14, sf=TINTA)
def s_fuego(E, t, u):
    mar(E, t, cielo=(200, 170, 140))
    barco(E, 380, 1500, .8, t, fuego=True); barco(E, 900, 1750, 1.0, t + .3, fuego=True)
    E.tx(700, 600, '¡FUEGO!', 170, fill=AMAR, stroke=14, sf=TINTA)
def s_destroza(E, t, u):
    palacio(E, t, roto=min(1, u * 1.6), cielo=(200, 150, 120))
    E.tx(700, 500, 'EN MINUTOS', 130, fill=BLANCO, stroke=12, sf=TINTA)
def s_hunde(E, t, u):
    mar(E, t, cielo=(200, 170, 140), nivel=1400)
    a = min(1, u * 1.3); barco(E, 700, 1350 + a * 500, 1.1, t, col=(160, 60, 50))
    mar_tapa = 1400; E.re(0, 1700, CW, CH, (40, 120, 190), w=0)
    E.tx(700, 600, 'SU ÚNICO BARCO', 110, fill=BLANCO, stroke=12, sf=TINTA)
    if u > .5: E.tx(700, 780, 'GLUP GLUP', 100, fill=AZUL, stroke=10, sf=TINTA)
def s_bandera(E, t, u):
    palacio(E, t, roto=.6, caida=min(1, u * 1.4), cielo=(200, 150, 120))
    reloj(E, 1100, 400, 160, 38, t)
def s_fin(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 1000, 'FIN', 330, fill=BLANCO, stroke=16, sf=TINTA)
    E.tx(700, 1350, '38 MIN', 130, fill=AMAR, stroke=12, sf=TINTA)
def s_huye(E, t, u):
    E.re(0, 0, CW, CH, (240, 230, 210), w=0); E.re(0, CH - 650, CW, CH, (180, 160, 130), w=0)
    E.re(700, 700, 1350, CH - 650, (250, 250, 245), w=10); E.re(950, CH - 1000, 1150, CH - 650, (110, 70, 40), r=60, w=8)
    E.re(760, 760, 1290, 880, (40, 40, 40), r=10, w=6); E.tx(1025, 820, 'CONSULADO ALEMÁN', 40, fill=BLANCO)
    khalid(E, 200 + u * 700, CH - 470, 1.1, cara='shock', brazos='arriba', t=t * 2, mira=1)
def s_herido(E, t, u):
    mar(E, t); barco(E, 700, 1500, 1.0, t); muelle(E)
    tipo(E, 700, CH - 470, 1.3, cara='triste', brazos='abajo', t=t, **BRIT)
    E.re(560, CH - 1050, 840, CH - 990, BLANCO, r=10, w=5)
    E.tx(700, 500, '1 HERIDO', 150, fill=AMAR, stroke=12, sf=TINTA)
def s_loco(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 560, 'LO MÁS LOCO…', 120, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 470, 1.5, cara='picaro', brazos='cruzados', t=t, **ALMIR)
def s_factura(E, t, u):
    E.re(0, 0, CW, CH, (230, 220, 190), w=0); factura(E, 700, 1100, 1.1 * (.9 + .1 * eio(min(1, u * 3))))
    E.tx(700, 330, '¿LA FACTURA?', 130, fill=(200, 40, 40), stroke=12, sf=TINTA)
def s_paga(E, t, u):
    palacio(E, t, roto=1)
    tipo(E, 400, CH - 470, 1.2, cara='picaro', brazos='dinero', t=t, **ALMIR)
    tipo(E, 1000, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, mira=-1, ropa=(120, 150, 200)); turbante(E, 1000, CH - 470, 1.2)
    base.bocadillo(E, 450, 1150, 'Las balas no son gratis.', s=70, ancho=620)
def s_cta(E, t, u):
    E.re(0, 0, CW, CH, (240, 200, 140), w=0); E.re(0, CH - 800, CW, CH, (200, 150, 90), w=0)
    for i, x in enumerate((350, 700, 1050)):
        y = CH - 700 + math.sin(t * 8 + i) * 20
        E.el(x, y - 250, 140, 170, (120, 100, 80), w=8); E.li([(x + 40, y - 380), (x + 70, y - 600)], w=26, fill=(110, 90, 70))
        E.el(x + 80, y - 630, 55, 45, (110, 90, 70), w=7); E.el(x + 92, y - 640, 9, 9, TINTA, w=0)
        for d in (-1, 1): E.li([(x + d * 40, y - 100), (x + d * 50, y + 60)], w=12)
    E.tx(700, 330, '¿CONTRA PÁJAROS?', 110, fill=AMAR, stroke=12, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

PLANOS = [
    ('La guerra más', s_hook, (1.25, 1.0), (700, 1150), None, 'golpe'),
    ('treinta y ocho', s_38, (1.0, 1.25), (700, 1100), None, 'tictac'),
    ('Fue en', s_isla, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('El sultán', s_muere, (1.0, 1.2), (700, 1200), None, 'triste'),
    ('y su primo', s_khalid, (1.0, 1.2), (700, 1700), (700, 1600), 'tension'),
    ('se proclamó', s_sultan, (1.2, 1.0), (700, 1600), None, 'ding'),
    ('Pero había', s_problema, (1.0, 1.2), (700, 1500), (700, 1400), 'tension'),
    ('los británicos', s_otro, (1.15, 1.25), (700, 1650), (600, 1550), 'boing'),
    ('Así que le', s_ultimatum, (1.0, 1.2), (700, 1100), (700, 1050), 'papel'),
    ('Khalid no', s_nosale, (1.2, 1.0), (700, 1400), None, 'golpe'),
    ('Reunió a', s_hombres, (1.0, 1.15), (700, 1500), None, 'woosh'),
    ('y preparó', s_canones, (1.15, 1.3), (700, 1750), (700, 1700), 'caja'),
    ('A las nueve', s_nueve, (1.25, 1.0), (700, 1100), None, 'tictac'),
    ('los barcos', s_fuego, (1.0, 1.2), (700, 1400), (700, 1500), 'golpe'),
    ('Los cañones del', s_destroza, (1.0, 1.15), (700, 1300), None, 'golpe'),
    ('El único', s_hunde, (1.0, 1.2), (700, 1300), (700, 1400), 'triste'),
    ('Y a los', s_bandera, (1.0, 1.2), (700, 1000), (800, 800), 'tension'),
    ('Se acabó', s_fin, (1.3, 1.0), (700, 1150), None, 'ding'),
    ('Y Khalid', s_huye, (1.0, 1.15), (700, 1600), (800, 1600), 'woosh'),
    ('En el lado', s_herido, (1.0, 1.2), (700, 1450), (700, 1350), 'boing'),
    ('Pero lo más', s_loco, (1.2, 1.0), (700, 1250), None, 'golpe'),
    ('después de la', s_factura, (1.0, 1.3), (700, 1100), (700, 1000), 'papel'),
    ('la factura', s_paga, (1.25, 1.35), (700, 1650), (550, 1600), 'caja'),
    ('Sígueme', s_cta, (1.2, 1.0), (700, 1200), (700, 1300), 'ding'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 12, 384 * 2))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 12) * 216, (i // 12) * 384))
        hoja.save(D + '/prueba_zanzibar.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
