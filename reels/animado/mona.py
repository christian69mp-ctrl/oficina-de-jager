# C2: «Robaron la Mona Lisa… y nadie se dio cuenta» (historia real con giro, estilo referencia viral)
import sys, os, math, random
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as base
from historia import *
from PIL import Image

TEXTO = """En 1911, alguien robó la Mona Lisa... y nadie se dio cuenta en más de un día. El ladrón se llamaba Vincenzo Peruggia, y había trabajado en el propio Louvre. Un lunes, con el museo cerrado, se puso la bata blanca de los empleados, descolgó el cuadro... y salió por la puerta con él envuelto en la bata. Al día siguiente, un pintor fue a copiarla... y en la pared solo había cuatro ganchos. Y empezó el caos. Cerraron el museo una semana. Detuvieron a un poeta. E interrogaron... a Pablo Picasso. Pero lo más loco es esto: antes del robo, la Mona Lisa no era tan famosa. Con el robo salió en periódicos de todo el mundo, y miles de personas hacían cola para ver... el hueco vacío en la pared. Mientras tanto, Peruggia la tenía escondida en su cuarto, dentro de un baúl, en el mismo París. Dos años. Hasta que se la llevó a Italia e intentó venderla en Florencia. El comprador llamó a la policía. Y en Italia, muchos lo trataron como a un héroe. Sígueme, que mañana te cuento la historia del hombre que sobrevivió a las dos bombas atómicas."""

LADRON = dict(ropa=(245, 245, 240), sombrero='gorra', bigote=True)
PINTOR = dict(ropa=(70, 110, 160), pelo=(90, 60, 40), gafas=True)
PICASSO = dict(ropa=(30, 50, 120), pelo=(40, 40, 40))
POLI = dict(ropa=(40, 60, 130), sombrero='policia')
GENTE = [dict(ropa=(170, 80, 80)), dict(ropa=(80, 140, 90), sombrero='copa'), dict(ropa=(200, 160, 60), pelo=(150, 80, 40)), dict(ropa=(90, 90, 160), sombrero='gorra'), dict(ropa=(160, 100, 160), pelo=(60, 40, 30))]

def mona(E, x, y, s=1.):
    """La Gioconda estilizada: marco dorado, fondo verdoso, pelo oscuro, cara, manos cruzadas."""
    E.re(x - 230 * s, y - 320 * s, x + 230 * s, y + 320 * s, (205, 165, 60), r=8, w=10 * s)
    E.re(x - 190 * s, y - 280 * s, x + 190 * s, y + 280 * s, (120, 135, 95), w=6 * s)
    E.po([(x - 190 * s, y - 40 * s), (x - 80 * s, y - 120 * s), (x + 60 * s, y - 70 * s), (x + 190 * s, y - 150 * s), (x + 190 * s, y + 20 * s), (x - 190 * s, y + 20 * s)], (150, 160, 120), w=0)
    E.el(x, y - 70 * s, 105 * s, 140 * s, (50, 35, 25), w=0)
    E.po([(x - 170 * s, y + 280 * s), (x - 120 * s, y + 60 * s), (x + 120 * s, y + 60 * s), (x + 170 * s, y + 280 * s)], (60, 45, 30), w=5 * s)
    E.el(x, y - 90 * s, 70 * s, 92 * s, (225, 185, 130), w=5 * s)
    E.el(x - 25 * s, y - 100 * s, 9 * s, 6 * s, TINTA, w=0); E.el(x + 25 * s, y - 100 * s, 9 * s, 6 * s, TINTA, w=0)
    E.d.arc([x - 28 * s, y - 70 * s, x + 28 * s, y - 40 * s], 20, 160, fill=TINTA, width=int(5 * s))
    E.el(x - 20 * s, y + 200 * s, 55 * s, 28 * s, (225, 185, 130), w=4 * s); E.el(x + 30 * s, y + 215 * s, 55 * s, 28 * s, (225, 185, 130), w=4 * s)

