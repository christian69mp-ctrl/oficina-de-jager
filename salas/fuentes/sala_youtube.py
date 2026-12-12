# Sala YouTube del ático con calidad «render»: modelos y texturas de Poly Haven (CC0) + muebles modelados aquí.
# Uso: blender -b -P sala_youtube.py -- [render.png] [exportar.glb]
# Coordenadas: se escriben como en la oficina 3D (x derecha, y arriba, z hacia delante) y se convierten a Blender.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Euler

A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
ARGS = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
RENDER = ARGS[0] if len(ARGS) > 0 else ''
EXPORT = ARGS[1] if len(ARGS) > 1 else ''

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
B = lambda x, y, z: Vector((x, -z, y))                 # oficina → Blender

# ---------------- materiales ----------------
def img(path, color=True):
    if not os.path.exists(path): return None
    im = bpy.data.images.load(path, check_existing=True)
    if not color: im.colorspace_settings.name = 'Non-Color'
    return im

def pbr(nombre, tex=None, escala=1.0, color=None, rough=0.5, metal=0.0, emis=None, emis_fuerza=0.0, alpha=1.0, trans=0.0, coat=0.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True
    nt = m.node_tree; n = nt.nodes; l = nt.links; p = n['Principled BSDF']
    p.inputs['Roughness'].default_value = rough; p.inputs['Metallic'].default_value = metal
    if color: p.inputs['Base Color'].default_value = (*color, 1)
    if coat: p.inputs['Coat Weight'].default_value = coat
    if trans: p.inputs['Transmission Weight'].default_value = trans
    if alpha < 1: p.inputs['Alpha'].default_value = alpha; m.blend_method = 'BLEND' if hasattr(m, 'blend_method') else None
    if emis is not None: p.inputs['Emission Color'].default_value = (*emis, 1); p.inputs['Emission Strength'].default_value = emis_fuerza
    if tex:
        d = f'{A}/texturas/{tex}/{tex}'
        tc = n.new('ShaderNodeTexCoord'); mp = n.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala, escala, escala)
        l.new(tc.outputs['UV'], mp.inputs['Vector'])
        def t(sufijo, color=True):
            for ext in ('jpg', 'png'):
                im = img(f'{d}_{sufijo}.{ext}', color)
                if im: nd = n.new('ShaderNodeTexImage'); nd.image = im; l.new(mp.outputs['Vector'], nd.inputs['Vector']); return nd
        dif = t('Diffuse');
        if dif: l.new(dif.outputs['Color'], p.inputs['Base Color'])
        r = t('Rough', False)
        if r:
            mx = n.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = rough * 0.9
            l.new(r.outputs['Color'], mx.inputs[0]); l.new(mx.outputs['Value'], p.inputs['Roughness'])
        else:
            arm = t('arm', False)
            if arm:
                sp = n.new('ShaderNodeSeparateColor'); l.new(arm.outputs['Color'], sp.inputs['Color'])
                mx = n.new('ShaderNodeMath'); mx.operation = 'MAXIMUM'; mx.inputs[1].default_value = rough * 0.9
                l.new(sp.outputs['Green'], mx.inputs[0]); l.new(mx.outputs['Value'], p.inputs['Roughness'])
        nor = t('nor_gl', False)
        if nor: nm = n.new('ShaderNodeNormalMap'); l.new(nor.outputs['Color'], nm.inputs['Color']); l.new(nm.outputs['Normal'], p.inputs['Normal'])
    return m

M = {
    'parquet': pbr('parquet', 'herringbone_parquet', 1.0, rough=0.62),
    'roble': pbr('roble', 'oak_veneer_01', 1.0, rough=0.42, coat=0.15),
    'nogal': pbr('nogal', 'dark_paneled_wood', 1.0, rough=0.5),
    'boucle': pbr('boucle', 'rough_linen', 2.5, rough=0.9),
    'teddy': pbr('teddy', 'curly_teddy_natural', 2.0, rough=0.95),
    'marmol': pbr('marmol', 'marble_01', 0.8, rough=0.25, coat=0.4),
    'cuero': pbr('cuero', 'fabric_leather_02', 2.0, rough=0.45),
    'yeso': pbr('yeso', 'white_plaster_02', 1.0, rough=0.8),
    'negro_mate': pbr('negro_mate', color=(0.02, 0.02, 0.022), rough=0.45, metal=0.6),
    'aluminio': pbr('aluminio', color=(0.55, 0.56, 0.58), rough=0.28, metal=1.0),
    'plastico': pbr('plastico', color=(0.03, 0.03, 0.035), rough=0.35),
    'teclado': pbr('teclado', color=(0.82, 0.82, 0.84), rough=0.5),
    'ceramica': pbr('ceramica', color=(0.92, 0.9, 0.86), rough=0.25, coat=0.5),
    'led_calido': pbr('led_calido', color=(1, 0.8, 0.55), emis=(1, 0.72, 0.42), emis_fuerza=12),
    'neon': pbr('neon', color=(1, 0.2, 0.28), emis=(1, 0.18, 0.26), emis_fuerza=18),
    'pantalla': pbr('pantalla', color=(0.02, 0.03, 0.05), emis=(0.35, 0.55, 0.9), emis_fuerza=2.5, rough=0.2),
    'malla': pbr('malla', color=(0.03, 0.03, 0.035), rough=0.7),
}

