# C6: «Atracó dos bancos con zumo de limón en la cara» (McArthur Wheeler, 1995 → efecto Dunning-Kruger) · historia real con giro
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from PIL import Image

TEXTO = """En 1995, un hombre atracó dos bancos a plena luz del día... sin máscara. Y sonriendo a las cámaras. Se llamaba McArthur Wheeler. Y tenía un plan infalible: zumo de limón. Había oído que con zumo de limón se puede escribir con tinta invisible. Así que pensó: si me lo pongo en la cara... las cámaras no me verán. Y lo comprobó: se echó zumo, se hizo una foto con una Polaroid... y en la foto no salía. Seguramente apuntó mal. Pero él lo tuvo claro: funcionaba. Así que entró en el primer banco. Luego, en el segundo. Esa misma noche, su cara salió en las noticias... y poco después, la policía llamó a su puerta. Cuando le enseñaron los vídeos, no se lo podía creer. Dijo: "Pero si llevaba el zumo." Pero lo más loco es esto: dos psicólogos leyeron su historia... y se pusieron a investigar por qué la gente que menos sabe es la que más segura está de sí misma. Hoy se llama el efecto Dunning-Kruger. Sígueme, que el viernes te cuento el soldado que siguió luchando veintinueve años... porque no se creía que la guerra había terminado."""

WHEELER = dict(ropa=(200, 120, 40), sombrero='gorra')
POLI = dict(ropa=(40, 60, 130), sombrero='policia')
PSI1 = dict(ropa=(240, 240, 240), gafas=True, pelo=(120, 80, 40))
PSI2 = dict(ropa=(240, 240, 240), gafas=True, pelo=(40, 40, 40))
LIMON = (250, 225, 60)

def limon(E, x, y, s=1., t=0.):
    E.el(x, y, 110 * s, 80 * s, LIMON, w=8 * s); E.el(x + 110 * s, y, 18 * s, 14 * s, LIMON, w=6 * s)
    E.el(x - 20 * s, y - 70 * s, 30 * s, 14 * s, (100, 170, 60), w=5 * s)
def brillo(E, x, y, s=1., t=0.):
    for k in range(6):
        a = k * math.pi / 3 + t; E.li([(x + 150 * s * math.cos(a), y + 150 * s * math.sin(a)), (x + 190 * s * math.cos(a), y + 190 * s * math.sin(a))], w=8 * s, fill=LIMON)
def gotas(E, x, y, s=1., t=0.):
    for k in range(5):
        f = (t * 1.3 + k / 5) % 1; E.el(x - 80 * s + k * 40 * s, y + f * 200 * s, 10 * s, 16 * s, LIMON, w=3 * s)

def banco(E, t=0., n=1):
    E.re(0, 0, CW, CH, (160, 210, 250), w=0); E.re(0, CH - 650, CW, CH, (170, 170, 170), w=0)
    E.re(150, 700, 1250, CH - 650, (235, 230, 215), w=10); E.po([(100, 720), (700, 420), (1300, 720)], (220, 215, 200), w=10)
    E.tx(700, 620, 'BANCO' if n == 1 else 'BANCO 2', 90, fill=TINTA)
    for c in range(4): E.re(250 + c * 260, 800, 300 + c * 260, CH - 650, (250, 250, 245), w=6)
    E.re(560, CH - 1000, 840, CH - 650, (110, 80, 60), w=8)

def interior(E, t=0.):
    E.re(0, 0, CW, CH, (220, 230, 225), w=0); E.re(0, CH - 650, CW, CH, (150, 140, 130), w=0)
    E.re(0, CH - 1000, CW, CH - 650, (180, 150, 110), w=8)
    camara_seg(E, 1150, 350, 1.2, t)

def camara_seg(E, x, y, s=1., t=0.):
    E.li([(x + 120 * s, y - 80 * s), (x + 120 * s, y)], w=10 * s)
    E.re(x - 140 * s, y - 50 * s, x + 130 * s, y + 60 * s, (230, 230, 230), r=14, w=7 * s)
    E.el(x - 150 * s, y + 5 * s, 40 * s, 40 * s, TINTA, w=0); E.el(x - 150 * s, y + 5 * s, 16 * s, 16 * s, (80, 140, 220), w=0)
    if (t * 2) % 1 < .5: E.el(x + 90 * s, y - 20 * s, 12 * s, 12 * s, (230, 40, 40), w=0)