def museo(E, t=0., pared=(150, 60, 55)):
    E.re(0, 0, CW, CH, pared, w=0)
    for i in range(8): E.re(i * 190 + 60, 0, i * 190 + 80, CH - 650, (pared[0] + 15, pared[1] + 10, pared[2] + 10), w=0)
    E.re(0, CH - 650, CW, CH, (160, 120, 80), w=0)
    for k in range(8): E.li([(k * 200, CH - 650), (k * 200 - 300, CH)], w=5, fill=(130, 95, 60))
    E.re(0, CH - 680, CW, CH - 650, (110, 70, 50), w=0)

def cuadros_lado(E):
    for x, y, c in ((170, 820, (90, 120, 160)), (1230, 860, (160, 120, 80))):
        E.re(x - 120, y - 160, x + 120, y + 160, (205, 165, 60), w=9); E.re(x - 90, y - 130, x + 90, y + 130, c, w=5)

def ganchos(E, x, y, s=1.):
    for dx, dy in ((-200, -290), (200, -290), (-200, 290), (200, 290)):
        E.el(x + dx * s, y + dy * s, 16 * s, 16 * s, (90, 90, 95), w=5 * s)
    E.re(x - 230 * s, y - 320 * s, x + 230 * s, y + 320 * s, (165, 75, 68), w=0)
    for dx, dy in ((-200, -290), (200, -290), (-200, 290), (200, 290)):
        E.el(x + dx * s, y + dy * s, 18 * s, 18 * s, (90, 90, 95), w=6 * s)

def italia(E, t=0.):
    E.re(0, 0, CW, CH, (255, 215, 160), w=0)
    for i in range(6):
        x0 = i * 250 - 50; hh = 450 + (i * 83) % 250
        E.re(x0, CH - 600 - hh, x0 + 230, CH - 560, [(235, 170, 110), (225, 190, 140), (240, 200, 150)][i % 3], w=7)
        E.po([(x0 - 10, CH - 600 - hh), (x0 + 115, CH - 680 - hh), (x0 + 240, CH - 600 - hh)], (190, 90, 60), w=7)
        for r in range(int(hh / 150)): E.re(x0 + 80, CH - 540 - hh + 60 + r * 150, x0 + 150, CH - 540 - hh + 140 + r * 150, (120, 90, 70), w=5)
    E.el(700, CH - 1450, 160, 150, (220, 130, 80), w=8); E.re(560, CH - 1450, 840, CH - 600, (240, 200, 150), w=8)
    E.re(0, CH - 560, CW, CH, (190, 170, 140), w=0)

def bandera(E, x, y, s=1., t=0.):
    E.li([(x, y), (x, y + 500 * s)], w=10 * s, fill=(90, 70, 50))
    for k, c in enumerate(((0, 146, 70), (255, 255, 255), (206, 43, 55))):
        o = math.sin(t * 5 + k) * 10 * s
        E.re(x + k * 90 * s, y + o, x + (k + 1) * 90 * s, y + 200 * s + o, c, w=5 * s)

def confeti(E, t):
    rnd = random.Random(7)
    for i in range(60):
        x = rnd.randint(0, CW); y = (rnd.randint(0, CH) + t * 400 * (.5 + rnd.random())) % CH
        E.re(x, y, x + 22, y + 34, rnd.choice([AMAR, ROSA, AZUL, VERDE, (255, 255, 255)]), w=0)

def setas(E, t):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0); E.re(0, CH - 600, CW, CH, (90, 80, 70), w=0)
    for x, s in ((400, .8), (1000, 1.0)):
        g = 1 + .03 * math.sin(t * 4 + x)
        E.re(x - 70 * s, CH - 1250 * s, x + 70 * s, CH - 600, (230, 200, 150), w=8)
        E.el(x, CH - 1300 * s, 330 * s * g, 210 * s * g, (250, 210, 140), w=8)
        E.el(x, CH - 1300 * s, 200 * s, 110 * s, (255, 235, 180), w=0)

