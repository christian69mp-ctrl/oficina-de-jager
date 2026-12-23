# versión BUCLE de zanzibar (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import zanzibar as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'La guerra más corta de la historia duró treinta y ocho minutos. Fue en 1896, en Zanzíbar, una isla frente a la costa de África. El sultán murió de repente... y su primo, Khalid, se encerró en el palacio y se proclamó sultán. Pero había un problema: los británicos querían a otro. Así que le dieron un ultimátum: "Sal del palacio antes de las nueve de la mañana." Khalid no salió. Reunió a casi tres mil hombres... y preparó los cañones. A las nueve en punto, los barcos británicos abrieron fuego. Los cañones del palacio quedaron destrozados en minutos. El único barco de guerra de Zanzíbar... se hundió. Y a los treinta y ocho minutos, la bandera del palacio cayó. Se acabó la guerra. ¿Y Khalid? Se escapó y se refugió en el consulado alemán. En el lado británico, solo hubo un marinero herido. Sígueme. Pero lo más loco es esto: después de la guerra, los británicos le pasaron a Zanzíbar... la factura de los proyectiles que habían disparado. Por eso dicen que...'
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
base.PLANOS = PLANOS; base.TEXTO = TEXTO; base.LOOP = True; base.COLA = .12; base.M2 = True
if __name__ == '__main__': base.render(*sys.argv[1:4])
