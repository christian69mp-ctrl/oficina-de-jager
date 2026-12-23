# Montaje final de las historias 3D: transiciones, zooms, rótulos, subtítulos, música con ducking y diseño de sonido.
# uso: python3 post3d.py <id> <voz.wav> <words.json>     (id: c4 -> c4_3d_v.mp4, c4_tiempos.json, over_c4.py)
import sys, json, subprocess, importlib, numpy as np
A = '/tmp/claude-0/s/057954182303/scratchpad/animado'; D = '/tmp/claude-0/s/057954182303/scratchpad/m3'
sys.path.insert(0, A); sys.path.insert(0, D)
import eiffel as B
from PIL import Image, ImageFilter
from historia import BLANCO
W, H, FPS, SR = 1080, 1920, 30, 44100
ID, VOZ, WJ = sys.argv[1], sys.argv[2], sys.argv[3]
TI = json.load(open(f'{D}/{ID}_tiempos.json')); PL = TI['planos']; DUR = TI['dur']; tin = [p[1] for p in PL]
words = json.load(open(WJ)); OV = importlib.import_module(f'over_{ID}')
EXTRA = getattr(OV, 'EXTRA', {})

# ---------------- VÍDEO ----------------
def zoom(img, s, blur=0):
    if s <= 1.001 and not blur: return img
    w, h = int(W / s), int(H / s); x0, y0 = (W - w) // 2, (H - h) // 2
    out = img.resize((W, H), Image.BILINEAR, box=(x0, y0, x0 + w, y0 + h))
    if blur:  # desenfoque radial aproximado: media de varias escalas
        acc = np.asarray(out, np.float32)
        for k in range(1, 4):
            s2 = s * (1 + blur * k / 3); w2, h2 = int(W / s2), int(H / s2); x2, y2 = (W - w2) // 2, (H - h2) // 2
            acc += np.asarray(img.resize((W, H), Image.BILINEAR, box=(x2, y2, x2 + w2, y2 + h2)), np.float32)
        out = Image.fromarray((acc / 4).astype(np.uint8))
    return out
TR = 5  # fotogramas de transición a cada lado del corte
IMPACTOS = set(EXTRA.get('impacto', []))
def desplazar(img, dx, blur=0):
    a = np.asarray(img, np.float32)
    if blur:
        acc = np.zeros_like(a)
        for j in range(5): acc += np.roll(a, int(dx + blur * (j - 2) / 2), axis=1)
        a = acc / 5
    else: a = np.roll(a, int(dx), axis=1)
    return Image.fromarray(a.astype(np.uint8))
def glitch(img, k, seed):
    a = np.asarray(img).copy(); r = np.random.RandomState(seed); d = int(26 * k)
    a[..., 0] = np.roll(a[..., 0], d, axis=1); a[..., 2] = np.roll(a[..., 2], -d, axis=1)
    for _ in range(int(8 * k)):
        y = r.randint(0, H - 60); h = r.randint(10, 60); a[y:y + h] = np.roll(a[y:y + h], r.randint(-80, 80), axis=1)
    return Image.fromarray(a)
def blanco(img, k): return Image.blend(img, Image.new('RGB', (W, H), (255, 255, 255)), min(1, k))
def video():
    pi = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{D}/{ID}_3d_v.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
    po = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-vf', f'lut3d={A}/jager.cube,vignette=PI/7',
                           '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-pix_fmt', 'yuv420p', f'{D}/{ID}_3d_vv.mp4'], stdin=subprocess.PIPE)
    n = 0; ult = len(tin) - 1; beat = 60 / ESTILO['bpm']
    while True:
        b = pi.stdout.read(W * H * 3)
        if len(b) < W * H * 3: break
        t = n / FPS; k = max(i for i, x in enumerate(tin) if x <= t); nom = PL[k][0]; lt = t - tin[k]
        t1 = tin[k + 1] if k + 1 < len(tin) else DUR; resto = t1 - t; dur_k = t1 - tin[k]
        img = Image.frombytes('RGB', (W, H), b)
        quieto = k in (0, ult)  # gancho y cierre intactos: el empalme del bucle es exacto
        s = 1.0 if quieto else 1.0 + .04 * min(1, lt / max(.5, dur_k))
        if not quieto and dur_k > 2.6 and lt > dur_k * .5: s *= 1.13          # corte de acercamiento a mitad de plano
        if not quieto: s *= 1 + .012 * max(0, 1 - ((t / beat) % 1) * 4)           # latido al ritmo de la música
        # transición: tipo distinto en cada corte (zoom, barrido, destello, glitch)
        fb = int(resto * FPS) if k < ult else 99; fa = int(lt * FPS) if k > 0 else 99
        tipo_tr = None
        if fb < TR: tipo_tr, kk, lado = (k + 1) % 4, (TR - fb) / TR, -1
        elif fa < TR: tipo_tr, kk, lado = k % 4, (TR - fa) / TR, 1
        if tipo_tr == 0: img = zoom(img, s * (1 + .2 * kk), .06 * kk)
        else: img = zoom(img, s)
        if tipo_tr == 1: img = desplazar(img, -lado * W * .45 * kk * kk, 90 * kk)
        elif tipo_tr == 2: img = blanco(img, kk * .9)
        elif tipo_tr == 3: img = glitch(img, kk, n)
        if nom in IMPACTOS and lt < .45:  # sacudida de cámara en los golpes
            a_ = (1 - lt / .45) * 22; img = desplazar(zoom(img, 1.05), np.sin(lt * 90) * a_)
        OV.over(img, nom, lt, k == ult)
        B.subt(img, words, t)
        po.stdin.write(img.tobytes()); n += 1
    po.stdin.close(); po.wait(); return n / FPS

