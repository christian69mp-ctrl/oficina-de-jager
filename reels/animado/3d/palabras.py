import json, sys
def guarda(nombre, raw, esc=1.0):
    W = []
    for it in raw.strip().split('|'):
        t, a, b = it.rsplit(' ', 2); W.append({'text': t, 'type': 'word', 'start': round(float(a) / esc, 3), 'end': round(float(b) / esc, 3)})
    json.dump(W, open(nombre, 'w'), ensure_ascii=False); return W
