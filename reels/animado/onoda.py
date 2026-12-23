# C7: «Siguió luchando 29 años en una guerra que ya había terminado» (Hiroo Onoda) · historia real con giro · FORMATO BUCLE
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from bombas import avion
from PIL import Image

TEXTO = """Este soldado siguió luchando veintinueve años... en una guerra que ya había terminado. Se llamaba Hiroo Onoda. En 1944, Japón lo mandó a una isla de Filipinas con una orden: no rendirse jamás. Un año después, la guerra terminó. Pero a él nadie se lo dijo en persona. Les tiraron folletos desde aviones: "La guerra ha terminado." Y Onoda pensó... que era una trampa del enemigo. Así que siguió escondido en la selva. Pasaron los años. Sus compañeros fueron cayendo, uno a uno... y él siguió solo. Su familia le mandó cartas, periódicos, fotos. Nada: todo le parecía propaganda. Sígueme, porque lo más loco viene ahora: en 1974, un joven japonés que viajaba solo lo encontró en la selva. Y Onoda le dijo: "Solo me rendiré si me lo ordena mi comandante." Así que fueron a buscar a su antiguo comandante, ya jubilado... que viajó hasta la isla para darle la orden en persona. Y solo entonces, Onoda entregó su fusil. Y ahora ya sabes por qué..."""

ONODA = dict(ropa=(110, 120, 70), sombrero='gorra')
VIEJO = dict(ropa=(110, 120, 70), sombrero='gorra', pelo=(220, 220, 220), bigote=True)
SUZUKI = dict(ropa=(60, 130, 200), pelo=(30, 30, 30))
TANI = dict(ropa=(90, 90, 100), sombrero='policia', gafas=True, bigote=True)
COMP = [dict(ropa=(110, 120, 70), sombrero='gorra'), dict(ropa=(100, 115, 65), sombrero='gorra'), dict(ropa=(115, 125, 75), sombrero='gorra')]

def selva(E, t=0., luz=(60, 120, 70)):
    E.re(0, 0, CW, CH, luz, w=0)
    rnd = random.Random(5)
    for i in range(14):
        x = rnd.randint(-100, 1500); y = rnd.randint(150, 1500); r = rnd.randint(180, 300)
        E.el(x + math.sin(t + i) * 8, y, r, r * .7, (40 + rnd.randint(0, 30), 100 + rnd.randint(0, 40), 50), w=0)
    E.re(0, CH - 650, CW, CH, (90, 70, 50), w=0)
    for i in range(7):
        x = i * 220 + 40; E.po([(x, CH - 650), (x + 60, CH - 820 - (i % 3) * 60), (x + 120, CH - 650)], (50, 120, 60), w=6)
def fusil(E, x, y, s=1., ang=0.):
    E.li([(x - 200 * s, y + 60 * s), (x + 220 * s, y - 60 * s)], w=22 * s, fill=(90, 60, 40)); E.li([(x, y), (x + 260 * s, y - 75 * s)], w=12 * s, fill=(60, 60, 60))
def folleto(E, x, y, s=1., ang=0.):
    E.re(x - 90 * s, y - 60 * s, x + 90 * s, y + 60 * s, (250, 250, 240), w=5 * s); E.li([(x - 60 * s, y - 20 * s), (x + 60 * s, y - 20 * s)], w=5 * s, fill=(150, 150, 150)); E.li([(x - 60 * s, y + 15 * s), (x + 40 * s, y + 15 * s)], w=5 * s, fill=(150, 150, 150))
def mapa_fil(E, t=0.):
    E.re(0, 0, CW, CH, (40, 120, 190), w=0)
    for pts in ([(500, 600), (650, 550), (720, 800), (600, 1000), (480, 850)], [(650, 1150), (900, 1100), (950, 1400), (750, 1500)], [(300, 1300), (420, 1250), (450, 1380), (330, 1420)]): E.po(pts, (110, 170, 90), w=8)
    E.el(380, 1335, 40, 40, (220, 40, 40), w=6)
def contador(E, x, y, n, s=1.):
    E.re(x - 260 * s, y - 150 * s, x + 260 * s, y + 150 * s, BLANCO, r=30, w=10 * s); E.re(x - 260 * s, y - 150 * s, x + 260 * s, y - 70 * s, (200, 40, 40), r=30, w=10 * s)
    E.tx(x, y + 30 * s, str(n), 150 * s, fill=TINTA)

def s_hook(E, t, u, txt=True):
    selva(E, t); tipo(E, 700, CH - 470, 1.6, cara='sospecha', brazos='cruzados', t=t, **ONODA); fusil(E, 700, CH - 800, .9)
    if txt:
        E.tx(700, 330, '29 AÑOS', 170, fill=AMAR, stroke=14, sf=TINTA)
        if u > .5: E.tx(700, 500, 'SIN SABERLO', 110, fill=BLANCO, stroke=12, sf=TINTA)