# ---------------- AUDIO ----------------
def env_adsr(n, a, r): x = np.ones(n); A_ = int(a * SR); R_ = int(r * SR); x[:A_] = np.linspace(0, 1, A_); x[-R_:] *= np.linspace(1, 0, R_); return x
def lp(x, c):  # paso bajo de un polo
    from scipy.signal import lfilter
    if np.ndim(c) == 0: return lfilter([c], [1, -(1 - c)], x)
    out = np.zeros_like(x); n = 2048; zi = np.zeros(1)   # corte variable: por bloques
    for i in range(0, len(x), n):
        cc = float(np.mean(c[i:i + n])); out[i:i + n], zi = lfilter([cc], [1, -(1 - cc)], x[i:i + n], zi=zi)
    return out
from audio3d import *
ESTILO = ESTILOS[ID]
def audio(dur):
    L = int(dur * SR); X = int(2.0 * SR)
    voz = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', VOZ, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True).stdout, np.float32).astype(float)
    v = np.zeros(L + X); v[:min(L + X, len(voz))] = voz[:L + X]; v *= .95 / (np.abs(v[:L]).max() + 1e-6)
    fx = np.zeros(L + X)
    def put(s, t, g):
        i = int(max(0, t) * SR); fx[i:i + len(s)] += s[:max(0, L + X - i)] * g
    X_ = EXTRA_ID[ID]
    for k, (nom, t0) in enumerate(PL):
        if k == 0: continue
        if k < len(PL) - 1 or True: put(SFX_TR[k % 4](k), t0 - (.25 if k % 4 == 0 else .08), .45)
        put(pop(X_['pop'] + (k % 3) * 150), t0 + .1, .5)
        if nom in EXTRA.get('impacto', []): put(impacto(X_['imp']), t0 + .05, .55)
        if nom in EXTRA.get('riser', []): put(riser(), t0 - 1.2, .35)
        if 'extra' in X_ and k % 5 == 2: put(X_['extra'](), t0 + .3, .35)
    m = musica(ID, dur + 2.5)[:L + X]
    # bucle: lo que sonaría tras el final se pliega sobre el principio
    fo = np.cos(np.linspace(0, np.pi / 2, X)) ** 2
    m[:X] = m[:X] * (1 - fo) + m[L:L + X] * fo; fx[:X] += fx[L:L + X]; v[:X] += v[L:L + X]
    v, fx, m = v[:L], fx[:L], m[:L]
    # ducking: la música baja ~14 dB cuando habla la voz (ataque 30 ms, salida 300 ms)
    e = np.abs(v); from scipy.signal import lfilter
    env = lfilter([.003], [1, -.997], e); hab = (env > .015).astype(float)
    g = lfilter([1 - np.exp(-1 / (.12 * SR))], [1, -np.exp(-1 / (.12 * SR))], hab)
    dmus = 1 - .8 * np.clip(g, 0, 1)
    a = v * 1.0 + fx * .55 + m * .9 * dmus
    a = a * (.205 / (np.sqrt(np.mean(a ** 2)) + 1e-9)); a = np.tanh(a * 1.1) / np.tanh(1.1) * .8
    return a.astype(np.float32)

if __name__ == '__main__':
    dur = video()
    a = audio(DUR)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', f'{D}/{ID}_3d_vv.mp4', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-', '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
                    '-af', 'aresample=176400,alimiter=limit=0.78:attack=1:release=60:level=false,aresample=48000', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', f'{D}/{ID}_3d.mp4'], input=a.tobytes(), check=True)
    print('ok', ID)
