# C3: «Sobrevivió a dos bombas atómicas» (Tsutomu Yamaguchi) · historia real con giro
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from mona import setas
from PIL import Image

TEXTO = """Este hombre sobrevivió a una bomba atómica... y tres días después, a otra. Se llamaba Tsutomu Yamaguchi, y era ingeniero. En agosto de 1945 estaba de viaje de trabajo en Hiroshima. Iba hacia la oficina cuando vio un avión... y luego, un destello enorme. Estaba a unos tres kilómetros. Se quemó la cara y los brazos, se le rompieron los tímpanos... pero sobrevivió. Pasó la noche en un refugio, y al día siguiente cogió un tren de vuelta a casa. Su casa estaba en... Nagasaki. Dos días después, vendado, volvió al trabajo. Y le estaba contando a su jefe lo de Hiroshima. Su jefe le dijo que estaba loco, que una sola bomba no podía destruir una ciudad entera... y justo en ese momento, otro destello. Pero lo más increíble es esto: volvió a sobrevivir. Y no solo eso... vivió hasta los noventa y tres años. Sígueme, que mañana te cuento la guerra más corta de la historia... duró treinta y ocho minutos."""

YAMA = dict(ropa=(90, 100, 80), gafas=True, pelo=(30, 30, 30))
JEFE = dict(ropa=(50, 50, 60), gafas=True, bigote=True, pelo=(60, 60, 60))

def japon(E, t=0., cielo=(170, 210, 250), suelo=(150, 150, 130)):
    E.re(0, 0, CW, CH, cielo, w=0)
    for i in range(5): E.el((i * 320 + t * 15) % (CW + 300) - 150, 280 + (i % 2) * 150, 140, 50, (240, 245, 255), w=0)
    for i in range(7):
        x0 = i * 210 - 40; hh = 260 + (i * 71) % 200
        E.re(x0, CH - 600 - hh, x0 + 190, CH - 560, [(235, 225, 205), (220, 210, 190), (230, 220, 200)][i % 3], w=7)
        E.po([(x0 - 30, CH - 600 - hh), (x0 + 95, CH - 690 - hh), (x0 + 220, CH - 600 - hh)], (70, 70, 80), w=7)
        E.re(x0 + 50, CH - 520 - hh, x0 + 140, CH - 420 - hh, (200, 180, 140), w=5)
    E.re(0, CH - 560, CW, CH, suelo, w=0)

def avion(E, x, y, s=1.):
    E.el(x, y, 230 * s, 45 * s, (190, 195, 205), w=6 * s)
    E.po([(x - 40 * s, y), (x + 60 * s, y), (x - 10 * s, y + 200 * s), (x - 90 * s, y + 200 * s)], (170, 175, 185), w=6 * s)
    E.po([(x - 40 * s, y), (x + 60 * s, y), (x - 10 * s, y - 200 * s), (x - 90 * s, y - 200 * s)], (170, 175, 185), w=6 * s)
    E.po([(x - 220 * s, y), (x - 170 * s, y), (x - 230 * s, y - 90 * s)], (170, 175, 185), w=6 * s)

def destello(E, u, x=700, y=900):
    r = 200 + 2500 * u
    E.el(x, y, r, r, (255, 250, 220), w=0); E.el(x, y, r * .55, r * .55, (255, 255, 255), w=0)

def vendas(E, x, y, s=1.):
    """vendas en la cabeza de un tipo dibujado en (x,y) con escala s"""
    cy = y - 400 * s
    for k in (-1, 0, 1): E.re(x - 125 * s, cy - 90 * s + k * 45 * s, x + 125 * s, cy - 60 * s + k * 45 * s, (250, 250, 245), r=10, w=4 * s)

def oficina(E, t=0.):
    E.re(0, 0, CW, CH, (220, 215, 200), w=0); E.re(0, CH - 650, CW, CH, (130, 110, 90), w=0)
    E.re(150, 450, 650, 900, (180, 220, 255), w=9); E.li([(400, 450), (400, 900)], w=8); E.li([(150, 675), (650, 675)], w=8)
    E.re(850, 500, 1250, 760, (60, 90, 60), w=9)
    for k in range(3): E.li([(890, 560 + k * 60), (1200, 560 + k * 60)], w=5, fill=(220, 230, 220))

def refugio(E, t=0.):
    E.re(0, 0, CW, CH, (40, 35, 40), w=0); E.d.chord([100, 600, 1300, 2600], 180, 360, fill=(90, 80, 70), outline=TINTA, width=10)
    E.re(0, CH - 650, CW, CH, (70, 60, 55), w=0)
    for i in range(6):
        f = .5 + .5 * math.sin(t * 7 + i); E.el(200 + i * 200, 1000, 12, 12, (255, 220, 120) if f > .3 else (120, 100, 60), w=0)

def s_hook(E, t, u):
    japon(E, t); tipo(E, 700, CH - 470, 1.5, cara='shock', brazos='abajo', t=t, **YAMA)
    E.tx(700, 330, '2 BOMBAS', 170, fill=AMAR, stroke=12, sf=TINTA)
    if u > .4: sello(E, 700, 700, 'SOBREVIVIÓ', col=(30, 140, 60), s=120)