def s_nombre(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.6, cara='normal', brazos='cruzados', t=t, **ONODA)
    E.re(300, 420, 1100, 580, AMAR, r=24, w=9); E.tx(700, 500, 'HIROO ONODA', 90, fill=TINTA)
def s_isla(E, t, u):
    mapa_fil(E, t); E.re(380, 330, 1020, 430, (200, 40, 50), r=14, w=7); E.tx(700, 380, '1944', 70, fill=BLANCO)
    E.tx(700, 1800, 'FILIPINAS', 120, fill=BLANCO, stroke=10, sf=TINTA)
def s_orden(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.4, cara='sospecha', brazos='senala', t=t, **ONODA)
    base.bocadillo(E, 700, 1100, 'NO RENDIRSE JAMÁS', s=84, ancho=720)
def s_fin(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 900, '1945', 200, fill=BLANCO, stroke=14, sf=TINTA)
    sello(E, 700, 1250, 'FIN DE LA GUERRA', col=(30, 140, 60), s=100)
def s_nadie(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.5, cara='normal', t=t, **ONODA)
    E.tx(700, 450, 'NADIE SE LO DIJO', 110, fill=BLANCO, stroke=12, sf=TINTA)
def s_folletos(E, t, u):
    selva(E, t, luz=(120, 180, 230)); avion(E, 200 + u * 900, 450, .8)
    rnd = random.Random(2)
    for i in range(10): folleto(E, rnd.randint(100, 1300), (rnd.randint(500, 1600) + t * 200) % 1500 + 500, .9)
    tipo(E, 700, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, **ONODA)
def s_trampa(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.5, cara='sospecha', brazos='cruzados', t=t, mira=1, **ONODA); folleto(E, 1100, 1200, 1.4)
    if u > .4: E.tx(700, 500, '¿TRAMPA?', 160, fill=(230, 60, 60), stroke=12, sf=TINTA)
def s_escondido(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.2, cara='sospecha', t=t, mira=math.sin(t * 2), **ONODA)
    for i in range(5): x = 250 + i * 230; E.po([(x - 140, CH - 650), (x, CH - 1100 - (i % 2) * 100), (x + 140, CH - 650)], (40, 110, 50), w=6)
def s_anos(E, t, u):
    selva(E, t, luz=(50, 100, 60)); contador(E, 700, 1000, 1945 + int(min(1, u * 1.2) * 20), 1.4)
    tipo(E, 700, CH - 470, 1.2, cara='normal', t=t, **ONODA)
def s_companeros(E, t, u):
    selva(E, t)
    for i, c in enumerate(COMP):
        if u < .25 * (i + 1): tipo(E, 300 + i * 270, CH - 470, 1.0, cara='normal', t=t + i, **c)
    tipo(E, 1150, CH - 470, 1.0, cara='triste', t=t, **ONODA)
def s_solo(E, t, u):
    selva(E, t, luz=(45, 90, 55)); tipo(E, 700, CH - 470, 1.5, cara='triste', t=t, **ONODA)
    E.tx(700, 450, 'SOLO', 200, fill=BLANCO, stroke=14, sf=TINTA)
def s_cartas(E, t, u):
    selva(E, t)
    for i, (x, y) in enumerate(((350, 900), (700, 800), (1050, 950))):
        E.re(x - 150, y - 110, x + 150, y + 110, (250, 245, 225), w=7); E.li([(x - 150, y - 110), (x, y), (x + 150, y - 110)], w=6)
    tipo(E, 700, CH - 470, 1.2, cara='normal', t=t, **ONODA)
def s_propaganda(E, t, u):
    selva(E, t); tipo(E, 700, CH - 470, 1.5, cara='sospecha', brazos='cruzados', t=t, **ONODA)
    sello(E, 700, 650, 'PROPAGANDA', col=(200, 40, 40), s=120)
def s_sigueme(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 560, 'LO MÁS LOCO…', 120, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 470, 1.2, cara='sospecha', t=t, **ONODA)
    s = back(min(1, u / .2)); E.re(700 - 320 * s, 1000 - 90 * s, 700 + 320 * s, 1000 + 90 * s, ROSA, r=90, w=10)
    if s > .7: E.tx(700, 1000, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)
def s_suzuki(E, t, u):
    selva(E, t); tipo(E, 400, CH - 470, 1.1, cara='sospecha', t=t, mira=1, **VIEJO); fusil(E, 400, CH - 750, .7)
    tipo(E, 1000, CH - 470, 1.1, cara='shock', brazos='arriba', t=t, mira=-1, **SUZUKI)
    E.re(800, CH - 1050, 900, CH - 800, (200, 120, 60), r=20, w=6)
    E.re(470, 420, 930, 540, AMAR, r=20, w=8); E.tx(700, 480, '1974', 80, fill=TINTA)