def casa(E, t=0.):
    E.re(0, 0, CW, CH, (250, 225, 180), w=0); E.re(0, CH - 650, CW, CH, (170, 120, 80), w=0)
    E.re(900, 500, 1250, 900, (180, 220, 255), w=9); E.li([(1075, 500), (1075, 900)], w=8); E.li([(900, 700), (1250, 700)], w=8)

def polaroid(E, x, y, s=1., vacia=True, ang=0):
    E.re(x - 260 * s, y - 300 * s, x + 260 * s, y + 340 * s, (250, 250, 248), r=10, w=8 * s)
    E.re(x - 220 * s, y - 260 * s, x + 220 * s, y + 180 * s, (40, 40, 45) if vacia else (180, 200, 220), w=6 * s)
    if vacia: E.tx(x, y - 40 * s, '¿?', 120 * s, fill=(120, 120, 130))

def tele(E, x, y, s=1., t=0.):
    E.re(x - 420 * s, y - 320 * s, x + 420 * s, y + 320 * s, (60, 60, 70), r=40, w=10 * s)
    E.re(x - 360 * s, y - 260 * s, x + 360 * s, y + 220 * s, (120, 170, 210), w=6 * s)
    tipo(E, x, y + 220 * s, .75 * s, cara='feliz', t=t, **WHEELER)
    E.re(x - 360 * s, y + 140 * s, x + 360 * s, y + 220 * s, (200, 30, 40), w=0); E.tx(x, y + 180 * s, 'ÚLTIMA HORA', 46 * s, fill=BLANCO)
    for d in (-1, 1): E.li([(x + d * 120 * s, y + 320 * s), (x + d * 200 * s, y + 420 * s)], w=10 * s)

def curva(E, t=0., u=1.):
    E.re(0, 0, CW, CH, (245, 245, 240), w=0)
    E.li([(200, 1800), (200, 700)], w=10); E.li([(200, 1800), (1250, 1800)], w=10)
    E.tx(130, 1250, 'CONFIANZA', 50, fill=TINTA) if False else None
    pts = []
    for i in range(61):
        x = i / 60; y = .95 * math.exp(-((x - .12) / .08) ** 2) + .55 * (x > .25) * (1 - math.exp(-(x - .25) * 3)) + .2 * (1 - x) * (x < .25)
        if i / 60 <= u: pts.append((200 + x * 1000, 1800 - y * 950))
    if len(pts) > 1: E.li(pts, w=14, fill=(220, 60, 60))
    E.tx(720, 1900, 'LO QUE SABES →', 60, fill=TINTA); E.tx(200, 640, 'CONFIANZA', 60, fill=TINTA, anchor='lm')
    if u > .4: E.el(320, 900, 40, 40, LIMON, w=6); E.tx(460, 850, '← ÉL', 60, fill=(220, 60, 60))

# --------------- planos ---------------
def s_hook(E, t, u):
    banco(E, t); tipo(E, 700, CH - 470, 1.4, cara='feliz', brazos='dinero', t=t, **WHEELER)
    E.tx(700, 300, '2 BANCOS', 160, fill=AMAR, stroke=12, sf=TINTA)
    if u > .5: E.tx(700, 1250, 'SIN MÁSCARA', 110, fill=BLANCO, stroke=12, sf=TINTA)
