---
name: calidad-cine
description: Calidad visual «cine» para escenas 3D hechas con código en Blender (Cycles, gratis). Úsala para cualquier vídeo 3D de la Mega Fábrica, y en los vídeos largos para crear clips de apoyo de lo que se está contando en vez de usar relleno de bancos de imágenes.
---

# Calidad cine en Blender (todo con código, gratis)

## Objetivo
Pasar del render «de juguete» al nivel de las referencias antes/después. Ver `antes_despues.jpg`.

No buscamos realismo total. Buscamos:
- luz cuidada,
- materiales reales,
- profundidad,
- aire,
- y una cámara con intención.

## Herramientas
- **Blender** sin interfaz: `blender -b --python escena.py`, con Cycles en CPU.
- **Texturas y HDRI de Poly Haven** (CC0, gratis):
  - Lista de archivos: `https://api.polyhaven.com/files/<id>`.
  - Descarga desde `dl.polyhaven.org`, **con curl** (urllib da 403).
- **`cine3d.py`** (en esta carpeta): `import cine3d as C` y, al final de la escena, `C.cine(sc, cam_foco=[(cam, objeto, 2.8)])`.
  - Gradación AgX con contraste.
  - Desenfoque de movimiento real.
  - Profundidad de campo que sigue al objeto.
  - Niebla por profundidad (pase Mist), que da perspectiva aérea.
  - Bloom en luces y reflejos.
  - Aberración de lente sutil.
  - Materiales:
    - `pbr()`: Poly Haven con proyección en caja.
    - `asfalto_mojado()`: charcos con reflejo.
    - `pintura()`: laca con escamas metálicas.
    - `hojas()`: translucidez.
    - `cristal()`.
    - `metal_cepillado()`: anisotropía.
  - Bordes: `bisel()` y `biselar_todo()`, para que las aristas capten brillo.
- **Viñeta y grano:** se ponen en el montaje (ffmpeg), no en Blender, para no recalcular.
- **Ejemplo completo:** `ejemplo_calle_lluvia.py`. Incluye:
  - edificios procedurales con ventanas, cornisas y escalera de incendios,
  - lluvia instanciada,
  - farolas con focos,
  - coche con laca,
  - volumen con anisotropía, que da rayos de luz.

## Lista de técnicas (no solo estas: las que pida cada plano)
- **Luz:**
  - HDRI de cielo o interior.
  - Sol bajo y cálido.
  - Contraluz o luz de recorte para separar el sujeto del fondo.
  - Luces prácticas con bloom: ventanas, farolas, pantallas.
- **Materiales PBR:** color, rugosidad y normal en todo lo que esté cerca de cámara.
  - Nada de colores planos en primer plano.
  - Humedad, charcos y suciedad cuando el tema lo pida.
- **Geometría:**
  - Bisel en todo.
  - Modelado procedural con detalle: marcos, molduras, tornillos, juntas.
  - Atrezo y dispersión de objetos para que el plano no esté vacío.
- **Atmósfera:**
  - Niebla en la distancia.
  - Volumen ligero solo donde haya rayos de luz (es caro en CPU).
  - Partículas: lluvia, polvo, humo.
- **Cámara:**
  - Óptica 24–50 mm.
  - Profundidad de campo f/2–4 enfocada al sujeto.
  - Desenfoque de movimiento.
  - Un corte o movimiento cada 2–4 s.
  - Travellings y zooms suaves.
  - Planos detalle de lo que se explica.
- **Coste:** a 540x960 con 8 muestras y denoise, apunta a ≤ 7 s por fotograma. El montaje sube a 1080x1920.

## Uso en vídeos largos (YouTube)
**No** se hace el vídeo entero así. Se usa como **apoyo**:
- **Clips cortos (3–8 s)** que muestran exactamente lo que dice el guion en ese momento.
- **El resto** es animación 3D normal y el formato habitual.
- **Así nunca hay relleno aleatorio de bancos de imágenes** (Pixabay o similares): todo lo que se ve tiene sentido con lo que se cuenta.
- **El tiempo de render no importa:** importa la calidad.
