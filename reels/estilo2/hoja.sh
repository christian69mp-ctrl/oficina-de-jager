#!/bin/bash
# Hoja de contactos de una previa: bash reels/estilo2/hoja.sh ep12 [cada_n_fotogramas=2]
D="$(cd "$(dirname "$0")/.." && pwd)/$1"; N=${2:-2}
ffmpeg -v error -y -i "$D/previa.mp4" -vf "select='not(mod(n\,$N))',scale=216:384,tile=9x4" -frames:v 1 "$D/hoja.jpg"
