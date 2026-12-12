# Módulo común de las salas del ático: materiales PBR (Poly Haven), muebles modelados, luz, horneado y exportación.
# Coordenadas: se escriben como en la oficina 3D (x derecha, y arriba, z hacia delante) y se convierten a Blender.
import bpy, bmesh, math, os, sys
from mathutils import Vector, Euler

A = os.environ.get('ASSETS', '/home/user/atico/assets')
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

def pbr(nombre, tex=None, escala=1.0, color=None, rough=0.5, metal=0.0, emis=None, emis_fuerza=0.0, alpha=1.0, trans=0.0, coat=0.0, tinte=None):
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
        if dif and tinte:
            # el tinte se aplica sobre la propia imagen para que también llegue a la web (glTF no exporta nodos de mezcla)
            import numpy as np
            src = dif.image; w_, h_ = src.size; px = np.empty(w_ * h_ * 4, dtype=np.float32); src.pixels.foreach_get(px); px = px.reshape(-1, 4)
            col = np.array(tinte[0], dtype=np.float32); px[:, :3] = px[:, :3] * (1 - tinte[1]) + col * tinte[1]
            nuevo = bpy.data.images.new(f'{tex}_tinte_{nombre}', w_, h_); nuevo.pixels.foreach_set(px.ravel())
            ruta = f'{d}_Diffuse_tinte_{nombre}.png'; nuevo.filepath_raw = ruta; nuevo.file_format = 'PNG'; nuevo.save()
            dif.image = nuevo; l.new(dif.outputs['Color'], p.inputs['Base Color'])
        elif dif: l.new(dif.outputs['Color'], p.inputs['Base Color'])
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
    'boucle': pbr('boucle', 'rough_linen', 2.5, rough=0.9, tinte=((0.11, 0.115, 0.125), 0.75)),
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


# ---------------- muebles comunes ----------------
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

def puesto(id_, x, z, ry, dual, sala, lampara=False, y=0.0):
    p = vacio(f'puesto_{id_}', x, y, z, ry, sala)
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
        mxx = max(abs(v.co.x) for v in bmp.verts) or 1; mxy = max(abs(v.co.y) for v in bmp.verts) or 1
        for v in bmp.verts: v.co = Vector((v.co.x / mxx * (w - 0.03) / 2, 0, v.co.y / mxy * 0.41 / 2))
        pan = obj_de(bmp, f'pantalla__{id_}__{k}', M['pantalla'], mg); pan.location = B(0, 1.155, 0.0135)
        cilindro(f'{id_}_cuello{k}', 0.018, 0.3, M['aluminio'], 0, 0.93, -0.04, mg, 24)
        caja(f'{id_}_pie{k}', 0.22, 0.012, 0.16, M['aluminio'], 0, 0.784, -0.04, mg, bisel=0.004)
    caja(f'{id_}_teclado', 0.42, 0.018, 0.13, M['teclado'], -0.05, 0.787, 0.2, p, bisel=0.005)
    caja(f'{id_}_raton', 0.06, 0.022, 0.1, M['teclado'], 0.28, 0.788, 0.22, p, bisel=0.01)
    cilindro(f'{id_}_taza', 0.04, 0.1, M['ceramica'], -0.6, 0.83, 0.12, p, 32)
    importar('potted_plant_04', 0.68, 0.778, -0.2, 0.4, 0.55, p)
    if lampara: importar('desk_lamp_arm_01', -0.72, 0.778, -0.25, 0.6, 1.0, p)
    silla(f'silla_{id_}', p)

def softbox(nombre, x, z, ry, sala):
    g = vacio(nombre, x, 0, z, ry, sala)
    for k in range(3):
        a = k * 2 * math.pi / 3; pata = caja(f'{nombre}_pata{k}', 0.025, 1.0, 0.025, M['negro_mate'], math.sin(a) * 0.22, 0.48, math.cos(a) * 0.22, g); pata.rotation_euler = Euler((math.cos(a) * 0.35, math.sin(a) * 0.35, 0))
    cilindro(f'{nombre}_mastil', 0.015, 0.9, M['negro_mate'], 0, 1.35, 0, g, 16)
    caja(f'{nombre}_caja', 0.62, 0.62, 0.3, M['negro_mate'], 0, 1.85, 0, g, bisel=0.03)
    caja(f'{nombre}_difusor', 0.58, 0.58, 0.01, pbr(nombre + '_luz', color=(1, 0.97, 0.92), emis=(1, 0.96, 0.9), emis_fuerza=6), 0, 1.85, 0.155, g)

