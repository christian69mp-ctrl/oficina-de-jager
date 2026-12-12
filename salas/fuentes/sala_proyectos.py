# Sala de Proyectos del ático (calidad «render"). Uso como sala_youtube.py.
# Se respetan la pizarra de encargos (-16.1, 1.6, -7.97) y la pantalla de La Ruleta (-8.3, 1.62, -7.96), que siguen vivas en la oficina.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

M['hormigon'] = pbr('hormigon', 'concrete_floor_02', 0.35, rough=0.4, coat=0.3, tinte=((0.42, 0.43, 0.45), 0.7))
M['cristal_osc'] = pbr('cristal_osc', color=(0.02, 0.025, 0.03), rough=0.08, metal=0.3, coat=1.0)
M['led_cian'] = pbr('led_cian', color=(0.3, 0.9, 1), emis=(0.36, 0.9, 1), emis_fuerza=10)
M['led_verde'] = pbr('led_verde', color=(0.3, 1, 0.5), emis=(0.3, 1, 0.5), emis_fuerza=8)

X0, X1, Z0, Z1 = -18.0, -6.0, -8.0, 8.0
sala = vacio('sala_proyectos', 0, 0, 0)
caja('suelo', X1 - X0, 0.02, Z1 - Z0, M['hormigon'], (X0 + X1) / 2, -0.01, 0, sala, uvesc=0.3)
caja('pared_fondo', X1 - X0, 3.2, 0.12, M['yeso'], (X0 + X1) / 2, 1.6, -8.16, sala, uvesc=0.5)
caja('rodapie', X1 - X0, 0.08, 0.03, M['negro_mate'], (X0 + X1) / 2, 0.04, -8.09, sala)
caja('led_fondo', X1 - X0, 0.025, 0.03, M['led_calido'], (X0 + X1) / 2, 3.12, -8.08, sala)
techo_rebote(sala, X0, X1, Z0, Z1)
# marcos finos alrededor de la pizarra y de la pantalla de la Ruleta (las pantallas las pone la oficina)
for nombre, cx, cy, w, h in (('marco_pizarra', -16.1, 1.6, 3.32, 1.62), ('marco_ruleta', -8.3, 1.62, 1.84, 1.16)):
    caja(f'{nombre}_s', w, 0.04, 0.03, M['aluminio'], cx, cy + h / 2, -8.085, sala); caja(f'{nombre}_i', w, 0.04, 0.03, M['aluminio'], cx, cy - h / 2, -8.085, sala)
    for sx in (-1, 1): caja(f'{nombre}_{sx}', 0.04, h, 0.03, M['aluminio'], cx + sx * w / 2, cy, -8.085, sala)
caja('bandeja_rotus', 3.2, 0.04, 0.09, M['aluminio'], -16.1, 0.76, -8.04, sala, bisel=0.01)

# puestos de Leo, Vera y Max (mismas posiciones que la oficina)
for id_, x, z, ry, dual in [('leo', -14.2, -4.6, math.pi + 0.22, False), ('vera', -9.6, -4.6, math.pi - 0.22, False), ('max', -12.0, 4.2, math.pi, False)]:
    puesto(id_, x, z, ry, dual, sala, lampara=id_ == 'leo')

# rack de servidores de cristal oscuro con luces
rk = vacio('rack', -17.45, 0, -1.6, math.pi / 2, sala)
caja('rack_cuerpo', 0.8, 2.1, 0.7, M['negro_mate'], 0, 1.05, 0, rk, bisel=0.02)
caja('rack_puerta', 0.74, 2.0, 0.02, M['cristal_osc'], 0, 1.05, 0.355, rk)
for r in range(8):
    caja(f'rack_unidad{r}', 0.66, 0.16, 0.02, M['plastico'], 0, 0.3 + r * 0.22, 0.34, rk)
    caja(f'rack_led{r}', 0.5, 0.012, 0.01, M['led_cian'] if r % 3 else M['led_verde'], -0.04, 0.3 + r * 0.22, 0.352, rk)

# zona de reuniones: mesa redonda de mármol con cuatro sillas y alfombra
caja('alfombra', 3.6, 0.012, 3.6, M['teddy'], -15.3, 0.006, 6.1, sala, bisel=0.004, uvesc=1.5)
mz = vacio('mesa_reunion', -15.3, 0, 6.1, 0, sala)
cilindro('mesa_reunion_tapa', 0.75, 0.04, M['marmol'], 0, 0.74, 0, mz, 64); cilindro('mesa_reunion_pie', 0.08, 0.72, M['negro_mate'], 0, 0.37, 0, mz, 32); cilindro('mesa_reunion_base', 0.4, 0.025, M['negro_mate'], 0, 0.012, 0, mz, 48)
for k in range(4):
    a = k * math.pi / 2 + 0.4; s = silla(f'silla_reunion{k}', vacio(f'sr{k}', -15.3 + math.sin(a) * 1.05, 0, 6.1 + math.cos(a) * 1.05, a, sala)); s.location = B(0, 0, 0)
importar('ceramic_vase_03', -15.2, 0.76, 6.0, 0, 0.8, sala)

# estantería con libros y decoración junto al ventanal
es = vacio('estanteria', -17.6, 0, 2.6, math.pi / 2, sala)
for sx in (-1, 1): caja(f'est_lado{sx}', 0.04, 2.1, 0.36, M['negro_mate'], sx * 0.8, 1.05, 0, es)
for k in range(5): caja(f'est_balda{k}', 1.6, 0.03, 0.34, M['roble'], 0, 0.1 + k * 0.48, 0, es, uvesc=0.8)
importar('book_encyclopedia_set_01', -17.6, 0.595, 2.3, math.pi / 2, 1.0, sala); importar('book_encyclopedia_set_01', -17.6, 1.555, 2.9, math.pi / 2, 1.0, sala); importar('ceramic_vase_03', -17.6, 1.075, 2.6, 0, 0.7, sala)

# plantas, cuadro y reloj
importar('potted_plant_01', -17.3, 0, -7.4, 0.4, 1.0, sala)
importar('potted_plant_02', -6.7, 0, -7.4, 0, 1.0, sala)
importar('potted_plant_01', -6.8, 0, 7.4, 1.2, 1.0, sala)
importar('potted_plant_02', -17.3, 0, 7.4, 2.0, 1.0, sala)
importar('wall_clock', -12.0, 2.45, -8.09, 0, 1.0, sala)

# ---------------- luz ----------------
mundo(rot=250)
for x in (-15.4, -12.0, -8.6):
    for z in (-4.4, 4.0): luz(f'techo_{x}_{z}', 'AREA', x, 3.15, z, 240, (1, 0.88, 0.74), tam=1.2, padre=sala)
luz('pizarra', 'AREA', -16.1, 2.9, -7.2, 90, (1, 0.95, 0.9), 1.6, rx=math.radians(40), padre=sala)
luz('rack', 'AREA', -17.0, 1.1, -1.6, 30, (0.4, 0.9, 1), 0.6, padre=sala)
luz('flexo_leo', 'POINT', -14.9, 1.25, -4.6, 25, (1, 0.78, 0.5), 0.08, padre=sala)

finalizar({'general': ((-11.4, 5.6, 7.6), (-12.0, 0.6, -1.4), 62), 'puesto': ((-12.8, 1.55, -2.6), (-14.2, 0.95, -4.7), 50), 'reunion': ((-12.6, 2.4, 4.0), (-15.3, 0.7, 6.4), 55)},
          {'suelo': 1024, 'pared_fondo': 1024, 'alfombra': 512}, 'sala_proyectos.glb', sala)
