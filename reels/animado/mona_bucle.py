# versión BUCLE de mona (generado por bucle.py)
import sys, os; D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
import mona as _M
from historia import *
base = getattr(_M, 'base', _M)
TEXTO = 'En 1911, alguien robó la Mona Lisa... y nadie se dio cuenta en más de un día. El ladrón se llamaba Vincenzo Peruggia, y había trabajado en el propio Louvre. Un lunes, con el museo cerrado, se puso la bata blanca de los empleados, descolgó el cuadro... y salió por la puerta con él envuelto en la bata. Al día siguiente, un pintor fue a copiarla... y en la pared solo había cuatro ganchos. Y empezó el caos. Cerraron el museo una semana. Detuvieron a un poeta. E interrogaron... a Pablo Picasso. Sígueme. Pero lo más loco es esto: antes del robo, la Mona Lisa no era tan famosa. Con el robo salió en periódicos de todo el mundo, y miles de personas hacían cola para ver... el hueco vacío en la pared. Mientras tanto, Peruggia la tenía escondida en su cuarto, dentro de un baúl, en el mismo París. Dos años. Hasta que se la llevó a Italia e intentó venderla en Florencia. El comprador llamó a la policía. Y en Italia, muchos lo trataron como a un héroe. Y todo empezó porque...'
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