def s_otra(E, t, u):
    setas(E, t); tipo(E, 700, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, **YAMA)
    E.tx(700, 330, '¡3 DÍAS DESPUÉS!', 120, fill=BLANCO, stroke=12, sf=TINTA)
def s_nombre(E, t, u):
    japon(E, t); tipo(E, 700, CH - 470, 1.6, cara='normal', brazos='cruzados', t=t, **YAMA)
    E.re(250, 420, 1150, 600, AMAR, r=24, w=9); E.tx(700, 510, 'TSUTOMU YAMAGUCHI', 70, fill=TINTA)
    E.re(450, 650, 950, 760, BLANCO, r=20, w=7); E.tx(700, 705, 'INGENIERO', 64, fill=TINTA)
def s_viaje(E, t, u):
    base.tren(E, t); E.tx(700, 500, 'HIROSHIMA →', 130, fill=BLANCO, stroke=12, sf=TINTA)
    E.re(380, 320, 1020, 420, (200, 40, 50), r=14, w=7); E.tx(700, 370, 'AGOSTO 1945', 64, fill=BLANCO)
    tipo(E, 520, CH - 900, .55, cara='normal', t=t, **YAMA)
def s_avion(E, t, u):
    japon(E, t); avion(E, 200 + u * 1000, 500, .9)
    tipo(E, 700, CH - 470, 1.3, cara='sospecha', brazos='senala', t=t, mira=1, **YAMA)
def s_destello(E, t, u):
    japon(E, t); destello(E, min(1, u * 1.4), 900, 700)
    E.tx(700, 1400, '¡FLASH!', 160, fill=AMAR, stroke=14, sf=TINTA)
def s_3km(E, t, u):
    setas(E, t)
    E.li([(250, 1500), (1150, 1500)], w=14, fill=BLANCO); E.po([(1150, 1460), (1220, 1500), (1150, 1540)], BLANCO, w=0)
    E.tx(700, 1400, '3 KM', 160, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 200, CH - 470, .9, cara='shock', t=t, mira=1, **YAMA)
def s_herido(E, t, u):
    japon(E, t, cielo=(120, 100, 90), suelo=(100, 90, 80))
    tipo(E, 700, CH - 470, 1.6, cara='triste', brazos='abajo', t=t, **YAMA)
    for k in range(5): E.el(500 + k * 100, CH - 470 - 300 * 1.6 + (k % 2) * 60, 25, 15, (220, 90, 80), w=0)
    if u > .5: E.tx(700, 400, '¿¡¡TÍMPANOS!!?', 110, fill=BLANCO, stroke=12, sf=TINTA)
def s_vivo(E, t, u):
    japon(E, t, cielo=(120, 100, 90), suelo=(100, 90, 80)); tipo(E, 700, CH - 470, 1.5, cara='feliz', brazos='arriba', t=t, **YAMA)
    vendas(E, 700, CH - 470, 1.5); sello(E, 700, 650, 'VIVO', col=(30, 140, 60), s=150)
def s_refugio(E, t, u):
    refugio(E, t); tipo(E, 700, CH - 470, 1.2, cara='triste', brazos='cruzados', t=t, **YAMA); vendas(E, 700, CH - 470, 1.2)
def s_tren(E, t, u):
    base.tren(E, t); E.tx(700, 500, 'A CASA →', 140, fill=BLANCO, stroke=12, sf=TINTA)
    tipo(E, 520, CH - 900, .55, cara='feliz', t=t, **YAMA)
def s_nagasaki(E, t, u):
    japon(E, t); E.re(250, 400, 1150, 620, (40, 40, 50), r=20, w=10); E.tx(700, 510, 'NAGASAKI', 140, fill=BLANCO)
    tipo(E, 700, CH - 470, 1.3, cara='feliz', brazos='abajo', t=t, **YAMA); vendas(E, 700, CH - 470, 1.3)
    if u > .5: E.tx(700, 800, '…OH, NO', 120, fill=(230, 60, 60), stroke=12, sf=TINTA)
def s_trabajo(E, t, u):
    oficina(E, t); tipo(E, 700, CH - 470, 1.4, cara='normal', brazos='abajo', t=t, **YAMA); vendas(E, 700, CH - 470, 1.4)
    E.re(450, 1050, 950, 1170, BLANCO, r=20, w=7); E.tx(700, 1110, '2 DÍAS DESPUÉS', 60, fill=TINTA)
def s_cuenta(E, t, u):
    oficina(E, t); tipo(E, 400, CH - 470, 1.2, cara='shock', brazos='senala', t=t, **YAMA); vendas(E, 400, CH - 470, 1.2)
    tipo(E, 1000, CH - 470, 1.2, cara='normal', brazos='cruzados', t=t, mira=-1, **JEFE)
    base.bocadillo(E, 450, 1150, '¡Una sola bomba destruyó Hiroshima!', s=70, ancho=720)
