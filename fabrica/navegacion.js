// Navegación libre por toda la oficina, la fábrica y el almacén:
//  · modo «Mover» (arrastrar desplaza la vista por el suelo) o «Girar» (arrastrar gira alrededor del punto)
//  · cruceta en pantalla (mantener pulsado): mover, girar, subir/bajar y acercar/alejar — pensada para iPad y móvil
//  · teclado: WASD/flechas mover, Q/E girar, R/F subir/bajar, +/− zoom, Mayús = rápido
//  · doble clic / doble toque en cualquier sitio: la cámara va hasta ese punto
//  · menú «Zonas»: todas las vistas de cada zona y la vista total del recinto
import * as THREE from 'three';

const ZONAS = [
  ['Todo', [['total', 'Vista total'], ['cenital', 'Desde arriba'], ['recinto', 'Recinto'], ['edificio', 'Edificio oficinas']]],
  ['Oficina', [['general', 'Planta 1'], ['proy', 'Proyectos'], ['yt', 'YouTube'], ['lab', 'Análisis'], ['dir', 'Nyx'], ['planta2', 'Planta 2'], ['cripto', 'Cripto'], ['eco', 'Ecommerce'], ['terraza', 'Terraza'], ['ofi_izq', 'Lado izquierdo'], ['ofi_der', 'Lado derecho']]],
  ['Exterior', [['fachada', 'Fachadas'], ['entrada', 'Entrada'], ['parking', 'Parking y verja']]],
  ['Fábrica', [['fabrica', 'Planta completa'], ['linea', 'Línea de producción'], ['entrada_linea', 'Inicio de la línea'], ['reels', 'Reels'], ['tiktok', 'TikTok'], ['shorts', 'Shorts'], ['largo', 'Vídeo largo'], ['mini', 'Miniaturas'], ['calidad', 'Control de calidad'], ['control', 'Sala de control']]],
  ['Almacén', [['pasarela', 'Pasarela de cristal'], ['cintas', 'Cintas y paletizadora'], ['almacen', 'Nave del almacén'], ['muelles', 'Muelles y camiones']]],
];

const CSS = `
.nav-pad { position: absolute; right: 12px; bottom: 64px; display: grid; grid-template-columns: repeat(3, 38px); grid-auto-rows: 38px; gap: 4px; padding: 6px; border-radius: 12px; z-index: 6;
  background: color-mix(in srgb, var(--panel, #10141f) 82%, transparent); border: 1px solid var(--line, #2a3142); backdrop-filter: blur(6px); touch-action: none; user-select: none; -webkit-user-select: none; }
.nav-pad button { border: 0; border-radius: 8px; background: var(--panel-2, #1a2030); color: var(--fg, #e8ecf4); font-size: 16px; line-height: 1; padding: 0; touch-action: none; }
.nav-pad button:active, .nav-pad button.on { background: color-mix(in srgb, var(--gold, #f2c46b) 30%, var(--panel-2, #1a2030)); }
.nav-pad .sp { visibility: hidden; }
.nav-pad .lbl { grid-column: 1 / -1; font: 600 10px/1 var(--f-display, sans-serif); letter-spacing: .08em; text-transform: uppercase; color: var(--muted, #8b93a7); text-align: center; align-self: center; }
.nav-pad[hidden] { display: none; }
.nav-zonas { position: absolute; left: 12px; right: 12px; bottom: 64px; max-height: min(62vh, 520px); overflow: auto; z-index: 7; padding: 12px; border-radius: 12px;
  background: color-mix(in srgb, var(--panel, #10141f) 94%, transparent); border: 1px solid var(--line, #2a3142); backdrop-filter: blur(8px); }
.nav-zonas[hidden] { display: none; }
.nav-zonas h4 { margin: 10px 0 6px; font: 600 11px/1 var(--f-display, sans-serif); letter-spacing: .1em; text-transform: uppercase; color: var(--gold, #f2c46b); }
.nav-zonas h4:first-of-type { margin-top: 0; }
.nav-zonas .fila { display: flex; flex-wrap: wrap; gap: 6px; }
.nav-zonas button { border: 1px solid var(--line, #2a3142); background: var(--panel-2, #1a2030); color: var(--fg, #e8ecf4); padding: 7px 10px; border-radius: 8px; font-size: 13px; }
.nav-zonas button:hover { border-color: var(--gold, #f2c46b); }
.nav-zonas .cab { display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px; }
.nav-zonas .cab small { color: var(--muted, #8b93a7); }
.nav-btns { display: inline-flex; gap: 6px; }
.nav-btns button { border: 1px solid var(--line, #2a3142); background: color-mix(in srgb, var(--panel, #10141f) 88%, transparent); color: var(--fg, #e8ecf4); padding: 6px 10px; border-radius: 8px; font: 600 12px/1.2 var(--f-display, sans-serif); letter-spacing: .05em; text-transform: uppercase; }
.nav-btns button[aria-pressed="true"] { border-color: var(--gold, #f2c46b); color: var(--gold, #f2c46b); }
body[data-fab-abierta="1"] .nav-pad, body[data-fab-abierta="1"] .nav-zonas { display: none; }
`;

