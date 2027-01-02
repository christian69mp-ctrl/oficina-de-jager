#!/usr/bin/env python3
"""Predictor de viralidad de la Mega Fábrica de Jager.

Puntúa un reel terminado (0-100) antes de marcarlo como LISTO, con lo que se
puede medir en el propio vídeo y en su guion:

  TEMA (15)     - tema.json: 5 preguntas sí/no que rellena quien hace el reel.
  GANCHO (20)   - voz desde el fotograma 0, portada corta en forma de pregunta,
                  primera frase corta que habla de "tú", movimiento y contraste
                  en el primer segundo.
  RITMO (20)    - duración media y máxima de plano, tramos sin cambio visual,
                  palabras por segundo, silencios de la voz.
  GUION (15)    - giros de curiosidad ("pero", "y ojo"...), cifras, segunda
                  persona, tono informal/humor, cierre que engancha.
  LOOP (10)     - último fotograma = primero, última frase abierta.
  TÉCNICO (20)  - −14 LUFS y pico ≤ −1,5 dBTP, duración, 1080x1920,
                  fotogramas negros, palabras censurables o nombres prohibidos
                  escritos en pantalla.

Bloqueos (no se marca LISTO aunque la nota sea alta): palabras censurables en
pantalla, nombres prohibidos, fotogramas negros, audio fuera de norma.

Veredicto:  >= 80 LISTO · 65-79 MEJORAR (dice qué) · < 65 REHACER.

No es una bola de cristal: ordena y filtra. Los pesos se ajustan con datos
reales (`calibrar`), apuntando las vistas de cada reel publicado en
predictor/resultados.csv.

Uso:
  python3 predictor_viral.py evaluar CARPETA_REEL [--mp4 F] [--json]
  python3 predictor_viral.py tabla CARPETA1 CARPETA2 ...
  python3 predictor_viral.py calibrar
"""
import csv, glob, json, math, os, re, subprocess, sys

AQUI = os.path.dirname(os.path.abspath(__file__))
RESULTADOS = os.path.join(AQUI, 'resultados.csv')

CENSURABLES = [r'test[ií]cul', r'espermat', r'\bpene\b', r'erecci[oó]n', r'eyacul',
               r'orgasm', r'vagina', r'cl[ií]toris', r'squirt', r'\bsexo\b', r'\bporno',
               r'\bdesnud', r'\bmatar\b', r'suicid', r'\bdroga']
PROHIBIDOS = [r'botrade', r'elputojager', r'elputochriis', r'instagram', r'tiktok',
              r'youtube', r'www\.', r'\.com\b']
GIROS = ['pero', 'aunque', 'y ojo', 'espera', 'lo más raro', 'lo mejor', 'lo peor',
         'en realidad', 'resulta que', 'el problema', 'sin embargo', 'y aquí',
         'por eso', 'así que', 'la clave', 'el truco', 'nadie', 'nunca']
INFORMAL = ['puto', 'puta', 'cojones', 'flipas', 'joder', 'hostia', 'mola', 'tío',
            'coño', 'leches', 'patata', 'de serie', 'a lo bestia', 'mogollón', 'currar']
TU = re.compile(r'\b(tú|tu|tus|te|ti|contigo|tienes|sabías|quieres|puedes|haces)\b', re.I)
NUM = re.compile(r'\d|\b(dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|cien|mil|millón|millones|'
                 r'doble|triple|mitad|veinte|treinta|cuarenta|cincuenta|noventa)\b', re.I)
PREGUNTA_PORTADA = re.compile(r'^¿|POR QUÉ|QUÉ PASA|CÓMO|CUÁNTO|QUÉ HACES|\d', re.I)

TEMA_PREGUNTAS = {
    'cotidiano':   'El espectador se ve dentro (le pasa a él o lo tiene en casa).',
    'pregunta':    'Es una pregunta que casi todo el mundo se ha hecho alguna vez.',
    'sorpresa':    'La respuesta sorprende o lleva la contraria a lo que se cree.',
    'compartible': 'Dan ganas de etiquetar o mandárselo a alguien.',
    'visual':      'Se entiende mirando, sin sonido (por dentro, antes/después, escala).',
}


