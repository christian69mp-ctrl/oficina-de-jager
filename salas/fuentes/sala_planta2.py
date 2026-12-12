# Planta 2 del ático: Sala Cripto, núcleo y Sala Ecommerce (calidad «render»). Uso como sala_youtube.py.
# Se conservan en la oficina: muro de vídeo del mercado, ticker, rack del bot, moneda, mesa holográfica, pantalla de la tienda, tablet y ascensores.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

L2 = 4.6
M['marmol_negro'] = pbr('marmol_negro', 'marble_01', 0.35, rough=0.22, coat=0.6, tinte=((0.035, 0.037, 0.045), 0.86))
M['nogal_liso'] = pbr('nogal_liso', 'black_walnut_veneer_01', 0.8, rough=0.45, coat=0.2, tinte=((0.1, 0.058, 0.035), 0.62))
M['teddy_gris'] = pbr('teddy_gris', 'curly_teddy_natural', 2.0, rough=0.95, tinte=((0.22, 0.2, 0.19), 0.55))
M['kraft'] = pbr('kraft', color=(0.55, 0.38, 0.22), rough=0.85)
M['dorado'] = pbr('dorado', color=(0.85, 0.66, 0.3), rough=0.25, metal=1.0)
COLORES = [(0.2, 0.8, 0.6), (0.97, 0.72, 0.33), (0.42, 0.6, 1.0), (1.0, 0.42, 0.48), (0.95, 0.94, 0.9), (0.7, 0.55, 1.0)]
MP = [pbr(f'producto{k}', color=c, rough=0.4, coat=0.3) for k, c in enumerate(COLORES)]

sala = vacio('sala_planta2', 0, 0, 0)
caja('suelo', 36.4, 0.02, 16.4, M['marmol_negro'], 0, L2 + 0.002, 0, sala, uvesc=0.25)
caja('pared_fondo', 36.4, 3.3, 0.12, M['nogal_liso'], 0, L2 + 1.65, -8.16, sala, uvesc=0.5)
caja('rodapie', 36.4, 0.08, 0.03, M['negro_mate'], 0, L2 + 0.04, -8.09, sala)
caja('led_fondo', 36.4, 0.025, 0.03, M['led_calido'], 0, L2 + 3.22, -8.08, sala)
t = caja('techo_rebote', 37.4, 0.05, 17.4, M['yeso'], 0, L2 + 3.4, 0, sala); t.visible_camera = False; t.visible_shadow = False

# Sala Cripto: puesto doble de Ciro y zona de lectura con sillones
puesto('ciro', -11.25, -4.3, math.pi, True, sala, lampara=True, y=L2)
def sillon(nombre, x, z, ry):
    g = vacio(nombre, x, L2, z, ry, sala)
    caja(f'{nombre}_base', 0.86, 0.1, 0.82, M['negro_mate'], 0, 0.07, 0, g, bisel=0.02)
    caja(f'{nombre}_asiento', 0.8, 0.22, 0.72, M['teddy'], 0, 0.3, 0.04, g, bisel=0.08, uvesc=1.5)
    caja(f'{nombre}_respaldo', 0.86, 0.5, 0.22, M['teddy'], 0, 0.6, -0.32, g, bisel=0.1, uvesc=1.5)
    for sx in (-1, 1): caja(f'{nombre}_brazo{sx}', 0.18, 0.42, 0.82, M['teddy'], sx * 0.43, 0.38, 0, g, bisel=0.08, uvesc=1.5)
sillon('sillon_a', -15.6, 4.2, math.pi / 2 + 0.3); sillon('sillon_b', -15.6, 6.0, math.pi / 2 - 0.3)
caja('alfombra', 3.2, 0.012, 3.2, M['teddy_gris'], -15.0, L2 + 0.009, 5.1, sala, bisel=0.004, uvesc=1.5)
mz = vacio('mesita', -14.6, L2, 5.1, 0, sala)
cilindro('mesita_tapa', 0.36, 0.035, M['marmol'], 0, 0.45, 0, mz, 64); cilindro('mesita_pie', 0.03, 0.43, M['dorado'], 0, 0.22, 0, mz, 24); cilindro('mesita_base', 0.2, 0.015, M['dorado'], 0, 0.008, 0, mz, 48)
importar('book_encyclopedia_set_01', -14.6, L2 + 0.47, 5.1, 0.4, 0.6, sala)

