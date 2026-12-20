# Portada aparte (no el primer fotograma): un fotograma del vídeo, oscurecido, con la frase del gancho en grande.
# Uso: python3 reels/estilo2/portada.py <video.mp4> <salida.jpg> "LÍNEA 1" "LÍNEA 2" [segundo]
import sys, subprocess, io
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageEnhance
vid, out, l1, l2 = sys.argv[1:5]; seg = sys.argv[5] if len(sys.argv) > 5 else None
if seg is None:
    dur = float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', vid]))
    seg = str(dur * 0.45)
png = subprocess.check_output(['ffmpeg', '-v', 'error', '-ss', seg, '-i', vid, '-frames:v', '1', '-f', 'image2pipe', '-vcodec', 'png', '-'])
im = Image.open(io.BytesIO(png)).convert('RGB').resize((1080, 1920))
im = ImageEnhance.Brightness(im.filter(ImageFilter.GaussianBlur(14))).enhance(0.5)
# degradado oscuro detrás del texto
sombra = Image.new('L', im.size, 0); d = ImageDraw.Draw(sombra)
for y in range(1920): d.line([(0, y), (1080, y)], fill=int(170 * max(0, 1 - abs(y - 860) / 620)))
im = Image.composite(Image.new('RGB', im.size, (0, 0, 0)), im, sombra)
F = '/usr/share/fonts/opentype/inter/Inter-Black.otf'
try: ImageFont.truetype(F, 10)
except Exception: F = '/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf'
def fuente(txt, maxw, t0):
    t = t0
    while t > 40:
        f = ImageFont.truetype(F, t)
        if f.getbbox(txt)[2] <= maxw: return f
        t -= 4
    return ImageFont.truetype(F, 40)
capa = Image.new('RGBA', im.size, (0, 0, 0, 0)); g = ImageDraw.Draw(capa)
lineas = [(l1, (255, 255, 255)), (l2, (255, 211, 77))]
fs = [fuente(t, 1000, 190) for t, _ in lineas]; alto = sum(f.getbbox(t)[3] for f, (t, _) in zip(fs, lineas)) + 40
y = 860 - alto // 2
glow = Image.new('RGBA', im.size, (0, 0, 0, 0)); gg = ImageDraw.Draw(glow)
for f, (t, col) in zip(fs, lineas):
    w = f.getbbox(t)[2]; x = (1080 - w) // 2
    gg.text((x, y), t, font=f, fill=col + (200,))
    g.text((x, y), t, font=f, fill=col, stroke_width=10, stroke_fill=(15, 10, 20))
    y += f.getbbox(t)[3] + 40
glow = glow.filter(ImageFilter.GaussianBlur(28))
im = Image.alpha_composite(Image.alpha_composite(im.convert('RGBA'), glow), capa).convert('RGB')
im.save(out, quality=93); print('portada', out)