# --------------- planos ---------------
def s_hook(E, t, u):
    museo(E, t); cuadros_lado(E)
    if u < .62: mona(E, 700, 900, 1.1)
    else: ganchos(E, 700, 900, 1.1); sello(E, 700, 900, 'ROBADA', s=150)
    E.tx(700, 330, '1911', 150, fill=AMAR, stroke=12, sf=TINTA)
def s_nadie(E, t, u):
    museo(E, t); ganchos(E, 700, 900, 1.0); cuadros_lado(E)
    E.tx(700, 330, '+24 HORAS', 140, fill=BLANCO, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 450, 1.0, cara='normal', t=t, **GENTE[1])
def s_nombre(E, t, u):
    museo(E, t); tipo(E, 700, CH - 470, 1.6, cara='picaro', brazos='cruzados', t=t, **LADRON)
    E.re(260, 420, 1140, 600, AMAR, r=24, w=9); E.tx(700, 510, 'VINCENZO PERUGGIA', 74, fill=TINTA)
def s_trabajo(E, t, u):
    museo(E, t); mona(E, 700, 820, .8)
    E.re(380, 330, 1020, 470, (40, 40, 50), r=14, w=8); E.tx(700, 400, 'LOUVRE', 100, fill=BLANCO)
    tipo(E, 450, CH - 470, 1.1, cara='feliz', brazos='senala', t=t, **LADRON)
def s_bata(E, t, u):
    museo(E, t, pared=(70, 50, 60)); tipo(E, 700, CH - 470, 1.6, cara='picaro', brazos='cruzados', t=t, **LADRON)
    E.tx(700, 480, 'BATA BLANCA', 120, fill=BLANCO, stroke=12, sf=TINTA)
def s_lunes(E, t, u):
    museo(E, t, pared=(70, 50, 60)); mona(E, 700, 850, .9)
    E.re(300, 320, 1100, 470, (200, 40, 50), r=14, w=8); E.tx(700, 395, 'LUNES · CERRADO', 76, fill=BLANCO)
    tipo(E, 1100, CH - 470, 1.1, cara='picaro', brazos='abajo', t=t, mira=-1, **LADRON)
def s_descuelga(E, t, u):
    museo(E, t, pared=(70, 50, 60)); ganchos(E, 700, 700, .7)
    tipo(E, 700, CH - 470, 1.3, cara='picaro', brazos='arriba', t=t, **LADRON)
    mona(E, 700, CH - 1200 + 40 * math.sin(t * 6), .6)
def s_sale(E, t, u):
    E.re(0, 0, CW, CH, (150, 200, 255), w=0); E.re(0, CH - 560, CW, CH, (170, 170, 160), w=0)
    E.re(100, 400, 800, CH - 560, (210, 200, 180), w=9); E.re(300, 1100, 600, CH - 560, (90, 60, 40), r=150, w=9)
    x = 600 + u * 600
    tipo(E, x, CH - 500, 1.1, cara='picaro', brazos='cruzados', t=t * 2, **LADRON)
    E.re(x - 120, CH - 1000, x + 120, CH - 800, (245, 245, 240), r=20, w=7)
    E.tx(1050, 500, '¿Y EL CUADRO?', 80, fill=BLANCO, stroke=9, sf=TINTA)
def s_pintor(E, t, u):
    museo(E, t); ganchos(E, 700, 800, .9); cuadros_lado(E)
    tipo(E, 1000, CH - 470, 1.2, cara='shock' if u > .45 else 'normal', brazos='senala', t=t, mira=-1, **PINTOR)
    E.re(170, CH - 1200, 520, CH - 700, (245, 240, 225), w=8); E.li([(250, CH - 700), (200, CH - 450)], w=10); E.li([(440, CH - 700), (490, CH - 450)], w=10)
