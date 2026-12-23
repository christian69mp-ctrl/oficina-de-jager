# versión BUCLE de bombas (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import bombas as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'Este hombre sobrevivió a una bomba atómica... y tres días después, a otra. Se llamaba Tsutomu Yamaguchi, y era ingeniero. En agosto de 1945 estaba de viaje de trabajo en Hiroshima. Iba hacia la oficina cuando vio un avión... y luego, un destello enorme. Estaba a unos tres kilómetros. Se quemó la cara y los brazos, se le rompieron los tímpanos... pero sobrevivió. Pasó la noche en un refugio, y al día siguiente cogió un tren de vuelta a casa. Su casa estaba en... Nagasaki. Dos días después, vendado, volvió al trabajo. Y le estaba contando a su jefe lo de Hiroshima. Su jefe le dijo que estaba loco, que una sola bomba no podía destruir una ciudad entera... y justo en ese momento, otro destello. Sígueme. Pero lo más increíble es esto: volvió a sobrevivir. Y no solo eso... vivió hasta los noventa y tres años. Por eso dicen que...'
def s_sigueme(E, t, u):
    E.re(0, 0, CW, CH, (60, 50, 70), w=0)
    s = back(min(1, u / .25)); E.re(700 - 380 * s, 1150 - 110 * s, 700 + 380 * s, 1150 + 110 * s, ROSA, r=110, w=12)
    if s > .7: E.tx(700, 1150, '+ SÍGUEME', 120, fill=BLANCO, stroke=8, sf=TINTA)
    E.tx(700, 1450, '↓', 160, fill=BLANCO, stroke=10, sf=TINTA)
P = list(_M.PLANOS[:-1])
i = next(n for n, pl in enumerate(P) if pl[0].startswith('Pero lo más'))
P.insert(i, ('Sígueme.', s_sigueme, (1.2, 1.0), (700, 1250), None, 'ding'))
z0, c0 = _M.PLANOS[0][2], _M.PLANOS[0][3]
P.append(('Por eso dicen', P[0][1], (z0[0] * .85, z0[0]), c0, c0, 'tension'))
PLANOS = P
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.LOOP = True; base.COLA = .12
if __name__ == '__main__': base.render(*sys.argv[1:4])
