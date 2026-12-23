# versión BUCLE de eiffel (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import eiffel as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'En 1925, un hombre vendió la Torre Eiffel. Y no era suya. Se llamaba Victor Lustig, y leyó en el periódico que mantener la torre costaba una fortuna. Así que se hizo pasar por un alto cargo del gobierno francés. Reunió en secreto a varios chatarreros en un hotel de lujo, y les dijo: "La torre se va a desmontar. Y el hierro se lo vendo a uno de ustedes." Uno de ellos, André Poisson, se moría por quedársela. Pero su mujer sospechaba. Demasiado secreto. Demasiadas prisas. Y Lustig, en vez de huir, le confesó: "Tiene razón... soy un funcionario corrupto. Necesito un dinerito extra." Y Poisson se quedó tranquilo: si le pedía un soborno, tenía que ser de verdad. Así que le pagó la torre... y el soborno. Lustig cogió el dinero y se fue en tren a Viena. Sígueme. Pero lo más loco viene ahora: Poisson nunca lo denunció. Le daba demasiada vergüenza. Así que, poco después, Lustig volvió a París... a vender la Torre Eiffel otra vez. Esta vez el comprador sí fue a la policía, y Lustig se escapó por los pelos. Años después acabó en Alcatraz... pero por fabricar billetes falsos. Y todo empezó porque...'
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
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.LOOP = True; base.COLA = .12
if __name__ == '__main__': base.render(*sys.argv[1:4])