def s_ganchos(E, t, u):
    museo(E, t); ganchos(E, 700, 1000, 1.4)
    E.tx(700, 280, 'SOLO 4 GANCHOS', 110, fill=AMAR, stroke=12, sf=TINTA)
def s_caos(E, t, u):
    base.comisaria(E, t) if False else None
    museo(E, t); ganchos(E, 700, 700, .7)
    for i, g in enumerate(GENTE[:3]): tipo(E, 300 + i * 400, CH - 470, 1.0, cara='shock', brazos='arriba', t=t * 3 + i, **g)
    tipo(E, 700, CH - 250, 1.2, cara='sospecha', brazos='senala', t=t, **POLI)
def s_cierran(E, t, u):
    museo(E, t, pared=(60, 50, 60)); E.re(250, 700, 1150, 1100, (200, 40, 50), r=20, w=10)
    E.tx(700, 840, 'CERRADO', 150, fill=BLANCO); E.tx(700, 990, '1 SEMANA', 90, fill=AMAR)
def s_poeta(E, t, u):
    comisaria(E, t)
    tipo(E, 450, CH - 560, 1.2, cara='triste', brazos='abajo', t=t, bigote=True, ropa=(110, 90, 70))
    tipo(E, 1000, CH - 560, 1.2, cara='sospecha', brazos='cruzados', t=t, mira=-1, **POLI)
    E.re(250, 720, 650, 860, AMAR, r=20, w=8); E.tx(450, 790, 'POETA', 80, fill=TINTA)
    for k in range(5): E.li([(150 + k * 120, CH - 1500), (150 + k * 120, CH - 600)], w=14, fill=(70, 70, 80))
def s_picasso(E, t, u):
    comisaria(E, t)
    tipo(E, 700, CH - 520, 1.6, cara='shock', brazos='arriba', t=t, **PICASSO)
    for k in range(4): E.li([(700 - 150 * 1.6 * .5, CH - 520 - 120 - k * 60), (700 + 150 * 1.6 * .5, CH - 520 - 120 - k * 60)], w=14, fill=BLANCO)
    E.re(290, 720, 1110, 880, AMAR, r=24, w=9); E.tx(700, 800, 'PABLO PICASSO', 90, fill=TINTA)
def s_loco(E, t, u):
    museo(E, t); mona(E, 700, 950, 1.0)
    E.tx(700, 330, 'LO MÁS LOCO…', 130, fill=AMAR, stroke=12, sf=TINTA)
def s_famosa(E, t, u):
    museo(E, t); mona(E, 700, 950, .55); cuadros_lado(E)
    E.tx(700, 330, '¿FAMOSA? NO TANTO', 100, fill=BLANCO, stroke=12, sf=TINTA)
    tipo(E, 700, CH - 470, 1.0, cara='normal', t=t, mira=1, **GENTE[3])
