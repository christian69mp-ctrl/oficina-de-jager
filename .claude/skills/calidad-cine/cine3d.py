# «Calidad cine» para escenas Blender (Cycles, gratis, todo con código).
# Uso en una escena:  import cine3d as C;  ...construir escena...;  C.cine(sc, cam_foco=[(cam, obj, 2.8)])
# Qué añade:
#  - Gradación AgX con contraste, exposición, filtro de película suave y desenfoque de movimiento real.
#  - Niebla atmosférica por profundidad (pase Mist) -> perspectiva aérea, profundidad, «aire».
#  - Bloom/fog glow en las luces y reflejos fuertes, aberración cromática sutil de lente.
#  - Profundidad de campo enfocada a un objeto (sigue al objeto aunque se mueva).
#  - Helpers de materiales: PBR de Poly Haven (box projection), asfalto mojado con charcos,
#    pintura de coche con laca y escamas, hojas con translucidez, cristal, metal cepillado.
#  - Viñeta y grano se añaden en el montaje (post3d.py, opción "cine": true) para no recalcular.
import bpy, math
PH = '/tmp/claude-0/s/057954182303/scratchpad/blender/ph/'  # cámbialo a tu carpeta de texturas Poly Haven

def cine(sc, niebla=(0.70, 0.76, 0.84), niebla_ini=60.0, niebla_prof=1500.0, niebla_fuerza=0.25,
         glare=0.6, umbral=1.0, dispersion=0.006, look='AgX - Medium High Contrast', exposicion=0.0,
         mblur=True, mblur_shutter=0.5, cam_foco=None, bounces=(6, 3, 3, 4)):
    """Aplica el acabado cine a la escena. cam_foco: lista de (camara, objeto_o_None, fstop)."""
    cy = sc.cycles
    cy.max_bounces, cy.diffuse_bounces, cy.glossy_bounces, cy.transmission_bounces = bounces
    cy.use_denoising = True
    try: cy.denoiser = 'OPENIMAGEDENOISE'
    except Exception: pass
    cy.filter_width = 1.2
    cy.caustics_reflective = False; cy.caustics_refractive = False
    try:
        sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = look
    except Exception: pass
    sc.view_settings.exposure = exposicion
    sc.render.use_motion_blur = mblur; sc.render.motion_blur_shutter = mblur_shutter
    for cam, obj, f in (cam_foco or []):
        cam.data.dof.use_dof = True; cam.data.dof.aperture_fstop = f
        if obj is not None: cam.data.dof.focus_object = obj
    # --- compositor: niebla por profundidad + bloom + lente
    if sc.world is None:
        sc.world = bpy.data.worlds.new('mundo')
    sc.world.mist_settings.start = niebla_ini; sc.world.mist_settings.depth = niebla_prof
    sc.world.mist_settings.falloff = 'QUADRATIC'
    vl = sc.view_layers[0]; vl.use_pass_mist = True
    ng = bpy.data.node_groups.new('cine', 'CompositorNodeTree')
    ng.interface.new_socket('Image', in_out='OUTPUT', socket_type='NodeSocketColor')
    N = ng.nodes; L = ng.links
    rl = N.new('CompositorNodeRLayers'); rl.scene = sc
    out = N.new('NodeGroupOutput')
    img = rl.outputs['Image']
    if niebla_fuerza > 0:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        mul = N.new('ShaderNodeMath'); mul.operation = 'MULTIPLY'; mul.inputs[1].default_value = niebla_fuerza
        L.new(rl.outputs['Mist'], mul.inputs[0])
        L.new(mul.outputs[0], mx.inputs[0])
        L.new(img, mx.inputs[6]); mx.inputs[7].default_value = (*niebla, 1)
        img = mx.outputs[2]
    if glare > 0:
        gl = N.new('CompositorNodeGlare')
        try: gl.inputs['Type'].default_value = 'Bloom'
        except Exception:
            try: gl.inputs['Type'].default_value = 'Fog Glow'
            except Exception: pass
        gl.inputs['Threshold'].default_value = umbral
        gl.inputs['Strength'].default_value = glare
        try: gl.inputs['Quality'].default_value = 'Medium'
        except Exception: pass
        L.new(img, gl.inputs['Image']); img = gl.outputs['Image']
    if dispersion > 0:
        ld = N.new('CompositorNodeLensdist')
        ld.inputs['Dispersion'].default_value = dispersion; ld.inputs['Distortion'].default_value = 0.0
        L.new(img, ld.inputs['Image']); img = ld.outputs['Image']
    L.new(img, out.inputs[0])
    sc.compositing_node_group = ng
    try: sc.render.use_compositing = True
    except Exception: pass
    return ng

