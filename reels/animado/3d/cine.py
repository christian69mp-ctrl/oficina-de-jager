# Estilo PELÍCULA (D-ESTUDIO-049, sin logo): franja de cine 16:9 en el centro, fondo desenfocado, título fijo arriba,
# subtítulos palabra a palabra debajo, etiqueta final. uso: python3 cine.py <id> <audio_de.mp4> <words.json> <out.mp4>
import sys, json, subprocess, importlib, numpy as np
sys.path.insert(0, '/tmp/claude-0/s/057954182303/scratchpad/m3')
from over_comun import *
from PIL import Image, ImageFilter, ImageDraw, ImageEnhance
ID, AUD, WJ, OUT = sys.argv[1:5]
CFG = importlib.import_module(f'cine_{ID}')
W, H, FPS = 1080, 1920, 30; BY, BH = 560, 608
words = [w for w in json.load(open(WJ)) if not w['text'].startswith('[')]
p = subprocess.Popen(['ffmpeg', '-v', 'error', '-i', f'{ID}_3d_v.mp4', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
o = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-i', AUD, '-map', '0:v', '-map', '1:a',
    '-vf', 'eq=contrast=1.12:brightness=-0.05:saturation=0.88,colorbalance=rs=.05:gs=.01:bs=-.06:rh=.04:bh=-.03,noise=alls=5:allf=t', '-c:v', 'libx264', '-crf', '19', '-pix_fmt', 'yuv420p',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', OUT], stdin=subprocess.PIPE)
vig = Image.new('L', (W, BH), 0); dv = ImageDraw.Draw(vig)
for i in range(60): dv.rectangle([i * 3, i * 2, W - i * 3, BH - i * 2], outline=int(255 * (1 - i / 60) * .55))
TS = min(70, int(70 * 980 / max(F(70).getlength(CFG.TITULO[0]), F(70).getlength(CFG.TITULO[1]))))
n = 0
while True:
    b = p.stdout.read(W * H * 3)
    if len(b) < W * H * 3: break
    t = n / FPS; src = Image.frombytes('RGB', (W, H), b)
    band = src.crop((0, (H - BH) // 2, W, (H + BH) // 2))
    bg = band.resize((int(H * W / BH * .62), int(H * .62))).filter(ImageFilter.GaussianBlur(28)); bg = ImageEnhance.Brightness(bg).enhance(.32)
    img = Image.new('RGB', (W, H)); img.paste(bg, ((W - bg.width) // 2, (H - bg.height) // 2))
    band = Image.composite(Image.new('RGB', band.size, (0, 0, 0)), band, vig)
    img.paste(band, (0, BY)); d = ImageDraw.Draw(img)
    d.rectangle([0, BY - 4, W, BY], fill=(0, 0, 0)); d.rectangle([0, BY + BH, W, BY + BH + 4], fill=(0, 0, 0))
    tit(d, 540, 400, CFG.TITULO[0], TS, BLANCO, 1, 8); tit(d, 540, 478, CFG.TITULO[1], TS, AMAR, 1, 8)
    for (t0, t1, txt) in CFG.ETIQUETAS:   # etiqueta pequeña dentro de la franja, como un rótulo de película
        if t0 <= t < t1: tit(d, 540, BY + 60, txt, 44, AMAR if '€' in txt else BLANCO, back((t - t0) / .2), 6)
    w = next((w for w in words if w['start'] <= t < w['end'] + .12), None)
    if w: tit(d, 540, BY + BH + 150, w['text'].strip('¿?.,:…').upper().replace('...', ''), 96, BLANCO, 1, 10)
    if t >= CFG.FINAL[0]: d.rectangle([150, 1560, 930, 1700], fill=(0, 0, 0)); tit(d, 540, 1600, CFG.FINAL[1], 50, AMAR, 1, 0); d.rectangle([250, 1640, 830, 1690], fill=(200, 30, 40)); tit(d, 540, 1664, CFG.FINAL[2], 40, BLANCO, 1, 0)
    o.stdin.write(img.tobytes()); n += 1
o.stdin.close(); o.wait(); print('ok', n / FPS)