def s_periodicos(E, t, u):
    E.re(0, 0, CW, CH, (90, 70, 60), w=0)
    titulos = ['¡ROBADA!', 'STOLEN!', '¡GESTOHLEN!', '¡RUBATA!']
    for i, tt in enumerate(titulos):
        if u < i * .2: continue
        x = 400 + (i % 2) * 600; y = 700 + (i // 2) * 900; a = -8 + i * 5
        im = Image.new('RGBA', (560, 700), (245, 240, 225, 255)); dd = ImageDraw.Draw(im)
        dd.rectangle([0, 0, 559, 699], outline=TINTA, width=8); dd.text((280, 90), tt, font=F(80), fill=(180, 40, 40), anchor='mm')
        dd.rectangle([150, 180, 410, 520], fill=(120, 135, 95), outline=TINTA, width=6); dd.ellipse([230, 230, 330, 360], fill=(225, 185, 130), outline=TINTA, width=5)
        for k in range(3): dd.line([(60, 580 + k * 40), (500, 580 + k * 40)], fill=(150, 150, 150), width=6)
        im = im.rotate(a, expand=True, resample=Image.BICUBIC); E.im.paste(im, (int(x - im.width / 2), int(y - im.height / 2)), im)
def s_cola(E, t, u):
    museo(E, t); ganchos(E, 700, 750, .8)
    for i in range(7):
        g = GENTE[i % len(GENTE)]; tipo(E, 1300 - i * 190, CH - 470 + (i % 2) * 40, .85, cara='feliz' if i % 2 else 'normal', t=t + i, mira=-1, **g)
    E.tx(700, 300, 'COLA PARA VER… NADA', 90, fill=AMAR, stroke=12, sf=TINTA)
def s_hueco(E, t, u):
    museo(E, t); ganchos(E, 700, 1000, 1.3); E.tx(700, 1000, '?', 300, fill=BLANCO, stroke=14, sf=TINTA)
def s_cuarto(E, t, u):
    base.oficina_casa(E, t) if False else oficina_casa(E, t)
    E.re(250, CH - 1000, 1150, CH - 650, (140, 90, 50), r=20, w=10); E.re(250, CH - 1080, 1150, CH - 960, (120, 75, 40), r=20, w=10)
    for x in (400, 1000): E.re(x - 40, CH - 1000, x + 40, CH - 650, (100, 70, 40), w=6)
    if u > .3:
        o = min(1, (u - .3) / .2)
        E.re(250, CH - 1080 - 260 * o, 1150, CH - 960 - 260 * o, (120, 75, 40), r=20, w=10)
        mona(E, 700, CH - 1250 - 150 * o, .55)
    tipo(E, 1200, CH - 470, .9, cara='picaro', brazos='cruzados', t=t, mira=-1, **LADRON)
def s_dosanos(E, t, u):
    oficina_casa(E, t)
    for k in range(24):
        if k / 24 > u * 1.2: break
        x = 250 + (k % 6) * 180; y = 1050 + (k // 6) * 230
        E.re(x - 70, y - 90, x + 70, y + 90, BLANCO, r=10, w=6); E.tx(x, y, str(k + 1), 60, fill=TINTA)
    E.tx(700, 330, '2 AÑOS', 160, fill=AMAR, stroke=12, sf=TINTA)
def s_italia(E, t, u):
    base.tren(E, t); bandera(E, 1000, 300, 1.0, t)
    E.tx(500, 500, 'FLORENCIA →', 110, fill=BLANCO, stroke=12, sf=TINTA)
    tipo(E, 520, CH - 900, .55, cara='feliz', t=t, **LADRON)
def s_comprador(E, t, u):
    italia(E, t); mona(E, 700, 900, .5)
    tipo(E, 400, CH - 470, 1.1, cara='feliz', brazos='senala', t=t, **LADRON)
    tipo(E, 1000, CH - 470, 1.1, cara='sospecha' if u < .5 else 'picaro', brazos='cruzados', t=t, mira=-1, ropa=(60, 60, 70), sombrero='copa', gafas=True)
    if u > .5: sello(E, 700, 1300, 'POLICÍA', col=(40, 60, 130), s=120)
def s_heroe(E, t, u):
    italia(E, t); confeti(E, t); bandera(E, 150, 350, 1.2, t); bandera(E, 1000, 350, 1.2, t + 1)
    tipo(E, 700, CH - 470, 1.5, cara='feliz', brazos='arriba', t=t, **LADRON)
    E.tx(700, 1000, '¿UN HÉROE?', 140, fill=AMAR, stroke=12, sf=TINTA)
def s_cta(E, t, u):
    setas(E, t); tipo(E, 700, CH - 470, 1.3, cara='shock', brazos='arriba', t=t, ropa=(70, 80, 90), gafas=True)
    E.tx(700, 330, '¿SOBREVIVIÓ A LAS DOS?', 84, fill=AMAR, stroke=10, sf=TINTA)
    if u > .3:
        s = back((u - .3) / .1); E.re(700 - 320 * s, 1580 - 90 * s, 700 + 320 * s, 1580 + 90 * s, ROSA, r=90, w=10)
        if s > .7: E.tx(700, 1580, '+ SÍGUEME', 100, fill=BLANCO, stroke=8, sf=TINTA)

PLANOS = [
    ('En 1911', s_hook, (1.2, 1.0), (700, 1150), (700, 1100), 'golpe'),
    ('y nadie se dio', s_nadie, (1.0, 1.25), (700, 1200), (700, 1000), 'tictac'),
    ('El ladrón', s_nombre, (1.15, 1.0), (700, 1300), None, 'tension'),
    ('y había trabajado', s_trabajo, (1.0, 1.2), (700, 1200), (550, 1300), 'woosh'),
    ('Un lunes', s_lunes, (1.2, 1.0), (800, 1250), None, 'puerta'),
    ('se puso la bata', s_bata, (1.0, 1.3), (700, 1500), (700, 1700), 'woosh'),
    ('descolgó', s_descuelga, (1.1, 1.3), (700, 1500), (700, 1400), 'golpe'),
    ('y salió', s_sale, (1.0, 1.1), (900, 1500), (1100, 1500), 'woosh'),
    ('Al día siguiente', s_pintor, (1.0, 1.2), (700, 1300), (800, 1200), 'woosh'),
    ('y en la pared', s_ganchos, (1.3, 1.0), (700, 1000), (700, 1050), 'boing'),
    ('Y empezó', s_caos, (1.0, 1.15), (700, 1500), None, 'sirena'),
    ('Cerraron', s_cierran, (1.25, 1.0), (700, 950), None, 'golpe'),
    ('Detuvieron', s_poeta, (1.0, 1.2), (700, 1500), (550, 1500), 'puerta'),
    ('E interrogaron', s_picasso, (1.0, 1.3), (700, 1300), (700, 1100), 'tension'),
    ('Pero lo más loco', s_loco, (1.2, 1.0), (700, 1000), None, 'golpe'),
    ('antes del robo', s_famosa, (1.0, 1.2), (700, 1300), (700, 1150), 'woosh'),
    ('Con el robo', s_periodicos, (1.0, 1.15), (700, 1150), None, 'papel'),
    ('y miles de personas', s_cola, (1.0, 1.15), (900, 1500), (600, 1400), 'woosh'),
    ('el hueco', s_hueco, (1.0, 1.35), (700, 1050), None, 'boing'),
    ('Mientras tanto', s_cuarto, (1.0, 1.2), (700, 1700), (700, 1500), 'tension'),
    ('Dos años', s_dosanos, (1.15, 1.0), (700, 1000), None, 'tictac'),
    ('Hasta que', s_italia, (1.0, 1.15), (700, 1500), (900, 1500), 'tren'),
    ('El comprador', s_comprador, (1.0, 1.2), (700, 1300), (800, 1300), 'sirena'),
    ('Y en Italia', s_heroe, (1.15, 1.0), (700, 1300), None, 'caja'),
    ('Sígueme', s_cta, (1.2, 1.0), (700, 1300), (700, 1350), 'ding'),
]
base.PLANOS = PLANOS; base.TEXTO = TEXTO

if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        ims = []
        for k, (fr, fn, z, c0, c1, _) in enumerate(PLANOS):
            E = Esc(); fn(E, 1.0, .7); ims.append(base.camara(E, (z[0] + z[1]) / 2, c1 or c0).resize((216, 384)))
        hoja = Image.new('RGB', (216 * 9, 384 * 3))
        for i, im in enumerate(ims): hoja.paste(im, ((i % 9) * 216, (i // 9) * 384))
        hoja.save(D + '/prueba_mona.jpg', quality=85)
    else: base.render(*sys.argv[1:4])