def s_loco(E, t, u):
    oficina(E, t); tipo(E, 400, CH - 470, 1.2, cara='triste', t=t, **YAMA); vendas(E, 400, CH - 470, 1.2)
    tipo(E, 1000, CH - 470, 1.2, cara='sospecha', brazos='senala', t=t, mira=-1, **JEFE)
    base.bocadillo(E, 950, 1150, 'Estás loco. Eso es imposible.', s=72, ancho=700)
def s_otro(E, t, u):
    oficina(E, t); tipo(E, 400, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, **YAMA); tipo(E, 1000, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, **JEFE)
    destello(E, min(1, max(0, u - .2) * 1.6), 400, 600)
def s_increible(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 560, 'LO MÁS INCREÍBLE…', 110, fill=AMAR, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 470, 1.5, cara='normal', t=t, **YAMA); vendas(E, 700, CH - 470, 1.5)
def s_sobrevive(E, t, u):
    japon(E, t); tipo(E, 700, CH - 470, 1.6, cara='feliz', brazos='arriba', t=t, **YAMA); vendas(E, 700, CH - 470, 1.6)
    sello(E, 700, 600, 'OTRA VEZ VIVO', col=(30, 140, 60), s=110)
def s_93(E, t, u):
    E.re(0, 0, CW, CH, (255, 220, 190), w=0); E.re(0, CH - 600, CW, CH, (200, 160, 120), w=0)
    tipo(E, 700, CH - 470, 1.5, cara='feliz', brazos='abajo', t=t, pelo=(230, 230, 230), ropa=(90, 100, 80), gafas=True)
    E.re(450, 900, 950, 1150, ROSA, r=20, w=9); E.re(450, 850, 950, 910, BLANCO, r=20, w=7)
    E.tx(700, 600, '93 AÑOS', 170, fill=AMAR, stroke=12, sf=TINTA)
    for k in range(5): E.li([(520 + k * 90, 850), (520 + k * 90, 770)], w=10, fill=AZUL); E.el(520 + k * 90, 750, 14, 22 + 4 * math.sin(t * 9 + k), NARANJA, w=0)
def s_cta(E, t, u):
    E.re(0, 0, CW, CH, (120, 180, 230), w=0); E.re(0, CH - 900, CW, CH, (50, 110, 170), w=0)
    E.el(700, 1000, 300, 300, BLANCO, w=12); E.li([(700, 1000), (700, 760)], w=14); E.li([(700, 1000), (700 + 200 * math.sin(t * 2), 1000 - 200 * math.cos(t * 2))], w=10, fill=(200, 40, 40))
    E.tx(700, 330, '¿38 MINUTOS?', 120, fill=AMAR, stroke=12, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

PLANOS = [
    ('Este hombre', s_hook, (1.25, 1.0), (700, 1300), (700, 1250), 'golpe'),
    ('y tres días', s_otra, (1.0, 1.25), (700, 1300), (700, 1200), 'boing'),
    ('Se llamaba', s_nombre, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('En agosto', s_viaje, (1.0, 1.15), (700, 1400), (900, 1400), 'tren'),
    ('Iba hacia', s_avion, (1.0, 1.2), (700, 1200), (700, 1000), 'tension'),
    ('y luego', s_destello, (1.0, 1.3), (800, 1000), None, 'golpe'),
    ('Estaba a unos', s_3km, (1.1, 1.0), (700, 1300), None, 'woosh'),
    ('Se quemó', s_herido, (1.0, 1.3), (700, 1300), (700, 1100), 'triste'),
    ('pero sobrevivió', s_vivo, (1.3, 1.0), (700, 1100), None, 'ding'),
    ('Pasó la noche', s_refugio, (1.0, 1.2), (700, 1500), None, 'tension'),
    ('y al día', s_tren, (1.0, 1.15), (700, 1500), (900, 1500), 'tren'),
    ('Su casa', s_nagasaki, (1.0, 1.25), (700, 1200), (700, 1000), 'tension'),
    ('Dos días', s_trabajo, (1.45, 1.3), (700, 1650), None, 'puerta'),
    ('Y le estaba', s_cuenta, (1.3, 1.4), (650, 1650), (550, 1600), 'woosh'),
    ('Su jefe', s_loco, (1.3, 1.4), (750, 1650), (850, 1600), 'boing'),
    ('y justo', s_otro, (1.3, 1.5), (700, 1650), (550, 1500), 'golpe'),
    ('Pero lo más', s_increible, (1.2, 1.0), (700, 1200), None, 'golpe'),
    ('volvió a', s_sobrevive, (1.0, 1.2), (700, 1200), (700, 1100), 'ding'),
    ('Y no solo', s_93, (1.15, 1.0), (700, 1200), None, 'caja'),
    ('Sígueme', s_cta, (1.2, 1.0), (700, 1200), (700, 1300), 'ding'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 10, 384 * 2))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 10) * 216, (i // 10) * 384))
        hoja.save(D + '/prueba_bombas.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