def s_dijo(E, t, u):
    selva(E, t); tipo(E, 450, CH - 470, 1.2, cara='sospecha', brazos='cruzados', t=t, mira=1, **VIEJO)
    tipo(E, 1050, CH - 470, 1.0, cara='shock', t=t, mira=-1, **SUZUKI)
    base.bocadillo(E, 500, 1150, 'Solo si me lo ordena mi comandante.', s=66, ancho=720)
def s_comandante(E, t, u):
    E.re(0, 0, CW, CH, (250, 225, 180), w=0); E.re(0, CH - 650, CW, CH, (170, 120, 80), w=0)
    tipo(E, 700, CH - 470, 1.5, cara='normal', t=t, pelo=(220, 220, 220), ropa=(160, 120, 90), gafas=True, bigote=True)
    E.re(330, 420, 1070, 560, AMAR, r=24, w=9); E.tx(700, 490, 'EX-COMANDANTE', 74, fill=TINTA)
    if u > .5: E.tx(700, 700, 'JUBILADO', 110, fill=BLANCO, stroke=10, sf=TINTA)
def s_orden2(E, t, u):
    selva(E, t); tipo(E, 450, CH - 470, 1.2, cara='normal', brazos='senala', t=t, mira=1, **TANI)
    tipo(E, 1000, CH - 470, 1.2, cara='shock', t=t, mira=-1, **VIEJO)
    base.bocadillo(E, 500, 1150, 'Se acabó. Puedes rendirte.', s=72, ancho=680)
def s_entrega(E, t, u):
    selva(E, t); tipo(E, 450, CH - 470, 1.2, cara='normal', t=t, mira=1, **TANI)
    tipo(E, 1000, CH - 470, 1.2, cara='triste', t=t, mira=-1, **VIEJO); fusil(E, 1000 - eio(min(1, u * 2)) * 330, CH - 800, .7)
    E.tx(700, 450, 'TRAS 29 AÑOS', 130, fill=AMAR, stroke=12, sf=TINTA)
def s_loop(E, t, u):
    s_hook(E, t, 0., txt=False)

PLANOS = [
    ('Este soldado', s_hook, (1.25, 1.0), (700, 1300), None, 'golpe'),
    ('Se llamaba', s_nombre, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('En 1944', s_isla, (1.0, 1.25), (700, 1200), (450, 1300), 'woosh'),
    ('con una orden', s_orden, (1.15, 1.3), (700, 1450), (700, 1350), 'golpe'),
    ('Un año', s_fin, (1.2, 1.0), (700, 1100), None, 'ding'),
    ('Pero a él', s_nadie, (1.0, 1.2), (700, 1300), None, 'tension'),
    ('Les tiraron', s_folletos, (1.0, 1.15), (700, 1300), None, 'papel'),
    ('Y Onoda', s_trampa, (1.15, 1.3), (700, 1400), (700, 1300), 'boing'),
    ('Así que siguió', s_escondido, (1.0, 1.15), (700, 1600), None, 'tension'),
    ('Pasaron', s_anos, (1.15, 1.0), (700, 1250), None, 'tictac'),
    ('Sus compañeros', s_companeros, (1.0, 1.15), (700, 1600), None, 'triste'),
    ('y él siguió', s_solo, (1.25, 1.0), (700, 1300), None, 'triste'),
    ('Su familia', s_cartas, (1.0, 1.15), (700, 1300), None, 'papel'),
    ('Nada', s_propaganda, (1.2, 1.0), (700, 1300), None, 'golpe'),
    ('Sígueme', s_sigueme, (1.2, 1.0), (700, 1250), None, 'ding'),
    ('en 1974', s_suzuki, (1.0, 1.15), (700, 1550), None, 'boing'),
    ('Y Onoda le', s_dijo, (1.15, 1.3), (700, 1600), (600, 1500), 'woosh'),
    ('Así que fueron', s_comandante, (1.0, 1.2), (700, 1300), None, 'puerta'),
    ('que viajó', s_orden2, (1.15, 1.3), (700, 1600), (600, 1500), 'woosh'),
    ('Y solo entonces', s_entrega, (1.0, 1.2), (700, 1500), (800, 1550), 'caja'),
    ('Y ahora', s_loop, (1.0, 1.25), (700, 1300), None, 'tension'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.COLA = .12; base.LOOP = True; base.M2 = True

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 11, 384 * 2))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 11) * 216, (i // 11) * 384))
        hoja.save(D + '/prueba_onoda.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
