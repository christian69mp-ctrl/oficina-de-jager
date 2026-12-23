// Motor 3D «Jager» — piezas reutilizables para las historias del formato C
import * as THREE from 'three';
import { EffectComposer } from './jsm/postprocessing/EffectComposer.js';
import { RenderPass } from './jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from './jsm/postprocessing/UnrealBloomPass.js';
import { BokehPass } from './jsm/postprocessing/BokehPass.js';
import { OutputPass } from './jsm/postprocessing/OutputPass.js';
export { THREE };

export const W = 1080, H = 1920;
export const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const sm = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x); };
export const cl = (x) => Math.min(1, Math.max(0, x));
export const eo = (x) => 1 - Math.pow(1 - cl(x), 3);
export function rnd(seed) { let s = seed; return () => (s = (s * 16807) % 2147483647) / 2147483647; }

export function crearMotor(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true });
  R.setSize(W, H, false); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap;
  R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05; R.outputColorSpace = THREE.SRGBColorSpace;
  const S = new THREE.Scene();
  const cam = new THREE.PerspectiveCamera(40, W / H, .1, 1500);
  const comp = new EffectComposer(R, new THREE.WebGLRenderTarget(W, H, { samples: 4, type: THREE.HalfFloatType }));
  comp.addPass(new RenderPass(S, cam));
  const bokeh = { uniforms: { focus: { value: 0 } } };  // sin desenfoque de profundidad: provocaba franjas de color
  const bloom = new UnrealBloomPass(new THREE.Vector2(W / 2, H / 2), .3, .4, 1.6);
  comp.addPass(bloom);
  comp.addPass(new OutputPass());
  // tras cada fotograma, los personajes vuelven a su postura neutra (ningún plano hereda brazos o giros del anterior)
  const _r = comp.render.bind(comp); comp.render = (...a) => { _r(...a); for (const p of TIPOS) { const u = p.userData; u.cab.rotation.set(0, 0, 0); u.brazos[0].rotation.set(0, 0, -.35); u.brazos[1].rotation.set(0, 0, .35); } };
  return { R, S, cam, comp, bokeh, bloom };
}

// ---------- materiales con contorno de tinta (look dibujo animado en 3D) ----------
export const INK = new THREE.MeshBasicMaterial({ color: 0x221e34, side: THREE.BackSide });
const _toon = {};
export function toon(c) { return _toon[c] || (_toon[c] = new THREE.MeshToonMaterial({ color: c })); }
export function contorno(m, s = 1.04) { const o = new THREE.Mesh(m.geometry, INK); o.scale.setScalar(s); o.raycast = () => {}; m.add(o); return m; }
export function malla(geo, color, sombra = true, borde = 1.04) {
  const m = new THREE.Mesh(geo, toon(color)); m.castShadow = sombra; m.receiveShadow = true; if (borde) contorno(m, borde); return m;
}