# Sala Ecommerce: estanterías de producto, mesa de envíos y palé
def estanteria(nombre, x, z, ry):
    g = vacio(nombre, x, L2, z, ry, sala)
    for sx in (-1, 1): caja(f'{nombre}_lado{sx}', 0.04, 2.3, 0.45, M['negro_mate'], sx * 0.92, 1.15, 0, g)
    n = 0
    for i in range(5):
        caja(f'{nombre}_balda{i}', 1.86, 0.03, 0.44, M['nogal_liso'], 0, 0.25 + i * 0.5, 0, g, uvesc=0.8)
        if i < 4:
            for k in range(4):
                if (i + k) % 5 == 3: continue
                n += 1; h = 0.2 + 0.08 * ((i * 3 + k) % 3); w = 0.22 + 0.06 * ((i + k) % 2)
                caja(f'{nombre}_prod{n}', w, h, 0.28, MP[(i * 4 + k) % 6], -0.66 + k * 0.44, 0.265 + i * 0.5 + h / 2, 0.02, g, bisel=0.012)
estanteria('estanteria_a', 6.4, -7.55, 0); estanteria('estanteria_b', 16.1, -7.55, 0); estanteria('estanteria_c', 17.55, -3.6, -math.pi / 2)
me = vacio('mesa_envios', 11.0, L2, 3.0, 0, sala)
caja('mesa_envios_tapa', 3.0, 0.05, 1.2, M['roble'], 0, 0.9, 0, me, bisel=0.008, uvesc=0.8)
for sx in (-1.42, 1.42):
    for sz in (-0.54, 0.54): caja(f'mesa_envios_pata{sx}{sz}', 0.05, 0.88, 0.05, M['negro_mate'], sx, 0.44, sz, me, bisel=0.006)
caja('mesa_envios_balda', 2.8, 0.03, 1.0, M['negro_mate'], 0, 0.3, 0, me)
for k, (x, z, w, h, d) in enumerate(((-0.9, 0.15, 0.5, 0.32, 0.4), (-0.3, -0.2, 0.4, 0.26, 0.34), (0.5, 0.1, 0.6, 0.36, 0.44))):
    caja(f'caja_envio{k}', w, h, d, M['kraft'], x, 0.925 + h / 2, z, me, bisel=0.006); caja(f'cinta{k}', w + 0.006, 0.03, 0.06, MP[k], x, 0.925 + h, z, me)
pa = vacio('pale', 16.2, L2, 5.6, 0, sala)
caja('pale_base', 1.2, 0.14, 1.0, M['roble'], 0, 0.07, 0, pa)
for lv in range(3):
    for k in range(4):
        if lv == 2 and k > 1: continue
        caja(f'pale_caja{lv}{k}', 0.55, 0.38, 0.46, M['kraft'], 0.29 if k % 2 else -0.29, 0.33 + lv * 0.39, 0.24 if k > 1 else -0.24, pa, bisel=0.006)

# plantas grandes
for k, (x, z) in enumerate(((-17.2, -7.3), (-5.3, 7.3), (17.2, -7.3), (5.3, 7.3), (-17.2, 7.2), (17.2, 7.2))):
    importar('potted_plant_02' if k % 2 else 'potted_plant_01', x, L2, z, k * 1.1, 1.0, sala)

# ---------------- luz ----------------
mundo(rot=200)
for x in (-14.0, -8.5, 0.0, 8.5, 14.0):
    for z in (-4.0, 4.0): luz(f'techo_{x}_{z}', 'AREA', x, L2 + 3.25, z, 200, (1, 0.88, 0.74), tam=1.4, padre=sala)
luz('muro_mercado', 'AREA', -11.25, L2 + 1.5, -7.2, 160, (1, 0.8, 0.45), 3.0, rx=math.radians(-90), padre=sala)
luz('pantalla_tienda', 'AREA', 11.25, L2 + 1.5, -7.2, 140, (0.4, 1, 0.75), 3.0, rx=math.radians(-90), padre=sala)
luz('holo_mesa', 'POINT', -11.6, L2 + 1.5, 2.4, 60, (1, 0.75, 0.35), 0.3, padre=sala)
luz('moneda', 'POINT', -6.3, L2 + 2.0, 5.6, 40, (1, 0.8, 0.4), 0.3, padre=sala)

finalizar({'cripto': ((-6.5, L2 + 5.2, 7.5), (-12.0, L2 + 0.6, -2.0), 62), 'eco': ((6.5, L2 + 5.2, 7.5), (12.0, L2 + 0.6, -2.0), 62), 'lectura': ((-12.0, L2 + 2.0, 7.8), (-15.4, L2 + 0.6, 5.1), 55)},
          {'suelo': 2048, 'pared_fondo': 1024, 'alfombra': 512}, 'sala_planta2.glb', sala)
