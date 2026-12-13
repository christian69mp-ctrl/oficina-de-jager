# Pasa un reel al estilo limpio (sin HUD, temblores, zooms ni desenfoques; Nyx real de cuerpo entero)
import re, sys
p = sys.argv[1]; s = open(p).read(); log = []
def sub(pat, rep, flags=0):
    global s; n = len(re.findall(pat, s, flags)); s = re.sub(pat, rep, s, flags=flags); log.append(f'{n} {pat[:40]}')
sub(r"const wob = \[[^;]*\];", "const wob = [0, 0, 0];")
sub(r"window\.__roll = \(window\.__roll \|\| 0\) \* \.85 \+ cl\(-lat \* \.012, -\.22, \.22\) \* \.15;", "window.__roll = 0;")
sub(r"const punch = [^;]*;", "const punch = 1;")
sub(r"const beat = [^;]*;", "const beat = 0;")
sub(r"const zb = [^;]*;", "const zb = 0;")
sub(r"const mb = cl\([^;]*;", "const mb = 0;")
sub(r"const pix = (?!0;)[^;]*;", "const pix = 0;")
sub(r"(// HUD de dron\n\s*if \()", r"\1false && ")
sub(r"tags: true", "tags: false")
sub(r"vig\.addColorStop\(1, 'rgba\(0,0,0,\.45\)'\)", "vig.addColorStop(1, 'rgba(0,0,0,.22)')")
sub(r"const Y = 1300, size = 92;", "const Y = 1560, size = 70;")
sub(r"sc: esc \* pop \* \(\.6 \+ \.4 \* back\(ap\)\), stroke: '#000', sw: 16,", "sc: esc * (1 + (pop - 1) * .4) * (.85 + .15 * eout(ap)), stroke: 'rgba(0,0,0,.85)', sw: 12,")
sub(r"Y - 105, \{ size: 36,", "Y - 88, { size: 28,")
sub(r"r\.bust\.visible = h > \.05;", "r.bust.visible = false;")
sub(r"EV\.push\(\{ k: 'dron', t: 0, d: FIN \}\);\n?", "")
# Nyx: planos en órbita -> cámara delante de ella, de cuerpo entero, siguiéndola
sub(r"orb\(([-.\d]+), [\d.]+, [\d.]+, \[0, -4\.8\]\), NYX, \d+\)", r"[\1, NYXK, 0], NYX, 40)")
sub(r"const NYX = \[0, 2\.5, -4\.8\]", "const NYXK = 'nyx', NYX = [0, 1.45, -4.8]")
if 'NYXK) {' not in s:
    a = "    return { s, pos: cr(" if "    return { s, pos: cr(" in s else "    const pos = cr(g(i - 1).p"
    assert s.count(a) == 1, 'camara'
    s = s.replace(a, """    if (k[i].p[1] === NYXK || (k[i + 1] && k[i + 1].p[1] === NYXK)) { // plano de Nyx: delante de ella y siguiéndola
      const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0, yaw: 0 }, f = window.__nyxF || (window.__nyxF = { x: M.x, z: M.z });
      f.x += (M.x - f.x) * .15; f.z += (M.z - f.z) * .15; const cx = f.x, cz = -4.8 + f.z;
      let dy = (M.yaw || 0) - (f.yaw ?? (f.yaw = M.yaw || 0)); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.yaw += dy * .05;
      const a0 = k[i].p[1] === NYXK ? k[i].p[0] : 0, a1 = k[i + 1] && k[i + 1].p[1] === NYXK ? k[i + 1].p[0] : a0;
      const nyxPos = [cx + Math.sin(f.yaw + a0 + (a1 - a0) * eio(u)) * 4.6, 1.95, cz + Math.cos(f.yaw + a0 + (a1 - a0) * eio(u)) * 4.6];
      if (k[i].p[1] === NYXK && (!k[i + 1] || k[i + 1].p[1] === NYXK)) return { s, pos: nyxPos, tg: [cx, 1.42, cz], fov: 40 };
      // transición entre un plano normal y uno de Nyx
      const P = j => (k[j] && k[j].p[1] === NYXK) ? nyxPos : (k[j] || k[i]).p;
      const G = j => (k[j] && k[j].p[1] === NYXK) ? [cx, 1.42, cz] : (k[j] || k[i]).g;
      const ee = eio(u); return { s, pos: P(i).map((v, q) => v + (P(i + 1)[q] - v) * ee), tg: G(i).map((v, q) => v + (G(i + 1)[q] - v) * ee), fov: k[i].fov + (k[i + 1].fov - k[i].fov) * ee };
    }
""" + a)
open(p, 'w').write(s); print(p, '|', ' · '.join(log))
