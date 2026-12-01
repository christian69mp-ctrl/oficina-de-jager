# Reels de la oficina (vídeos verticales hechos con código)

Cada episodio se graba con la oficina 3D real, fotograma a fotograma, a 1080×1920 y 30 fps.
Encima se dibujan textos, subtítulos, HUD de dron y efectos; la música y los efectos de sonido
también se generan con código. La voz es la de Nyx (ElevenLabs, a través del servidor de la oficina).

## Piezas
- `plato/construir.py` → crea `plato.html`: la oficina sin menús, con la cámara y el tiempo controlables.
- `plato/vtime.js` → reloj virtual (cada fotograma dura exactamente 1/30 s, aunque tarde más en pintarse).
- `plato/ctl.js` → cámara, empleados, Nyx hablando y lectura de cada fotograma.
- `grabar.js` → abre el plató, ejecuta el episodio y saca el vídeo sin sonido.
- `voz.sh` → genera la voz de Nyx frase a frase.
- `epN/` → un episodio: `frases.txt` (lo que dice Nyx), `timeline.py` (tiempos de cada palabra),
  `reel.js` (vuelo del dron, textos y animaciones), `musica.py` (música, efectos y mezcla).

## Pasos para un episodio
```bash
python3 reels/plato/construir.py
bash reels/voz.sh ep1                 # voz de Nyx
python3 reels/ep1/timeline.py         # tiempos de frases y palabras
node reels/grabar.js ep1 6            # PREVIA rápida a 6 fps para revisar
node reels/grabar.js ep1 30           # versión buena (unos 50 min sin tarjeta gráfica)
python3 reels/ep1/musica.py           # música + efectos + voz → audio.wav (-14 LUFS)
ffmpeg -i reels/ep1/imagen.mp4 -i reels/ep1/audio.wav -map 0:v -map 1:a -c:v libx264 -crf 20 \
  -pix_fmt yuv420p -c:a aac -b:a 192k -shortest -movflags +faststart reel.mp4
```
Necesita Node con Playwright (Chromium), Python 3 con numpy y scipy, y ffmpeg.
`grabar.js` escribe `eventos.json` (los momentos de cada efecto de sonido), que lee `musica.py`.
