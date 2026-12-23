# Formato C en 3D (three.js, gratis)

- `mundo.js`: kit 3D (motor toon + contornos + bloom, personajes, carteles, humo, entornos, multitudes).
- `cN.js`: mundo y planos de cada historia (C2 Mona Lisa, C3 dos bombas, C4 Zanzíbar, C5 emús, C6 limón, C7 Onoda).
- `grabar2.js`: render reanudable por trozos de 10 s en Chromium sin pantalla.
- `post3d.py`: montaje (transiciones alternas, zooms, latido, sacudidas, rótulos, subtítulos, LUT) + mezcla.
- `audio3d.py`: música y efectos sintetizados, un estilo distinto por historia.
- `carril.sh "c2:mona:59.507 ..."`: render + montaje en cola. `qa.sh cN`: hoja de contacto, empalme del bucle y sonoridad.

La página `cN.html` es `c4.html` cambiando el script por `cN_run.js` (= `cN.js` con `__TIEMPOS__` sustituido por `cN_tiempos.json`).
