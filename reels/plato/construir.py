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
nombres = ['THREE', 'scene', 'renderer', 'controls', 'agents', 'director', 'B', 'V', 'TERR', 'L2', 'ELEV', 'FAN_POS', 'TABLE_POS', 'TERR_SPOTS', 'camera', 'nivel', 'composer', 'currentView', 'hq']
g = ', '.join(f'get {n}() {{ return {n}; }}' for n in nombres)
rep("const clock = new THREE.Clock();", "window.__r = { " + g + """, set currentView(v) { currentView = v; }, set hq(v) { hq = v; },
  setNivel: n => setNivel(n), setView: v => setView(v), stopCam: () => { camAnim = null; },
  say: (t, m, s) => directorSay(t, m || 'habla', s || 3), goTerraza: a => goTerraza(a), resize: () => resize(), edificioTick: dt => edificioTick(dt) };
const clock = new THREE.Clock();""")
rep("this.tag.s.visible = this.bubble.s.visible = show && (", "this.tag.s.visible = this.bubble.s.visible = !window.__sinTags && show && (")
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