// ---------- caras ----------
const _caras = {};
export function cara(tipo = 'normal') {
  if (_caras[tipo]) return _caras[tipo];
  const c = document.createElement('canvas'); c.width = 512; c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#efe2d4'; g.fillRect(0, 0, 512, 256);
  const cx = 128, cy = 128; g.fillStyle = '#221e34'; g.strokeStyle = '#221e34'; g.lineWidth = 9; g.lineCap = 'round';
  const ojo = (x, y, r = 11) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  if (tipo === 'sorpresa') { ojo(cx - 26, cy - 14, 14); ojo(cx + 26, cy - 14, 14); g.beginPath(); g.ellipse(cx, cy + 30, 13, 17, 0, 0, 7); g.fill(); }
  else if (tipo === 'enfadado') { ojo(cx - 26, cy - 8); ojo(cx + 26, cy - 8); g.beginPath(); g.moveTo(cx - 44, cy - 38); g.lineTo(cx - 12, cy - 24); g.moveTo(cx + 44, cy - 38); g.lineTo(cx + 12, cy - 24); g.stroke(); g.beginPath(); g.arc(cx, cy + 46, 22, Math.PI * 1.15, Math.PI * 1.85); g.stroke(); }
  else if (tipo === 'feliz') { g.beginPath(); g.arc(cx - 26, cy - 8, 12, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(cx + 26, cy - 8, 12, Math.PI, 0); g.stroke(); g.beginPath(); g.arc(cx, cy + 12, 28, .15 * Math.PI, .85 * Math.PI); g.fill(); }
  else if (tipo === 'triste') { ojo(cx - 26, cy - 8); ojo(cx + 26, cy - 8); g.beginPath(); g.arc(cx, cy + 48, 22, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); g.fillStyle = '#5aa9ff'; g.beginPath(); g.ellipse(cx + 34, cy + 14, 6, 10, 0, 0, 7); g.fill(); }
  else if (tipo === 'chulo') { g.fillRect(cx - 50, cy - 22, 100, 18); g.beginPath(); g.arc(cx + 8, cy + 18, 22, .1 * Math.PI, .6 * Math.PI); g.stroke(); }
  else { ojo(cx - 26, cy - 8); ojo(cx + 26, cy - 8); g.beginPath(); g.arc(cx, cy + 10, 20, .2 * Math.PI, .8 * Math.PI); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  return (_caras[tipo] = new THREE.MeshToonMaterial({ map: t }));
}

// ---------- personaje (cuerpo-píldora, cabeza blanca, brazos de palo) ----------
export const TIPOS = [];
export function tipo({ ropa = 0x3d6fd8, sombrero = null, bigote = false, expr = 'normal', escala = 1 } = {}) {
  const g = new THREE.Group();
  const cuerpo = malla(new THREE.CapsuleGeometry(.9, 1.6, 6, 16), ropa); cuerpo.position.y = 2.2; g.add(cuerpo);
  const cab = new THREE.Mesh(new THREE.SphereGeometry(1.15, 32, 16), cara(expr)); cab.castShadow = true; contorno(cab, 1.05); cab.position.y = 4.6; cab.rotation.y = 0; g.add(cab);
  const brazos = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(s * .95, 3.1, 0);
    const b = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.7, 6), new THREE.MeshBasicMaterial({ color: 0x221e34 })); b.position.y = -.85; piv.add(b);
    piv.rotation.z = s * .35; g.add(piv); brazos.push(piv);
  }
  for (const s of [-1, 1]) { const p = new THREE.Mesh(new THREE.CylinderGeometry(.09, .09, 1.1, 6), new THREE.MeshBasicMaterial({ color: 0x221e34 })); p.position.set(s * .4, .55, 0); g.add(p); }
  if (sombrero === 'turbante') { const t = malla(new THREE.TorusGeometry(.95, .42, 10, 24), 0xffffff); t.rotation.x = Math.PI / 2; t.position.y = 5.55; g.add(t); const c = malla(new THREE.SphereGeometry(.85, 16, 10), 0xffffff); c.position.y = 5.75; c.scale.y = .7; g.add(c); const j = new THREE.Mesh(new THREE.SphereGeometry(.2, 10, 8), new THREE.MeshBasicMaterial({ color: 0xff3355 })); j.position.set(0, 5.6, 1.25); g.add(j); }
  if (sombrero === 'gorra') { const t = malla(new THREE.CylinderGeometry(1.05, 1.05, .5, 24), 0x1e2a5a); t.position.y = 5.6; g.add(t); const v = malla(new THREE.CylinderGeometry(1.3, 1.3, .1, 24), 0x111111); v.position.set(0, 5.35, .25); g.add(v); const e = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd84a })); e.position.set(0, 5.65, 1.05); g.add(e); }
  if (sombrero === 'corona') { const t = new THREE.Mesh(new THREE.CylinderGeometry(.85, .75, .7, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .25, side: THREE.DoubleSide })); t.position.y = 5.85; g.add(t); }
  if (sombrero === 'boina') { const t = malla(new THREE.CylinderGeometry(1.15, 1.05, .35, 24), 0x5a4632); t.position.set(0, 5.55, .1); t.rotation.x = -.12; g.add(t); const v = malla(new THREE.BoxGeometry(1.4, .12, .8), 0x4a3826); v.position.set(0, 5.4, 1.05); g.add(v); }
  if (sombrero === 'fez') { const t = malla(new THREE.CylinderGeometry(.6, .8, .9, 16), 0xc0262d); t.position.y = 5.8; g.add(t); }
  if (bigote) { const b = new THREE.Mesh(new THREE.TorusGeometry(.35, .09, 6, 12, Math.PI), new THREE.MeshBasicMaterial({ color: 0x221e34 })); b.position.set(0, 4.35, 1.1); b.rotation.z = Math.PI; g.add(b); }
  g.scale.setScalar(escala);
  g.userData = { cab, brazos, cuerpo }; TIPOS.push(g);
  g.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return g;
}
export function animar(p, t, { andar = 0, brazo = null, saludo = 0 } = {}) {
  const { cab, brazos, cuerpo } = p.userData;
  cuerpo.position.y = 2.2 + Math.abs(Math.sin(t * 9)) * .25 * andar + Math.sin(t * 2.2) * .04;
  cab.position.y = cuerpo.position.y + 2.4; cab.rotation.z = Math.sin(t * 1.7) * .05;
  brazos[0].rotation.x = Math.sin(t * 9) * .7 * andar; brazos[1].rotation.x = -Math.sin(t * 9) * .7 * andar;
  if (brazo !== null) { brazos[1].rotation.z = brazo; }
  if (saludo) brazos[1].rotation.z = 2.4 + Math.sin(t * 10) * .3;
}
export function setCara(p, expr) { p.userData.cab.material = cara(expr); }

