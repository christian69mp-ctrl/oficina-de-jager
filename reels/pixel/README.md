# Formato PIXEL

Motor de vídeo 1080x1920 a 30 fps hecho por código (PIL + ffmpeg): avatar pixel, pantalla «MODO IA», subtítulos palabra a palabra, música chiptune y efectos de sonido.

- `piezas.py`: guion visual de cada pieza (una escena por línea de voz).
- `motor.py <clave> <salida.mp4>`: renderiza. Necesita `voces.json` (voces de ElevenLabs con tiempos por palabra) y las fuentes en `fonts/` (Press Start 2P y VT323 de @fontsource, licencia OFL). Ninguno de los dos se sube al repo.
- `portada_pixel.py`: portadas aparte.
- `PLAN_30.md`: plan de 30 temas y plantilla de retención.
