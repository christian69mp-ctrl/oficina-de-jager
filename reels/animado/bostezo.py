# Piloto formato C: «¿Por qué bostezas cuando ves a alguien bostezar?»
import sys, os, math, json, subprocess
import numpy as np
D = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, D)
from motor_anim import *

FRASES = ["¿Por qué bostezas cuando ves a alguien bostezar?",
          "Tu cerebro tiende a copiar lo que ve.",
          "Por eso, si alguien bosteza delante de ti, tu cuerpo lo imita sin pedirte permiso.",
          "Pero no le pasa a todo el mundo igual.",
          "Se contagia mucho más entre amigos y familia que entre desconocidos.",
          "Por eso muchos científicos lo relacionan con la empatía.",
          "Y ojo: hasta los perros pueden pillarte el bostezo.",
          "Seguro que tú ya has bostezado viendo esto.",
          "Sígueme, que mañana te cuento por qué no te puedes hacer cosquillas a ti mismo."]

def bcurva(u, a, b):  # bostezo que sube y baja entre a y b (fracciones de la escena)
    if u < a or u > b: return 0.
    x = (u - a) / (b - a); return math.sin(math.pi * x) ** .7

def escena(k, L, u, t, T):
    """u: progreso 0..1 de la escena; t: segundos desde su inicio"""
    ap = .6 + .4 * back(t / .3)  # rebote de entrada (nunca vacío: algo se ve desde el fotograma 1)
    if k == 0:  # gancho: ya está bostezando en el fotograma 1, y el otro lo pilla
        cara(L, 330, 760, 210 * ap, bost=max(.75 * (1 - u * 1.4), 0) + bcurva(u, .0, .45) * .25, pelo=(110, 70, 40))
        cara(L, 760, 760, 210 * ap, bost=bcurva(u, .45, 1.0), piel=PIEL2, pelo=(40, 40, 60), mira=-1)
        if u > .4: flecha(L, 480, 520, 610, 520, col=NARANJA)
        L.texto(W / 2, 330, '¿POR QUÉ?', 130, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 1:  # el cerebro copia
        cara(L, 250, 780, 150 * ap, bost=.0, mira=1)
        cerebro(L, 760, 760, 190 * ap, brillo=t * 2 if u > .4 else 0)
        L.texto(760, 1030, 'COPIA', 80, fill=BLANCO, stroke=9, sf=TINTA)
        for i in range(3):
            x = 400 + i * 70 + (t * 120 % 70); L.elipse(x, 780, 14, 14, AMAR, w=4)
    elif k == 2:  # A bosteza → B lo imita, sello «sin permiso»
        cara(L, 300, 740, 190, bost=bcurva(u, 0, .55), pelo=(200, 90, 60))
        cara(L, 780, 740, 190, bost=bcurva(u, .3, .95), piel=PIEL2, mira=-1)
        flecha(L, 480, 740, 600, 740, col=NARANJA)
        if u > .6:
            s = back((u - .6) / .1); L.rect(W / 2 - 330 * s, 1060 - 60 * s, W / 2 + 330 * s, 1060 + 60 * s, ROSA, r=24)
            if s > .7: L.texto(W / 2, 1060, 'SIN PERMISO', 76, fill=BLANCO, stroke=7, sf=TINTA)
    elif k == 3:  # pero no a todos
        for i, (x, b) in enumerate([(180, 1), (420, 0), (660, 1), (900, 0)]):
            a = back((t - i * .12) / .35)
            if a > 0: cara(L, x, 760, 105 * a, bost=bcurva(u, .2, .9) if b else 0, piel=[PIEL, PIEL2][i % 2], pelo=[(90, 60, 30), (40, 40, 60), (220, 120, 60), (60, 40, 30)][i])
            if u > .5 and not b: L.texto(x, 610, '✗' if False else 'NO', 60, fill=ROSA, stroke=7, sf=TINTA)
        L.texto(W / 2, 360, 'PERO…', 120, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 4:  # amigos sí, desconocidos no: barras
        cara(L, 230, 600, 110 * ap, bost=bcurva(u, .1, .7), pelo=(90, 60, 30))
        cara(L, 390, 640, 95 * ap, bost=bcurva(u, .25, .85), piel=PIEL2)
        corazon(L, 310, 450, 45 * ap)
        cara(L, 820, 620, 110 * ap, bost=0, piel=GRIS, rubor=False, mira=-1)
        L.texto(820, 460, '?', 110, fill=LILA, stroke=8, sf=TINTA)
        g = eio((u - .25) / .5)
        L.rect(170, 1080 - 300 * g, 450, 1080, VERDE, r=16); L.rect(680, 1080 - 70 * g, 960, 1080, GRIS, r=16)
        L.texto(310, 1130, 'AMIGOS', 56, fill=BLANCO, stroke=7, sf=TINTA); L.texto(820, 1130, 'EXTRAÑOS', 56, fill=BLANCO, stroke=7, sf=TINTA)
    elif k == 5:  # empatía
        pul = 1 + .07 * math.sin(t * 7)
        corazon(L, W / 2, 760, 230 * ap * pul)
        cerebro(L, W / 2, 700, 95 * ap, brillo=t * 2)
        L.texto(W / 2, 1100, 'EMPATÍA', 120, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 6:  # el perro también
        cara(L, 300, 760, 180 * ap, bost=bcurva(u, 0, .5), pelo=(60, 40, 30))
        perro(L, 780, 800, 170 * ap, bost=bcurva(u, .35, .95))
        flecha(L, 470, 700, 600, 700, col=NARANJA)
        L.texto(W / 2, 360, '¡HASTA LOS PERROS!', 84, fill=AMAR, stroke=9, sf=TINTA)
    elif k == 7:  # tú, viendo esto: móvil con tu cara bostezando
        L.rect(300, 420 + 40 * (1 - ap), 780, 1180, TINTA, r=60, w=0); L.rect(325, 460, 755, 1140, (40, 40, 70), r=40, w=0)
        cara(L, 540, 790, 170, bost=bcurva(u, .15, .95), pelo=(80, 50, 30), mira=0)
        zzz(L, 650, 560, t)
        if u > .6: L.texto(W / 2, 300, '¿A QUE SÍ?', 110, fill=AMAR, stroke=10, sf=TINTA)
    elif k == 8:  # CTA parte 2: cosquillas
        cara(L, W / 2, 700, 200 * ap, bost=0, pelo=(110, 70, 40), ojos='cerrados' if (t * 3) % 2 < 1 else 'normal')
        # pluma
        a = math.sin(t * 9) * .4; px, py = W / 2 + 230, 820
        L.poli([(px, py), (px + 150 * math.cos(a - .5), py - 150 * math.sin(.9 + a)), (px + 40, py - 30)], (255, 255, 255))
        L.linea([(px, py), (px + 140 * math.cos(a - .5), py - 140 * math.sin(.9 + a))], w=6)
        L.texto(W / 2, 330, 'MAÑANA:', 90, fill=BLANCO, stroke=9, sf=TINTA)
        L.texto(W / 2, 440, 'COSQUILLAS', 110, fill=AMAR, stroke=10, sf=TINTA)
        if u > .25:
            s = back((u - .25) / .12); L.rect(W / 2 - 260 * s, 1060 - 70 * s, W / 2 + 260 * s, 1060 + 70 * s, ROSA, r=70)
            if s > .7: L.texto(W / 2, 1060, '+ SÍGUEME', 80, fill=BLANCO, stroke=7, sf=TINTA)

def render(voz_mp3, salida):
    voz = leer(voz_mp3); ws = json.load(open(voz_mp3.replace('.mp3', '.words.json'))); FR = []; i = 0
    for fr in FRASES:
        n = len(fr.split()); p = ws[i:i + n]; i += n
        FR.append(dict(t0=p[0]['start'], t1=p[-1]['end'], texto=fr, pal=[dict(txt=w['text'], t0=w['start'], t1=w['end']) for w in p]))
    print([(round(f['t0'], 2), round(f['t1'], 2)) for f in FR])
    dur = FR[-1]['t1'] + .5; N = int(dur * FPS)
    tmp = salida + '.v.mp4'
    p = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-',
                          '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', tmp], stdin=subprocess.PIPE)
    for n in range(N):
        t = n / FPS
        k = max([i for i, f in enumerate(FR) if f['t0'] - .05 <= t] or [0])
        f = FR[k]; t0 = 0 if k == 0 else f['t0'] - .05; t1 = FR[k + 1]['t0'] if k + 1 < len(FR) else dur
        u = (t - t0) / (t1 - t0); L = Lienzo(FONDOS[k % len(FONDOS)])
        # puntos decorativos de fondo que se mueven
        for j in range(14):
            x = (j * 173 + t * 25 * (1 + j % 3)) % (W + 100) - 50; y = (j * 311) % H
            L.elipse(x, y, 10 + j % 4 * 4, 10 + j % 4 * 4, tuple(min(255, c + 12) for c in FONDOS[k % len(FONDOS)]), w=0)
        escena(k, L, u, t - t0, t1 - t0)
        subtitulo(L, f, t)
        # barra de progreso arriba (retención)
        L.rect(0, 0, W * (t / dur), 14, NARANJA, r=0, w=0)
        p.stdin.write(L.fin().tobytes())
    p.stdin.close(); p.wait()
    # audio: voz delante + música suave y «pop» en cada cambio de escena
    v = voz[:int(dur * SR)]; v = np.pad(v, (0, max(0, int(dur * SR) - len(v)))); v *= .9 / (np.abs(v).max() + 1e-6)
    tt = np.arange(len(v)) / SR; mus = np.zeros_like(v)
    notas = [60, 64, 67, 72, 69, 65, 62, 67]
    for i in range(int(dur / .4) + 1):
        f0 = 440 * 2 ** ((notas[i % 8] - 69) / 12); s = int(i * .4 * SR); n = int(.35 * SR)
        x = np.arange(min(n, len(v) - s)) / SR
        if len(x) > 0: mus[s:s + len(x)] += np.sin(2 * np.pi * f0 * x) * np.exp(-x * 9) * .5 + np.sin(2 * np.pi * f0 * 2 * x) * np.exp(-x * 14) * .15
    mus *= .05
    for f in FR[1:]:
        s = int((f['t0'] - .05) * SR); x = np.arange(int(.12 * SR)) / SR
        if s + len(x) < len(v): mus[s:s + len(x)] += np.sin(2 * np.pi * (500 + 900 * x / x[-1]) * x) * np.exp(-x * 30) * .18
    a = np.clip(v + mus, -1, 1)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k',
                    '-af', 'loudnorm=I=-14:TP=-1', '-shortest', '-movflags', '+faststart', salida], input=(a * 32767).astype(np.int16).tobytes(), check=True)
    os.remove(tmp); json.dump(FR, open(salida + '.tiempos.json', 'w'), ensure_ascii=False, indent=1)
    print('ok', salida, round(dur, 2))

if __name__ == '__main__': render(sys.argv[1], sys.argv[2])
