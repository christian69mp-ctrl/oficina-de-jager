# versión BUCLE de emus (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import emus as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'En 1932, Australia le declaró la guerra... a los emús. Sí, a unos pájaros. Unos veinte mil emús estaban arrasando los campos de trigo del oeste del país. Y los granjeros, muchos de ellos exsoldados, pidieron ayuda al ejército. Así que el gobierno mandó a un comandante, dos soldados... y dos ametralladoras. Parecía fácil. Pero en cuanto empezaban a disparar, los emús se separaban en grupitos y salían corriendo en todas direcciones. Montaron una ametralladora en un camión para perseguirlos... pero el terreno estaba lleno de baches y no había forma de apuntar. Encima, una de las ametralladoras se atascó. A la semana, los retiraron. Lo intentaron otra vez... y según el propio ejército, gastaron unas diez balas por cada emú abatido. Sígueme. Pero lo más loco es esto: el comandante dijo que, con soldados tan duros como esos pájaros, podría enfrentarse a cualquier ejército del mundo. Al final, los emús ganaron. Y todo empezó cuando...'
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
