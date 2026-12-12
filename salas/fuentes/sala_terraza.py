# Terraza del ático (calidad «render»). Uso como sala_youtube.py.
# Se conservan en la oficina: caseta del ascensor, letrero OFICINAS JAGER, barandillas de cristal, piscina y los sitios de descanso de los empleados.
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

TERR = 8.2
M['tarima'] = pbr('tarima', 'brown_planks_04', 0.5, rough=0.6)
M['piedra'] = pbr('piedra', 'granite_tile', 0.8, rough=0.4, coat=0.2)
M['teca'] = pbr('teca', 'oak_veneer_01', 1.2, rough=0.5, tinte=((0.42, 0.26, 0.14), 0.45))
M['lino_ext'] = pbr('lino_ext', 'rough_linen', 2.5, rough=0.9, tinte=((0.86, 0.83, 0.77), 0.6))
M['bombilla'] = pbr('bombilla', color=(1, 0.85, 0.6), emis=(1, 0.8, 0.5), emis_fuerza=25)
M['lona'] = pbr('lona', color=(0.92, 0.89, 0.82), rough=0.85)
Y = TERR
sala = vacio('sala_terraza', 0, 0, 0)
caja('suelo', 35.8, 0.03, 15.8, M['tarima'], 0, Y + 0.012, 0, sala, uvesc=1.6)

def sofa_ext(nombre, x, z, ry, largo, padre):
    g = vacio(nombre, x, 0, z, ry, padre); n = max(1, round(largo / 0.9)); w = largo / n
    caja(f'{nombre}_base', largo + 0.1, 0.14, 0.9, M['teca'], 0, 0.1, 0, g, bisel=0.02)
    for k in range(n):
        caja(f'{nombre}_asiento{k}', w - 0.04, 0.16, 0.8, M['lino_ext'], -largo / 2 + w * (k + 0.5), 0.25, 0.04, g, bisel=0.06, uvesc=1.5)
        caja(f'{nombre}_respaldo{k}', w - 0.04, 0.4, 0.18, M['lino_ext'], -largo / 2 + w * (k + 0.5), 0.52, -0.34, g, bisel=0.07, uvesc=1.5)
    return g

# pérgola: estructura de metal negro, lamas de madera y guirnaldas de bombillas, con sofás y mesa baja
pg = vacio('pergola', -8.5, Y, 0, 0, sala)
for px in (-4, 0, 4):
    for pz in (-3.4, 3.4): caja(f'perg_poste{px}{pz}', 0.12, 2.9, 0.12, M['negro_mate'], px, 1.45, pz, pg, bisel=0.01)
for pz in (-3.4, 3.4): caja(f'perg_viga{pz}', 8.3, 0.14, 0.1, M['negro_mate'], 0, 2.9, pz, pg, bisel=0.01)
for k in range(19): caja(f'perg_lama{k}', 0.06, 0.12, 7.0, M['teca'], -4.05 + k * 0.45, 3.02, 0, pg, bisel=0.006)
for pz in (-2.2, 0, 2.2):
    for k in range(22):
        u = k / 21; x = -4 + u * 8; yb = 2.82 - math.sin(u * math.pi) * 0.35
        cilindro(f'bombilla{pz}_{k}', 0.035, 0.07, M['bombilla'], x, yb, pz, pg, 12)
sofa_ext('perg_sofa_a', 0, -2.25, 0, 4.2, pg); sofa_ext('perg_sofa_b', -2.65, -0.2, math.pi / 2, 3.0, pg)
caja('perg_mesa', 1.6, 0.06, 0.9, M['teca'], 0.4, 0.42, 0.1, pg, bisel=0.01); caja('perg_mesa_base', 1.4, 0.38, 0.7, M['negro_mate'], 0.4, 0.2, 0.1, pg, bisel=0.01)
caja('alfombra', 5.0, 0.012, 4.0, M['teddy'], 0, 0.006, -0.4, pg, bisel=0.004, uvesc=1.5)

# barra de piedra con taburetes
br = vacio('barra', 9.2, Y, -5.7, 0, sala)
caja('barra_cuerpo', 4.2, 1.05, 0.6, M['piedra'], 0, 0.525, 0, br, bisel=0.015, uvesc=0.7)
caja('barra_tapa', 4.4, 0.06, 0.8, M['marmol'], 0, 1.08, 0.05, br, bisel=0.01, uvesc=0.7)
caja('barra_led', 4.2, 0.02, 0.02, M['led_calido'], 0, 0.15, 0.31, br)
for k, sx in enumerate((-1.4, 0, 1.4)):
    cilindro(f'barra_taburete{k}_asiento', 0.2, 0.05, M['teca'], sx, 0.78, 0.75, br, 40); cilindro(f'barra_taburete{k}_poste', 0.03, 0.76, M['negro_mate'], sx, 0.38, 0.75, br, 16); cilindro(f'barra_taburete{k}_base', 0.18, 0.02, M['negro_mate'], sx, 0.01, 0.75, br, 32)