def sh(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    return r.stdout + r.stderr


def info_mp4(f):
    r = json.loads(subprocess.run(['ffprobe', '-v', 'error', '-show_entries',
        'stream=codec_type,width,height:format=duration', '-of', 'json', f],
        capture_output=True, text=True).stdout)
    v = [s for s in r['streams'] if s['codec_type'] == 'video'][0]
    return float(r['format']['duration']), v['width'], v['height']


def volumen(f):
    o = sh(['ffmpeg', '-hide_banner', '-nostats', '-i', f, '-af', 'ebur128=peak=true', '-f', 'null', '-'])
    i = re.findall(r'I:\s+(-?[\d.]+) LUFS', o)
    p = re.findall(r'Peak:\s+(-?[\d.]+) dBFS', o)
    return (float(i[-1]) if i else None), (float(p[-1]) if p else None)


def fotogramas(f, fps=8, w=72, h=128):
    """Fotogramas en gris pequeños para medir movimiento, contraste y loop."""
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-vf',
        f'fps={fps},scale={w}:{h},format=gray', '-f', 'rawvideo', '-'],
        capture_output=True).stdout
    n = len(raw) // (w * h)
    import numpy as np
    return np.frombuffer(raw[:n * w * h], dtype=np.uint8).reshape(n, h, w).astype('float32'), fps


