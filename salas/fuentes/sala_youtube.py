# Sala YouTube del ático (calidad «render»). Uso:
#   VISTA=general blender -b -P sala_youtube.py -- render.png      (render de prueba)
#   SALIDA=carpeta blender -b -P sala_youtube.py                   (horneado + exportación web)
import os, sys, math
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from comun import *

# ---------------- la sala ----------------
X0, X1, Z0, Z1 = 6.0, 18.0, -8.0, 8.0
sala = vacio('sala_youtube', 0, 0, 0)
suelo = caja('suelo', X1 - X0, 0.02, Z1 - Z0, M['parquet'], (X0 + X1) / 2, -0.01, 0, sala, uvesc=0.35)
fondo = caja('pared_fondo', X1 - X0, 3.2, 0.12, M['nogal'], (X0 + X1) / 2, 1.6, -8.16, sala, uvesc=0.4)
caja('rodapie', X1 - X0, 0.08, 0.03, M['negro_mate'], (X0 + X1) / 2, 0.04, -8.09, sala)
caja('led_fondo', X1 - X0, 0.025, 0.03, M['led_calido'], (X0 + X1) / 2, 3.12, -8.08, sala)
# techo invisible para que la luz rebote como en una sala real (solo cuenta en el render)
techo_rebote(sala, X0, X1, Z0, Z1)

# letrero de neón de YouTube (play)
pl = vacio('neon_play', 12.0, 2.05, -8.06, 0, sala)
bm = bmesh.new()
pts = [(-0.55, -0.36), (0.55, -0.36), (0.55, 0.36), (-0.55, 0.36)]
for i in range(4):
    a, b2 = pts[i], pts[(i + 1) % 4]
    v = bmesh.ops.create_cube(bm, size=1)['verts']
    L = math.hypot(b2[0] - a[0], b2[1] - a[1]); ang = math.atan2(b2[1] - a[1], b2[0] - a[0])
    for vv in v: vv.co = Vector((vv.co.x * L, vv.co.y * 0.035, vv.co.z * 0.035))
    bmesh.ops.rotate(bm, verts=v, cent=(0, 0, 0), matrix=Euler((0, ang, 0)).to_matrix() if False else Euler((0, -ang, 0)).to_matrix())
    bmesh.ops.translate(bm, verts=v, vec=Vector(((a[0] + b2[0]) / 2, 0, (a[1] + b2[1]) / 2)))
t3 = bmesh.ops.create_circle(bm, cap_ends=True, segments=3, radius=0.2)['verts']
bmesh.ops.rotate(bm, verts=t3, cent=(0, 0, 0), matrix=Euler((math.pi / 2, 0, 0)).to_matrix())
o = obj_de(bm, 'neon_play_m', M['neon'], pl); uv(o)

# ---------------- puestos de trabajo (mismas posiciones que la oficina) ----------------
for id_, x, z, ry, dual in [('nora', 9.6, -4.6, math.pi + 0.22, False), ('gema', 14.6, -4.6, math.pi - 0.22, True), ('iris', 11.9, 4.2, math.pi, False), ('tito', 9.8, 4.2, math.pi, False), ('paco', 14.0, 4.2, math.pi, True)]:
    puesto(id_, x, z, ry, dual, sala, lampara=id_ in ('nora', 'paco'))

# ---------------- zona de grabación, descanso y decoración ----------------
alf = caja('alfombra', 4.2, 0.012, 3.0, M['teddy'], 12.0, 0.006, -6.4, sala, bisel=0.004, uvesc=1.5)
for k, (x, col) in enumerate(((10.2, (0.75, 0.76, 0.78)), (13.8, (0.85, 0.66, 0.28)))):
    pg = vacio(f'placa_{k}', x, 1.95, -8.08, 0, sala)
    caja(f'placa_{k}_marco', 0.46, 0.58, 0.03, M['negro_mate'], 0, 0, 0, pg, bisel=0.006)
    caja(f'placa_{k}_metal', 0.38, 0.38, 0.012, pbr(f'metal_{k}', color=col, rough=0.18, metal=1.0), 0, 0.04, 0.018, pg, bisel=0.004)
    tri = bmesh.new(); vv = bmesh.ops.create_circle(tri, cap_ends=True, segments=3, radius=0.075)['verts']
    bmesh.ops.rotate(tri, verts=vv, cent=(0, 0, 0), matrix=Euler((math.pi / 2, 0, 0)).to_matrix()); o2 = obj_de(tri, f'placa_{k}_play', M['negro_mate'], pg); o2.location = B(0, 0.04, 0.026); uv(o2)