# ---------------- utilidades de modelado ----------------
def obj_de(bm, nombre, mat, padre=None):
    me = bpy.data.meshes.new(nombre); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(nombre, me); sc.collection.objects.link(o)
    o.data.materials.append(mat)
    if padre: o.parent = padre
    return o

def caja(nombre, w, h, d, mat, x=0, y=0, z=0, padre=None, bisel=0.0, uvesc=1.0):
    """Caja en coordenadas de la oficina (w=x, h=y, d=z), con bisel opcional."""
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts: v.co = Vector((v.co.x * w, v.co.y * d, v.co.z * h))
    o = obj_de(bm, nombre, mat, padre); o.location = B(x, y, z)
    if bisel: mo = o.modifiers.new('bisel', 'BEVEL'); mo.width = bisel; mo.segments = 3; mo.limit_method = 'ANGLE'
    uv(o, uvesc); return o

def cilindro(nombre, r, h, mat, x=0, y=0, z=0, padre=None, seg=32, r2=None):
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=seg, radius1=r, radius2=r if r2 is None else r2, depth=h)
    o = obj_de(bm, nombre, mat, padre); o.location = B(x, y, z); uv(o); return o

def uv(o, esc=1.0):
    bpy.context.view_layer.objects.active = o
    for s in bpy.context.selected_objects: s.select_set(False)
    o.select_set(True)
    if o.data.uv_layers: return
    o.data.uv_layers.new(name='UVMap')
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.cube_project(cube_size=1.0 / esc); bpy.ops.object.mode_set(mode='OBJECT')

def vacio(nombre, x, y, z, ry=0.0, padre=None):
    e = bpy.data.objects.new(nombre, None); sc.collection.objects.link(e); e.location = B(x, y, z); e.rotation_euler = Euler((0, 0, ry)); e.parent = padre; return e

def importar(id_, x, y, z, ry=0.0, esc=1.0, padre=None):
    d = f'{A}/modelos/{id_}'
    antes = set(bpy.data.objects)
    if os.path.exists(f'{d}/{id_}.gltf'): bpy.ops.import_scene.gltf(filepath=f'{d}/{id_}.gltf')
    else:
        with bpy.data.libraries.load(f'{d}/{id_}.blend', link=False) as (src, dst): dst.objects = src.objects
        for o in dst.objects:
            if o and o.type in ('MESH', 'EMPTY'): sc.collection.objects.link(o)
    nuevos = [o for o in bpy.data.objects if o not in antes]
    raiz = vacio(f'{id_}_{len(antes)}', x, y, z, ry, padre); raiz.scale = (esc, esc, esc)
    for o in nuevos:
        if o.parent is None: o.parent = raiz
    return raiz

# ---------------- la sala ----------------
X0, X1, Z0, Z1 = 6.0, 18.0, -8.0, 8.0
sala = vacio('sala_youtube', 0, 0, 0)
suelo = caja('suelo', X1 - X0, 0.02, Z1 - Z0, M['parquet'], (X0 + X1) / 2, -0.01, 0, sala, uvesc=0.35)
fondo = caja('pared_fondo', X1 - X0, 3.2, 0.12, M['nogal'], (X0 + X1) / 2, 1.6, -8.16, sala, uvesc=0.4)
caja('rodapie', X1 - X0, 0.08, 0.03, M['negro_mate'], (X0 + X1) / 2, 0.04, -8.09, sala)
caja('led_fondo', X1 - X0, 0.025, 0.03, M['led_calido'], (X0 + X1) / 2, 3.12, -8.08, sala)
# techo invisible para que la luz rebote como en una sala real (solo cuenta en el render)
techo = caja('techo_rebote', X1 - X0 + 1, 0.05, Z1 - Z0 + 1, M['yeso'], (X0 + X1) / 2, 3.25, 0, sala)
techo.visible_camera = False; techo.visible_shadow = False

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
PUESTOS = [('nora', 9.6, -4.6, math.pi + 0.22, False), ('gema', 14.6, -4.6, math.pi - 0.22, True), ('iris', 11.9, 4.2, math.pi, False), ('tito', 9.8, 4.2, math.pi, False), ('paco', 14.0, 4.2, math.pi, True)]