def primer_ultimo_color(f):
    import numpy as np
    def uno(args):
        raw = subprocess.run(['ffmpeg', '-v', 'error'] + args + ['-frames:v', '1', '-vf',
            'scale=108:192', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True).stdout
        if len(raw) < 192 * 108 * 3:
            return None
        return np.frombuffer(raw[:192 * 108 * 3], dtype=np.uint8).reshape(192, 108, 3).astype('float32')
    ultimo = None
    for t in ('-0.15', '-0.4', '-1.0'):
        ultimo = uno(['-sseof', t, '-i', f])
        if ultimo is not None:
            break
    # portada (fotograma 1), el plano justo después (sin la portada) y el último
    return uno(['-i', f]), uno(['-ss', '0.12', '-i', f]), ultimo


def frases_de(carpeta, words):
    p = os.path.join(carpeta, 'frases.txt')
    if os.path.exists(p):
        t = open(p, encoding='utf-8').read().strip()
    else:
        t = ' '.join(w['text'] for w in words)
    fr = [x.strip() for x in re.split(r'(?<=[.!?…])\s+|\n+', t) if x.strip()]
    return t, fr


def puntos(valor, bueno, malo):
    """1 si valor es 'bueno', 0 si es 'malo', lineal entre medias."""
    if bueno == malo:
        return 1.0
    x = (valor - malo) / (bueno - malo)
    return max(0.0, min(1.0, x))


def banda(valor, lo, hi, margen):
    if lo <= valor <= hi:
        return 1.0
    d = lo - valor if valor < lo else valor - hi
    return max(0.0, 1 - d / margen)


def evaluar(carpeta, mp4=None):
    import numpy as np
    carpeta = os.path.abspath(carpeta)
    conf = json.load(open(os.path.join(carpeta, 'conf.json'), encoding='utf-8')) \
        if os.path.exists(os.path.join(carpeta, 'conf.json')) else {}
    words = json.load(open(os.path.join(carpeta, 'words.json'), encoding='utf-8')) \
        if os.path.exists(os.path.join(carpeta, 'words.json')) else []
    if not mp4:
        c = sorted(glob.glob(os.path.join(carpeta, '*_final.mp4'))) or \
            sorted(glob.glob(os.path.join(carpeta, '*.mp4')))
        if not c:
            raise SystemExit(f'No hay mp4 en {carpeta}')
        mp4 = c[-1]
    dur, W, H = info_mp4(mp4)
    lufs, pico = volumen(mp4)
    fr, fps = fotogramas(mp4)
    texto, frases = frases_de(carpeta, words)
    titulo = conf.get('titulo', [])
    if isinstance(titulo, str):
        titulo = titulo.split('|')
    etiquetas = [e[2] for e in conf.get('etiquetas', []) if len(e) > 2]
    en_pantalla = ' '.join(titulo + etiquetas).replace('\\N', ' ')
    notas, bloqueos, arreglos = {}, [], []

    def cat(nombre, maximo, items):
        total = sum(p * w for p, w, _ in items)
        peso = sum(w for _, w, _ in items)
        notas[nombre] = {'nota': round(maximo * total / peso, 1), 'max': maximo,
                         'detalle': {k: round(p, 2) for p, _, k in items}}

    # ---------- TEMA ----------
    tp = os.path.join(carpeta, 'tema.json')
    if os.path.exists(tp):
        tema = json.load(open(tp, encoding='utf-8'))
        cat('tema', 15, [(1.0 if tema.get(k) else 0.0, 1, k) for k in TEMA_PREGUNTAS])
        for k, q in TEMA_PREGUNTAS.items():
            if not tema.get(k):
                arreglos.append(f'TEMA: no cumple «{q}»')
    else:
        notas['tema'] = {'nota': 0, 'max': 15, 'detalle': 'sin tema.json'}
        bloqueos.append('Falta tema.json (responder las 5 preguntas del tema).')

    # ---------- GANCHO ----------
    t0 = words[0]['start'] if words else 9
    p_t0 = puntos(t0, 0.15, 1.0)
    npal_tit = len(' '.join(titulo).split())
    p_tit_largo = banda(npal_tit, 3, 7, 4) if titulo else 0
    p_tit_preg = 1.0 if titulo and PREGUNTA_PORTADA.search(' '.join(titulo)) else 0.0
    primera = frases[0] if frases else ''
    fin1 = next((w['start'] for w in words if re.search(r'[.!?:…]$', w['text'])), dur)
    p_fr1_corta = puntos(fin1, 3.0, 7.0)
    p_fr1_tu = 1.0 if TU.search(primera) else 0.0
    # movimiento primer segundo y contraste del fotograma 1
    mov = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2)) if len(fr) > 1 else np.zeros(1)
    p_mov1 = puntos(float(mov[:fps].mean()) if len(mov) else 0, 6.0, 1.0)
    f1, f1b, fu = primer_ultimo_color(mp4)
    sat = float((f1.max(axis=2) - f1.min(axis=2)).mean())
    p_f1 = 0.5 * puntos(float(f1.mean(axis=2).std()), 55, 20) + 0.5 * puntos(sat, 60, 15)
    cat('gancho', 20, [(p_t0, 3, 'voz_desde_0s'), (p_tit_largo, 3, 'portada_corta'),
                       (p_tit_preg, 3, 'portada_pregunta'), (p_fr1_corta, 4, 'primera_frase_corta'),
                       (p_fr1_tu, 3, 'primera_frase_tu'), (p_mov1, 2, 'movimiento_1s'),
                       (p_f1, 2, 'contraste_portada')])
    if p_t0 < 0.8: arreglos.append(f'GANCHO: la voz empieza a los {t0:.2f} s; que arranque en el fotograma 0.')
    if p_tit_largo < 1: arreglos.append(f'GANCHO: la portada tiene {npal_tit} palabras; dejarla en 3–7.')
    if not p_tit_preg: arreglos.append('GANCHO: la portada no es pregunta ni cifra (¿POR QUÉ…?, ¿QUÉ PASA SI…?).')
    if p_fr1_corta < 0.7: arreglos.append(f'GANCHO: la primera frase acaba a los {fin1:.1f} s; recortarla a menos de 3 s.')
    if not p_fr1_tu: arreglos.append('GANCHO: la primera frase no habla al espectador («tú», «te», «tu»).')
    if p_mov1 < 0.6: arreglos.append('GANCHO: el primer segundo casi no se mueve; empezar con movimiento de cámara.')
    if p_f1 < 0.6: arreglos.append('GANCHO: la portada tiene poco contraste o color.')

    # ---------- RITMO ----------
    cortes = sorted(conf.get('cortes', []))
    if not cortes:  # detectarlos por salto de imagen
        umbral = float(np.percentile(mov, 97)) if len(mov) else 0
        cortes = [i / fps for i, m in enumerate(mov) if m > max(umbral, 12)]
    bordes = [0.0] + [c for c in cortes if 0 < c < dur] + [dur]
    planos = [b - a for a, b in zip(bordes, bordes[1:]) if b - a > 0.05]
    media = sum(planos) / len(planos)
    maxp = max(planos)
    p_media = banda(media, 1.6, 3.2, 2.0)
    p_max = puntos(maxp, 4.5, 9.0)
    # tramos "muertos": ventanas de 2 s con movimiento muy bajo
    ven = [float(mov[i:i + 2 * fps].mean()) for i in range(0, max(1, len(mov) - 2 * fps), fps)]
    muertos = sum(1 for v in ven if v < 0.8)
    p_muertos = puntos(muertos, 0, 6)
    wps = len(words) / max(1.0, (words[-1]['start'] - words[0]['start'])) if len(words) > 2 else 0
    p_wps = banda(wps, 2.5, 3.6, 1.2)
    silencios = [b['start'] - a['start'] for a, b in zip(words, words[1:]) if b['start'] - a['start'] > 1.1]
    p_sil = puntos(len(silencios), 0, 6)
    cat('ritmo', 20, [(p_media, 6, 'plano_medio'), (p_max, 4, 'plano_maximo'),
                      (p_muertos, 4, 'tramos_quietos'), (p_wps, 3, 'palabras_seg'),
                      (p_sil, 3, 'silencios')])
    if p_media < 0.8: arreglos.append(f'RITMO: plano medio de {media:.1f} s; mejor 1,6–3,2 s.')
    if p_max < 0.8: arreglos.append(f'RITMO: hay un plano de {maxp:.1f} s; partirlo (máx. ~4,5 s).')
    if muertos: arreglos.append(f'RITMO: {muertos} tramos de 2 s casi quietos; añadir movimiento o corte.')
    if p_wps < 0.8: arreglos.append(f'RITMO: {wps:.1f} palabras/s; lo ideal es 2,5–3,6.')
    if silencios: arreglos.append(f'RITMO: {len(silencios)} silencios de más de 1 s en la voz.')

    # ---------- GUION ----------
    low = texto.lower()
    minutos = max(0.5, dur / 60)
    n_giros = sum(len(re.findall(r'\b' + re.escape(g) + r'\b', low)) for g in GIROS)
    p_giros = puntos(n_giros / minutos, 6, 1)
    n_num = len(NUM.findall(texto))
    p_num = puntos(n_num, 3, 0)
    n_tu = len(TU.findall(texto))
    p_tu = puntos(n_tu / minutos, 8, 1)
    n_inf = sum(low.count(g) for g in INFORMAL)
    p_inf = puntos(n_inf, 2, 0)
    ultima = frases[-1] if frases else ''
    p_cierre = 1.0 if re.search(r'(\.\.\.|…|\?|que\s*$|,\s*$)', ultima.strip()) else 0.3
    cat('guion', 15, [(p_giros, 4, 'giros_curiosidad'), (p_num, 3, 'cifras'),
                      (p_tu, 3, 'habla_al_espectador'), (p_inf, 2, 'tono_informal'),
                      (p_cierre, 3, 'cierre_abierto')])
    if p_giros < 0.7: arreglos.append(f'GUION: solo {n_giros} giros de curiosidad; meter «pero», «y ojo», «lo más raro»… cada 10 s.')
    if p_num < 1: arreglos.append(f'GUION: {n_num} cifras; poner al menos 3 datos concretos y reales.')
    if p_tu < 0.7: arreglos.append('GUION: habla poco al espectador; más «tú/te/tu».')
    if p_inf < 1: arreglos.append('GUION: tono poco informal; un par de expresiones de la casa.')

    # ---------- LOOP ----------
    # se compara la mitad de abajo (arriba van el título y los subtítulos)
    dif = float(np.abs(f1b[86:] - fu[86:]).mean())
    p_loop_img = puntos(dif, 8, 40)
    p_loop_txt = 1.0 if re.search(r'(\.\.\.|…|que\s*$|,\s*$)', ultima.strip()) else 0.0
    cat('loop', 10, [(p_loop_img, 6, 'ultimo_igual_primero'), (p_loop_txt, 4, 'frase_que_enlaza')])
    if p_loop_img < 0.7: arreglos.append(f'LOOP: el último fotograma no se parece al primero (diferencia {dif:.0f}).')
    if not p_loop_txt: arreglos.append('LOOP: la última frase se cierra; que quede abierta y lleve a la primera.')

    # ---------- TÉCNICO ----------
    p_lufs = banda(lufs, -15, -13, 3) if lufs is not None else 0
    p_pico = 1.0 if pico is not None and pico <= -1.5 else 0.0
    p_dur = banda(dur, 20, 90, 30)
    p_res = 1.0 if (W, H) == (1080, 1920) else (0.6 if H >= 1280 and W * 16 == H * 9 else 0.0)
    negros = int(((fr.mean(axis=(1, 2)) < 8)).sum())
    p_neg = 1.0 if negros == 0 else 0.0
    cens = [c for c in CENSURABLES if re.search(c, en_pantalla, re.I)]
    proh = [c for c in PROHIBIDOS if re.search(c, en_pantalla + ' ' + texto, re.I)]
    p_normas = 1.0 if not cens and not proh else 0.0
    cat('tecnico', 20, [(p_lufs, 4, 'lufs'), (p_pico, 3, 'pico'), (p_dur, 3, 'duracion'),
                        (p_res, 3, 'resolucion'), (p_neg, 3, 'sin_negros'), (p_normas, 4, 'normas')])
    if lufs is None or abs(lufs + 14) > 1: bloqueos.append(f'Audio a {lufs} LUFS (debe ser −14).')
    if not p_pico: bloqueos.append(f'Pico a {pico} dBTP (debe ser ≤ −1,5).')
    if negros: bloqueos.append(f'{negros} fotogramas negros (muestreo a {fps} fps).')
    if cens: bloqueos.append('Palabras censurables en pantalla: ' + ', '.join(cens) + ' → algospeak.')
    if proh: bloqueos.append('Nombres prohibidos: ' + ', '.join(proh))
    if p_dur < 1: arreglos.append(f'TÉCNICO: dura {dur:.0f} s; lo normal aquí es 20–90 s.')
    if p_res < 1: arreglos.append(f'TÉCNICO: resolución {W}x{H}; exportar a 1080x1920.')

    total = round(sum(v['nota'] for v in notas.values()), 1)
    veredicto = 'BLOQUEADO' if bloqueos else ('LISTO' if total >= 80 else ('MEJORAR' if total >= 65 else 'REHACER'))
    return {'reel': os.path.basename(carpeta), 'mp4': os.path.basename(mp4), 'total': total,
            'veredicto': veredicto, 'notas': notas, 'bloqueos': bloqueos, 'arreglos': arreglos,
            'medidas': {'duracion': round(dur, 1), 'lufs': lufs, 'pico': pico, 'voz_empieza': t0,
                        'plano_medio': round(media, 2), 'plano_max': round(maxp, 2),
                        'palabras_seg': round(wps, 2), 'giros': n_giros, 'cifras': n_num,
                        'loop_dif': round(dif, 1), 'resolucion': f'{W}x{H}'}}


