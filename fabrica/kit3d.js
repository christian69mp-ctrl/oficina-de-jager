// Mega Fábrica · kit 3D «toon con tinta»: materiales, personajes, caras, carteles, texto 3D, cielos y decorados.
// Todo se genera con código (gratis, sin recursos externos). three 0.160.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
export { THREE, RoundedBoxGeometry };

// ---------------- utilidades ----------------
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const sm = (a, b, x) => { x = cl((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
export const eio = (x) => { x = cl(x); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
export const eback = (x) => { x = cl(x); const c1 = 2.2, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
export const lerp = (a, b, u) => a + (b - a) * u;
export function rnd(seed) { let s = (Math.abs(Math.floor(seed)) % 2147483646) + 1; return () => (s = (s * 16807) % 2147483647) / 2147483647; }
export const INKC = 0x1d1a2e;
export function col(c, def = 0xffffff) {
  if (c === undefined || c === null || c === '') return new THREE.Color(def);
  try { return new THREE.Color(typeof c === 'string' && /^[0-9a-f]{6}$/i.test(c) ? '#' + c : c); } catch (e) { return new THREE.Color(def); }
}
export const hex = (c) => '#' + col(c).getHexString();

// marca de «compartido»: lo que no se libera al desmontar una escena
const SH = (o) => { o.userData.compartido = true; return o; };

// ---------------- materiales toon ----------------
let _grad = null;
export function gradiente() {
  if (_grad) return _grad;
  const d = new Uint8Array([95, 95, 95, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  _grad = new THREE.DataTexture(d, 3, 1); _grad.minFilter = _grad.magFilter = THREE.NearestFilter; _grad.needsUpdate = true; _grad.userData.compartido = true;
  return _grad;
}
export const INK = SH(new THREE.MeshBasicMaterial({ color: INKC, side: THREE.BackSide }));
const _toon = new Map();
export function toon(c, op = {}) {
  const k = hex(c) + (op.emis ? 'e' + op.emis : '') + (op.side || '');
  if (!_toon.has(k)) {
    const m = new THREE.MeshToonMaterial({ color: col(c), gradientMap: gradiente(), side: op.side || THREE.FrontSide });
    if (op.emis) { m.emissive = col(c); m.emissiveIntensity = op.emis; }
    _toon.set(k, SH(m));
  }
  return _toon.get(k);
}
const _basic = new Map();
export function basico(c, mult = 1) { const k = hex(c) + mult; if (!_basic.has(k)) { const m = new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(mult) }); _basic.set(k, SH(m)); } return _basic.get(k); }
const _metal = new Map();
export function metal(c, rough = .28, met = 1) { const k = hex(c) + rough + met; if (!_metal.has(k)) _metal.set(k, SH(new THREE.MeshStandardMaterial({ color: col(c), metalness: met, roughness: rough, envMapIntensity: 1.25 }))); return _metal.get(k); }
export function brillo(c, intens = 2.5) { return new THREE.MeshBasicMaterial({ color: col(c).multiplyScalar(intens), toneMapped: true }); }

// geometrías unitarias compartidas
const _geo = new Map();
export function geo(tipo, ...a) {
  const k = tipo + a.join(',');
  if (_geo.has(k)) return _geo.get(k);
  let g;
  switch (tipo) {
    case 'caja': g = new THREE.BoxGeometry(1, 1, 1); break;
    case 'cajar': g = new RoundedBoxGeometry(1, 1, 1, 3, a[0] ?? .12); break;
    case 'esfera': g = new THREE.SphereGeometry(1, a[0] || 24, a[1] || 16); break;
    case 'cil': g = new THREE.CylinderGeometry(a[0] ?? 1, a[1] ?? 1, 1, a[2] || 20); break;
    case 'cono': g = new THREE.ConeGeometry(1, 1, a[0] || 16); break;
    case 'toro': g = new THREE.TorusGeometry(1, a[0] ?? .3, a[1] || 12, a[2] || 32, a[3] ?? Math.PI * 2); break;
    case 'capsula': g = new THREE.CapsuleGeometry(a[0] ?? .9, a[1] ?? 1.6, 6, 18); break;
    case 'plano': g = new THREE.PlaneGeometry(1, 1); break;
    case 'ico': g = new THREE.IcosahedronGeometry(1, a[0] ?? 1); break;
    case 'dodeca': g = new THREE.DodecahedronGeometry(1, 0); break;
    default: g = new THREE.BoxGeometry(1, 1, 1);
  }
  g.userData.compartido = true; _geo.set(k, g); return g;
}

// contorno de tinta (casco invertido)
export function contorno(m, s = 1.045) {
  const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(s); o.raycast = () => { }; o.castShadow = false; o.userData.ink = true; m.add(o); return m;
}
// malla toon con contorno; escala (sx,sy,sz)
export function malla(g, color, { borde = 1.045, sombra = true, s = null, mat = null } = {}) {
  const m = new THREE.Mesh(g, mat || toon(color)); m.castShadow = sombra; m.receiveShadow = true;
  if (s) { if (Array.isArray(s)) m.scale.set(s[0], s[1], s[2]); else m.scale.setScalar(s); }
  if (borde) contorno(m, borde);
  return m;
}
export const caja = (w, h, d, c, op = {}) => {
  const b = op.borde ?? (1 + .09 / Math.max(.3, Math.min(w, h, d)));
  if (op.r) { const m = malla(new RoundedBoxGeometry(w, h, d, 3, Math.min(op.r, Math.min(w, h, d) / 2 - .001)), c, { ...op, s: null, borde: 0 }); if (b) { const o = contorno(m, 1); o.children[o.children.length - 1].scale.set(1 + (b - 1) * Math.min(w, h, d) / w, 1 + (b - 1) * Math.min(w, h, d) / h, 1 + (b - 1) * Math.min(w, h, d) / d); } return m; }
  return malla(geo('caja'), c, { ...op, s: [w, h, d], borde: b });
};
export const esfera = (r, c, op = {}) => malla(geo('esfera', 28, 18), c, { ...op, s: r });
export const cil = (rt, rb, h, c, op = {}) => malla(geo('cil', rt / Math.max(rt, rb), rb / Math.max(rt, rb), op.seg || 24), c, { ...op, s: [Math.max(rt, rb), h, Math.max(rt, rb)], borde: op.borde ?? 1.05 });
export function pos(o, x, y, z) { o.position.set(x, y, z); return o; }

// liberar recursos no compartidos de una escena
export function liberar(raiz) {
  const mats = new Set(), geos = new Set();
  raiz.traverse(o => {
    if (o.geometry && !o.geometry.userData.compartido) geos.add(o.geometry);
    const ms = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of ms) if (!m.userData.compartido) mats.add(m);
    if (o.isInstancedMesh) o.dispose?.();
    if (o.isLight && o.shadow && o.shadow.map) { o.shadow.map.dispose(); o.shadow.map = null; }
  });
  geos.forEach(g => g.dispose());
  mats.forEach(m => { for (const k of ['map', 'alphaMap', 'emissiveMap']) if (m[k] && !m[k].userData.compartido) m[k].dispose(); if (m.uniforms) for (const u of Object.values(m.uniforms)) if (u.value && u.value.isTexture && !u.value.userData.compartido) u.value.dispose(); m.dispose(); });
}

// ---------------- texturas de lienzo ----------------
export function lienzo(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function textura(dibujo, w = 512, h = 512, op = {}) {
  const c = lienzo(w, h); dibujo(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
  if (op.rep) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(op.rep[0], op.rep[1]); }
  return t;
}
export const FUENTE = '"Arial Black", "Arial Bold", Impact, "Helvetica Neue", Arial, sans-serif';
export function fuente(px, peso = 900) { return `${peso} ${px}px ${FUENTE}`; }
// ajusta el tamaño de fuente para que el texto quepa en maxW
export function ajustar(g, txt, px, maxW, peso = 900) { g.font = fuente(px, peso); let w = g.measureText(txt).width; if (w > maxW) { px = Math.floor(px * maxW / w); g.font = fuente(px, peso); } return px; }
export function cartel(txt, { w = 1024, h = 384, fondo = '#fff7e0', color = '#1d1a2e', size = 150, borde = '#1d1a2e', radio = 40, trazo = 0 } = {}) {
  return textura((g) => {
    g.clearRect(0, 0, w, h);
    if (fondo) { g.fillStyle = fondo; rrect(g, 8, 8, w - 16, h - 16, radio); g.fill(); if (borde) { g.lineWidth = 14; g.strokeStyle = borde; g.stroke(); } }
    g.textAlign = 'center'; g.textBaseline = 'middle';
    const lineas = String(txt).split('\n'); const px = Math.min(size, ...lineas.map(l => { const c = lienzo(1, 1).getContext('2d'); return ajustar(c, l, size, w * .86); }));
    g.font = fuente(px); const y0 = h / 2 - (lineas.length - 1) * px * .58;
    lineas.forEach((l, i) => { if (trazo) { g.lineJoin = 'round'; g.lineWidth = trazo; g.strokeStyle = '#1d1a2e'; g.strokeText(l, w / 2, y0 + i * px * 1.16 + px * .04); } g.fillStyle = color; g.fillText(l, w / 2, y0 + i * px * 1.16 + px * .04); });
  }, w, h);
}
export function rrect(g, x, y, w, h, r) { r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
export function plano(w, h, tex, { doble = true, luz = false, alpha = true } = {}) {
  const mat = luz ? new THREE.MeshToonMaterial({ map: tex, gradientMap: gradiente(), transparent: alpha, alphaTest: alpha ? .05 : 0, side: doble ? THREE.DoubleSide : THREE.FrontSide })
    : new THREE.MeshBasicMaterial({ map: tex, transparent: alpha, alphaTest: alpha ? .05 : 0, side: doble ? THREE.DoubleSide : THREE.FrontSide, toneMapped: false });
  const m = new THREE.Mesh(geo('plano'), mat); m.scale.set(w, h, 1); return m;
}

// ---------------- texto 3D macizo (capas apiladas: frente a color + costado oscuro + tinta) ----------------
// devuelve Group con .poner(texto) para cambiarlo (contador) — alto = altura de la letra en unidades.
export function texto3D(txt, { color = '#ffd83a', lado = null, alto = 2, prof = .55, capas = 10, anchoFijo = null, px = 220, maxAncho = null } = {}) {
  const g = new THREE.Group();
  const H = Math.round(px * 1.5);
  const cF = lienzo(16, H), cS = lienzo(16, H);
  const tF = new THREE.CanvasTexture(cF), tS = new THREE.CanvasTexture(cS); tF.colorSpace = THREE.SRGBColorSpace; tF.anisotropy = 4;
  const ladoC = lado ? col(lado) : col(color).multiplyScalar(.45);
  const mF = new THREE.MeshBasicMaterial({ map: tF, transparent: true, alphaTest: .4, side: THREE.DoubleSide, toneMapped: false });
  const mats = [];
  const grupoCapas = new THREE.Group(); g.add(grupoCapas);
  for (let i = 0; i < capas; i++) {
    const k = i / (capas - 1);
    const m = new THREE.MeshBasicMaterial({ map: tS, transparent: true, alphaTest: .4, color: i === 0 ? new THREE.Color(INKC) : ladoC.clone().multiplyScalar(.75 + .35 * k), side: THREE.DoubleSide, toneMapped: false });
    mats.push(m);
    const p = new THREE.Mesh(geo('plano'), m); p.position.z = -prof + prof * k * .98; p.castShadow = true; p.customDepthMaterial = undefined; grupoCapas.add(p);
  }
  const frente = new THREE.Mesh(geo('plano'), mF); frente.position.z = .002; grupoCapas.add(frente);
  let actual = null;
  g.poner = (s) => {
    s = String(s); if (s === actual) return; actual = s;
    const ctx = cF.getContext('2d');
    ctx.font = fuente(px); let w = Math.ceil(ctx.measureText(s).width + px * .5);
    if (anchoFijo) w = Math.max(w, Math.ceil(anchoFijo * px));
    if (cF.width !== w) { cF.width = cS.width = w; cF.height = cS.height = H; tF.dispose(); tS.dispose(); }
    for (const [c, frente_] of [[cF, true], [cS, false]]) {
      const q = c.getContext('2d'); q.clearRect(0, 0, c.width, c.height); q.font = fuente(px); q.textAlign = 'center'; q.textBaseline = 'middle'; q.lineJoin = 'round';
      const x = c.width / 2, y = H / 2 + px * .06;
      q.lineWidth = px * .2; q.strokeStyle = frente_ ? hex(INKC) : '#fff'; q.strokeText(s, x, y);
      if (frente_) {
        const gr = q.createLinearGradient(0, y - px * .5, 0, y + px * .5); const c0 = col(color); gr.addColorStop(0, '#' + c0.clone().lerp(new THREE.Color(1, 1, 1), .35).getHexString()); gr.addColorStop(1, '#' + c0.getHexString());
        q.fillStyle = gr; q.fillText(s, x, y);
        q.globalAlpha = .35; q.fillStyle = '#fff'; q.save(); q.beginPath(); q.rect(0, 0, c.width, y - px * .12); q.clip(); q.fillText(s, x, y); q.restore(); q.globalAlpha = 1;
      } else { q.fillStyle = '#fff'; q.fillText(s, x, y); }
    }
    tF.needsUpdate = tS.needsUpdate = true;
    const ancho = alto * c_w(cF) / (px * 1.0);
    let sx = ancho, sy = alto * H / px;
    if (maxAncho && sx > maxAncho) { const f = maxAncho / sx; sx *= f; sy *= f; }
    grupoCapas.children.forEach(p => p.scale.set(sx, sy, 1));
    g.userData.ancho = sx; g.userData.alto = sy;
  };
  const c_w = (c) => c.width;
  g.poner(txt);
  return g;
}

// ---------------- caras ----------------
const _caras = new Map();
export const EXPRESIONES = ['normal', 'feliz', 'sorpresa', 'enfado', 'triste', 'miedo', 'chulo', 'pensativo'];
export function cara(expr = 'normal', piel = '#f3d9c0', estado = 'c') {
  if (expr === 'enfadado') expr = 'enfado';
  if (!EXPRESIONES.includes(expr)) expr = 'normal';
  const k = expr + piel + estado; if (_caras.has(k)) return _caras.get(k);
  const c = lienzo(512, 256), g = c.getContext('2d');
  g.fillStyle = piel; g.fillRect(0, 0, 512, 256);
  const cx = 128, cy = 122, ink = hex(INKC);
  g.fillStyle = ink; g.strokeStyle = ink; g.lineCap = 'round'; g.lineJoin = 'round';
  // mejillas
  if (expr !== 'miedo' && expr !== 'enfado') { g.fillStyle = 'rgba(255,110,120,.28)'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(cx + s * 50, cy + 18, 14, 8, 0, 0, 7); g.fill(); } g.fillStyle = ink; }
  const ojo = (x, y, rx = 9, ry = 13, brillo = true) => { g.fillStyle = ink; g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); g.fill(); if (brillo) { g.fillStyle = '#fff'; g.beginPath(); g.arc(x + rx * .35, y - ry * .4, Math.max(2.5, rx * .38), 0, 7); g.fill(); g.fillStyle = ink; } };
  const cejas = (a, b, h = -34) => { g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 16, cy + h + a); g.lineTo(cx + s * 40, cy + h + b); g.stroke(); } };
  const parpado = () => { g.lineWidth = 7; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 28 - 11, cy - 8); g.quadraticCurveTo(cx + s * 28, cy - 2, cx + s * 28 + 11, cy - 8); g.stroke(); } };
  const bocaAbierta = (w = 18, h = 16, y = cy + 32) => { g.fillStyle = '#5a1a26'; g.beginPath(); g.ellipse(cx, y, w, h, 0, 0, 7); g.fill(); g.lineWidth = 5; g.strokeStyle = ink; g.stroke(); g.fillStyle = '#ff7a8a'; g.beginPath(); g.ellipse(cx, y + h * .5, w * .6, h * .38, 0, 0, 7); g.fill(); g.fillStyle = ink; };
  const parp = estado === 'p';
  switch (expr) {
    case 'feliz':
      g.lineWidth = 8; for (const s of [-1, 1]) { g.beginPath(); g.arc(cx + s * 28, cy - 4, 11, Math.PI * 1.1, Math.PI * 1.9); g.stroke(); }
      if (estado === 'a') bocaAbierta(22, 18, cy + 30); else { g.fillStyle = '#5a1a26'; g.beginPath(); g.arc(cx, cy + 18, 26, .12 * Math.PI, .88 * Math.PI); g.closePath(); g.fill(); g.lineWidth = 5; g.stroke(); g.fillStyle = '#fff'; g.fillRect(cx - 16, cy + 20, 32, 6); }
      break;
    case 'sorpresa':
      if (parp) parpado(); else { for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + s * 28, cy - 8, 15, 19, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = ink; g.stroke(); ojo(cx + s * 28, cy - 6, 8, 10); } }
      cejas(-10, -16, -42); bocaAbierta(14, estado === 'a' ? 22 : 18, cy + 36); break;
    case 'enfado':
      if (parp) parpado(); else { ojo(cx - 28, cy - 4, 9, 11); ojo(cx + 28, cy - 4, 9, 11); }
      g.lineWidth = 9; for (const s of [-1, 1]) { g.beginPath(); g.moveTo(cx + s * 12, cy - 18); g.lineTo(cx + s * 44, cy - 34); g.stroke(); }
      if (estado === 'a') bocaAbierta(18, 12, cy + 36); else { g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + 52, 22, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
      break;
    case 'triste':
      if (parp) parpado(); else { ojo(cx - 28, cy - 4); ojo(cx + 28, cy - 4); }
      cejas(-24, -12, -30);
      if (estado === 'a') bocaAbierta(14, 11, cy + 38); else { g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + 54, 20, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
      g.fillStyle = '#6cc3ff'; g.beginPath(); g.moveTo(cx + 38, cy + 8); g.quadraticCurveTo(cx + 30, cy + 26, cx + 38, cy + 30); g.quadraticCurveTo(cx + 46, cy + 26, cx + 38, cy + 8); g.fill(); g.fillStyle = ink;
      break;
    case 'miedo':
      if (parp) parpado(); else for (const s of [-1, 1]) { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx + s * 28, cy - 6, 14, 18, 0, 0, 7); g.fill(); g.lineWidth = 4; g.strokeStyle = ink; g.stroke(); g.fillStyle = ink; g.beginPath(); g.arc(cx + s * 28, cy - 4, 5, 0, 7); g.fill(); }
      cejas(-22, -14, -36);
      g.lineWidth = 5; g.beginPath(); for (let i = 0; i <= 6; i++) { const x = cx - 24 + i * 8, y = cy + 38 + (i % 2 ? -5 : 5); i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke();
      g.fillStyle = '#8fd6ff'; g.beginPath(); g.moveTo(cx - 58, cy - 34); g.quadraticCurveTo(cx - 66, cy - 16, cx - 58, cy - 12); g.quadraticCurveTo(cx - 50, cy - 16, cx - 58, cy - 34); g.fill();
      break;
    case 'chulo':
      g.fillStyle = ink; rrect(g, cx - 58, cy - 22, 52, 26, 8); g.fill(); rrect(g, cx + 6, cy - 22, 52, 26, 8); g.fill(); g.fillRect(cx - 10, cy - 18, 20, 6);
      g.fillStyle = 'rgba(255,255,255,.5)'; g.fillRect(cx - 50, cy - 18, 14, 5); g.fillRect(cx + 14, cy - 18, 14, 5);
      if (estado === 'a') bocaAbierta(16, 12, cy + 34); else { g.lineWidth = 7; g.strokeStyle = ink; g.beginPath(); g.arc(cx + 8, cy + 18, 22, .1 * Math.PI, .55 * Math.PI); g.stroke(); }
      break;
    case 'pensativo':
      if (parp) parpado(); else { ojo(cx - 24, cy - 10, 8, 11); ojo(cx + 32, cy - 10, 8, 11); }
      cejas(-4, -14, -38);
      if (estado === 'a') bocaAbierta(12, 10, cy + 36); else { g.lineWidth = 7; g.beginPath(); g.moveTo(cx - 14, cy + 38); g.lineTo(cx + 18, cy + 32); g.stroke(); }
      break;
    default:
      if (parp) parpado(); else { ojo(cx - 28, cy - 6); ojo(cx + 28, cy - 6); }
      if (estado === 'a') bocaAbierta(17, 14, cy + 32); else { g.lineWidth = 7; g.beginPath(); g.arc(cx, cy + 10, 22, .22 * Math.PI, .78 * Math.PI); g.stroke(); }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.userData.compartido = true;
  const m = SH(new THREE.MeshToonMaterial({ map: t, gradientMap: gradiente() }));
  _caras.set(k, m); return m;
}

// ---------------- personaje ----------------
export const PIELES = ['#f3d9c0', '#e8b98f', '#c98d62', '#8d5a3b', '#f6e3c8', '#ffd9a0'];
export const SOMBREROS = ['ninguno', 'gorra', 'vaquero', 'chistera', 'corona', 'casco', 'boina', 'fiesta', 'auriculares', 'astronauta', 'pelo', 'fez', 'turbante', 'chef'];
export function personaje({ ropa = '#3d6fd8', piel = PIELES[0], sombrero = 'ninguno', color_sombrero = null, expresion = 'normal', gafas = false, bigote = false, pelo = null, escala = 1, corbata = null } = {}) {
  const g = new THREE.Group();
  const ropaC = col(ropa, 0x3d6fd8);
  const cuerpo = malla(geo('capsula', .9, 1.6), ropaC); cuerpo.position.y = 2.25; g.add(cuerpo);
  // cuello/camiseta
  const cuello = malla(geo('cil', 1, 1, 20), ropaC.clone().lerp(new THREE.Color(1, 1, 1), .35), { s: [.55, .18, .55], borde: 0 }); cuello.position.y = 3.35; g.add(cuello);
  if (corbata) { const cb = malla(geo('caja'), corbata, { s: [.28, 1.0, .1], borde: 1.12 }); cb.position.set(0, 2.85, .86); g.add(cb); }
  const cab = new THREE.Mesh(geo('esfera', 40, 24), cara(expresion, piel)); cab.scale.setScalar(1.18); cab.castShadow = true; contorno(cab, 1.045); cab.position.y = 4.65; g.add(cab);
  const cabPiv = new THREE.Group(); cabPiv.position.y = 0; cab.add(cabPiv); // los sombreros cuelgan de la cabeza (escala 1/1.18)
  const brazos = [], manos = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .9, 3.15, 0);
    const b = new THREE.Mesh(geo('cil', 1, 1, 8), basico(INKC)); b.scale.set(.1, 1.55, .1); b.position.y = -.78; piv.add(b);
    const mano = malla(geo('esfera', 14, 10), col(piel), { s: .24, borde: 1.12 }); mano.position.y = -1.6; piv.add(mano); manos.push(mano);
    piv.rotation.z = s * .32; g.add(piv); brazos.push(piv);
  }
  const piernas = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .38, 1.05, 0);
    const p = new THREE.Mesh(geo('cil', 1, 1, 8), basico(INKC)); p.scale.set(.1, 1.0, .1); p.position.y = -.5; piv.add(p);
    const zap = malla(geo('esfera', 14, 10), 0x2a2438, { s: [.26, .18, .4], borde: 0 }); zap.position.set(0, -1.0, .12); piv.add(zap);
    g.add(piv); piernas.push(piv);
  }
  const sc = (o) => { o.scale.multiplyScalar(1 / 1.18); return o; };
  const addH = (o, x, y, z) => { o.position.set(x / 1.18, y / 1.18, z / 1.18); cabPiv.add(sc(o)); return o; };
  const cs = color_sombrero ? col(color_sombrero) : null;
  if (pelo || sombrero === 'pelo') {
    const pc = col(pelo || '#3a2a20');
    const h = malla(new THREE.SphereGeometry(1, 28, 14, 0, Math.PI * 2, 0, Math.PI * .42), pc, { s: 1.24 }); h.rotation.x = -.38; addH(h, 0, .02, -.08);
    const fl = malla(geo('esfera', 16, 10), pc, { s: [.55, .32, .4] }); fl.rotation.z = .5; addH(fl, -.45, 1.0, .72);
  }
  switch (sombrero) {
    case 'gorra': { const c = cs || col('#e03a3a'); const d = malla(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, { s: [1.2, .95, 1.2] }); addH(d, 0, .3, 0); const v = malla(geo('cil', 1, 1, 24), c.clone().multiplyScalar(.8), { s: [.8, .08, .7] }); addH(v, 0, .38, .95); break; }
    case 'vaquero': { const c = cs || col('#8a5a2b'); const a = malla(geo('cil', 1, 1, 28), c, { s: [2.1, .1, 2.1] }); addH(a, 0, .78, 0); const co = malla(geo('cil', .85, 1, 20), c, { s: [1.05, 1.0, 1.05] }); addH(co, 0, 1.25, 0); const ba = malla(geo('cil', 1, 1, 20), '#3a2414', { s: [1.08, .18, 1.08], borde: 0 }); addH(ba, 0, .9, 0); break; }
    case 'chistera': { const c = cs || col('#22202c'); const a = malla(geo('cil', 1, 1, 28), c, { s: [1.75, .1, 1.75] }); addH(a, 0, .85, 0); const co = malla(geo('cil', 1, 1, 22), c, { s: [1.0, 1.5, 1.0] }); addH(co, 0, 1.6, 0); const ba = new THREE.Mesh(geo('cil', 1, 1, 22), toon(cs ? '#ffd83a' : '#d42a3a')); ba.scale.set(1.02, .25, 1.02); addH(ba, 0, 1.05, 0); break; }
    case 'corona': { const m = metal('#ffc83a', .22); const b = new THREE.Mesh(geo('cil', 1, 1, 24), m); b.scale.set(.85, .45, .85); addH(b, 0, 1.15, 0); for (let i = 0; i < 6; i++) { const a = i / 6 * Math.PI * 2; const p = new THREE.Mesh(geo('cono', 8), m); p.scale.set(.2, .5, .2); addH(p, Math.cos(a) * .78, 1.55, Math.sin(a) * .78); const j = new THREE.Mesh(geo('esfera', 10, 8), basico(['#ff3355', '#35c3ff', '#3dff8a'][i % 3])); j.scale.setScalar(.12); addH(j, Math.cos(a) * .9, 1.15, Math.sin(a) * .9); } break; }
    case 'casco': { const c = cs || col('#ffc61a'); const d = malla(new THREE.SphereGeometry(1, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), c, { s: [1.22, 1.0, 1.22] }); addH(d, 0, .28, 0); const a = malla(geo('cil', 1, 1, 28), c, { s: [1.45, .07, 1.5] }); addH(a, 0, .3, .05); const cr = malla(geo('caja'), c, { s: [.22, .2, 2.2], borde: 0 }); addH(cr, 0, 1.25, 0); break; }
    case 'boina': { const c = cs || col('#2b2b3a'); const t = malla(geo('esfera', 24, 12), c, { s: [1.3, .4, 1.3] }); t.rotation.z = .15; addH(t, .1, .9, 0); break; }
    case 'fiesta': { const c = cs || col('#ff4fa3'); const co = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.5, 20), new THREE.MeshToonMaterial({ gradientMap: gradiente(), map: textura((q, w, h) => { for (let i = 0; i < 8; i++) { q.fillStyle = i % 2 ? '#ffd83a' : hex(c); q.fillRect(0, i * h / 8, w, h / 8); } }, 64, 128) })); contorno(co, 1.06); co.rotation.z = -.25; addH(co, .35, 1.65, 0); const p = malla(geo('esfera', 12, 8), '#ffd83a', { s: .2 }); addH(p, .72, 2.35, 0); break; }
    case 'auriculares': { const c = cs || col('#22202c'); const ar = malla(new THREE.TorusGeometry(1.2, .1, 8, 32, Math.PI), c, { borde: 1.15 }); addH(ar, 0, .1, 0); for (const s of [-1, 1]) { const cp = malla(geo('cil', 1, 1, 20), c, { s: [.42, .3, .42] }); cp.rotation.z = Math.PI / 2; addH(cp, s * 1.2, .05, 0); const led = new THREE.Mesh(geo('cil', 1, 1, 16), brillo(cs || '#35c3ff', 2)); led.scale.set(.3, .05, .3); led.rotation.z = Math.PI / 2; addH(led, s * 1.37, .05, 0); } break; }
    case 'astronauta': { const v = new THREE.Mesh(geo('esfera', 32, 20), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .22, roughness: .05, metalness: .2, depthWrite: false })); v.scale.setScalar(1.6); addH(v, 0, 0, 0); const ani = malla(geo('toro', .25, 10, 32), '#e8e8f0', { s: 1.2 }); ani.rotation.x = Math.PI / 2; addH(ani, 0, -1.15, 0); break; }
    case 'fez': { const t = malla(geo('cil', .7, 1, 18), cs || '#c0262d', { s: [.75, .9, .75] }); addH(t, 0, 1.25, 0); break; }
    case 'turbante': { const c = cs || col('#ffffff'); const t = malla(geo('toro', .45, 10, 24), c, { s: .95 }); t.rotation.x = Math.PI / 2; addH(t, 0, .85, 0); const cc = malla(geo('esfera', 16, 10), c, { s: [.9, .6, .9] }); addH(cc, 0, 1.15, 0); const j = new THREE.Mesh(geo('esfera', 10, 8), basico('#ff3355', 1.4)); j.scale.setScalar(.18); addH(j, 0, 1.0, 1.3); break; }
    case 'chef': { const c = col('#ffffff'); const b = malla(geo('cil', 1, 1, 20), c, { s: [1.0, .6, 1.0] }); addH(b, 0, 1.0, 0); for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const p = malla(geo('esfera', 14, 10), c, { s: .55 }); addH(p, Math.cos(a) * .55, 1.55, Math.sin(a) * .55); } break; }
  }
  if (gafas) { for (const s of [-1, 1]) { const a = new THREE.Mesh(geo('toro', .18, 6, 20), basico(INKC)); a.scale.setScalar(.3); addH(a, s * .4, .1, 1.12); } const pu = new THREE.Mesh(geo('caja'), basico(INKC)); pu.scale.set(.22, .05, .05); addH(pu, 0, .12, 1.15); }
  if (bigote) { const b = new THREE.Mesh(geo('toro', .3, 6, 16, Math.PI), basico(INKC)); b.scale.setScalar(.36); b.rotation.z = Math.PI; addH(b, 0, -.28, 1.12); }
  g.scale.setScalar(escala);
  g.traverse(o => { if (o.isMesh && !o.userData.ink) o.castShadow = true; });
  const u = g.userData = { cab, cuerpo, brazos, manos, piernas, expr: expresion, piel, escala };
  g.cara = (e) => { u.expr = e; };
  return g;
}
// animación procedimental: accion ∈ hablar, señalar, saltar, correr, celebrar, pensar, bailar, saludar, quieto
export function animar(p, t, accion = 'quieto', { fase = 0, habla = null } = {}) {
  const u = p.userData; const { cab, cuerpo, brazos, piernas } = u; t += fase;
  cuerpo.position.y = 2.25 + Math.sin(t * 2.4) * .04; cuerpo.rotation.set(0, 0, 0); cuerpo.scale.set(1, 1, 1);
  cab.rotation.set(0, 0, Math.sin(t * 1.7) * .05); brazos[0].rotation.set(0, 0, -.32); brazos[1].rotation.set(0, 0, .32);
  piernas[0].rotation.set(0, 0, 0); piernas[1].rotation.set(0, 0, 0);
  let y = 0, hablando = accion === 'hablar' || accion === 'señalar' || accion === 'senalar';
  if (habla !== null) hablando = habla;
  switch (accion) {
    case 'hablar': brazos[1].rotation.z = .7 + Math.sin(t * 3.1) * .35; brazos[1].rotation.x = -.5 + Math.sin(t * 2.3) * .3; brazos[0].rotation.z = -.45 - Math.max(0, Math.sin(t * 2.6 + 1)) * .4; cab.rotation.x = Math.sin(t * 4.2) * .06; cab.rotation.y = Math.sin(t * 1.3) * .15; break;
    case 'senalar': case 'señalar': brazos[1].rotation.x = -1.35; brazos[1].rotation.z = .15 + Math.sin(t * 6) * .04; brazos[0].rotation.z = -.4; cab.rotation.y = .08; cuerpo.rotation.y = -.12; break;
    case 'saltar': { const s = Math.abs(Math.sin(t * 4.2)); y = s * 1.6; const aire = s > .15; brazos[0].rotation.z = aire ? -2.4 : -.6; brazos[1].rotation.z = aire ? 2.4 : .6; cuerpo.scale.set(1 + (1 - s) * .12 * (s < .2 ? 1 : 0), 1 - (s < .2 ? (1 - s) * .1 : 0), 1); piernas[0].rotation.x = aire ? -.3 : 0; piernas[1].rotation.x = aire ? .3 : 0; break; }
    case 'correr': { const w = t * 13; piernas[0].rotation.x = Math.sin(w) * .9; piernas[1].rotation.x = -Math.sin(w) * .9; brazos[0].rotation.x = -Math.sin(w) * 1.0; brazos[1].rotation.x = Math.sin(w) * 1.0; y = Math.abs(Math.sin(w)) * .35; cuerpo.rotation.x = .18; cab.rotation.x = .1; break; }
    case 'celebrar': { const s = Math.abs(Math.sin(t * 5)); y = s * .8; brazos[0].rotation.z = -2.6 + Math.sin(t * 10) * .25; brazos[1].rotation.z = 2.6 - Math.sin(t * 10) * .25; cab.rotation.z = Math.sin(t * 5) * .12; break; }
    case 'pensar': brazos[1].rotation.z = 2.55; brazos[1].rotation.x = -.95; brazos[1].rotation.y = .3; brazos[0].rotation.z = -.9; brazos[0].rotation.x = -.6; cab.rotation.z = .16 + Math.sin(t * 1.2) * .04; cab.rotation.x = -.1; break;
    case 'bailar': { const s = Math.sin(t * 6); cuerpo.rotation.z = s * .12; y = Math.abs(Math.cos(t * 6)) * .35; brazos[0].rotation.z = -1.4 - s * .8; brazos[1].rotation.z = 1.4 - s * .8; cab.rotation.z = -s * .15; piernas[0].rotation.z = s > 0 ? .25 : 0; piernas[1].rotation.z = s < 0 ? -.25 : 0; break; }
    case 'saludar': brazos[1].rotation.z = 2.5 + Math.sin(t * 11) * .35; break;
  }
  cuerpo.position.y += y; cab.position.y = cuerpo.position.y + 2.4;
  brazos.forEach(b => b.position.y = 3.15 + (cuerpo.position.y - 2.25)); piernas.forEach(b => b.position.y = 1.05 + Math.max(0, y * .9));
  // cara: parpadeo + boca al hablar
  let est = 'c';
  if (hablando) { const v = Math.sin(t * 17) + Math.sin(t * 11.3) * .6; est = v > .25 ? 'a' : 'c'; }
  const bl = (t * .37 + fase * .13) % 1; if (bl < .035) est = 'p';
  cab.material = cara(u.expr, u.piel, est);
}

