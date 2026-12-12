# Salas de calidad (modelos 3D con luz horneada)

- `bajar.py`: descarga de Poly Haven (CC0) los modelos, texturas y el cielo HDRI que usa cada sala (a `assets/`, fuera del repositorio).
- `comun.py`: materiales PBR, muebles modelados (puesto, silla, softbox), luz, horneado y exportación, compartido por todas las salas.
- `sala_youtube.py`, `sala_proyectos.py`, `sala_centro.py`, `sala_planta2.py`, `sala_terraza.py`: cada sala; hornean la luz del suelo, la pared y la alfombra y exportan `salas/<sala>/`.

```bash
python3 bajar.py "<modelos,...>" "<texturas,...>" "shanghai_bund"
VISTA=general ANCHO=1080 ALTO=1350 blender -b -P sala_youtube.py -- render.png      # render de prueba
SALIDA=../youtube blender -b -P sala_youtube.py                                         # horneado + exportación web
```
Las posiciones de las mesas coinciden con las de `index.html` (Nora, Gema, Iris, Tito y Paco). Las pantallas se llaman
`pantalla__<empleado>__<n>` y la oficina les pone lo que está haciendo cada uno. Con `?clasica=1` se ve la versión antigua.