export function iniciarNavegacion({ THREE: T = THREE, camera, controls, host, stage, toolsBar, setView, vistas, soltarAnim, scene }) {
  const st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st);
  const V = (x, y, z) => new T.Vector3(x, y, z);
  // vistas nuevas (coordenadas del mundo): todo el recinto, desde arriba y los lados de la oficina
  Object.assign(vistas(), {
    total: { pos: V(22, 112, 112), target: V(22, -4, 16) },   // recinto: x −36…80, z −22…58
    cenital: { pos: V(22, 185, 44), target: V(22, -6, 16) },
    ofi_izq: { pos: V(-30, 9, 9), target: V(-10, 1.2, -1) },
    ofi_der: { pos: V(30, 9, 9), target: V(10, 1.2, -1) },
    parking: { pos: V(-36, 14, 70), target: V(-8, 0, 40) },
  });
  controls.screenSpacePanning = false;    // desplazar = moverse por el suelo, no hacia arriba
  controls.panSpeed = 1.15;
  controls.maxDistance = 320;
  controls.zoomToCursor = true;           // la rueda acerca hacia donde apunta el ratón, no al centro

  // ---- modo Mover / Girar
  let mover = false; try { mover = localStorage.getItem('nav.mover') === '1'; } catch (e) {}
  const aplicarModo = () => {
    controls.mouseButtons.LEFT = mover ? T.MOUSE.PAN : T.MOUSE.ROTATE;
    controls.mouseButtons.RIGHT = mover ? T.MOUSE.ROTATE : T.MOUSE.PAN;
    controls.touches.ONE = mover ? T.TOUCH.PAN : T.TOUCH.ROTATE;
    controls.touches.TWO = T.TOUCH.DOLLY_PAN;
    bMover.setAttribute('aria-pressed', String(mover)); bMover.textContent = mover ? '✋ Mover' : '🔄 Girar';
    bMover.title = mover ? 'Arrastrar mueve la vista (pulsa para girar)' : 'Arrastrar gira la vista (pulsa para mover)';
    try { localStorage.setItem('nav.mover', mover ? '1' : '0'); } catch (e) {}
  };

  // ---- botones en la barra
  const caja = document.createElement('div'); caja.className = 'nav-btns';
  const bZonas = document.createElement('button'); bZonas.type = 'button'; bZonas.textContent = '🗺 Zonas'; bZonas.setAttribute('aria-pressed', 'false'); bZonas.setAttribute('aria-expanded', 'false');
  const bMover = document.createElement('button'); bMover.type = 'button';
  const bPad = document.createElement('button'); bPad.type = 'button'; bPad.textContent = '🎮'; bPad.title = 'Mostrar u ocultar los mandos de cámara';
  caja.append(bZonas, bMover, bPad);
  (toolsBar || stage).insertBefore(caja, (toolsBar || stage).firstChild);
  bMover.onclick = () => { mover = !mover; aplicarModo(); };
  aplicarModo();

  // ---- panel de zonas
  const panel = document.createElement('div'); panel.className = 'nav-zonas'; panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Zonas');
  const pintarZonas = () => {
    const V = vistas();
    panel.innerHTML = `<div class="cab"><b>Ir a una zona</b><small>Doble toque en cualquier sitio para ir allí</small></div>` + ZONAS.map(([t, xs]) => {
      const b = xs.filter(([k]) => V[k]).map(([k, n]) => `<button type="button" data-nav="${k}">${n}</button>`).join('');
      return b ? `<h4>${t}</h4><div class="fila">${b}</div>` : '';
    }).join('');
  };
  panel.addEventListener('click', e => { const b = e.target.closest('[data-nav]'); if (!b) return; setView(b.dataset.nav); abrirZonas(false); });
  stage.appendChild(panel);
  const abrirZonas = on => { panel.hidden = !on; if (on) pintarZonas(); bZonas.setAttribute('aria-pressed', String(on)); bZonas.setAttribute('aria-expanded', String(on)); };
  bZonas.onclick = () => abrirZonas(panel.hidden);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !panel.hidden) abrirZonas(false); });

  // ---- cruceta
  const pad = document.createElement('div'); pad.className = 'nav-pad'; pad.setAttribute('aria-label', 'Mandos de cámara');
  const B = [['⟲', 'rotI', 'Girar a la izquierda'], ['▲', 'del', 'Adelante'], ['⟳', 'rotD', 'Girar a la derecha'], ['◀', 'izq', 'Izquierda'], ['⬤', 'cen', 'Centrar en lo que miras'], ['▶', 'der', 'Derecha'], ['＋', 'cerca', 'Acercar'], ['▼', 'atr', 'Atrás'], ['－', 'lejos', 'Alejar'], ['⤒', 'sub', 'Subir'], ['', 'sp', ''], ['⤓', 'baj', 'Bajar']];
  pad.innerHTML = B.map(([s, k, t]) => k === 'sp' ? '<span class="sp"></span>' : `<button type="button" data-k="${k}" aria-label="${t}" title="${t}">${s}</button>`).join('');
  stage.appendChild(pad);
  let padOn = !matchMedia('(pointer: fine)').matches; try { const g = localStorage.getItem('nav.pad'); if (g) padOn = g === '1'; } catch (e) {}
  const verPad = () => { pad.hidden = !padOn; bPad.setAttribute('aria-pressed', String(padOn)); try { localStorage.setItem('nav.pad', padOn ? '1' : '0'); } catch (e) {} };
  bPad.onclick = () => { padOn = !padOn; verPad(); }; verPad();

  const pulsado = new Set();
  pad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-k]'); if (!b) return; e.preventDefault(); b.setPointerCapture?.(e.pointerId); if (b.dataset.k === 'cen') { centrar(); return; } pulsado.add(b.dataset.k); b.classList.add('on'); soltarAnim(); });
  const soltar = e => { const b = e.target.closest?.('[data-k]'); if (b) { pulsado.delete(b.dataset.k); b.classList.remove('on'); } };
  ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(ev => pad.addEventListener(ev, soltar));
  pad.addEventListener('contextmenu', e => e.preventDefault());

  // ---- teclado
  const teclas = new Set(); let rapido = false;
  const escribiendo = () => { const a = document.activeElement; return a && (a.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName)); };
  const MAPA = { KeyW: 'del', ArrowUp: 'del', KeyS: 'atr', ArrowDown: 'atr', KeyA: 'izq', ArrowLeft: 'izq', KeyD: 'der', ArrowRight: 'der', KeyQ: 'rotI', KeyE: 'rotD', KeyR: 'sub', KeyF: 'baj', Equal: 'cerca', NumpadAdd: 'cerca', Minus: 'lejos', NumpadSubtract: 'lejos', BracketRight: 'cerca', Slash: 'lejos' };
  addEventListener('keydown', e => { rapido = e.shiftKey; if (escribiendo() || e.metaKey || e.ctrlKey || e.altKey) return; const k = MAPA[e.code]; if (!k || document.body.dataset.fabAbierta === '1') return; e.preventDefault(); if (!teclas.has(k)) soltarAnim(); teclas.add(k); });
  addEventListener('keyup', e => { rapido = e.shiftKey; const k = MAPA[e.code]; if (k) teclas.delete(k); });
  addEventListener('blur', () => { teclas.clear(); pulsado.clear(); pad.querySelectorAll('.on').forEach(b => b.classList.remove('on')); });

  // ---- doble clic / doble toque: ir a ese punto
  const ray = new T.Raycaster(), ndc = new T.Vector2();
  const irA = (x, y) => {
    const r = host.getBoundingClientRect(); ndc.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
    ray.setFromCamera(ndc, camera);
    const hit = ray.intersectObjects(scene.children, true).find(h => h.object.isMesh && h.object.visible && h.object.layers.test(camera.layers) && !h.object.material?.transparent);
    if (!hit) return;
    const off = camera.position.clone().sub(controls.target); const d = Math.min(off.length(), 14); off.setLength(Math.max(4, d));
    setVistaLibre({ pos: hit.point.clone().add(off), target: hit.point.clone() });
  };
  let ultimoToque = 0, ultimoXY = [0, 0];
  host.addEventListener('dblclick', e => irA(e.clientX, e.clientY));
  host.addEventListener('pointerup', e => { if (e.pointerType === 'mouse') return; const n = performance.now(); if (n - ultimoToque < 320 && Math.hypot(e.clientX - ultimoXY[0], e.clientY - ultimoXY[1]) < 30) { irA(e.clientX, e.clientY); ultimoToque = 0; } else { ultimoToque = n; ultimoXY = [e.clientX, e.clientY]; } });
  let setVistaLibre = v => { camera.position.copy(v.pos); controls.target.copy(v.target); };

  // centrar: lleva el punto de giro a lo que hay en el centro de la pantalla
  const centrar = () => { const r = host.getBoundingClientRect(); irA(r.left + r.width / 2, r.top + r.height / 2); };

  // ---- movimiento continuo (lo llama el bucle de render)
  const fw = new T.Vector3(), rt = new T.Vector3(), mv = new T.Vector3(), off = new T.Vector3(), UP = new T.Vector3(0, 1, 0);
  const LIM = { x0: -70, x1: 130, z0: -60, z1: 140, y0: -10, y1: 40 };
  function tick(dt) {
    const act = new Set([...pulsado, ...teclas]); if (!act.size) return false;
    const vel = rapido ? 2.6 : 1;
    off.copy(camera.position).sub(controls.target); const dist = off.length();
    fw.copy(off).multiplyScalar(-1); fw.y = 0; if (fw.lengthSq() < 1e-6) fw.set(0, 0, -1); fw.normalize();
    rt.crossVectors(fw, UP).normalize();
    const v = Math.max(3, dist * 0.75) * vel * dt; mv.set(0, 0, 0);
    if (act.has('del')) mv.addScaledVector(fw, v); if (act.has('atr')) mv.addScaledVector(fw, -v);
    if (act.has('der')) mv.addScaledVector(rt, v); if (act.has('izq')) mv.addScaledVector(rt, -v);
    if (act.has('sub')) mv.y += v * 0.6; if (act.has('baj')) mv.y -= v * 0.6;
    controls.target.add(mv);
    controls.target.x = Math.min(LIM.x1, Math.max(LIM.x0, controls.target.x)); controls.target.z = Math.min(LIM.z1, Math.max(LIM.z0, controls.target.z)); controls.target.y = Math.min(LIM.y1, Math.max(LIM.y0, controls.target.y));
    let ang = 0; if (act.has('rotI')) ang += 1.4 * vel * dt; if (act.has('rotD')) ang -= 1.4 * vel * dt;
    if (ang) off.applyAxisAngle(UP, ang);
    let z = 1; if (act.has('cerca')) z *= Math.exp(-1.3 * vel * dt); if (act.has('lejos')) z *= Math.exp(1.3 * vel * dt);
    off.setLength(Math.min(controls.maxDistance, Math.max(controls.minDistance, dist * z)));
    camera.position.copy(controls.target).add(off);
    return true;
  }
  // la cruceta y el panel siempre por encima de la barra de abajo (que en móvil ocupa 2–3 filas)
  const ajustar = () => { const h = ((toolsBar?.offsetHeight) || 40) + 22; pad.style.bottom = panel.style.bottom = h + 'px'; };
  if (toolsBar) new ResizeObserver(ajustar).observe(toolsBar); ajustar();
  return { tick, set animar(fn) { setVistaLibre = fn; }, abrirZonas, zonas: ZONAS };
}
