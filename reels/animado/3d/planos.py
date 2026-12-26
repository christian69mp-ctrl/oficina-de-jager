# uso: python3 planos.py id voz.wav "nombre:palabra" ...  -> id_tiempos.json (un plano por frase)
import sys, json, subprocess
ID, VOZ = sys.argv[1], sys.argv[2]; W = json.load(open(f'{ID}_words.json'))
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', VOZ], capture_output=True, text=True).stdout) + .3
PL = []; i = 0
for k, it in enumerate(sys.argv[3:]):
    n, w = it.split(':', 1)
    if k == 0: PL.append([n, 0]); continue
    while W[i]['text'].lower().strip('¿¡".,:;…?!') != w.lower(): i += 1
    PL.append([n, round(max(0, W[i]['start'] - .06), 3)]); i += 1
json.dump({'dur': round(dur, 3), 'planos': PL}, open(f'{ID}_tiempos.json', 'w')); print(PL, dur)
