# Prueba «calidad cine»: misma calle de A01, versión lluvia nocturna.
# Uso: blender -b --python cine_calle.py -- RES_PCT SAMPLES SALIDA.png
import bpy, math, random, sys, bmesh
from mathutils import Vector
argv = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
PCT = int(argv[0]) if argv else 50; SPP = int(argv[1]) if len(argv) > 1 else 32
OUT = argv[2] if len(argv) > 2 else '/tmp/claude-0/s/057954182303/scratchpad/cur/cine/prueba.png'
PH = '/tmp/claude-0/s/057954182303/scratchpad/blender/ph/'
random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene

# ---------- utilidades
def img(f, col=True):
    i = bpy.data.images.load(PH + f, check_existing=True)
    if not col: i.colorspace_settings.name = 'Non-Color'
    return i
def pbr(nombre, tid, escala=1.0, mojado=0.0, tinte=None, disp=0.0, rough_mul=1.0):
    """Material PBR de Poly Haven (2k) con coordenadas de objeto; 'mojado' añade charcos/brillo de lluvia."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links
    b = N['Principled BSDF']; out = N['Material Output']
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala,)*3
    L.new(tc.outputs['Object'], mp.inputs['Vector'])
    def tex(k, col=True):
        t = N.new('ShaderNodeTexImage'); t.image = img(f'{tid}_{k}_2k.jpg', col); t.projection = 'BOX'; t.projection_blend = 0.2
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = tex('diff'); r = tex('rough', False); n = tex('nor_gl', False)
    col = d.outputs['Color']
    if tinte:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs['Factor'].default_value = 1
        L.new(col, mx.inputs['A']); mx.inputs['B'].default_value = (*tinte, 1); col = mx.outputs['Result']
    nm = N.new('ShaderNodeNormalMap'); L.new(n.outputs['Color'], nm.inputs['Color'])
    rgh = r.outputs['Color']
    if rough_mul != 1.0:
        mm = N.new('ShaderNodeMath'); mm.operation = 'MULTIPLY'; mm.inputs[1].default_value = rough_mul; L.new(rgh, mm.inputs[0]); rgh = mm.outputs[0]
    if mojado > 0:
        # máscara de charcos: ruido grande + altura de la textura
        ns = N.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value = 0.35; ns.inputs['Detail'].default_value = 8
        L.new(mp.outputs['Vector'], ns.inputs['Vector'])
        cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = 0.5; cr.color_ramp.elements[1].position = 0.56
        L.new(ns.outputs['Fac'], cr.inputs['Fac'])
        mk = N.new('ShaderNodeMath'); mk.operation = 'MAXIMUM'; L.new(cr.outputs['Color'], mk.inputs[0]); mk.inputs[1].default_value = mojado*0.35
        # base más oscura cuando está mojada
        dk = N.new('ShaderNodeMix'); dk.data_type = 'RGBA'; dk.blend_type = 'MULTIPLY'; L.new(mk.outputs[0], dk.inputs['Factor'])
        L.new(col, dk.inputs['A']); dk.inputs['B'].default_value = (0.35, 0.35, 0.37, 1); col = dk.outputs['Result']
        rr = N.new('ShaderNodeMix'); rr.data_type = 'FLOAT'; L.new(mk.outputs[0], rr.inputs['Factor'])
        L.new(rgh, rr.inputs['A']); rr.inputs['B'].default_value = 0.03; rgh = rr.outputs['Result']
        # en los charcos el relieve desaparece (agua plana)
        nf = N.new('ShaderNodeMix'); nf.data_type = 'FLOAT'; L.new(mk.outputs[0], nf.inputs['Factor']); nf.inputs['A'].default_value = 1.0; nf.inputs['B'].default_value = 0.05
        L.new(nf.outputs['Result'], nm.inputs['Strength'])
    L.new(col, b.inputs['Base Color']); L.new(rgh, b.inputs['Roughness']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    if disp:
        dt = tex('disp', False); dn = N.new('ShaderNodeDisplacement'); dn.inputs['Scale'].default_value = disp
        L.new(dt.outputs['Color'], dn.inputs['Height']); L.new(dn.outputs['Displacement'], out.inputs['Displacement'])
        m.displacement_method = 'BUMP'
    return m
def mat(nombre, color, rough=0.5, metal=0.0, emis=None, es=0.0, coat=0.0, transm=0.0, alpha=1.0):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    if emis: b.inputs['Emission Color'].default_value = (*emis, 1); b.inputs['Emission Strength'].default_value = es
    if coat: b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = 0.03
    if transm: b.inputs['Transmission Weight'].default_value = transm
    if alpha < 1: b.inputs['Alpha'].default_value = alpha
    return m
def pintura_coche(nombre, color):
    """Pintura metalizada con laca (clearcoat) y escamas metálicas (voronoi diminuto en la normal)."""
    m = mat(nombre, color, 0.32, 0.85, coat=1.0); nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 900
    L.new(tc.outputs['Object'], vo.inputs['Vector'])
    bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.25; bu.inputs['Distance'].default_value = 0.001
    L.new(vo.outputs['Distance'], bu.inputs['Height']); L.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m
def caja(nombre, size, loc, m, bevel=0.0, seg=3, rot=(0,0,0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot); o = bpy.context.object; o.name = nombre
    o.scale = size; bpy.ops.object.transform_apply(scale=True)
    if bevel:
        bm = o.modifiers.new('bv', 'BEVEL'); bm.width = bevel; bm.segments = seg; bm.limit_method = 'ANGLE'
        o.data.shade_smooth() if hasattr(o.data, 'shade_smooth') else bpy.ops.object.shade_smooth()
    o.data.materials.append(m); return o
def cil(nombre, r, h, loc, m, rot=(0,0,0), v=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=h, location=loc, rotation=rot); o = bpy.context.object; o.name = nombre
    bpy.ops.object.shade_smooth(); o.data.materials.append(m); return o

# ---------- materiales
asf = pbr('asfalto', 'asphalt_02', 0.35, mojado=1.0, disp=0.02)
acera_m = pbr('acera', 'concrete_pavement', 0.5, mojado=0.6)
ladrillo = pbr('ladrillo', 'red_brick_03', 0.45, mojado=0.15)
ladrillo2 = pbr('ladrillo2', 'red_brick_03', 0.45, mojado=0.15, tinte=(0.75, 0.7, 0.62))
estuco = pbr('estuco', 'plastered_wall_02', 0.3, tinte=(0.82, 0.76, 0.66))
estuco2 = pbr('estuco2', 'plastered_wall_02', 0.3, tinte=(0.55, 0.62, 0.66))
oxido = pbr('oxido', 'rusty_metal_02', 1.0)
hierro = mat('hierro', (0.03, 0.03, 0.035), 0.35, 1.0)
marco = mat('marco', (0.12, 0.1, 0.08), 0.5)
piedra = mat('piedra', (0.55, 0.52, 0.47), 0.7)
cristal_osc = mat('cristal_osc', (0.01, 0.012, 0.015), 0.02, 0.0, coat=0.0)
luz_vent = [mat('vent%d' % i, (1, 0.8, 0.5), 0.5, emis=c, es=e) for i, (c, e) in enumerate([((1, 0.6, 0.3), 2.2), ((1, 0.72, 0.42), 1.6), ((0.7, 0.8, 1), 1.2)])]
pint = pintura_coche('pintura', (0.55, 0.02, 0.02))
goma = mat('goma', (0.015, 0.015, 0.015), 0.7); llanta = mat('llanta', (0.8, 0.8, 0.82), 0.18, 1.0)
cristal_coche = mat('cristal_coche', (0.0, 0.0, 0.0), 0.0, 0.0, coat=1.0)
faro = mat('faro', (1, 1, 1), 0.1, emis=(1, 0.95, 0.85), es=40); piloto = mat('piloto', (0.5, 0, 0), 0.2, emis=(1, 0.02, 0.01), es=25)
lampara = mat('lampara', (1, 0.8, 0.5), 0.3, emis=(1, 0.7, 0.4), es=60)
lluvia_m = mat('lluvia', (0.8, 0.85, 0.9), 0.0, emis=(0.7, 0.78, 0.9), es=0.25, alpha=0.18)
basura = mat('bolsa', (0.02, 0.02, 0.02), 0.25, coat=0.5)
cubo = mat('contenedor', (0.05, 0.2, 0.08), 0.45, 0.3)

# ---------- calle (eje Y), coche en el origen
caja('asfalto', (12, 140, 0.2), (0, 0, -0.1), asf)
for sx in (-1, 1):
    caja('acera', (3.6, 140, 0.18), (sx*7.8, 0, 0.09), acera_m, 0.01, 2)
    caja('bordillo', (0.25, 140, 0.2), (sx*6.0, 0, 0.1), piedra, 0.03, 3)
# líneas pintadas gastadas
linea = mat('linea', (0.85, 0.82, 0.7), 0.4)
for y in range(-60, 60, 6): caja('raya', (0.14, 3.0, 0.004), (0, y, 0.002), linea)
# alcantarilla
caja('rejilla', (0.9, 0.5, 0.01), (-4.8, 3.5, 0.004), hierro)

# ---------- edificios con detalle por código
def edificio(x0, y0, ancho, alto, lado, mfach, plantas):
    """Fachada que mira hacia la calle (lado=+1 → mira a -X)."""
    prof = 10
    caja('ed', (prof, ancho, alto), (x0 + lado*prof/2, y0, alto/2), mfach)
    fx = x0 - lado*0.01  # cara de la fachada
    hp = (alto - 1.2) / plantas
    caja('cornisa', (0.5, ancho+0.3, 0.35), (fx - lado*0.2, y0, alto - 0.2), piedra, 0.05, 2)
    caja('zocalo', (0.15, ancho, 0.9), (fx - lado*0.05, y0, 0.45), piedra, 0.02, 2)
    nv = max(2, int(ancho / 2.6))
    for p in range(plantas):
        z = 1.6 + p*hp + hp*0.45
        if p > 0: caja('imposta', (0.18, ancho, 0.12), (fx - lado*0.08, y0, 1.2 + p*hp), piedra, 0.02, 2)
        for k in range(nv):
            y = y0 - ancho/2 + (k + 0.5)*ancho/nv
            w, h = 1.1, hp*0.55
            caja('hueco', (0.06, w+0.16, h+0.16), (fx - lado*0.02, y, z), marco, 0.01, 1)
            encendida = random.random() < 0.38
            caja('vidrio', (0.05, w, h), (fx - lado*0.03, y, z), random.choice(luz_vent) if encendida else cristal_osc)
            caja('parteluz', (0.07, 0.05, h), (fx - lado*0.06, y, z), marco)
            caja('alfeizar', (0.28, w+0.3, 0.07), (fx - lado*0.12, y, z - h/2 - 0.05), piedra, 0.015, 2)
            if encendida and random.random() < 0.5:  # luz que sale de la ventana
                bpy.ops.object.light_add(type='AREA', location=(fx - lado*0.4, y, z)); l = bpy.context.object
                l.data.size = 1.0; l.data.energy = 25; l.data.color = (1, 0.7, 0.4); l.rotation_euler = (0, math.radians(-90*lado), 0)
    return fx
random.seed(3)
for lado, xs in ((1, 9.6), (-1, -9.6)):
    y = -50
    while y < 60:
        a = random.uniform(9, 14); alto = random.uniform(14, 24); pl = int(alto // 3.6)
        edificio(xs, y + a/2, a, alto, lado, random.choice([ladrillo, ladrillo2, estuco, estuco2]), pl)
        y += a + 0.05
# escalera de incendios en el edificio de la izquierda cercano
for p in range(4):
    z = 4.5 + p*3.3
    caja('rellano', (1.2, 3.2, 0.05), (-9.0, -2.5, z), hierro)
    for yy in (-4.1, -0.9): caja('barrote', (0.04, 0.04, 1.0), (-8.45, yy, z + 0.5), hierro)
    caja('baranda', (0.04, 3.2, 0.04), (-8.45, -2.5, z + 1.0), hierro)
    caja('tramo', (0.9, 3.4, 0.05), (-9.0, -2.5, z + 1.65), hierro, rot=(math.radians(44), 0, 0))

# ---------- farolas con luz volumétrica
def farola(x, y, lado):
    cil('poste', 0.09, 6.0, (x, y, 3.0), oxido)
    caja('brazo', (1.3, 0.08, 0.08), (x - lado*0.6, y, 5.9), oxido)
    caja('cabeza', (0.55, 0.32, 0.14), (x - lado*1.2, y, 5.82), hierro, 0.03, 2)
    caja('bombilla', (0.45, 0.24, 0.03), (x - lado*1.2, y, 5.74), lampara)
    bpy.ops.object.light_add(type='SPOT', location=(x - lado*1.2, y, 5.68)); l = bpy.context.object
    l.data.energy = 2600; l.data.spot_size = math.radians(95); l.data.spot_blend = 0.6; l.data.color = (1, 0.72, 0.42)
    l.data.shadow_soft_size = 0.15
for y, lado in ((-1.5, 1), (14, -1), (-18, -1), (30, 1), (-34, 1)):
    farola(lado*6.6, y, lado)

# ---------- props
for i, (x, y) in enumerate([(-6.9, 6.0), (-7.2, 6.6), (-6.7, 7.1)]):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=3, radius=0.38, location=(x, y, 0.5)); o = bpy.context.object
    o.scale = (1, 0.9, 0.75); o.modifiers.new('d', 'DISPLACE').strength = 0.08; bpy.ops.object.shade_smooth(); o.data.materials.append(basura)
caja('contenedor', (1.4, 2.0, 1.3), (-7.6, 9.5, 0.83), cubo, 0.06, 3)

# ---------- coche (misma posición que en A01: en el origen, a lo largo de Y)
def coche_bonito(loc=(0, 0, 0)):
    bpy.ops.object.empty_add(location=loc); raiz = bpy.context.object
    def parte(nombre, size, l, m, bev, sub=2):
        o = caja(nombre, size, l, m, bev, 4); o.parent = raiz
        s = o.modifiers.new('s', 'SUBSURF'); s.levels = 1; s.render_levels = sub; return o
    cuerpo = parte('carroceria', (1.86, 4.5, 0.62), (0, 0, 0.66), pint, 0.24)
    cab = parte('cabina', (1.6, 2.2, 0.56), (0, -0.3, 1.18), pint, 0.26)
    cab.data.vertices.foreach_get  # (forma ya suavizada por bevel+subsurf)
    lun = parte('lunas', (1.63, 2.0, 0.42), (0, -0.3, 1.2), cristal_coche, 0.18)
    for sx in (-1, 1):
        for sy in (-1.42, 1.45):
            bpy.ops.mesh.primitive_torus_add(major_radius=0.27, minor_radius=0.11, location=(sx*0.86, sy, 0.38), rotation=(0, math.radians(90), 0))
            t = bpy.context.object; t.scale = (1, 1, 1.5); bpy.ops.object.shade_smooth(); t.data.materials.append(goma); t.parent = raiz
            r = cil('llanta', 0.22, 0.2, (sx*0.87, sy, 0.38), llanta, rot=(0, math.radians(90), 0)); r.parent = raiz
            for k in range(5):
                a = k*2*math.pi/5
                rr = caja('radio', (0.04, 0.05, 0.36), (sx*0.98, sy, 0.38), hierro, rot=(a, 0, 0)); rr.parent = raiz
        f = caja('faro', (0.4, 0.05, 0.12), (sx*0.6, 2.24, 0.76), faro, 0.03, 2); f.parent = raiz
        p = caja('piloto', (0.42, 0.05, 0.12), (sx*0.6, -2.24, 0.8), piloto, 0.03, 2); p.parent = raiz
        e = caja('retrovisor', (0.18, 0.1, 0.1), (sx*0.95, 0.55, 1.05), pint, 0.03, 2); e.parent = raiz
    caja('parachoques', (1.9, 0.2, 0.2), (0, 2.28, 0.42), hierro, 0.06, 3).parent = raiz
    caja('parachoques', (1.9, 0.2, 0.2), (0, -2.28, 0.42), hierro, 0.06, 3).parent = raiz
    # haces de los faros
    for sx in (-1, 1):
        bpy.ops.object.light_add(type='SPOT', location=(sx*0.6, 2.3, 0.76), rotation=(math.radians(-95), 0, math.radians(180)))
        l = bpy.context.object; l.data.energy = 900; l.data.spot_size = math.radians(40); l.data.spot_blend = 0.5; l.data.color = (1, 0.95, 0.85); l.parent = raiz
    return raiz
coche_bonito()

# ---------- lluvia: gotas alargadas instanciadas en vértices
bpy.ops.mesh.primitive_cylinder_add(vertices=6, radius=0.0035, depth=0.45, location=(0, 0, -50)); gota = bpy.context.object; gota.data.materials.append(lluvia_m)
gota.rotation_euler = (math.radians(8), 0, 0)
me = bpy.data.meshes.new('lluvia_pts'); bm = bmesh.new()
n = 0
while n < 9000:
    p = Vector((random.uniform(-9, 9), random.uniform(-25, 22), random.uniform(0, 14)))
    if (p - Vector((6.6, 7.6, 1.0))).length < 2.5: continue
    bm.verts.new(p); n += 1
bm.to_mesh(me); bm.free()
pts = bpy.data.objects.new('lluvia', me); sc.collection.objects.link(pts)
gota.parent = pts; gota.location = (0, 0, 0); pts.instance_type = 'VERTS'
for ob in (gota,): ob.visible_shadow = False; ob.visible_diffuse = False
# salpicaduras: anillos finos en el suelo
spl = mat('salpicadura', (0.9, 0.95, 1), 0.0, emis=(0.6, 0.7, 0.8), es=0.4, alpha=0.4)
for i in range(0):
    bpy.ops.mesh.primitive_torus_add(major_radius=random.uniform(0.03, 0.09), minor_radius=0.004, location=(random.uniform(-5.5, 5.5), random.uniform(-8, 12), 0.01))
    bpy.context.object.data.materials.append(spl)

# ---------- cielo nocturno + niebla volumétrica
w = bpy.data.worlds.new('noche'); sc.world = w; w.use_nodes = True; N = w.node_tree.nodes
env = N.new('ShaderNodeTexEnvironment'); env.image = img('satara_night_2k.hdr')
w.node_tree.links.new(env.outputs['Color'], N['Background'].inputs['Color']); N['Background'].inputs['Strength'].default_value = 0.6
# volumen solo en la zona de la calle (más barato que en todo el mundo)
caja('niebla', (19, 80, 16), (0, 5, 8), mat('vol', (1, 1, 1)))
v = bpy.data.objects['niebla']; vm = bpy.data.materials.new('niebla_m'); vm.use_nodes = True; vn = vm.node_tree.nodes
vn.remove(vn['Principled BSDF']); pv = vn.new('ShaderNodeVolumePrincipled'); pv.inputs['Density'].default_value = 0.018
pv.inputs['Anisotropy'].default_value = 0.55
vm.node_tree.links.new(pv.outputs[0], vn['Material Output'].inputs['Volume']); v.data.materials[0] = vm

# ---------- cámara: mismo encuadre que A01 c1 (7.5, 9, 1.2) → (0, 0, 1.4), 28 mm
bpy.ops.object.camera_add(location=(6.6, 7.6, 1.0)); cam = bpy.context.object; sc.camera = cam
cam.data.lens = 26; cam.data.sensor_fit = 'VERTICAL'
d = Vector((-0.2, -0.6, 1.55)) - cam.location; cam.rotation_euler = d.to_track_quat('-Z', 'Y').to_euler()
cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (Vector((0, 0, 0.9)) - cam.location).length; cam.data.dof.aperture_fstop = 2.8

# ---------- render
r = sc.render; r.engine = 'CYCLES'; r.resolution_x = 1080; r.resolution_y = 1920; r.resolution_percentage = PCT
sc.cycles.samples = SPP; sc.cycles.use_denoising = True; sc.cycles.device = 'CPU'
sc.cycles.volume_step_rate = 4.0; sc.cycles.max_bounces = 6; sc.cycles.transparent_max_bounces = 16
try: sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'
except Exception: pass
sc.view_settings.exposure = 0.25
import sys; sys.path.insert(0,'/tmp/claude-0/s/057954182303/scratchpad/cur/tools'); import cine3d as C3
C3.cine(sc, niebla_fuerza=0.0, glare=0.9, umbral=0.7, look='AgX - Punchy', exposicion=0.25, mblur=True)
r.use_motion_blur = True
r.filepath = OUT; r.image_settings.file_format = 'PNG'
bpy.ops.wm.save_as_mainfile(filepath=OUT.replace('.png', '.blend'))
bpy.ops.render.render(write_still=True)
print('RENDER OK', OUT)
