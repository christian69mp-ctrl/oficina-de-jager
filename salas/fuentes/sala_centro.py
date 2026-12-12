# Zona central del ático: Dirección de Nyx, vestíbulo y Sala de Análisis (calidad «render»). Uso como sala_youtube.py.
# Se conservan en la oficina: estrado y ventilador de Nyx, mesa de debate, pantallas gigantes, ascensor, cafetera y empleado del mes.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

M['marmol_negro'] = pbr('marmol_negro', 'marble_01', 0.35, rough=0.22, coat=0.6, tinte=((0.035, 0.037, 0.045), 0.86))
M['nogal_liso'] = pbr('nogal_liso', 'black_walnut_veneer_01', 0.8, rough=0.45, coat=0.2, tinte=((0.1, 0.058, 0.035), 0.62))
M['teddy_gris'] = pbr('teddy_gris', 'curly_teddy_natural', 2.0, rough=0.95, tinte=((0.22, 0.2, 0.19), 0.55))
M['cian'] = pbr('cian', color=(0.3, 0.9, 1), emis=(0.36, 0.9, 1), emis_fuerza=6)

X0, X1, Z0, Z1 = -6.0, 6.0, -8.0, 8.0
sala = vacio('sala_centro', 0, 0, 0)
caja('suelo', X1 - X0, 0.02, Z1 - Z0, M['marmol_negro'], 0, -0.01, 0, sala, uvesc=0.25)
caja('pared_fondo', X1 - X0, 3.2, 0.12, M['nogal_liso'], 0, 1.6, -8.16, sala, uvesc=0.5)
caja('rodapie', X1 - X0, 0.08, 0.03, M['negro_mate'], 0, 0.04, -8.09, sala)
caja('led_fondo', X1 - X0, 0.025, 0.03, M['led_calido'], 0, 3.12, -8.08, sala)
caja('linea_analisis', X1 - X0, 0.004, 0.035, M['cian'], 0, 0.002, 1.62, sala)
techo_rebote(sala, X0, X1, Z0, Z1)

# barra de café (la cafetera de la oficina se queda encima) y taburetes
caja('barra_cuerpo', 0.7, 0.92, 2.6, M['nogal_liso'], -5.45, 0.46, -5.4, sala, bisel=0.01, uvesc=0.8)
caja('barra_tapa', 0.82, 0.05, 2.72, M['marmol'], -5.45, 0.945, -5.4, sala, bisel=0.01, uvesc=0.7)
caja('barra_led', 0.02, 0.02, 2.6, M['led_calido'], -5.08, 0.06, -5.4, sala)
for k, z in enumerate((-6.5, -4.3)):
    tb = vacio(f'taburete{k}', -4.6, 0, z, 0, sala)
    cilindro(f'taburete{k}_base', 0.2, 0.02, M['aluminio'], 0, 0.01, 0, tb, 48); cilindro(f'taburete{k}_poste', 0.025, 0.7, M['aluminio'], 0, 0.36, 0, tb, 24)
    cilindro(f'taburete{k}_aro', 0.16, 0.012, M['aluminio'], 0, 0.3, 0, tb, 48); cilindro(f'taburete{k}_asiento', 0.19, 0.07, M['cuero'], 0, 0.74, 0, tb, 48)
for k in range(4): cilindro(f'taza{k}', 0.04, 0.09, M['ceramica'], -5.45, 1.015, -4.95 + k * 0.13, sala, 32)

# zona de espera: sofá modular y mesa baja de mármol
so = vacio('sofa', 5.2, 0, -5.2, -math.pi / 2, sala)
caja('sofa_base', 2.6, 0.12, 0.95, M['negro_mate'], 0, 0.08, 0, so, bisel=0.02)
for k in (-1, 0, 1):
    caja(f'sofa_asiento{k}', 0.84, 0.2, 0.82, M['teddy'], k * 0.86, 0.26, 0.05, so, bisel=0.07, uvesc=1.5)
    caja(f'sofa_respaldo{k}', 0.84, 0.42, 0.24, M['teddy'], k * 0.86, 0.56, -0.34, so, bisel=0.09, uvesc=1.5)
for sx in (-1, 1): caja(f'sofa_brazo{sx}', 0.2, 0.42, 0.95, M['teddy'], sx * 1.38, 0.35, 0, so, bisel=0.08, uvesc=1.5)
mz = vacio('mesa_baja', 4.0, 0, -5.2, 0, sala)
cilindro('mesa_baja_tapa', 0.55, 0.04, M['marmol'], 0, 0.42, 0, mz, 64); cilindro('mesa_baja_pie', 0.06, 0.4, M['negro_mate'], 0, 0.2, 0, mz, 32); cilindro('mesa_baja_base', 0.3, 0.02, M['negro_mate'], 0, 0.01, 0, mz, 48)
importar('ceramic_vase_03', 4.0, 0.44, -5.2, 0, 0.8, sala)

# Sala de Análisis: puestos dobles de Lía, Rui y Sam y alfombra redonda bajo la mesa de debate
for id_, x in (('lia', -3.6), ('rui', 0.0), ('sam', 3.6)):
    puesto(id_, x, 3.7, 0.0, True, sala)
al = cilindro('alfombra', 2.1, 0.012, M['teddy_gris'], 0, 0.006, 6.8, sala, 96)

# plantas grandes
importar('potted_plant_02', -3.2, 0, -7.25, 0.3, 1.15, sala)
importar('potted_plant_02', 3.2, 0, -7.25, 2.1, 1.15, sala)
importar('potted_plant_01', -5.3, 0, 7.35, 0.6, 1.0, sala)
importar('potted_plant_01', 5.3, 0, 7.35, 2.2, 1.0, sala)

# ---------------- luz ----------------
mundo(rot=180)
for x in (-3.6, 0.0, 3.6): luz(f'techo_lab_{x}', 'AREA', x, 3.15, 4.2, 220, (1, 0.9, 0.78), tam=1.2, padre=sala)
for x in (-3.0, 3.0): luz(f'techo_dir_{x}', 'AREA', x, 3.15, -4.5, 120, (1, 0.85, 0.7), tam=1.2, padre=sala)
luz('holograma', 'POINT', 0, 1.6, -4.8, 260, (0.3, 0.85, 1), 0.4, padre=sala)
luz('debate', 'POINT', 0, 1.4, 6.8, 90, (0.7, 0.55, 1), 0.3, padre=sala)
luz('barra', 'AREA', -5.3, 2.4, -5.4, 80, (1, 0.8, 0.55), 0.8, padre=sala)

finalizar({'general': ((0.0, 7.0, 9.5), (0.0, 0.5, -1.5), 62), 'nyx': ((2.5, 2.2, 0.5), (0.0, 1.2, -4.8), 55), 'barra': ((-2.6, 1.9, -3.0), (-5.4, 0.9, -5.6), 55)},
          {'suelo': 1024, 'pared_fondo': 1024, 'alfombra': 512}, 'sala_centro.glb', sala)