def silla(nombre, padre):
    s = vacio(nombre, 0, 0, 0.78, 0, padre)
    for k in range(5):
        a = k * 2 * math.pi / 5
        brazo = caja(f'{nombre}_pata{k}', 0.05, 0.035, 0.32, M['negro_mate'], math.sin(a) * 0.16, 0.07, math.cos(a) * 0.16, s, bisel=0.012)
        brazo.rotation_euler = Euler((0, 0, a))
        cilindro(f'{nombre}_rueda{k}', 0.028, 0.04, M['plastico'], math.sin(a) * 0.3, 0.035, math.cos(a) * 0.3, s, 16).rotation_euler = Euler((0, math.pi / 2, a))
    cilindro(f'{nombre}_piston', 0.025, 0.36, M['aluminio'], 0, 0.27, 0, s, 24)
    cilindro(f'{nombre}_base', 0.05, 0.05, M['negro_mate'], 0, 0.1, 0, s, 24)
    asiento = caja(f'{nombre}_asiento', 0.5, 0.09, 0.48, M['boucle'], 0, 0.48, 0, s, bisel=0.04, uvesc=2)
    caja(f'{nombre}_bastidor', 0.46, 0.03, 0.42, M['negro_mate'], 0, 0.425, 0, s, bisel=0.01)
    caja(f'{nombre}_soporte', 0.06, 0.42, 0.04, M['negro_mate'], 0, 0.66, 0.27, s, bisel=0.012)
    resp = caja(f'{nombre}_respaldo', 0.46, 0.56, 0.07, M['malla'], 0, 0.98, 0.3, s, bisel=0.03)
    resp.rotation_euler = Euler((math.radians(-10), 0, 0))
    caja(f'{nombre}_lumbar', 0.42, 0.12, 0.05, M['boucle'], 0, 0.8, 0.27, s, bisel=0.02, uvesc=2)
    for sx in (-1, 1):
        caja(f'{nombre}_brazo{sx}', 0.04, 0.22, 0.04, M['negro_mate'], sx * 0.27, 0.6, 0.05, s, bisel=0.01)
        caja(f'{nombre}_apoyo{sx}', 0.07, 0.03, 0.25, M['plastico'], sx * 0.27, 0.72, 0.02, s, bisel=0.012)
    return s

def puesto(id_, x, z, ry, dual):
    p = vacio(f'puesto_{id_}', x, 0, z, ry, sala)
    caja(f'{id_}_tablero', 1.7, 0.035, 0.85, M['roble'], 0, 0.76, 0, p, bisel=0.008, uvesc=0.8)
    for sx in (-1, 1):
        caja(f'{id_}_pata{sx}', 0.05, 0.74, 0.05, M['negro_mate'], sx * 0.8, 0.37, -0.36, p, bisel=0.008)
        caja(f'{id_}_patb{sx}', 0.05, 0.74, 0.05, M['negro_mate'], sx * 0.8, 0.37, 0.36, p, bisel=0.008)
        caja(f'{id_}_patc{sx}', 0.05, 0.05, 0.76, M['negro_mate'], sx * 0.8, 0.025, 0, p, bisel=0.008)
    caja(f'{id_}_faldon', 1.5, 0.2, 0.02, M['negro_mate'], 0, 0.62, -0.38, p)
    mons = [(-0.38, 0.16, 0.72), (0.38, -0.16, 0.72)] if dual else [(0, 0, 0.9)]
    for k, (mx, mr, w) in enumerate(mons):
        mg = vacio(f'{id_}_monitor{k}', mx, 0, -0.22, mr, p)
        caja(f'{id_}_marco{k}', w, 0.44, 0.025, M['plastico'], 0, 1.15, 0, mg, bisel=0.006)
        bmp = bmesh.new(); bmesh.ops.create_grid(bmp, x_segments=1, y_segments=1, size=0.5, calc_uvs=True)
        for v in bmp.verts: v.co = Vector((v.co.x * 2 * (w - 0.03), 0, v.co.y * 2 * 0.41))
        pan = obj_de(bmp, f'pantalla__{id_}__{k}', M['pantalla'], mg); pan.location = B(0, 1.155, 0.0135)
        cilindro(f'{id_}_cuello{k}', 0.018, 0.3, M['aluminio'], 0, 0.93, -0.04, mg, 24)
        caja(f'{id_}_pie{k}', 0.22, 0.012, 0.16, M['aluminio'], 0, 0.784, -0.04, mg, bisel=0.004)
    caja(f'{id_}_teclado', 0.42, 0.018, 0.13, M['teclado'], -0.05, 0.787, 0.2, p, bisel=0.005)
    caja(f'{id_}_raton', 0.06, 0.022, 0.1, M['teclado'], 0.28, 0.788, 0.22, p, bisel=0.01)
    cilindro(f'{id_}_taza', 0.04, 0.1, M['ceramica'], -0.6, 0.83, 0.12, p, 32)
    importar('potted_plant_04', 0.68, 0.778, -0.2, 0.4, 0.55, p)
    if id_ in ('nora', 'paco'): importar('desk_lamp_arm_01', -0.72, 0.778, -0.25, 0.6, 1.0, p)
    silla(f'silla_{id_}', p)

