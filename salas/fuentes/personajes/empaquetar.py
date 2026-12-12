# Une el personaje con esqueleto de Meshy y sus animaciones en un solo GLB ligero para la web.
# Uso: blender -b -P empaquetar.py -- carpeta salida.glb
import bpy, sys, os
a = sys.argv[sys.argv.index('--') + 1:]
carpeta, salida = a[0], a[1]
CLIPS = {0: 'idle', 1: 'andar', 32: 'sentada', 307: 'sentada_habla', 313: 'habla', 47: 'escucha', 342: 'beber', 312: 'telefono',
         33: 'sentada', 30: 'andar', 11: 'idle1', 12: 'idle2', 243: 'idle3', 314: 'habla2', 28: 'saludo', 121: 'andar_pensando', 304: 'celebra', 338: 'mirar', 36: 'pensar'}
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(carpeta, 'rig.glb'))
arm = next(o for o in bpy.context.scene.objects if o.type == 'ARMATURE')
malla = next(o for o in bpy.context.scene.objects if o.type == 'MESH')
for ac in list(bpy.data.actions): bpy.data.actions.remove(ac)
arm.animation_data_clear()
pistas = []
for f in sorted(os.listdir(carpeta)):
    if not (f.startswith('anim_') and f.endswith('.glb')): continue
    aid = int(f[5:-4]); nombre = CLIPS.get(aid, f'clip{aid}')
    antes = set(bpy.data.objects); antes_ac = set(bpy.data.actions)
    bpy.ops.import_scene.gltf(filepath=os.path.join(carpeta, f))
    nuevos = [o for o in bpy.data.objects if o not in antes]
    acc = [x for x in bpy.data.actions if x not in antes_ac]
    for o in nuevos: bpy.data.objects.remove(o, do_unlink=True)
    if not acc: print('SIN ACCION', f); continue
    ac = acc[0]; ac.name = nombre; ac.use_fake_user = True
    for x in acc[1:]: bpy.data.actions.remove(x)
    pistas.append(ac)
arm.animation_data_create()
for ac in pistas:
    tr = arm.animation_data.nla_tracks.new(); tr.name = ac.name
    st = tr.strips.new(ac.name, int(ac.frame_range[0]), ac)
    if hasattr(ac, 'slots') and len(ac.slots): 
        try: st.action_slot = ac.slots[0]
        except Exception as e: print('slot', e)
    tr.mute = False
# texturas a 1024
# color a 1024; relieve y rugosidad a 512 (casi no se notan y pesan mucho)
detalle = set()
for m in bpy.data.materials:
    if not m.use_nodes: continue
    for n in m.node_tree.nodes:
        if n.type == 'TEX_IMAGE' and n.image and any(l.to_socket.name in ('Color',) and l.to_node.type == 'NORMAL_MAP' or l.to_node.type == 'SEPARATE_COLOR' for l in n.outputs['Color'].links):
            detalle.add(n.image.name)
for img in bpy.data.images:
    tam = int(os.environ.get('TAM_DET', 512)) if img.name in detalle else int(os.environ.get('TAM_COLOR', 1024))
    if img.size[0] > tam: img.scale(tam, tam)
print('DETALLE', detalle)
for m in bpy.data.meshes:
    if m.users == 0: bpy.data.meshes.remove(m)
print('CLIPS', [p.name for p in pistas], 'tris', sum(len(p.vertices) for p in malla.data.polygons))
bpy.ops.export_scene.gltf(filepath=salida, export_format='GLB', export_image_format='JPEG', export_jpeg_quality=int(os.environ.get('CALIDAD', 85)),
    export_animations=True, export_animation_mode='NLA_TRACKS', export_force_sampling=True, export_anim_single_armature=True,
    export_def_bones=False, export_optimize_animation_size=True, export_draco_mesh_compression_enable=True, export_draco_mesh_compression_level=6, export_draco_position_quantization=14, export_draco_normal_quantization=10, export_draco_texcoord_quantization=12, export_draco_generic_quantization=12)
print('OK', salida, os.path.getsize(salida))
