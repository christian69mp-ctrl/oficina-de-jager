---
name: serie-no-le-hables-asi
description: Serie «No le hables así a la IA» de la Mega Fábrica de Jager (el formato con más likes y guardados en TikTok, Instagram y YouTube). Úsala para escribir, producir y entregar nuevos episodios de consejos de IA con antes/después en el motor 3D real de la oficina.
---

# Serie «No le hables así a la IA»

Formato estrella (Christian, 26-12-2026): es lo que más likes y guardados recibe en TikTok, Instagram y YouTube. Hay que potenciarlo.

## Objetivo: que se GUARDE y se COMPARTA
Cada vídeo es un consejo MUY útil que se pueda copiar y usar hoy: prompt bueno corto y legible en pantalla, caso de la vida diaria y resultado que se nota.
- El prompt bueno va completo en el pie del post y en el comentario fijado («📌 Cópialo: …»).
- El carrusel de Instagram lleva el prompt listo para copiar (lámina 4).
- Cierre siempre: «Guárdalo para la próxima vez. Y pásaselo a quien sigue usando la IA así.»

## Sonido (Christian, 26-12): como la serie pixel
Voz delante, chiptune suave a −17 dB (−29 dB mientras se habla), teclas al escribir, «pop» en las tarjetas, sello y «ding» suaves (`audpix.py`). NADA de whoosh en cada corte ni golpes de cine: molestan.

## Guion (18-24 s, voz «Jager» dr1edO02KzP56jvMXKXI, eleven_v4, 1 toma)
1. Gancho fijo: «No le hables así a la IA.» (0-1,5 s). Primer fotograma: la pantalla con la respuesta mala y el SELLO rojo.
2. «Antes: …» → el prompt flojo que usa todo el mundo.
3. «Y te suelta…» → la respuesta mala (sello rojo: GENÉRICO, ROBÓTICO, LIOSO, PELOTA…).
4. «Ahora …» → UN solo truco, dicho en 2-3 piezas cortas (salen como tarjetas holográficas).
5. El prompt bueno, escrito en pantalla.
6. «Y …» → la respuesta buena (sello verde «¡ESTO SÍ!» + confeti).
7. Cierre fijo: «Guárdalo para la próxima vez. Y pásaselo a quien sigue usando la IA así.»
Un consejo por vídeo. Ejemplos de la vida diaria (jefe, currículum, Instagram, dinero, gimnasio). Nada de marcas ni cifras inventadas.

## Producción (motor real: reels/animado/3d/motor_real)
- Escena: la oficina 3D real (Tito en su mesa de la sala YouTube, Iris al lado). Render 1920×1080 (`rech.js`, three 0.160 local enrutado), desenfoque de fondo real (Bokeh), desenfoque de movimiento (tmix), sacudida en los sellos.
- Datos de cada episodio: `iaN_datos.js` (`window.IA = { D, T }`) + plantilla `ia_of.js`.
- Acabado: estilo película (franja 16:9 en el 9:16, título fijo de 2 líneas, subtítulo palabra a palabra, sin logo), sonido `audpix.py` (estilo pixel), máster −14 LUFS / pico ≤ −1,5 dBTP.
- Instagram: + carrusel de 5 láminas (gancho · antes · el truco · después · guárdalo/pásaselo).

## Banco de temas (siguientes)
Dale contexto · Que te pregunte antes · Dile el formato · Dale un ejemplo · Dale un papel · Pídele que sea duro · Divide en pasos · Pídele 10 opciones y que elija · Dile qué NO quieres · Pídele que revise su propia respuesta · Dile el tono · Dile la longitud exacta.
