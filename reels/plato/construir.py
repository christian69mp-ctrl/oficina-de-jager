# Crea plato.html (la oficina sin menús, lista para grabar) a partir del index.html del repositorio.
# Uso: python3 reels/plato/construir.py
import os
RAIZ = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
s = open(os.path.join(RAIZ, 'index.html'), encoding='utf-8').read()
def rep(a, b):
    global s
    assert s.count(a) == 1, 'No encuentro: ' + a
    s = s.replace(a, b)
rep("let hq = !isNarrow();", "let hq = true;")
nombres = ['nyx3d', 'blades', 'bladeMat', 'bust', 'bustMat', 'holoLight', 'daisRing', 'swirl', 'makeCharacter', 'poseCharacter', 'THREE', 'scene', 'renderer', 'controls', 'agents', 'director', 'B', 'V', 'TERR', 'L2', 'ELEV', 'FAN_POS', 'TABLE_POS', 'TERR_SPOTS', 'camera', 'nivel', 'composer', 'currentView', 'hq']
g = ', '.join(f'get {n}() {{ return {n}; }}' for n in nombres)
rep("const clock = new THREE.Clock();", "window.__r = { " + g + """, set currentView(v) { currentView = v; }, set hq(v) { hq = v; },
  setNivel: n => setNivel(n), setView: v => setView(v), stopCam: () => { camAnim = null; },
  say: (t, m, s) => directorSay(t, m || 'habla', s || 3), goTerraza: a => goTerraza(a), resize: () => resize(), edificioTick: dt => edificioTick(dt), luzDia: () => applyDaylight() };
const clock = new THREE.Clock();""")
rep("  if (hq && composer) composer.render(); else renderer.render(scene, camera);", "  if (window.__antesRender) window.__antesRender();\n  if (hq && composer) composer.render(); else renderer.render(scene, camera);")
rep("  if (window.__antesRender) window.__antesRender();", "  if (window.__sinTags) jagerTag.s.visible = false;\n  if (window.__antesRender) window.__antesRender();")
rep("this.tag.s.visible = this.bubble.s.visible = show && (", "this.tag.s.visible = this.bubble.s.visible = !window.__sinTags && show && (")

# --- Para vídeos públicos: la pantalla de proyectos no nombra webs ni canales ---
rep("g.fillText('LA RULETA', 50, 120); g.fillStyle = '#ff4d6d'; g.fillText('CALIENTE', 50, 190);", "g.fillText('PROYECTO', 50, 120); g.fillStyle = '#ff4d6d'; g.fillText('WEB', 50, 190);")
rep("g.fillText('laruletacaliente.com', 50, 245);", "g.fillText('en desarrollo', 50, 245);")

# --- Para vídeos públicos: nada del bot ni de repositorios en las pantallas de la Sala Cripto ---
rep("sign2('SALA CRIPTO', 'BOTRADE · mercado en directo',", "sign2('SALA CRIPTO', 'mercado en directo',")
rep("g.fillText('BOTRADE', 30, 58); g.fillStyle = '#c9b48a'; g.font = '600 26px Figtree, sans-serif'; g.fillText('simulación · Kraken · diario', 30, 104);",
    "g.fillText('SERVIDOR', 30, 58); g.fillStyle = '#c9b48a'; g.font = '600 26px Figtree, sans-serif'; g.fillText('datos de mercado', 30, 104);")
rep("g.fillText(c ? eurF(c.eq) : 'BOTRADE', 20, 44);", "g.fillText('MERCADO', 20, 44);")
rep("role: 'Analista cripto · BOTRADE'", "role: 'Analista cripto'")
rep("function drawCripto() {", r"""function drawCripto() {
  // versión de plató: gráfico de velas decorativo, sin nombres ni cifras reales
  { const g = cwTex.image.getContext('2d'), W = 2048, H = 640;
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, '#0a0c11'); bg.addColorStop(1, '#17120a'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  g.strokeStyle = 'rgba(247,185,85,.07)'; g.lineWidth = 1; for (let x = 0; x < W; x += 64) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y < H; y += 64) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
  g.fillStyle = '#f7b955'; g.font = '700 60px "Chakra Petch", sans-serif'; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; g.fillText('MERCADO CRIPTO', 48, 92);
  g.fillStyle = '#4ade80'; g.beginPath(); g.arc(64, 140, 9, 0, 7); g.fill(); g.fillStyle = '#9aa0ae'; g.font = '600 26px Figtree, sans-serif'; g.fillText('EN DIRECTO · 24/7', 84, 149);
  let v = 300, sd = 7; const rnd = () => { sd = (sd * 9301 + 49297) % 233280; return sd / 233280; };
  for (let i = 0; i < 46; i++) { const o = v, c = v + (rnd() - .45) * 46; const hi = Math.max(o, c) + rnd() * 22, lo = Math.min(o, c) - rnd() * 22; v = c; const x = 60 + i * 28, Y = q => 560 - q;
    g.strokeStyle = g.fillStyle = c >= o ? '#4ade80' : '#f87171'; g.lineWidth = 3; g.beginPath(); g.moveTo(x + 9, Y(hi)); g.lineTo(x + 9, Y(lo)); g.stroke(); g.fillRect(x, Y(Math.max(o, c)), 18, Math.max(4, Math.abs(c - o))); }
  const mx = 1420; g.fillStyle = '#ece6d8'; g.font = '700 30px "Chakra Petch", sans-serif'; g.fillText('MONEDAS', mx, 92);
  CRIPTO.forEach((a, i) => { const y = 160 + i * 74; g.fillStyle = CRIPTO_COL[a]; g.beginPath(); g.arc(mx + 22, y - 10, 18, 0, 7); g.fill();
    g.fillStyle = '#f4f1ea'; g.font = '700 34px "Chakra Petch", sans-serif'; g.fillText(a, mx + 56, y); g.fillStyle = '#9aa0ae'; g.font = '500 24px Figtree, sans-serif'; g.fillText(CRIPTO_NOMBRE[a], mx + 160, y);
    const up = i % 3 !== 1; g.fillStyle = up ? '#4ade80' : '#f87171'; g.font = '700 30px Figtree, sans-serif'; g.fillText(up ? '▲' : '▼', mx + 520, y); });
  cwTex.needsUpdate = true; } return;
""")

css = """<style id="plato">
body > *:not(.app), .hud, .tap-hint, .console, aside, .panel, #pisos, #fan { display: none !important; }
html, body { margin: 0; overflow: hidden !important; background: #05070d; }
.app { display: block !important; } .app > *:not(.stage) { display: none !important; }
.stage { position: fixed !important; inset: 0 !important; height: 100% !important; z-index: 1; }
#viewport { position: absolute !important; inset: 0 !important; width: 100% !important; height: 100% !important; }
</style>"""
rep("</head>", css + "\n</head>")
open(os.path.join(RAIZ, 'plato.html'), 'w', encoding='utf-8').write(s)
print('plato.html listo')
