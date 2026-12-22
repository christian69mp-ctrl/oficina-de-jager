# C2: «¿Por qué no te puedes hacer cosquillas a ti mismo?» (reutiliza el render de bostezo.py)
import sys, os, math
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import bostezo as B
from motor_anim import *

FRASES = ["¿Por qué no te puedes hacer cosquillas a ti mismo?",
          "Tu cerebro sabe lo que vas a hacer antes de que lo hagas.",
          "Por eso, cuando tu mano se acerca, ya ha predicho lo que vas a sentir.",
          "Y si no hay sorpresa, no hay cosquillas.",
          "Pero unos científicos le hicieron una trampa con un robot.",
          "Tú movías el mando, y el robot te tocaba con un pequeño retraso.",
          "Y entonces sí: el cerebro se despistaba y sentías más cosquillas.",
          "Las cosquillas son, literalmente, una sorpresa.",
          "Sígueme, que mañana te cuento por qué sientes que te caes justo cuando te estás durmiendo."]

def mano(L, x, y, s=1., ang=0., col=PIEL):
    """mano con dedo índice apuntando en dirección ang (radianes)"""
    c, sn = math.cos(ang), math.sin(ang)
    def P(dx, dy): return (x + (dx * c - dy * sn) * s, y + (dx * sn + dy * c) * s)
    L.poli([P(-70, -45), P(30, -45), P(40, 45), P(-70, 45)], col, w=7)
    L.poli([P(25, -40), P(125, -40), P(125, -10), P(25, -10)], col, w=7)  # índice
    L.elipse(*P(125, -25), 16 * s, 16 * s, col, w=7)
    for k in range(3): L.elipse(*P(35, -2 + k * 22), 18 * s, 12 * s, col, w=6)
    L.poli([P(-75, -45), P(-140, -45), P(-140, 45), P(-75, 45)], (90, 160, 255), w=7)  # manga

def risa(L, cx, cy, r, k=1.):
    L.elipse(cx, cy, r, r * 1.02, PIEL); L.poli([(cx - r * .95, cy - r * .25), (cx - r * .7, cy - r * .95), (cx, cy - r * 1.12), (cx + r * .7, cy - r * .95), (cx + r * .95, cy - r * .25), (cx + r * .5, cy - r * .6), (cx - r * .2, cy - r * .55)], (110, 70, 40))
    for s in (-1, 1):
        L.arco(cx + s * r * .38, cy - r * .12, r * .13, 200, 340, w=max(5, r * .05))
        L.elipse(cx + s * r * .58, cy + r * .2, r * .13, r * .08, (255, 140, 140), w=0)
    h = r * (.25 + .12 * k)
    L.d.chord([L.S(cx - r * .38), L.S(cy + r * .2 - h * .2), L.S(cx + r * .38), L.S(cy + r * .2 + h * 1.6)], 0, 180, fill=(120, 30, 50), outline=TINTA, width=int(L.S(7)))
    L.elipse(cx, cy + r * .2 + h * .55, r * .17, h * .22, ROSA, w=0)

def robot(L, cx, cy, s=1., t=0.):
    L.rect(cx - 120 * s, cy - 40 * s, cx + 120 * s, cy + 160 * s, GRIS, r=30)
    L.rect(cx - 95 * s, cy - 210 * s, cx + 95 * s, cy - 50 * s, (220, 225, 240), r=36)
    for d in (-1, 1): L.elipse(cx + d * 42 * s, cy - 135 * s, 22 * s, 22 * s, AZUL if int(t * 3) % 4 else TINTA, w=6)
    L.linea([(cx, cy - 210 * s), (cx, cy - 265 * s)], w=7); L.elipse(cx, cy - 275 * s, 15 * s, 15 * s, ROSA, w=6)
    L.rect(cx - 45 * s, cy - 85 * s, cx + 45 * s, cy - 70 * s, TINTA, r=6, w=0)

def pluma(L, x, y, s=1., a=0.):
    tip = (x, y); end = (x + 170 * s * math.cos(a - 1.0), y - 170 * s * math.sin(1.0 + a))
    mx, my = (x + end[0]) / 2, (y + end[1]) / 2; nx, ny = -(end[1] - y) * .22, (end[0] - x) * .22
    L.poli([tip, (mx + nx, my + ny), end, (mx - nx, my - ny)], BLANCO, w=6); L.linea([tip, end], w=5)

def reloj(L, cx, cy, r, t):
    L.elipse(cx, cy, r, r, BLANCO, w=8); a = t * 4
    L.linea([(cx, cy), (cx + math.cos(a) * r * .75, cy + math.sin(a) * r * .75)], w=8); L.linea([(cx, cy), (cx, cy - r * .5)], w=8)

