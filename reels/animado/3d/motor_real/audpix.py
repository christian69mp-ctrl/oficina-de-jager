# Sonido como la serie pixel (lo que gustó): voz delante, chiptune suave a −17 dB (−29 dB mientras se habla),
# teclas al escribir, «pop» en las tarjetas, sello y «ding» suaves. Sin whoosh en cada corte ni golpes de cine.
# uso: python3 audpix.py id voz.wav out.wav
import sys, json, random, numpy as np, subprocess
sys.path.insert(0, '/home/user/oficina-de-jager/reels/pixel')
SR = 44100
ID, VOZ, OUT = sys.argv[1:4]
src = open(f'/home/user/oficina-de-jager/reels/pixel/motor.py').read()
ns = {'np': np, 'random': random, 'SR': SR}; a = src.index('def sq('); b = src.index('# ---------- dibujo')
exec(src[a:b], ns); chiptune, sfx = ns['chiptune'], ns['sfx']
IA = json.loads(open(f'../lotef/{ID}_of.js').readline().split('=', 1)[1].rstrip().rstrip(';'))
D, T = IA['D'], IA['T']; P = dict(T['planos']); dur = T['dur']
r = subprocess.run(['ffmpeg', '-v', 'error', '-i', VOZ, '-f', 's16le', '-ac', '1', '-ar', str(SR), '-'], capture_output=True, check=True)
voz = np.frombuffer(r.stdout, np.int16).astype(np.float32) / 32768; N = int(dur * SR)
voz = np.pad(voz, (0, max(0, N - len(voz))))[:N]
mus = chiptune(dur + 1, int(ID[-1]))[:N]
rms = lambda x: float(np.sqrt(np.mean(x ** 2)) + 1e-9)
hab = np.abs(voz) > .02; voz = voz * (.12 / rms(voz[hab] if hab.any() else voz)); mus = mus * (.12 * 10 ** (-17 / 20) / rms(mus))
def media(x, w):
    c = np.cumsum(np.concatenate([[0.], x])); i = np.arange(len(x)); a = np.clip(i - w // 2, 0, len(x)); b = np.clip(i + w // 2, 0, len(x))
    return (c[b] - c[a]) / np.maximum(1, b - a)
act = np.clip(media(hab.astype(float), int(.25 * SR)) * 4, 0, 1); act = media(act, int(.15 * SR))
mix = voz + mus * (1 - act * (1 - 10 ** (-12 / 20)))
ev = []
fa = P['antes'] + len(D['antes']) / 26; ev += [('tecla', t) for t in np.arange(P['antes'], fa, .07)]
fin = P.get('preguntas', P['buena']); fd = min(fin, P['despues'] + len(D['despues']) / 34); ev += [('tecla', t) for t in np.arange(P['despues'], fd, .07)]
ev += [('pop', c['t']) for c in D['cartas']]
ev += [('sello', P['mala'] + 1.0), ('sello', P['buena'] + 1.2), ('ding', P['buena'] + 1.25), ('pop', P['guarda'] + 0.7)]
random.seed(1)
for kind, tt in ev:
    s = sfx(kind) * .5; i = int(tt * SR); mix[i:i + len(s)] += s[:max(0, N - i)]
f = int(.12 * SR); mix[:f] *= np.linspace(0, 1, f); mix[-f:] *= np.linspace(1, 0, f)
mix = np.clip(mix / max(1, np.max(np.abs(mix)) / .95), -1, 1)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', OUT], input=(mix * 32767).astype(np.int16).tobytes(), check=True)
print('audio', OUT)