// ---------------- cielo, luces, entorno ----------------
export function cielo(S, { arriba = '#4d9cf0', horizonte = '#ffd9a8', abajo = null, sol = null, estrellas = 0, radio = 600 } = {}) {
  const U = { top: { value: col(arriba) }, mid: { value: col(horizonte) }, bot: { value: col(abajo || horizonte) }, sunDir: { value: (sol || V(0, -1, 0)).clone().normalize() }, sunOn: { value: sol ? 1 : 0 } };
  const m = new THREE.ShaderMaterial({
    side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 top,mid,bot,sunDir;uniform float sunOn;varying vec3 p;
      void main(){vec3 d=normalize(p);float h=d.y;vec3 c=h>0.?mix(mid,top,smoothstep(0.,.55,h)):mix(mid,bot,smoothstep(0.,-.3,h));
      float s=max(dot(d,normalize(sunDir)),0.);c+=sunOn*(pow(s,900.)*4.+pow(s,18.)*.35)*vec3(1.,.9,.7);
      gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`
  });
  const sky = new THREE.Mesh(geo('esfera', 32, 16), m); sky.scale.setScalar(radio); sky.renderOrder = -10; S.add(sky);
  if (estrellas) {
    const r = rnd(5), n = estrellas, pos_ = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) { const th = r() * Math.PI * 2, ph = Math.acos(1 - r() * 1.1); pos_.set([Math.sin(ph) * Math.cos(th) * radio * .9, Math.cos(ph) * radio * .9, Math.sin(ph) * Math.sin(th) * radio * .9], i * 3); }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(pos_, 3));
    const st = new THREE.Points(gg, new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, fog: false })); S.add(st);
  }
  return { sky, U, ajustar(a, h, b) { U.top.value.set(col(a)); U.mid.value.set(col(h)); U.bot.value.set(col(b || h)); } };
}
export function luces(S, { sol = 2.6, colorSol = '#fff1dc', hemiA = '#d8ecff', hemiB = '#6a5a4a', hemi = 1.15, dir = V(14, 26, 18), area = 22, sombra = true, mapa = 1024 } = {}) {
  const L = new THREE.DirectionalLight(col(colorSol), sol); L.position.copy(dir); L.castShadow = sombra;
  if (sombra) { L.shadow.mapSize.set(mapa, mapa); Object.assign(L.shadow.camera, { left: -area, right: area, top: area, bottom: -area, near: 1, far: 140 }); L.shadow.bias = -.0006; L.shadow.normalBias = .03; L.shadow.radius = 3; }
  S.add(L); S.add(L.target);
  const H = new THREE.HemisphereLight(col(hemiA), col(hemiB), hemi); S.add(H);
  return { L, H };
}
export function suelo(S, color, { tam = 400, y = 0, tex = null } = {}) {
  const m = new THREE.Mesh(geo('plano'), tex ? new THREE.MeshToonMaterial({ map: tex, gradientMap: gradiente() }) : toon(color));
  m.scale.set(tam, tam, 1); m.rotation.x = -Math.PI / 2; m.position.y = y; m.receiveShadow = true; S.add(m); return m;
}

// ---------------- partículas ----------------
// confeti instanciado determinista: dibujar(t) con t desde el disparo
export function confeti(S, n = 160, colores = ['#ffd83a', '#ff4d6d', '#35c3ff', '#7ad65a', '#ffffff'], { origen = V(0, 6, 0), fuerza = 9, gravedad = 9, seed = 3 } = {}) {
  const g = new THREE.PlaneGeometry(.28, .5);
  const m = new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false });
  const im = new THREE.InstancedMesh(g, m, n); im.frustumCulled = false; const r = rnd(seed); const P = [];
  const c = new THREE.Color();
  for (let i = 0; i < n; i++) { c.set(colores[i % colores.length]); im.setColorAt(i, c); const a = r() * Math.PI * 2, e = .35 + r() * .9; P.push({ vx: Math.cos(a) * Math.cos(e) * fuerza * (.4 + r()), vy: Math.sin(e) * fuerza * (.7 + r() * .6), vz: Math.sin(a) * Math.cos(e) * fuerza * (.4 + r()), w: r() * 20, d: r() * .25 }); }
  S.add(im); const o = new THREE.Object3D();
  im.dibujar = (t) => {
    for (let i = 0; i < n; i++) {
      const p = P[i], d = t - p.d;
      if (d < 0) { o.position.set(0, -999, 0); o.scale.setScalar(0); }
      else { const dr = Math.min(d, 1.2); o.position.set(origen.x + p.vx * dr * .8 + Math.sin(d * 3 + p.w) * .6, origen.y + p.vy * dr - gravedad * dr * dr * .5 - Math.max(0, d - 1.2) * 2.2, origen.z + p.vz * dr * .8); o.rotation.set(d * 5 + p.w, d * 3, d * 7); o.scale.setScalar(1); }
      o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  im.dibujar(-1); return im;
}
// destellos (sprites aditivos) flotando
let _chispa = null;
export function texChispa() {
  if (_chispa) return _chispa;
  _chispa = textura((g, w, h) => { const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2); gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(.25, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.fillRect(w / 2 - 1, 4, 2, h - 8); g.fillRect(4, h / 2 - 1, w - 8, 2); }, 64, 64);
  _chispa.userData.compartido = true; return _chispa;
}
export function chispas(S, n = 40, color = '#fff2b0', { caja = [12, 10, 8], centro = V(0, 5, 0), tam = .5, seed = 9 } = {}) {
  const g = new THREE.Group(); const r = rnd(seed); const arr = [];
  const mat = new THREE.SpriteMaterial({ map: texChispa(), color: col(color), blending: THREE.AdditiveBlending, transparent: true, depthWrite: false });
  for (let i = 0; i < n; i++) { const s = new THREE.Sprite(mat); s.userData = { x: (r() - .5) * caja[0], y: (r() - .5) * caja[1], z: (r() - .5) * caja[2], f: r() * 6, v: .3 + r() * .8, s: tam * (.4 + r()) }; g.add(s); arr.push(s); }
  g.position.copy(centro); S.add(g);
  g.dibujar = (t) => { for (const s of arr) { const d = s.userData; s.position.set(d.x + Math.sin(t * d.v + d.f) * .5, d.y + ((t * d.v * .6 + d.f) % 3) - 1.5, d.z); const k = .5 + .5 * Math.sin(t * 3 * d.v + d.f * 2); s.scale.setScalar(d.s * (.3 + k)); } };
  return g;
}
// humo instanciado (bolas toon que crecen y se desvanecen por escala)
export function humo(S, n = 60, color = '#8a8a96', { seed = 7 } = {}) {
  const im = new THREE.InstancedMesh(geo('ico', 1), toon(color), n); im.castShadow = false; im.frustumCulled = false; S.add(im);
  const r = rnd(seed); const P = []; for (let i = 0; i < n; i++) P.push([r(), r(), r(), r(), r()]);
  const o = new THREE.Object3D();
  im.dibujar = (t, { pos = V(0, 0, 0), abre = 6, sube = 4, tam = 1.6, dur = 1.0, vida = 3.5 } = {}) => {
    for (let i = 0; i < n; i++) {
      const [a, b, c, d, e] = P[i]; const t0 = a * dur, x = t - t0;
      if (x < 0 || x > vida) { o.scale.setScalar(0); o.position.set(0, -999, 0); }
      else { const k = x / vida; const sp = 1 - Math.exp(-x * 2.2); o.position.set(pos.x + (b - .5) * abre * sp * 2, pos.y + sube * (.4 + c) * sp + x * .6, pos.z + (d - .5) * abre * sp * 2); o.scale.setScalar(tam * (.5 + e) * (.4 + sp) * (1 - k * k)); o.rotation.set(x * .4 + a * 6, x * .3, 0); }
      o.updateMatrix(); im.setMatrixAt(i, o.matrix);
    }
    im.instanceMatrix.needsUpdate = true;
  };
  im.dibujar(-1); return im;
}

// fondo animado «rayos» (sunburst) para títulos y cifras
export function rayos(S, c1 = '#ffcc33', c2 = '#ff8a1f', { dist = 60, tam = 260, n = 14 } = {}) {
  const U = { a: { value: col(c1) }, b: { value: col(c2) }, t: { value: 0 }, n: { value: n } };
  const m = new THREE.ShaderMaterial({
    uniforms: U, depthWrite: false, fog: false,
    vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform vec3 a,b;uniform float t,n;varying vec2 v;
      void main(){vec2 p=v-.5;float ang=atan(p.y,p.x)+t*.25;float r=length(p);float s=step(.5,fract(ang/6.2831853*n));
      vec3 c=mix(a,b,s);c=mix(c*1.15,c*.55,smoothstep(.0,.6,r));gl_FragColor=vec4(c,1.);
      #include <colorspace_fragment>
      }`
  });
  const p = new THREE.Mesh(geo('plano'), m); p.scale.set(tam, tam, 1); p.position.z = -dist; p.renderOrder = -5; S.add(p);
  p.dibujar = (t) => { U.t.value = t; }; return p;
}