def escena(k, L, u, t, T):
    ap = .6 + .4 * back(t / .3)
    if k == 0:  # se intenta hacer cosquillas: cara aburrida
        cara(L, 540, 780, 220 * ap, bost=0, pelo=(110, 70, 40), ojos='normal')
        mano(L, 230 + 40 * math.sin(t * 14), 1040, 1.1, ang=-.6)
        L.texto(860, 560, '?', 150, fill=LILA, stroke=9, sf=TINTA)
        L.texto(W / 2, 330, '¿POR QUÉ?', 130, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 1:  # cerebro adelanta
        cerebro(L, 540, 720, 210 * ap, brillo=t * 2)
        reloj(L, 860, 1040, 70, t); L.texto(540, 1080, 'ANTES', 100, fill=BLANCO, stroke=9, sf=TINTA)
    elif k == 2:  # mano se acerca, bocadillo del cerebro con la predicción
        x = 120 + 260 * eio(u / .8)
        cara(L, 760, 860, 170, bost=0, pelo=(110, 70, 40), mira=-1)
        mano(L, x, 940, 1.0, ang=0)
        L.elipse(560, 480, 230, 140, BLANCO); L.elipse(700, 650, 25, 25, BLANCO); L.elipse(730, 710, 14, 14, BLANCO)
        cerebro(L, 460, 480, 70, brillo=0); flecha(L, 560, 480, 680, 480, col=NARANJA, w=8)
        L.texto(560, 400, 'LO SÉ', 52, fill=TINTA)
    elif k == 3:  # sin sorpresa = sin cosquillas
        cara(L, 540, 760, 200 * ap, bost=0, pelo=(110, 70, 40), ojos='cerrados' if (t * 2) % 3 < .4 else 'normal')
        L.texto(540, 1080, 'SORPRESA = 0', 96, fill=ROSA, stroke=9, sf=TINTA)
    elif k == 4:  # el robot
        robot(L, 540, 860, 1.4 * ap, t)
        L.texto(W / 2, 330, 'PERO…', 130, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 5:  # mando → robot → pluma con retraso
        L.rect(90, 900, 330, 1010, TINTA, r=50, w=0); L.elipse(160, 955, 26, 26, ROSA, w=0); L.linea([(270, 955), (270 + 20 * math.sin(t * 8), 900)], w=12, fill=AMAR)
        robot(L, 560, 820, .9, t)
        pluma(L, 820, 1000, 1.0, a=math.sin(t * 9 - 1.5) * .4)
        reloj(L, 560, 1130, 55, t)
        flecha(L, 340, 950, 440, 870, col=NARANJA, w=8)
    elif k == 6:  # ahora sí: risa
        risa(L, 540, 760, 220 * ap * (1 + .03 * math.sin(t * 20)), k=1)
        pluma(L, 800, 960, 1.1, a=math.sin(t * 10) * .5)
        L.texto(W / 2, 330, '¡JAJAJA!', 130, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 7:  # sorpresa
        s = ap; L.rect(340, 720, 740, 1080, ROSA, r=20); L.rect(310, 640 - 60 * eio(u / .4), 770, 730 - 60 * eio(u / .4), (255, 160, 180), r=20)
        L.rect(510, 640 - 60 * eio(u / .4), 570, 1080, AMAR, r=0, w=5)
        if u > .35: L.texto(540, 520 - 40 * eio((u - .35) / .3), '!', 220, fill=AMAR, stroke=12, sf=TINTA)
        L.texto(W / 2, 1180, 'SORPRESA', 110, fill=BLANCO, stroke=10, sf=TINTA)
    elif k == 8:  # CTA: la caída al dormir
        L.rect(170, 900, 910, 1010, (150, 110, 220), r=20); L.rect(170, 860, 330, 930, BLANCO, r=30)
        yy = 780 + 60 * abs(math.sin(t * 2.2))
        cara(L, 330, yy, 110, ojos='cerrados', pelo=(110, 70, 40)); zzz(L, 450, 720, t)
        L.texto(W / 2, 330, 'MAÑANA:', 90, fill=BLANCO, stroke=9, sf=TINTA)
        L.texto(W / 2, 440, 'LA CAÍDA AL DORMIR', 84, fill=AMAR, stroke=9, sf=TINTA)
        if u > .25:
            s = back((u - .25) / .12); L.rect(W / 2 - 260 * s, 1160 - 70 * s, W / 2 + 260 * s, 1160 + 70 * s, ROSA, r=70)
            if s > .7: L.texto(W / 2, 1160, '+ SÍGUEME', 80, fill=BLANCO, stroke=7, sf=TINTA)

B.FRASES = FRASES; B.escena = escena
if __name__ == '__main__':
    if sys.argv[1] == 'prueba':
        from PIL import Image
        ims = []
        for k in range(9):
            for u in (.05, .6):
                L = Lienzo(FONDOS[k % 6]); escena(k, L, u, u * 3, 3); ims.append(L.fin().resize((270, 480)))
        hoja = Image.new('RGB', (270 * 9, 960))
        for i, im in enumerate(ims): hoja.paste(im, ((i // 2) * 270, (i % 2) * 480))
        hoja.save(D + '/prueba_c2.jpg', quality=85)
    else: B.render(sys.argv[1], sys.argv[2])
