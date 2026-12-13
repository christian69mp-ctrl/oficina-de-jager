# Recalcula los cortes de cada trozo de frase a partir de las pausas reales del audio (para voces regeneradas)
import subprocess, re
def silencios(f):
    o = subprocess.run(['ffmpeg', '-nostdin', '-v', 'info', '-i', f, '-af', 'silencedetect=noise=-32dB:d=0.11', '-f', 'null', '-'], capture_output=True, text=True).stderr
    a = [float(x) for x in re.findall(r'silence_start: ([\d.]+)', o)]; b = [float(x) for x in re.findall(r'silence_end: ([\d.]+)', o)]
    return list(zip(a, b))
def auto(trozos, wav, d):
    n = len(trozos)
    if n == 1: return [(trozos[0][0], 0, d)]
    sil = sorted([s for s in silencios(wav) if 0.15 < s[0] < d - 0.15], key=lambda s: s[1] - s[0], reverse=True)[:n - 1]
    if len(sil) == n - 1:
        sil.sort(); cortes = [0] + [x for s in sil for x in s] + [d]
        return [(trozos[k][0], cortes[2 * k], cortes[2 * k + 1]) for k in range(n)]
    L = [len(t[0]) for t in trozos]; tot = sum(L); out = []; acc = 0
    for t, l in zip(trozos, L): out.append((t[0], acc, acc + d * l / tot)); acc += d * l / tot
    return out