# ---------------- materiales
def _tc_box(N, L, escala):
    tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (escala,)*3
    L.new(tc.outputs['Object'], mp.inputs['Vector']); return mp

def pbr(nombre, base, escala=0.5, res='2k', tinte=None, rough_mult=1.0, bump=0.6, proy='BOX'):
    """Material PBR de Poly Haven (base p.ej. 'red_brick_03'). Archivos en PH: base_diff_2k.jpg, _rough_, _nor_gl_."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    mp = _tc_box(N, L, escala)
    def tex(suf, col=True):
        t = N.new('ShaderNodeTexImage'); t.image = bpy.data.images.load(f'{PH}{base}_{suf}_{res}.jpg', check_existing=True)
        t.projection = proy; t.projection_blend = 0.25
        if not col: t.image.colorspace_settings.name = 'Non-Color'
        L.new(mp.outputs['Vector'], t.inputs['Vector']); return t
    d = tex('diff'); r = tex('rough', False); n = tex('nor_gl', False)
    col = d.outputs['Color']
    if tinte:
        mx = N.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'; mx.inputs[0].default_value = 1.0
        L.new(col, mx.inputs[6]); mx.inputs[7].default_value = (*tinte, 1); col = mx.outputs[2]
    L.new(col, b.inputs['Base Color'])
    rm = N.new('ShaderNodeMath'); rm.operation = 'MULTIPLY'; rm.inputs[1].default_value = rough_mult
    L.new(r.outputs['Color'], rm.inputs[0]); L.new(rm.outputs[0], b.inputs['Roughness'])
    nm = N.new('ShaderNodeNormalMap'); nm.inputs['Strength'].default_value = bump
    L.new(n.outputs['Color'], nm.inputs['Color']); L.new(nm.outputs['Normal'], b.inputs['Normal'])
    return m

def asfalto_mojado(nombre='asfalto_mojado', escala=0.25, charcos=0.45, res='2k'):
    """Asfalto PBR con charcos (máscara de ruido): en el charco base más oscura, rugosidad 0.03 y normal plana."""
    m = pbr(nombre, 'asphalt_02', escala, res)
    nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    tc = N.new('ShaderNodeTexCoord'); no = N.new('ShaderNodeTexNoise'); no.inputs['Scale'].default_value = 0.35; no.inputs['Detail'].default_value = 4
    L.new(tc.outputs['Object'], no.inputs['Vector'])
    cr = N.new('ShaderNodeValToRGB'); cr.color_ramp.elements[0].position = charcos; cr.color_ramp.elements[1].position = charcos + 0.06
    cr.color_ramp.elements[0].color = (0, 0, 0, 1); cr.color_ramp.elements[1].color = (1, 1, 1, 1)
    L.new(no.outputs['Fac'], cr.inputs['Fac']); mask = cr.outputs['Color']
    # rugosidad: mezcla entre la del mapa y 0.03
    rough_src = b.inputs['Roughness'].links[0].from_socket
    mr = N.new('ShaderNodeMix'); mr.data_type = 'FLOAT'; L.new(mask, mr.inputs[0]); L.new(rough_src, mr.inputs[2]); mr.inputs[3].default_value = 0.03
    L.new(mr.outputs[0], b.inputs['Roughness'])
    col_src = b.inputs['Base Color'].links[0].from_socket
    mc = N.new('ShaderNodeMix'); mc.data_type = 'RGBA'; mc.blend_type = 'MULTIPLY'
    L.new(mask, mc.inputs[0]); L.new(col_src, mc.inputs[6]); mc.inputs[7].default_value = (0.35, 0.35, 0.37, 1)
    L.new(mc.outputs[2], b.inputs['Base Color'])
    nrm_src = b.inputs['Normal'].links[0].from_node
    inv = N.new('ShaderNodeMath'); inv.operation = 'SUBTRACT'; inv.inputs[0].default_value = 1.0
    L.new(mask, inv.inputs[1]); L.new(inv.outputs[0], nrm_src.inputs['Strength'])
    return m

def pintura(nombre, color, escamas=True, metal=0.35):
    """Pintura de coche: base metalizada + laca (clearcoat) + escamas (voronoi diminuto en la normal)."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; nt = m.node_tree; N = nt.nodes; L = nt.links; b = N['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = metal; b.inputs['Roughness'].default_value = 0.32
    b.inputs['Coat Weight'].default_value = 1.0; b.inputs['Coat Roughness'].default_value = 0.03
    if escamas:
        tc = N.new('ShaderNodeTexCoord'); vo = N.new('ShaderNodeTexVoronoi'); vo.inputs['Scale'].default_value = 900
        L.new(tc.outputs['Object'], vo.inputs['Vector'])
        bu = N.new('ShaderNodeBump'); bu.inputs['Strength'].default_value = 0.12; bu.inputs['Distance'].default_value = 0.001
        L.new(vo.outputs['Distance'], bu.inputs['Height']); L.new(bu.outputs['Normal'], b.inputs['Normal'])
    return m