# sofá modular moderno (modelado) y mesa baja redonda de mármol
so = vacio('sofa', 12.0, 0, -7.3, 0, sala)
caja('sofa_base', 2.6, 0.12, 0.95, M['negro_mate'], 0, 0.08, 0, so, bisel=0.02)
for k in (-1, 0, 1):
    caja(f'sofa_asiento{k}', 0.84, 0.2, 0.82, M['teddy'], k * 0.86, 0.26, 0.05, so, bisel=0.07, uvesc=1.5)
    caja(f'sofa_respaldo{k}', 0.84, 0.42, 0.24, M['teddy'], k * 0.86, 0.56, -0.34, so, bisel=0.09, uvesc=1.5)
for sx in (-1, 1): caja(f'sofa_brazo{sx}', 0.2, 0.42, 0.95, M['teddy'], sx * 1.38, 0.35, 0, so, bisel=0.08, uvesc=1.5)
for k, (cx, col) in enumerate(((-0.75, (0.85, 0.45, 0.25)), (0.8, (0.2, 0.3, 0.45)))): cj = caja(f'cojin{k}', 0.42, 0.38, 0.12, pbr(f'cojin{k}', 'rough_linen', 3.0, color=None, rough=0.9), cx, 0.55, -0.15, so, bisel=0.06); cj.rotation_euler = Euler((math.radians(-12), 0, 0)); cj.active_material.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value = (*col, 1)
mz = vacio('mesa_baja', 12.0, 0, -6.05, 0, sala)
cilindro('mesa_baja_tapa', 0.5, 0.04, M['marmol'], 0, 0.42, 0, mz, 64); cilindro('mesa_baja_pie', 0.06, 0.4, M['negro_mate'], 0, 0.2, 0, mz, 32); cilindro('mesa_baja_base', 0.28, 0.02, M['negro_mate'], 0, 0.01, 0, mz, 48)
importar('ceramic_vase_03', 12.1, 0.44, -6.05, 0, 0.8, sala)
importar('Camera_01', 12.0, 0, -3.55, math.pi, 1.0, sala)
softbox('softbox_a', 10.6, -5.7, -0.55, sala)
softbox('softbox_b', 13.4, -5.7, 0.55, sala)
importar('potted_plant_01', 17.3, 0, -7.4, 0, 1.0, sala)
importar('potted_plant_02', 6.7, 0, -7.4, 0, 1.0, sala)
importar('potted_plant_01', 6.8, 0, 7.4, 1.2, 1.0, sala)
# estantería de nogal con libros contra la pared del fondo
es = vacio('estanteria', 16.6, 0, -7.9, 0, sala)
for sx in (-1, 1): caja(f'est_lado{sx}', 0.04, 2.1, 0.36, M['negro_mate'], sx * 0.8, 1.05, 0, es)
for k in range(5): caja(f'est_balda{k}', 1.6, 0.03, 0.34, M['roble'], 0, 0.1 + k * 0.48, 0, es, uvesc=0.8)
importar('book_encyclopedia_set_01', 16.3, 0.595, -7.9, 0, 1.0, sala); importar('ceramic_vase_03', 16.2, 1.075, -7.9, 0, 0.7, sala); importar('book_encyclopedia_set_01', 16.7, 1.555, -7.9, 0, 1.0, sala)
importar('wall_clock', 15.6, 2.4, -8.09, 0, 1.0, sala)
importar('hanging_picture_frame_02', 8.4, 1.8, -8.09, 0, 1.4, sala)

# ---------------- luz ----------------
mundo()
for x in (8.6, 12.0, 15.4):
    for z in (-4.4, 4.0): luz(f'techo_{x}_{z}', 'AREA', x, 3.15, z, 260, tam=1.2, padre=sala)
luz('estudio_a', 'AREA', 10.9, 1.9, -5.6, 120, (1, 0.95, 0.88), 0.6, padre=sala)
luz('estudio_b', 'AREA', 13.1, 1.9, -5.6, 120, (1, 0.95, 0.88), 0.6, padre=sala)
for (x, z) in ((9.6, -4.6), (14.0, 4.2)): luz(f'flexo_{x}', 'POINT', x - 0.7, 1.25, z, 25, (1, 0.78, 0.5), 0.08, padre=sala)

finalizar({'general': ((12.6, 5.6, 7.6), (12.0, 0.6, -1.4), 62), 'puesto': ((11.2, 1.55, -2.6), (9.6, 0.95, -4.7), 50), 'estudio': ((12.0, 2.2, -2.2), (12.0, 1.0, -7.2), 55)},
          {'suelo': 1024, 'pared_fondo': 1024, 'alfombra': 512}, 'sala_youtube.glb', sala)