def s_sonrie(E, t, u):
    interior(E, t); tipo(E, 600, CH - 470, 1.5, cara='feliz', brazos='arriba', t=t, mira=1, **WHEELER)
    E.tx(700, 650, ':)', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_nombre(E, t, u):
    casa(E, t); tipo(E, 700, CH - 470, 1.6, cara='picaro', brazos='cruzados', t=t, **WHEELER)
    E.re(250, 420, 1150, 580, AMAR, r=24, w=9); E.tx(700, 500, 'McARTHUR WHEELER', 74, fill=TINTA)
def s_plan(E, t, u):
    casa(E, t); tipo(E, 450, CH - 470, 1.3, cara='picaro', t=t, **WHEELER)
    limon(E, 1000, 1200, 2.0 * (.9 + .1 * eio(min(1, u * 3)))); brillo(E, 1000, 1200, 1.6, t)
    E.tx(700, 500, 'EL PLAN:', 140, fill=BLANCO, stroke=12, sf=TINTA)
def s_tinta(E, t, u):
    E.re(0, 0, CW, CH, (230, 220, 190), w=0); E.re(250, 500, 1150, 1600, (250, 245, 230), w=10)
    E.tx(700, 650, 'TINTA INVISIBLE', 80, fill=TINTA); limon(E, 700, 1100, 1.4)
    if u > .4: E.tx(700, 1400, '(con calor aparece)', 50, fill=(160, 120, 60))
def s_piensa(E, t, u):
    casa(E, t); tipo(E, 700, CH - 470, 1.4, cara='picaro', brazos='senala', t=t, **WHEELER)
    base.bocadillo(E, 700, 1100, 'Zumo en la cara = INVISIBLE', s=70, ancho=720)
def s_echa(E, t, u):
    casa(E, t); tipo(E, 700, CH - 470, 1.6, cara='feliz', brazos='arriba', t=t, **WHEELER)
    limon(E, 700, 900, 1.0); gotas(E, 700, 1000, 1.4, t)
def s_foto(E, t, u):
    casa(E, t); polaroid(E, 700, 1150, 1.6)
    if u > .4: E.tx(700, 550, '¡NO SALGO!', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_mal(E, t, u):
    casa(E, t); tipo(E, 700, CH - 470, 1.5, cara='normal', t=t, **WHEELER)
    E.re(560, 900, 840, 1080, (80, 80, 90), r=20, w=7); E.el(700, 990, 50, 50, TINTA, w=0)
    E.tx(700, 550, '¿APUNTÓ MAL?', 120, fill=BLANCO, stroke=12, sf=TINTA)
def s_funciona(E, t, u):
    casa(E, t); tipo(E, 700, CH - 470, 1.6, cara='feliz', brazos='arriba', t=t, **WHEELER); brillo(E, 700, CH - 1100, 2.0, t)
    sello(E, 700, 600, 'FUNCIONA', col=(30, 140, 60), s=130)
def s_banco1(E, t, u):
    banco(E, t); tipo(E, 300 + u * 300, CH - 470, 1.1, cara='picaro', t=t * 2, **WHEELER); limon(E, 1100, 500, .6)
def s_banco2(E, t, u):
    banco(E, t, 2); tipo(E, 700, CH - 470, 1.2, cara='feliz', brazos='dinero', t=t, **WHEELER)
def s_noticias(E, t, u):
    casa(E, t); tele(E, 700, 1200, 1.3, t)
    E.tx(700, 450, 'EN LA TELE', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_policia(E, t, u):
    casa(E, t); E.re(950, CH - 1100, 1250, CH - 650, (110, 80, 60), w=8)
    tipo(E, 1100, CH - 470, 1.2, cara='sospecha', brazos='cruzados', t=t, mira=-1, **POLI)
    tipo(E, 450, CH - 470, 1.2, cara='shock', brazos='arriba', t=t, mira=1, **WHEELER)
    E.tx(700, 500, 'TOC, TOC', 140, fill=BLANCO, stroke=12, sf=TINTA)
def s_video(E, t, u):
    comisaria(E, t); tele(E, 700, 1000, 1.0, t)
    tipo(E, 700, CH - 430, 1.1, cara='shock', t=t, **WHEELER)
def s_zumo(E, t, u):
    comisaria(E, t); tipo(E, 700, CH - 470, 1.5, cara='shock', brazos='arriba', t=t, **WHEELER)
    base.bocadillo(E, 700, 1050, '¡Pero si llevaba el zumo!', s=78, ancho=760)
def s_loco(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.tx(700, 560, 'LO MÁS LOCO…', 120, fill=AMAR, stroke=12, sf=TINTA)
    limon(E, 700, 1300, 1.6); brillo(E, 700, 1300, 1.4, t)
def s_psico(E, t, u):
    E.re(0, 0, CW, CH, (230, 235, 245), w=0); E.re(0, CH - 650, CW, CH, (160, 140, 120), w=0)
    tipo(E, 450, CH - 470, 1.2, cara='sospecha', t=t, **PSI1); tipo(E, 950, CH - 470, 1.2, cara='shock', t=t, **PSI2)
    E.re(450, 700, 950, 1050, (250, 250, 240), w=8); E.tx(700, 780, 'NOTICIA', 50, fill=TINTA); limon(E, 700, 930, .5)
def s_curva(E, t, u):
    curva(E, t, min(1, u * 1.5))
def s_efecto(E, t, u):
    curva(E, t, 1.); E.re(150, 250, 1250, 520, AMAR, r=30, w=10); E.tx(700, 330, 'EFECTO', 80, fill=TINTA); E.tx(700, 440, 'DUNNING-KRUGER', 90, fill=TINTA)
def s_cta(E, t, u):
    E.re(0, 0, CW, CH, (60, 120, 70), w=0)
    for i in range(8): E.el(i * 200, 500 + (i % 3) * 200, 220, 160, (40, 100, 50), w=0)
    E.re(0, CH - 650, CW, CH, (90, 70, 50), w=0)
    tipo(E, 1080, CH - 470, 1.0, cara='sospecha', brazos='cruzados', t=t, mira=-1, ropa=(110, 120, 70), sombrero='gorra')
    E.tx(700, 330, '¿29 AÑOS?', 140, fill=AMAR, stroke=12, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

PLANOS = [
    ('En 1995', s_hook, (1.25, 1.0), (700, 1300), None, 'golpe'),
    ('Y sonriendo', s_sonrie, (1.0, 1.2), (700, 1400), (800, 1300), 'boing'),
    ('Se llamaba', s_nombre, (1.15, 1.0), (700, 1300), None, 'woosh'),
    ('Y tenía', s_plan, (1.0, 1.2), (700, 1300), (800, 1250), 'ding'),
    ('Había oído', s_tinta, (1.0, 1.15), (700, 1100), None, 'papel'),
    ('Así que pensó', s_piensa, (1.15, 1.3), (700, 1500), (700, 1400), 'woosh'),
    ('Y lo comprobó', s_echa, (1.0, 1.25), (700, 1500), (700, 1300), 'boing'),
    ('se hizo una', s_foto, (1.0, 1.3), (700, 1150), (700, 1050), 'caja'),
    ('Seguramente', s_mal, (1.2, 1.0), (700, 1400), None, 'tension'),
    ('Pero él', s_funciona, (1.0, 1.2), (700, 1300), (700, 1200), 'ding'),
    ('Así que entró', s_banco1, (1.0, 1.15), (700, 1500), (800, 1550), 'puerta'),
    ('Luego', s_banco2, (1.2, 1.0), (700, 1500), None, 'caja'),
    ('Esa misma', s_noticias, (1.0, 1.25), (700, 1200), (700, 1150), 'tension'),
    ('y poco después', s_policia, (1.1, 1.25), (700, 1600), (800, 1600), 'sirena'),
    ('Cuando le', s_video, (1.0, 1.2), (700, 1300), (700, 1200), 'woosh'),
    ('Dijo', s_zumo, (1.15, 1.35), (700, 1400), (700, 1300), 'boing'),
    ('Pero lo más', s_loco, (1.2, 1.0), (700, 1250), None, 'golpe'),
    ('dos psicólogos', s_psico, (1.0, 1.15), (700, 1400), None, 'papel'),
    ('y se pusieron', s_curva, (1.0, 1.1), (700, 1250), None, 'tension'),
    ('Hoy se llama', s_efecto, (1.2, 1.0), (700, 1100), None, 'ding'),
    ('Sígueme', s_cta, (1.2, 1.0), (700, 1300), (700, 1350), 'ding'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 11, 384 * 2))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 11) * 216, (i // 11) * 384))
        hoja.save(D + '/prueba_limon.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