for args in PUESTOS: puesto(*args)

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
def softbox(nombre, x, z, ry):
    g = vacio(nombre, x, 0, z, ry, sala)
    for k in range(3):
        a = k * 2 * math.pi / 3; pata = caja(f'{nombre}_pata{k}', 0.025, 1.0, 0.025, M['negro_mate'], math.sin(a) * 0.22, 0.48, math.cos(a) * 0.22, g); pata.rotation_euler = Euler((math.cos(a) * 0.35, math.sin(a) * 0.35, 0))
    cilindro(f'{nombre}_mastil', 0.015, 0.9, M['negro_mate'], 0, 1.35, 0, g, 16)
    caja(f'{nombre}_caja', 0.62, 0.62, 0.3, M['negro_mate'], 0, 1.85, 0, g, bisel=0.03)
    caja(f'{nombre}_difusor', 0.58, 0.58, 0.01, pbr(nombre + '_luz', color=(1, 0.97, 0.92), emis=(1, 0.96, 0.9), emis_fuerza=6), 0, 1.85, 0.155, g)
softbox('softbox_a', 10.6, -5.7, -0.55)
softbox('softbox_b', 13.4, -5.7, 0.55)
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
w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
wn = w.node_tree.nodes; wl = w.node_tree.links
env = wn.new('ShaderNodeTexEnvironment'); env.image = img(f'{A}/hdri/shanghai_bund_4k.hdr')
map_ = wn.new('ShaderNodeMapping'); tco = wn.new('ShaderNodeTexCoord'); map_.inputs['Rotation'].default_value = (0, 0, math.radians(110))
wl.new(tco.outputs['Generated'], map_.inputs['Vector']); wl.new(map_.outputs['Vector'], env.inputs['Vector'])
wl.new(env.outputs['Color'], wn['Background'].inputs['Color']); wn['Background'].inputs['Strength'].default_value = 0.55
# el cielo solo ilumina y se refleja; la cámara ve un azul noche (el skyline lo pone la oficina)
lp = wn.new('ShaderNodeLightPath'); mx = wn.new('ShaderNodeMixShader'); bg2 = wn.new('ShaderNodeBackground'); bg2.inputs['Color'].default_value = (0.012, 0.018, 0.04, 1)
wl.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); wl.new(wn['Background'].outputs['Background'], mx.inputs[1]); wl.new(bg2.outputs['Background'], mx.inputs[2]); wl.new(mx.outputs['Shader'], wn['World Output'].inputs['Surface'])
def luz(nombre, tipo, x, y, z, energia, color=(1, 0.82, 0.62), tam=0.5, rx=0.0):
    d = bpy.data.lights.new(nombre, tipo); d.energy = energia; d.color = color
    if tipo == 'AREA': d.size = tam
    if tipo in ('POINT', 'SPOT'): d.shadow_soft_size = tam
    o = bpy.data.objects.new(nombre, d); sc.collection.objects.link(o); o.location = B(x, y, z); o.rotation_euler = Euler((rx, 0, 0)); o.parent = sala; return o
for x in (8.6, 12.0, 15.4):
    for z in (-4.4, 4.0): luz(f'techo_{x}_{z}', 'AREA', x, 3.15, z, 260, tam=1.2)
luz('estudio_a', 'AREA', 10.9, 1.9, -5.6, 120, (1, 0.95, 0.88), 0.6)
luz('estudio_b', 'AREA', 13.1, 1.9, -5.6, 120, (1, 0.95, 0.88), 0.6)
for (x, z) in ((9.6, -4.6), (14.0, 4.2)): luz(f'flexo_{x}', 'POINT', x - 0.7, 1.25, z, 25, (1, 0.78, 0.5), 0.08)