def hojas(nombre, color=(0.12, 0.35, 0.06), trans=0.35):
    """Hojas/hierba con translucidez (la luz atraviesa a contraluz) y algo de brillo."""
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = 0.55
    try:
        b.inputs['Subsurface Weight'].default_value = 0.0
        b.inputs['Transmission Weight'].default_value = trans * 0.3
    except Exception: pass
    try: b.inputs['Sheen Weight'].default_value = 0.2
    except Exception: pass
    return m

def cristal(nombre, color=(0.9, 0.95, 1.0), rough=0.0, ior=1.5):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Roughness'].default_value = rough
    b.inputs['Transmission Weight'].default_value = 1.0; b.inputs['IOR'].default_value = ior
    return m

def metal_cepillado(nombre, color=(0.75, 0.75, 0.78), rough=0.3, aniso=0.6):
    m = bpy.data.materials.new(nombre); m.use_nodes = True; b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*color, 1); b.inputs['Metallic'].default_value = 1.0; b.inputs['Roughness'].default_value = rough
    try: b.inputs['Anisotropic'].default_value = aniso
    except Exception: pass
    return m

def bisel(o, ancho=0.02, seg=3):
    """Bordes biselados (capta brillos en las aristas: lo que separa un render 'de juguete' de uno cuidado)."""
    if o.type != 'MESH': return
    bm = o.modifiers.new('bisel', 'BEVEL'); bm.width = ancho; bm.segments = seg; bm.limit_method = 'ANGLE'
    try: bm.harden_normals = True
    except Exception: pass

def biselar_todo(ancho=0.015, seg=2, excluir=()):
    for o in bpy.data.objects:
        if o.type == 'MESH' and not any(e in o.name for e in excluir) and not any(md.type == 'BEVEL' for md in o.modifiers):
            if len(o.data.vertices) <= 64:       # solo cajas/primitivas sencillas
                bisel(o, ancho, seg)
