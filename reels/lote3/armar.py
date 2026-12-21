# Monta las carpetas ep36–ep43 (lote 3, formato explicación) a partir de guiones.json + voces (una toma por personaje).
# Corta la toma de Nyx por los tiempos de palabra de ElevenLabs, escribe guion.txt, frases.txt, quien.txt,
# timeline.json (con los tiempos reales de cada palabra) y guion.js (planos, gancho, pantalla de app, pregunta).
# Uso: python3 reels/lote3/armar.py [36 37 ...]
import json, os, subprocess, sys, re
import numpy as np
AQ = os.path.dirname(os.path.abspath(__file__)); R = os.path.join(AQ, '..')
G = {g['ep']: g for g in json.load(open(AQ + '/guiones.json'))}
V = json.load(open(AQ + '/voces/voces.json'))
SR = 44100; GAP = .28
from pantallas import PANTALLAS, PLANOS

def leer(mp3):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', mp3, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, np.float32)
def guardar(a, w):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', w], input=a.astype(np.float32).tobytes(), check=True)
limpia = lambda s: re.sub(r'[¡!¿?.,:;…«»"]', '', s.lower())

def armar(ep):
    g = G[ep]; D = f'{R}/ep{ep}/'; os.makedirs(D + 'voz', exist_ok=True)
    vn, vj = V[f'ep{ep}_N'], V[f'ep{ep}_J']
    an, aj = leer(AQ + '/' + vn['mp3']), leer(AQ + '/' + vj['mp3'])
    wn = [w for w in vn['words'] if w['type'] == 'word']; wj = [w for w in vj['words'] if w['type'] == 'word']
    # trozos de Nyx: cada elemento de g['N'] son palabras consecutivas de la toma
    trozosN, k = [], 0
    for txt in g['N']:
        n = len(txt.lstrip('|').split()); trozosN.append(wn[k:k + n]); k += n
    assert k == len(wn), (ep, k, len(wn))
    orden = g['orden'].split()
    frases, palabras, lineas, quien = [], [], [], []
    t = .15
    for i, o in enumerate(orden, 1):
        if o[0] == 'N':
            ws = trozosN[int(o[1:])]; a0 = max(0, ws[0]['start'] - .04); a1 = ws[-1]['end'] + .1
            seg = an[int(a0 * SR):int(a1 * SR)]; q = 'nyx'
        else:
            ws = wj; a0 = max(0, ws[0]['start'] - .03); a1 = ws[-1]['end'] + .1
            seg = aj[int(a0 * SR):int(a1 * SR)]; q = 'jager'
        fade = int(.012 * SR); seg = seg.copy(); seg[:fade] *= np.linspace(0, 1, fade); seg[-fade:] *= np.linspace(1, 0, fade)
        guardar(seg, D + f'voz/t{i}.wav'); d = len(seg) / SR
        # trozos = oraciones (para referencias '#k' y cortes de subtítulos)
        ors, cur = [], []
        for w in ws:
            cur.append(w)
            if re.search(r'[.!?…]»?$', w['text']): ors.append(cur); cur = []
        if cur: ors.append(cur)
        tro = [[' '.join(x['text'] for x in o_), round(t + o_[0]['start'] - a0, 3), round(t + o_[-1]['end'] - a0, 3)] for o_ in ors]
        txt = ' '.join(w['text'] for w in ws)
        frases.append({'i': i, 'quien': q, 't0': round(t, 3), 't1': round(t + d, 3), 'texto': txt, 'trozos': tro})
        for w in ws: palabras.append({'w': w['text'], 't0': round(t + w['start'] - a0, 3), 't1': round(t + w['end'] - a0, 3), 'f': i, 'quien': q})
        lineas.append(('N' if q == 'nyx' else 'J') + ': ' + ' / '.join(x[0] for x in tro)); quien.append(q)
        t += d + GAP
    fin = round(t + 2.6, 2)
    env = np.zeros(int((fin + 1) * 30))
    for f in frases:
        x = leer(D + f"voz/t{f['i']}.wav")
        for kk in range(int(len(x) / SR * 30)):
            s = x[int(kk * SR / 30):int((kk + 1) * SR / 30)]; j = int(f['t0'] * 30) + kk
            if j < len(env) and len(s): env[j] = float(np.sqrt(np.mean(s ** 2)))
    env = np.minimum(1, env / (env.max() or 1) * 1.4)
    json.dump({'frases': frases, 'palabras': palabras, 'fin': fin, 'provisional': False, 'env': [round(v, 3) for v in env]}, open(D + 'timeline.json', 'w'), ensure_ascii=False, indent=1)
    cab = f"# Cap. {g['cap']} · LOTE 3 (explicación) · {g['pilar']} · {g['titulo']}\n# GANCHO: «{g['gancho'][0]}» / «{g['gancho'][1]}» · promesa: «{g['gancho'][2]}»\n"
    open(D + 'guion.txt', 'w').write(cab + '\n'.join(lineas) + '\n')
    open(D + 'frases.txt', 'w').write('\n'.join(f['texto'] for f in frases) + '\n')
    open(D + 'quien.txt', 'w').write('\n'.join(quien) + '\n')
    open(D + 'musica.txt', 'w').write(['funk', 'lofi', 'house', 'synthwave', 'pop', 'trap', 'epico', 'lofi'][ep % 8] + '\n')
    # guion.js
    P = json.loads(json.dumps(PANTALLAS[ep])); pl = PLANOS(ep)
    preg = [6, '#' + str(len(frases[5]['trozos']) - 1)]
    PW = {(p['f'], limpia(p['w'])) for p in palabras}
    def ref(r):  # limpia la palabra de cada referencia, cambia 'PREG' y avisa si la palabra no existe
        if r == 'PREG': return preg
        if isinstance(r, list) and len(r) >= 2 and isinstance(r[1], str) and r[1][0] != '#':
            r = [r[0], limpia(r[1])] + r[2:]
            if (r[0], r[1]) not in PW: print('  !! palabra no encontrada', ep, r)
        return r
    def rec(o):
        if isinstance(o, dict): return {k: (ref(v) if k in ('a', 'b', 'desde', 'hasta', 'respA', 'cambia', 'check', 'tachar') else rec(v)) for k, v in o.items()}
        if isinstance(o, list): return [rec(v) for v in o]
        return o
    P = rec(P); pl = [dict(p, a=ref(p['a'])) for p in pl]
    GJ = {
      'cap': g['cap'], 'hora': [21.2, 8.5, 19.6, 22.4, 13.0, 20.5, 9.5, 23.0][ep % 8],
      'gancho': {'l1': g['gancho'][0], 'l2': g['gancho'][1], 'promesa': g['gancho'][2], 's1': 96, 's2': 104},
      'rojas': P.get('rojas', []), 'amarillas': P.get('amarillas', []),
      'planos': pl, 'tarjetas': P.get('tarjetas', []), 'zooms': P.get('zooms', []),
      'pregunta': dict({'a': preg, 'lineas': P['pregunta']}, **P.get('preg_extra', {})),
      'sonidos': P.get('sonidos', []), 'cola': 1.4,
    }
    js = f"// Cap. {g['cap']} · lote 3 (explicación) · {g['titulo']}. Generado por reels/lote3/armar.py\n"
    js += 'window.__G = ' + json.dumps(GJ, ensure_ascii=False, indent=1) + ';\n'
    js += 'window.__G.pantallas = ' + json.dumps(P['pantallas'], ensure_ascii=False, indent=1) + ';\n'
    js += open(AQ + '/pantalla.js').read()
    open(D + 'guion.js', 'w').write(js)
    print('ep', ep, 'frases', len(frases), 'fin', fin)

if __name__ == '__main__':
    for e in (sys.argv[1:] or sorted(G)): armar(int(e))
