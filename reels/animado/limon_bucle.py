# versión BUCLE de limon (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import limon as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'En 1995, un hombre atracó dos bancos a plena luz del día... sin máscara. Y sonriendo a las cámaras. Se llamaba McArthur Wheeler. Y tenía un plan infalible: zumo de limón. Había oído que con zumo de limón se puede escribir con tinta invisible. Así que pensó: si me lo pongo en la cara... las cámaras no me verán. Y lo comprobó: se echó zumo, se hizo una foto con una Polaroid... y en la foto no salía. Seguramente apuntó mal. Pero él lo tuvo claro: funcionaba. Así que entró en el primer banco. Luego, en el segundo. Esa misma noche, su cara salió en las noticias... y poco después, la policía llamó a su puerta. Cuando le enseñaron los vídeos, no se lo podía creer. Dijo: "Pero si llevaba el zumo." Sígueme. Pero lo más loco es esto: dos psicólogos leyeron su historia... y se pusieron a investigar por qué la gente que menos sabe es la que más segura está de sí misma. Hoy se llama el efecto Dunning-Kruger. Y todo empezó cuando...'
def s_sigueme(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0)
    s = back(min(1, u / .25)); E.re(700 - 380 * s, 1150 - 110 * s, 700 + 380 * s, 1150 + 110 * s, ROSA, r=110, w=12)
    if s > .7: E.tx(700, 1150, '+ SÍGUEME', 120, fill=BLANCO, stroke=8, sf=TINTA)
    E.tx(700, 1450, '↓', 160, fill=BLANCO, stroke=10, sf=TINTA)
P = list(_M.PLANOS[:-1])
i = next(n for n, pl in enumerate(P) if pl[0].startswith('Pero lo más'))
P.insert(i, ('Sígueme.', s_sigueme, (1.2, 1.0), (700, 1250), None, 'ding'))
z0, c0 = _M.PLANOS[0][2], _M.PLANOS[0][3]
P.append(('Y todo empezó', P[0][1], (z0[0] * .85, z0[0]), c0, c0, 'tension'))
PLANOS = P
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.LOOP = True; base.COLA = .12; base.M2 = True
if __name__ == '__main__': base.render(*sys.argv[1:4])