// ---------- cartel / texto en textura ----------
export function cartel(txt, { w = 1024, h = 512, fondo = '#fff7e0', color = '#221e34', size = 120, borde = '#221e34', lineas = null, rojo = null } = {}) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  g.fillStyle = fondo; g.fillRect(0, 0, w, h); if (borde) { g.strokeStyle = borde; g.lineWidth = 16; g.strokeRect(8, 8, w - 16, h - 16); }
  g.textAlign = 'center'; g.textBaseline = 'middle';
  const L = lineas || [[txt, size, color]]; let y = h / 2 - (L.length - 1) * L.reduce((a, l) => Math.max(a, l[1]), 0) * .6;
  for (const [t, s, col] of L) { g.font = `900 ${s}px "Arial Black", Arial, sans-serif`; g.fillStyle = col; g.fillText(t, w / 2, y); y += s * 1.25; }
  if (rojo) { g.save(); g.translate(w * .7, h * .72); g.rotate(-.25); g.strokeStyle = '#d4202a'; g.lineWidth = 14; g.font = '900 110px Arial Black, Arial'; const m = g.measureText(rojo).width; g.strokeRect(-m / 2 - 30, -75, m + 60, 150); g.fillStyle = '#d4202a'; g.fillText(rojo, 0, 6); g.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

// ---------- partículas ----------
export function sistemaHumo(S, n = 80, color = 0x7d7d85) {
  const arr = [];
  for (let i = 0; i < n; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshToonMaterial({ color, transparent: true, opacity: 0, depthWrite: false })); m.visible = false; S.add(m); arr.push(m); }
  return {
    arr, reset() { arr.forEach(m => { m.visible = false; }); },
    // emisores: [{pos, t0, dur, n, vel, size}] -> dibuja en el tiempo t de forma determinista
    dibujar(t, emis) {
      let k = 0; arr.forEach(m => m.visible = false);
      for (const e of emis) { const r = rnd(e.seed || 7); for (let i = 0; i < e.n && k < arr.length; i++, k++) {
        const t0 = e.t0 + r() * e.dur, d = t - t0, m = arr[k]; const vx = (r() - .5) * e.abre, vz = (r() - .5) * e.abre, vy = e.sube * (.6 + r() * .8), s = e.size * (.6 + r() * .8);
        if (d < 0 || d > e.vida) continue; m.visible = true; m.position.set(e.pos.x + vx * d, e.pos.y + vy * d, e.pos.z + vz * d); m.scale.setScalar(s * (1 + d * 1.3)); m.material.opacity = Math.max(0, .75 * (1 - d / e.vida)); m.rotation.set(d, d * .7, 0);
      } }
    }
  };
}
export function sistemaFuego(S, n = 120) {
  const tex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,220,1)'); gr.addColorStop(.35, 'rgba(255,190,60,.9)'); gr.addColorStop(1, 'rgba(255,80,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const arr = []; for (let i = 0; i < n; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, color: 0xffffff })); s.visible = false; S.add(s); arr.push(s); }
  return {
    dibujar(t, emis) {
      let k = 0; arr.forEach(m => m.visible = false);
      for (const e of emis) { const r = rnd(e.seed || 3); for (let i = 0; i < e.n && k < arr.length; i++, k++) {
        const t0 = e.t0 + r() * e.dur, d = t - t0, m = arr[k]; const vx = (r() - .5) * e.abre, vz = (r() - .5) * e.abre, vy = e.sube * (.5 + r());
        if (d < 0 || d > e.vida) continue; m.visible = true; m.position.set(e.pos.x + vx * d, e.pos.y + vy * d, e.pos.z + vz * d); const q = e.size * (1 + d * 2) * (1 - d / e.vida * .5); m.scale.set(q, q, 1); m.material.opacity = 1 - d / e.vida;
      } }
    }
  };
}