# ---------------- cámara y render de prueba ----------------
if RENDER:
    cam = bpy.data.cameras.new('cam'); cam.lens_unit = 'FOV'; cam.angle = math.radians(62)
    co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
    VISTAS = {'general': ((12.6, 5.6, 7.6), (12.0, 0.6, -1.4), 62), 'puesto': ((11.2, 1.55, -2.6), (9.6, 0.95, -4.7), 50), 'estudio': ((12.0, 2.2, -2.2), (12.0, 1.0, -7.2), 55)}
    vp, vt, fov = VISTAS[os.environ.get('VISTA', 'general')]; cam.angle = math.radians(fov)
    pos, tgt = B(*vp), B(*vt)
    co.location = pos; co.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS', '96')); sc.cycles.use_denoising = True
    sc.render.resolution_x = int(os.environ.get('ANCHO', '1080')); sc.render.resolution_y = int(os.environ.get('ALTO', '1350'))
    sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
    sc.render.filepath = RENDER; bpy.ops.render.render(write_still=True)
    print('RENDER', RENDER)
if EXPORT:
    bpy.ops.export_scene.gltf(filepath=EXPORT, export_format='GLB', export_lights=False, export_cameras=False, use_visible=True)
    print('EXPORT', EXPORT)

# ---------------- horneado de luz y exportación para la web ----------------
SALIDA = os.environ.get('SALIDA', '')
if SALIDA:
    os.makedirs(SALIDA, exist_ok=True)
    sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS_LUZ', '128'))
    HORNEAR = {'suelo': 1024, 'pared_fondo': 1024, 'alfombra': 512}
    for nombre, res in HORNEAR.items():
        o = bpy.data.objects[nombre]
        for s2 in bpy.context.selected_objects: s2.select_set(False)
        bpy.context.view_layer.objects.active = o; o.select_set(True)
        # aplicar modificadores (bisel) para que la malla exportada coincida con el horneado
        for mo in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=mo.name)
        luz_uv = o.data.uv_layers.new(name='luz'); o.data.uv_layers.active = luz_uv
        o.data.uv_layers['UVMap'].active_render = True
        bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.uv.lightmap_pack(PREF_MARGIN_DIV=0.3); bpy.ops.object.mode_set(mode='OBJECT')
        im = bpy.data.images.new(f'luz_{nombre}', res, res, float_buffer=True)
        mat = o.active_material; nd = mat.node_tree.nodes.new('ShaderNodeTexImage'); nd.image = im; mat.node_tree.nodes.active = nd
        bpy.ops.object.bake(type='DIFFUSE', pass_filter={'DIRECT', 'INDIRECT'}, margin=8, use_clear=True)
        # mapa de luz ligero: se guarda a la mitad de intensidad en PNG (la web lo multiplica por 2)
        import numpy as np
        px = np.empty(res * res * 4, dtype=np.float32); im.pixels.foreach_get(px); px = px.reshape(-1, 4); px[:, :3] *= 0.5; px[:, 3] = 1
        im2 = bpy.data.images.new(f'luz8_{nombre}', res, res); im2.pixels.foreach_set(px.ravel())
        im2.filepath_raw = f'{SALIDA}/luz_{nombre}.png'; im2.file_format = 'PNG'; im2.save()
        mat.node_tree.nodes.remove(nd)
        print('HORNEADO', nombre, res)
    # texturas a 1k para que la web cargue rápido
    GRANDES = ('herringbone', 'oak_veneer', 'dark_paneled', 'rough_linen', 'curly_teddy', 'marble')
    for im in bpy.data.images:
        if im.name.startswith('luz') or im.size[0] == 0 or im.filepath.endswith('.hdr'): continue
        lado = 1024 if any(g in im.name or g in im.filepath for g in GRANDES) else 512
        if im.size[0] > lado: im.scale(lado, max(1, int(im.size[1] * lado / im.size[0])))
    for nombre in ('techo_rebote',):
        bpy.data.objects[nombre].hide_set(True); bpy.data.objects[nombre].hide_render = True
    for o in list(sc.objects):
        if o.type in ('LIGHT', 'CAMERA'): o.hide_set(True)
    bpy.ops.export_scene.gltf(filepath=f'{SALIDA}/sala_youtube.glb', export_format='GLB', use_visible=True, export_lights=False, export_cameras=False,
                              export_image_format='JPEG', export_jpeg_quality=82, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_apply=True)
    print('EXPORTADO', f'{SALIDA}/sala_youtube.glb')