def informe(r):
    L = [f"# Predictor de viralidad · {r['reel']}", '',
         f"**{r['total']} / 100 · {r['veredicto']}**  ({r['mp4']})", '',
         '| Apartado | Nota |', '|---|---|']
    for k, v in r['notas'].items():
        L.append(f"| {k} | {v['nota']} / {v['max']} |")
    if r['bloqueos']:
        L += ['', '## Bloqueos'] + [f'- {b}' for b in r['bloqueos']]
    if r['arreglos']:
        L += ['', '## Qué mejorar'] + [f'- {a}' for a in r['arreglos']]
    L += ['', '## Medidas', '```', json.dumps(r['medidas'], ensure_ascii=False, indent=1), '```']
    return '\n'.join(L) + '\n'


def calibrar():
    """Con >= 12 reels publicados en resultados.csv, mira qué apartados
    acompañan a más vistas (correlación con log de vistas/seguidores)."""
    if not os.path.exists(RESULTADOS):
        print('No hay resultados.csv todavía.'); return
    filas = [f for f in csv.DictReader(open(RESULTADOS, encoding='utf-8')) if f.get('vistas')]
    if len(filas) < 12:
        print(f'Hay {len(filas)} reels con vistas; hacen falta al menos 12 para calibrar.'); return
    import numpy as np
    y = np.array([math.log10(max(1, float(f['vistas']))) for f in filas])
    print(f'{len(filas)} reels. Correlación de cada apartado con log10(vistas):')
    for k in ['tema', 'gancho', 'ritmo', 'guion', 'loop', 'tecnico', 'total']:
        x = np.array([float(f.get(k) or 0) for f in filas])
        if x.std() > 0:
            print(f'  {k:8s} {np.corrcoef(x, y)[0, 1]:+.2f}')