# ---------------- luz ----------------
def luz(nombre, tipo, x, y, z, energia, color=(1, 0.82, 0.62), tam=0.5, rx=0.0, padre=None):
    d = bpy.data.lights.new(nombre, tipo); d.energy = energia; d.color = color
    if tipo == 'AREA': d.size = tam
    if tipo in ('POINT', 'SPOT'): d.shadow_soft_size = tam
    o = bpy.data.objects.new(nombre, d); sc.collection.objects.link(o); o.location = B(x, y, z); o.rotation_euler = Euler((rx, 0, 0)); o.parent = padre; return o

def mundo(rot=110, fuerza=0.55):
    """Cielo HDRI de ciudad: ilumina y se refleja, pero la cámara ve azul noche (el skyline lo pone la oficina)."""
    w = bpy.data.worlds.new('mundo'); sc.world = w; w.use_nodes = True
    wn = w.node_tree.nodes; wl = w.node_tree.links
    env = wn.new('ShaderNodeTexEnvironment'); env.image = img(f'{A}/hdri/shanghai_bund_4k.hdr')
    map_ = wn.new('ShaderNodeMapping'); tco = wn.new('ShaderNodeTexCoord'); map_.inputs['Rotation'].default_value = (0, 0, math.radians(rot))
    wl.new(tco.outputs['Generated'], map_.inputs['Vector']); wl.new(map_.outputs['Vector'], env.inputs['Vector'])
    wl.new(env.outputs['Color'], wn['Background'].inputs['Color']); wn['Background'].inputs['Strength'].default_value = fuerza
    lp = wn.new('ShaderNodeLightPath'); mx = wn.new('ShaderNodeMixShader'); bg2 = wn.new('ShaderNodeBackground'); bg2.inputs['Color'].default_value = (0.012, 0.018, 0.04, 1)
    wl.new(lp.outputs['Is Camera Ray'], mx.inputs['Fac']); wl.new(wn['Background'].outputs['Background'], mx.inputs[1]); wl.new(bg2.outputs['Background'], mx.inputs[2]); wl.new(mx.outputs['Shader'], wn['World Output'].inputs['Surface'])

def techo_rebote(sala, x0, x1, z0, z1):
    t = caja('techo_rebote', x1 - x0 + 1, 0.05, z1 - z0 + 1, M['yeso'], (x0 + x1) / 2, 3.25, (z0 + z1) / 2, sala)
    t.visible_camera = False; t.visible_shadow = False; return t

def finalizar(VISTAS, HORNEAR, nombre_glb, sala):
    # ---------------- cámara y render de prueba ----------------
    if RENDER:
        cam = bpy.data.cameras.new('cam'); cam.lens_unit = 'FOV'; cam.angle = math.radians(62)
        co = bpy.data.objects.new('cam', cam); sc.collection.objects.link(co)
        vp, vt, fov = VISTAS[os.environ.get('VISTA', 'general')]; cam.angle = math.radians(fov)
        pos, tgt = B(*vp), B(*vt)
        co.location = pos; co.rotation_euler = (tgt - pos).to_track_quat('-Z', 'Y').to_euler(); sc.camera = co
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS', '96')); sc.cycles.use_denoising = True
        sc.render.resolution_x = int(os.environ.get('ANCHO', '1080')); sc.render.resolution_y = int(os.environ.get('ALTO', '1350'))
        sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Medium High Contrast'
        sc.render.filepath = RENDER; bpy.ops.render.render(write_still=True)
        print('RENDER', RENDER)
    
    # ---------------- horneado de luz y exportación para la web ----------------
    SALIDA = os.environ.get('SALIDA', '')
    if SALIDA:
        os.makedirs(SALIDA, exist_ok=True)
        sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = int(os.environ.get('MUESTRAS_LUZ', '128'))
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
        GRANDES = ('herringbone', 'oak_veneer', 'dark_paneled', 'rough_linen', 'curly_teddy', 'marble', 'walnut', 'concrete', 'plaster', 'terrazzo', 'parquet')
        for im in bpy.data.images:
            if im.name.startswith('luz') or im.size[0] == 0 or im.filepath.endswith('.hdr'): continue
            lado = 1024 if any(g in im.name or g in im.filepath for g in GRANDES) else 512
            if im.size[0] > lado: im.scale(lado, max(1, int(im.size[1] * lado / im.size[0])))
        for o in list(sc.objects):
            if o.name.startswith('techo_rebote'): o.hide_set(True); o.hide_render = True
        for o in list(sc.objects):
            if o.type in ('LIGHT', 'CAMERA'): o.hide_set(True)
        bpy.ops.export_scene.gltf(filepath=f'{SALIDA}/{nombre_glb}', export_format='GLB', use_visible=True, export_lights=False, export_cameras=False,
                                  export_image_format='JPEG', export_jpeg_quality=82, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_apply=True)
        print('EXPORTADO', f'{SALIDA}/{nombre_glb}')
    