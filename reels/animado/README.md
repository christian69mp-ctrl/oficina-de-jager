# Formato C · explicativo animado

Vídeo vertical 1080x1920 a 30 fps hecho por código (PIL + ffmpeg): dibujos cartoon planos, un dibujo por frase, subtítulos grandes palabra a palabra con los tiempos que da la voz, música muy baja y barra de progreso.

- `motor_anim.py`: lienzo, personajes (caras, cerebro, perro, corazón…) y subtítulos.
- `bostezo.py` (C1) y `cosquillas.py` (C2): guion y escenas de cada pieza. `python3 <pieza>.py voz.mp3 salida.mp4` (necesita `voz.words.json` con los tiempos por palabra, junto a la voz).
- Las voces (ElevenLabs, voz clonada de Christian) y los vídeos no se suben al repo.
- Serie encadenada: cada pieza termina con «sígueme, que mañana te cuento…» y el tema siguiente. Cada ficha lleva su puerta viral.