for k in range(5): cilindro(f'botella{k}', 0.035, 0.28, pbr(f'vidrio{k}', color=[(0.15, 0.4, 0.2), (0.45, 0.1, 0.15), (0.85, 0.66, 0.3)][k % 3], rough=0.1, coat=1.0), -1.8 + k * 0.2, 1.25, -0.12, br, 24)

# mesas altas
for k, (x, z) in enumerate(((6.6, 4.6), (10.6, 4.6))):
    mt = vacio(f'mesa_alta{k}', x, Y, z, 0, sala)
    cilindro(f'mesa_alta{k}_tapa', 0.42, 0.04, M['marmol'], 0, 1.06, 0, mt, 48); cilindro(f'mesa_alta{k}_pie', 0.04, 1.04, M['negro_mate'], 0, 0.52, 0, mt, 16); cilindro(f'mesa_alta{k}_base', 0.28, 0.02, M['negro_mate'], 0, 0.01, 0, mt, 32)

# tumbonas de teca con sombrilla
for k, z in enumerate((3.8, 5.6)):
    tb = vacio(f'tumbona{k}', -15.2, Y, z, -math.pi / 2, sala)
    caja(f'tumbona{k}_marco', 0.72, 0.1, 1.95, M['teca'], 0, 0.28, 0.1, tb, bisel=0.015)
    caja(f'tumbona{k}_colchon', 0.66, 0.08, 1.4, M['lino_ext'], 0, 0.37, 0.35, tb, bisel=0.03)
    resp = caja(f'tumbona{k}_respaldo', 0.66, 0.08, 0.6, M['lino_ext'], 0, 0.55, -0.55, tb, bisel=0.03); resp.rotation_euler = Euler((math.radians(-55), 0, 0))
    for sx in (-1, 1):
        for sz in (-0.8, 0.9): caja(f'tumbona{k}_pata{sx}{sz}', 0.05, 0.24, 0.05, M['teca'], sx * 0.32, 0.12, sz, tb)
sb = vacio('sombrilla', -15.2, Y, 4.7, 0, sala)
cilindro('sombrilla_mastil', 0.025, 2.4, M['aluminio'], 0, 1.2, 0, sb, 16); cilindro('sombrilla_base', 0.3, 0.06, M['negro_mate'], 0, 0.03, 0, sb, 32)
cilindro('sombrilla_lona', 1.5, 0.45, M['lona'], 0, 2.35, 0, sb, 8, r2=0.05)

# rincón de fumadores: papelera cenicero y banco
cz = vacio('cenicero', 15.8, Y, 3.3, 0, sala)
cilindro('cenicero_cuerpo', 0.14, 0.85, M['aluminio'], 0, 0.425, 0, cz, 32); cilindro('cenicero_arena', 0.13, 0.01, M['yeso'], 0, 0.855, 0, cz, 32)
bn = vacio('banco', 15.4, Y, 7.2, math.pi, sala)
caja('banco_asiento', 2.4, 0.08, 0.5, M['teca'], 0, 0.45, 0, bn, bisel=0.01); caja('banco_respaldo', 2.4, 0.4, 0.06, M['teca'], 0, 0.72, 0.24, bn, bisel=0.01)
for sx in (-1.05, 1.05): caja(f'banco_pata{sx}', 0.07, 0.45, 0.48, M['negro_mate'], sx, 0.22, 0, bn)

# jardineras con árboles
for k, (x, z) in enumerate(((-16.6, -6.6), (-16.6, 6.4), (16.6, -6.6), (-1.5, -6.9))):
    jd = vacio(f'jardinera{k}', x, Y, z, 0, sala)
    caja(f'jardinera{k}_maceta', 1.0, 0.7, 1.0, M['piedra'], 0, 0.35, 0, jd, bisel=0.02)
    importar('potted_plant_02', x, Y + 0.55, z, k * 1.3, 1.2, sala)
for k, x in enumerate((-12.5, 6.2, 12.6)):
    caja(f'macetero{k}', 2.6, 0.5, 0.6, M['piedra'], x, Y + 0.25, -7.5, sala, bisel=0.02)
    importar('potted_plant_01', x - 0.7, Y + 0.48, -7.5, k, 0.85, sala); importar('potted_plant_01', x + 0.7, Y + 0.48, -7.5, k + 2, 0.85, sala)

# ---------------- luz ----------------
mundo(rot=140, fuerza=0.8)
luz('pergola', 'AREA', -8.5, Y + 2.7, 0, 150, (1, 0.78, 0.5), 3.0, padre=sala)
luz('barra', 'AREA', 9.2, Y + 2.2, -5.2, 90, (1, 0.8, 0.55), 1.5, padre=sala)
luz('ambiente', 'AREA', 0, Y + 6.0, 0, 600, (0.75, 0.82, 1), 14.0, padre=sala)

finalizar({'general': ((0.0, Y + 12.0, 16.0), (0.0, Y, 0.0), 60), 'pergola': ((-4.0, Y + 2.2, 4.5), (-8.5, Y + 0.8, -0.5), 58), 'barra': ((9.0, Y + 2.0, -1.5), (9.2, Y + 1.0, -5.7), 55)},
          {'suelo': 2048}, 'sala_terraza.glb', sala)
