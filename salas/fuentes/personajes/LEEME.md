# Personajes 3D (Meshy)

1. `pipeline.py`: manda cada `salas/personajes/<nombre>_referencia.jpg` a Meshy (imagen → 3D, esqueleto y 8 animaciones) y descarga los GLB.
   La clave de Meshy NO va aquí: el proxy del entorno la añade a las peticiones a `api.meshy.ai`.
2. `empaquetar.py` (Blender): une el personaje con sus animaciones en un solo GLB ligero (texturas 1024 JPG):
   `blender -b -P empaquetar.py -- <carpeta_meshy>/<nombre> salas/personajes/<nombre>.glb`

Animaciones (nombre del clip → id de Meshy): idle 0 · andar 1 (mujer) / 30 (hombre) · sentada 32 / 33 ·
sentada_habla 307 · habla 313 · escucha 47 · beber 342 · telefono 312.
En la web (`index.html`, bloque PERSONAJES REALES) se usan con el AnimationMixer; para trabajar, las manos van al teclado con cinemática inversa.