def guardar(r, carpeta):
    json.dump(r, open(os.path.join(carpeta, 'prediccion.json'), 'w', encoding='utf-8'),
              ensure_ascii=False, indent=1)
    open(os.path.join(carpeta, 'prediccion.md'), 'w', encoding='utf-8').write(informe(r))
    # fila en resultados.csv (las vistas se rellenan al publicar)
    campos = ['reel', 'fecha_pred', 'total', 'tema', 'gancho', 'ritmo', 'guion', 'loop',
              'tecnico', 'veredicto', 'plataforma', 'fecha_pub', 'vistas', 'seguidores', 'likes',
              'guardados', 'compartidos', 'retencion_media']
    filas = list(csv.DictReader(open(RESULTADOS, encoding='utf-8'))) if os.path.exists(RESULTADOS) else []
    import datetime
    nueva = {'reel': r['reel'], 'fecha_pred': datetime.date.today().isoformat(), 'total': r['total'],
             'veredicto': r['veredicto'], **{k: v['nota'] for k, v in r['notas'].items()}}
    viejo = next((f for f in filas if f['reel'] == r['reel']), None)
    if viejo:
        viejo.update(nueva)
    else:
        filas.append(nueva)
    with open(RESULTADOS, 'w', encoding='utf-8', newline='') as fh:
        w = csv.DictWriter(fh, fieldnames=campos)
        w.writeheader()
        for f in filas:
            w.writerow({k: f.get(k, '') for k in campos})


def main():
    a = sys.argv[1:]
    if not a or a[0] in ('-h', '--help'):
        print(__doc__); return
    if a[0] == 'calibrar':
        calibrar(); return
    if a[0] == 'evaluar':
        mp4 = a[a.index('--mp4') + 1] if '--mp4' in a else None
        r = evaluar(a[1], mp4)
        guardar(r, os.path.abspath(a[1]))
        print(json.dumps(r, ensure_ascii=False, indent=1) if '--json' in a else informe(r))
        sys.exit(0 if r['veredicto'] == 'LISTO' else 1)
    if a[0] == 'tabla':
        print('| Reel | Total | Veredicto | Tema | Gancho | Ritmo | Guion | Loop | Técnico |')
        print('|---|---|---|---|---|---|---|---|---|')
        for c in a[1:]:
            r = evaluar(c); guardar(r, os.path.abspath(c))
            n = r['notas']
            print(f"| {r['reel']} | {r['total']} | {r['veredicto']} | " +
                  ' | '.join(str(n[k]['nota']) for k in ['tema', 'gancho', 'ritmo', 'guion', 'loop', 'tecnico']) + ' |')


if __name__ == '__main__':
    main()