// ---------- entorno: cielo degradado + sol + hemisferio + niebla ----------
export function entorno(S, { sombra = 90 } = {}) {
  const skyU = { top: { value: new THREE.Color(0x4d9cf0) }, bot: { value: new THREE.Color(0xffd9a8) } };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(1200, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
    vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(bot,top,smoothstep(-.02,.35,h)),1.);}' })); S.add(sky);
  S.fog = new THREE.Fog(0xcfe4ff, 220, 1000);
  const sol = new THREE.DirectionalLight(0xfff0d8, 3.0); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
  Object.assign(sol.shadow.camera, { left: -sombra, right: sombra, top: sombra, bottom: -sombra, near: 1, far: 400 }); sol.shadow.bias = -.0005; S.add(sol); S.add(sol.target);
  const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x7a5a3a, 1.2); S.add(hemi);
  // apunta el sol a un set: centro (x,z)
  const enfocar = (x, y, z) => { sky.position.set(x, 0, z + 20); sol.position.set(x + 60, y + 90, z + 50); sol.target.position.set(x, y, z); };
  const cielo = (a, b, niebla, luz = 3.0) => { skyU.top.value.set(a); skyU.bot.value.set(b); S.fog.color.set(niebla); sol.intensity = luz; };
  return { sol, hemi, cielo, enfocar };
}
// set interior: caja con paredes y suelo (se ve desde dentro)
export function sala(S, x, z, { ancho = 60, fondo = 60, alto = 30, pared = 0x7a2b3a, suelo = 0xb98b5a, suelo2 = null, luz = 0xffd59a, intens = 300 } = {}) {
  const g = new THREE.Group(); g.position.set(x, 0, z); S.add(g);
  const caja = new THREE.Mesh(new THREE.BoxGeometry(ancho, alto, fondo), new THREE.MeshToonMaterial({ color: pared, side: THREE.BackSide })); caja.position.y = alto / 2 - .05; caja.receiveShadow = true; g.add(caja);
  let mat; if (suelo2 !== null) { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { q.fillStyle = '#' + ((i + j) % 2 ? suelo : suelo2).toString(16).padStart(6, '0'); q.fillRect(i * 64, j * 64, 64, 64); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(ancho / 8, fondo / 8); tx.colorSpace = THREE.SRGBColorSpace; mat = new THREE.MeshToonMaterial({ map: tx }); } else mat = toon(suelo);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(ancho - .2, fondo - .2), mat); s.rotation.x = -Math.PI / 2; s.position.y = .01; s.receiveShadow = true; g.add(s);
  const l = new THREE.PointLight(luz, intens, ancho * 1.6); l.position.set(0, alto * .8, fondo * .15); l.castShadow = false; g.add(l);
  return g;
}
// multitud instanciada de personajes simples
export function multitud(S, n, colores = [0xc0262d, 0x3d6fd8, 0x2f9e44, 0xf2a33a, 0x7b3fa0], sombreros = 0x333333) {
  const cuerpos = colores.map(c => new THREE.InstancedMesh(new THREE.CapsuleGeometry(.9, 1.6, 4, 10), toon(c), n));
  const cab = new THREE.InstancedMesh(new THREE.SphereGeometry(1.15, 16, 10), cara('feliz'), n);
  const gor = sombreros ? new THREE.InstancedMesh(new THREE.CylinderGeometry(.8, .9, .6, 10), toon(sombreros), n) : null;
  const todas = [...cuerpos, cab, ...(gor ? [gor] : [])]; todas.forEach(m => { m.castShadow = true; m.frustumCulled = false; S.add(m); });
  const o = new THREE.Object3D(), oc = new THREE.Object3D();
  return {
    visible(v) { todas.forEach(m => m.visible = v); },
    // pos(i) -> {x,y,z,ry,s,salto} o null
    poner(pos) { const cnt = cuerpos.map(() => 0); for (let i = 0; i < n; i++) { const p = pos(i); const ci = i % cuerpos.length; const s = p ? (p.s || 1) : 0.0001; const q = p || { x: 0, y: -50, z: 0 };
        o.position.set(q.x, q.y + 2.2 * s + (q.salto || 0), q.z); o.rotation.set(0, q.ry || 0, 0); o.scale.setScalar(s); o.updateMatrix();
        for (let k = 0; k < cuerpos.length; k++) cuerpos[k].setMatrixAt(i, k == ci ? o.matrix : new THREE.Matrix4().makeScale(0, 0, 0));
        oc.position.set(q.x, q.y + 4.6 * s + (q.salto || 0), q.z); oc.rotation.set(0, (q.ry || 0), 0); oc.scale.setScalar(s); oc.updateMatrix(); cab.setMatrixAt(i, oc.matrix);
        if (gor) { oc.position.y += 1.05 * s; oc.updateMatrix(); gor.setMatrixAt(i, oc.matrix); } }
      todas.forEach(m => m.instanceMatrix.needsUpdate = true); }
  };
}
export function textura(dibujo, w = 512, h = 512) { const c = document.createElement('canvas'); c.width = w; c.height = h; dibujo(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export function plano(w, h, tex, doble = true) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshToonMaterial({ map: tex, side: doble ? THREE.DoubleSide : THREE.FrontSide })); m.castShadow = true; m.receiveShadow = true; return m; }
