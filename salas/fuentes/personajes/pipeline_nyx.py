# Pipeline Meshy completo: imagen -> 3D -> esqueleto -> animaciones -> descargas. Estado en estado.json (reanudable).
import json, os, time, base64, urllib.request, sys
D = os.path.dirname(os.path.abspath(__file__)); P = '/home/user/oficina-de-jager/salas/personajes'
API = 'https://api.meshy.ai/openapi/v1'
PJ_TODOS = {'ciro': ('h', 1.80), 'leo': ('h', 1.77), 'vera': ('m', 1.68), 'max': ('h', 1.78), 'iris': ('m', 1.66),
      'tito': ('h', 1.76), 'paco': ('h', 1.77), 'lia': ('m', 1.64), 'rui': ('h', 1.76), 'sam': ('h', 1.79)}
PJ = {'nyx': ('n', 1.74)}
ANIM = {'n': [0, 11, 12, 243, 313, 314, 47, 28], 'm': [0, 1, 32, 307, 313, 47, 342, 312], 'h': [0, 30, 33, 307, 313, 47, 342, 312]}
EF = f'{D}/estado.json'
E = json.load(open(EF)) if os.path.exists(EF) else {}
def guardar(): json.dump(E, open(EF, 'w'), indent=1)
def req(path, data=None):
    r = urllib.request.Request(API + path, data=json.dumps(data).encode() if data else None, headers={'Content-Type': 'application/json'})
    return json.load(urllib.request.urlopen(r, timeout=120))
def log(*a): print(*a, flush=True)
activos = lambda: sum(1 for n in E.values() for k in ('i3d', 'rig') if n.get(k) and not n.get(k + '_ok')) + sum(1 for n in E.values() for a in n.get('anim', {}).values() if not a.get('ok'))
while True:
    for n, (sx, h) in PJ.items():
        e = E.setdefault(n, {}); os.makedirs(f'{D}/{n}', exist_ok=True)
        try:
            if not e.get('i3d'):
                if activos() >= 8: continue
                b = base64.b64encode(open(f'{P}/{n}_referencia.jpg', 'rb').read()).decode()
                r = req('/image-to-3d', {'image_url': 'data:image/jpeg;base64,' + b, 'ai_model': 'latest', 'should_texture': True, 'enable_pbr': True, 'should_remesh': True, 'topology': 'triangle', 'target_polycount': 30000, 'pose_mode': 'a-pose', 'symmetry_mode': 'auto'})
                if r.get('result'): e['i3d'] = r['result']; guardar(); log('3D enviado', n)
                continue
            if not e.get('i3d_ok'):
                d = req(f"/image-to-3d/{e['i3d']}")
                if d['status'] == 'SUCCEEDED':
                    urllib.request.urlretrieve(d['model_urls']['glb'], f'{D}/{n}/modelo.glb'); e['i3d_ok'] = 1; guardar(); log('3D listo', n)
                elif d['status'] in ('FAILED', 'CANCELED'): log('3D FALLO', n, d.get('task_error')); e.pop('i3d'); guardar()
                continue
            if not e.get('rig'):
                r = req('/rigging', {'input_task_id': e['i3d'], 'height_meters': h})
                if r.get('result'): e['rig'] = r['result']; guardar(); log('esqueleto enviado', n)
                continue
            if not e.get('rig_ok'):
                d = req(f"/rigging/{e['rig']}")
                if d['status'] == 'SUCCEEDED':
                    urllib.request.urlretrieve(d['result']['rigged_character_glb_url'], f'{D}/{n}/rig.glb'); e['rig_ok'] = 1; guardar(); log('esqueleto listo', n)
                elif d['status'] in ('FAILED', 'CANCELED'): log('RIG FALLO', n, d.get('task_error')); e.pop('rig'); guardar()
                continue
            A = e.setdefault('anim', {})
            for a in ANIM[sx]:
                k = str(a); x = A.get(k)
                if x and x.get('ok'): continue
                if not x:
                    if activos() >= 8: break
                    r = req('/animations', {'rig_task_id': e['rig'], 'action_id': a})
                    if r.get('result'): A[k] = {'id': r['result']}; guardar()
                    continue
                d = req(f"/animations/{x['id']}")
                if d['status'] == 'SUCCEEDED':
                    urllib.request.urlretrieve(d['result']['animation_glb_url'], f'{D}/{n}/anim_{a}.glb'); x['ok'] = 1; guardar()
                elif d['status'] in ('FAILED', 'CANCELED'): log('ANIM FALLO', n, a); A.pop(k); guardar()
            if all(A.get(str(a), {}).get('ok') for a in ANIM[sx]) and not e.get('fin'): e['fin'] = 1; guardar(); log('PERSONAJE COMPLETO', n)
        except Exception as ex: log('aviso', n, str(ex)[:120])
    if all(E.get(n, {}).get('fin') for n in PJ): log('TODOS LISTOS'); break
    time.sleep(15)
