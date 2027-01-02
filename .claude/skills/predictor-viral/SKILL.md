---
name: predictor-viral
description: Predictor de viralidad de la Mega Fábrica de Jager. Úsalo con CADA reel antes de marcarlo como listo o enviarlo: puntúa tema, gancho, ritmo, guion, loop y técnica (0–100), bloquea lo que incumple normas y dice qué arreglar. También para apuntar vistas reales y recalibrar los pesos.
---

# Predictor de viralidad

Herramienta: `predictor/predictor_viral.py` (gratis, sin créditos: solo ffmpeg, numpy y los archivos del reel).

## Cuándo
Siempre, al final de la revisión de calidad y **antes** de la miniatura y del envío. Un reel solo se entrega si sale **LISTO**.

## Cómo
1. En la carpeta del reel rellenar `tema.json` (sí/no, con criterio honesto):
   `cotidiano` (el espectador se ve dentro), `pregunta` (casi todos se la han hecho), `sorpresa` (la respuesta sorprende), `compartible` (dan ganas de etiquetar a alguien), `visual` (se entiende sin sonido).
   **Mejor antes de escribir el guion**: si el tema no saca 4 de 5, se cambia el tema, no el montaje.
2. `python3 predictor/predictor_viral.py evaluar CARPETA_REEL` → escribe `prediccion.md` y `prediccion.json` y añade la fila a `predictor/resultados.csv`.
3. Veredicto:
   - **LISTO** (≥ 80 y sin bloqueos): seguir con miniatura y envío. Poner la nota en el mensaje.
   - **MEJORAR** (65–79): aplicar los arreglos de «Qué mejorar» que sean baratos (voz, rótulos, cortes, loop) y volver a evaluar.
   - **REHACER** (< 65): guion o tema nuevos.
   - **BLOQUEADO**: palabras censurables o nombres prohibidos en pantalla, fotogramas negros, audio fuera de −14 LUFS / −1,5 dBTP, o falta `tema.json`. Se arregla siempre.
4. `tabla CARPETA1 CARPETA2 …` puntúa varios de golpe.

## Qué mide (pesos iniciales)
| Apartado | Puntos | Qué mira |
|---|---|---|
| Tema | 15 | las 5 preguntas de `tema.json` |
| Gancho | 20 | voz desde el fotograma 0, portada de 3–7 palabras en forma de pregunta o cifra, primera frase < 3 s y con «tú», movimiento y contraste en el primer segundo |
| Ritmo | 20 | plano medio 1,6–3,2 s, ningún plano > 4,5 s, sin tramos quietos, 2,5–3,6 palabras/s, sin silencios > 1 s |
| Guion | 15 | giros de curiosidad cada ~10 s, ≥ 3 cifras reales, habla al espectador, tono de la casa, cierre abierto |
| Loop | 10 | último fotograma ≈ primero, última frase que enlaza con la primera |
| Técnico | 20 | −14 LUFS, pico ≤ −1,5 dBTP, 20–90 s, 1080x1920, sin negros, normas |

## Calibrar con datos reales (lo que lo hace fiable)
Los pesos salen de las reglas de la investigación (ver `docs/investigacion/`), **no** de datos propios todavía. Cuando un reel lleve 7 días publicado, apuntar en `predictor/resultados.csv` plataforma, fecha, vistas, seguidores, likes, guardados, compartidos y retención media (de las estadísticas de la cuenta). Con 12 o más, `python3 predictor/predictor_viral.py calibrar` dice qué apartados van de verdad con las vistas; ajustar los pesos y los umbrales con eso.

## Honestidad
Nadie puede garantizar millones de vistas: el predictor filtra lo flojo y obliga a cumplir lo que tienen en común los que funcionan. Nunca decir que un reel «va a tener millones»; decir su nota y qué se ha mejorado.
