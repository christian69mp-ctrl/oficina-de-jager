# Descarga modelos (glTF 1k), texturas (2k) y HDRI de Poly Haven (CC0)
import json, os, sys, urllib.request
A = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'assets')
def get(u): 
    with urllib.request.urlopen(urllib.request.Request(u, headers={'User-Agent': 'oficina-3d'}), timeout=120) as r: return r.read()
def bajar(url, dest):
    if os.path.exists(dest): return
    os.makedirs(os.path.dirname(dest), exist_ok=True); open(dest, 'wb').write(get(url))
def modelo(i, res='1k'):
    d = json.loads(get(f'https://api.polyhaven.com/files/{i}'))
    if 'gltf' not in d:
        f = d['blend'][res]['blend']; bajar(f['url'], f'{A}/modelos/{i}/{i}.blend')
        for rel, v in f.get('include', {}).items(): bajar(v['url'], f'{A}/modelos/{i}/{rel}')
        return
    f = d['gltf'][res]['gltf']
    bajar(f['url'], f'{A}/modelos/{i}/{i}.gltf')
    for rel, v in f['include'].items(): bajar(v['url'], f'{A}/modelos/{i}/{rel}')
def textura(i, res='2k'):
    f = json.loads(get(f'https://api.polyhaven.com/files/{i}'))
    for k in ['Diffuse', 'nor_gl', 'Rough', 'arm', 'AO', 'Displacement']:
        if k in f and res in f[k]:
            v = f[k][res].get('jpg') or f[k][res].get('png'); bajar(v['url'], f'{A}/texturas/{i}/{i}_{k}.{v["url"].split(".")[-1]}')
def hdri(i, res='4k'):
    f = json.loads(get(f'https://api.polyhaven.com/files/{i}'))['hdri'][res]['hdr']; bajar(f['url'], f'{A}/hdri/{i}_{res}.hdr')
for m in sys.argv[1].split(','):
    if m: modelo(m); print('modelo', m)
for t in sys.argv[2].split(','):
    if t: textura(t); print('textura', t)
for h in sys.argv[3].split(','):
    if h: hdri(h); print('hdri', h)
