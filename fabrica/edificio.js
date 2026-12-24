// Mega Fábrica de contenido: el rascacielos de al lado, unido a la oficina por una pasarela de cristal.
// Secciones: Reels · TikTok · Shorts (verticales) y Largo (un puesto por canal), sala de control,
// granja de render, estación de miniaturas, línea de producción con una máquina por fase (linea.js) y almacén (almacen.js).
import { optimizar } from './fusion.js';
import * as THREE from 'three';
import { crearAlmacen, huecoLibre, huecoTexto, ZONAS } from './almacen.js';
import { crearFachada } from './fachada.js';
import { crearExterior, crearPasarela, RECINTO } from './exterior.js';
import { crearLinea, FASES } from './linea.js';
export { huecoLibre, huecoTexto, ZONAS, FASES };

export const FX = 56, FZ = 0;            // centro de la planta de la fábrica
const X0 = 32, X1 = 80, Z0 = -16, Z1 = 16, ALTO = 6.4;

export const SECCIONES = [
  { id: 'reels',  nombre: 'REELS',  sub: 'Instagram', color: '#ff4fa3', x0: 34, x1: 45 },
  { id: 'tiktok', nombre: 'TIKTOK', sub: 'TikTok',    color: '#25f4ee', x0: 45, x1: 56 },
  { id: 'shorts', nombre: 'SHORTS', sub: 'YouTube',   color: '#ff3b3b', x0: 56, x1: 67 },
  { id: 'largo',  nombre: 'LARGO',  sub: 'Canales',   color: '#f7b955', x0: 67, x1: 79 },
];

// materiales y geometrías compartidos: misma receta → mismo objeto (menos memoria y la fusión puede unirlos)
const MATS = new Map();
const std = (c, o = {}) => {
  const simple = Object.values(o).every(v => v == null || ['number', 'string', 'boolean'].includes(typeof v));
  if (!simple || (c && typeof c === 'object')) return new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1, ...o });
  const k = c + JSON.stringify(o); let m = MATS.get(k); if (!m) MATS.set(k, m = new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1, ...o })); return m;
};
const GEOS = new Map(); const r4 = v => Math.round(v * 1e4);
const geoCaja = (w, h, d) => { const k = `b${r4(w)},${r4(h)},${r4(d)}`; let g = GEOS.get(k); if (!g) GEOS.set(k, g = new THREE.BoxGeometry(w, h, d)); return g; };
const geoCil = (rt, rb, h, seg) => { const k = `c${r4(rt)},${r4(rb)},${r4(h)},${seg}`; let g = GEOS.get(k); if (!g) GEOS.set(k, g = new THREE.CylinderGeometry(rt, rb, h, seg)); return g; };
const glowM = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });
function box(w, h, d, mat, x, y, z, p, sombra = true) { const m = new THREE.Mesh(geoCaja(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; p.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, p, seg = 20) { const m = new THREE.Mesh(geoCil(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }
function lienzo(w, h, dibujar) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const re = (...a) => { g.clearRect(0, 0, w, h); dibujar(g, w, h, ...a); t.needsUpdate = true; };
  re(); return { c, g, t, re };
}
function neon(texto, sub, color, w, h) {
  const L = lienzo(1024, 300, (g, W, H) => {
    g.shadowColor = color; g.shadowBlur = 38; g.fillStyle = color; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.font = '900 150px "Chakra Petch", "Arial Black", sans-serif'; g.fillText(texto, W / 2, sub ? H * 0.42 : H / 2);
    g.shadowBlur = 12; g.fillStyle = '#ffffff'; g.font = '900 150px "Chakra Petch", "Arial Black", sans-serif'; g.globalAlpha = 0.55; g.fillText(texto, W / 2, sub ? H * 0.42 : H / 2); g.globalAlpha = 1;
    if (sub) { g.shadowBlur = 10; g.fillStyle = '#e8ecff'; g.font = '600 56px Figtree, sans-serif'; g.fillText(sub.toUpperCase(), W / 2, H * 0.82); }
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: L.t, transparent: true, toneMapped: false }));
  return m;
}
// Pantalla con marco: devuelve {grupo, lienzo} — el lienzo se puede redibujar desde fuera
function pantalla(w, h, pxW, pxH, dibujo) {
  const gr = new THREE.Group();
  box(w + 0.08, h + 0.08, 0.06, std(0x0b0d12, { metalness: 0.6, roughness: 0.3 }), 0, 0, -0.035, gr);
  const L = lienzo(pxW, pxH, dibujo);
  const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false }));
  s.position.z = 0.002; gr.add(s); gr.userData.lienzo = L; gr.userData.malla = s; return gr;
}
function fachadaTex(seed) {
  let s = seed; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  const mk = em => { const c = document.createElement('canvas'); c.width = 256; c.height = 512; const g = c.getContext('2d');
    g.fillStyle = em ? '#000' : '#1b2030'; g.fillRect(0, 0, 256, 512);
    for (let y = 6; y < 512; y += 16) for (let x = 4; x < 256; x += 12) {
      if (em) { if (r() < 0.38) { g.fillStyle = r() < 0.7 ? '#ffd9a0' : '#9fd8ff'; g.fillRect(x, y, 9, 11); } }
      else { g.fillStyle = r() < 0.5 ? '#2d3a55' : '#25304a'; g.fillRect(x, y, 9, 11); }
    }
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  return { map: mk(false), em: mk(true) };
}
const pisoTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d');
  g.fillStyle = '#23252b'; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 14000; i++) { const v = 30 + Math.random() * 28; g.fillStyle = `rgba(${v},${v},${v + 4},.35)`; g.fillRect(Math.random() * 512, Math.random() * 512, 2, 2); }
  g.strokeStyle = 'rgba(0,0,0,.5)'; g.lineWidth = 3; for (let i = 0; i <= 512; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, 512); g.moveTo(0, i); g.lineTo(512, i); g.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(12, 8); t.anisotropy = 8; return t; })();

// Aspecto de los empleados de la fábrica (todos Claude)
export const PLANTILLA = [
  { id: 'alba',  nombre: 'Alba',  puesto: 'Guionista de Reels',        sec: 'reels',  oficina: true,  look: { skin: '#f0c8a8', hair: 'long', hairC: '#3b1f12', top: 'sweater', topC: '#c2417f', pants: '#1f1f2a', shoes: '#f5f5f5' } },
  { id: 'bruno', nombre: 'Bruno', puesto: 'Operador del generador de Reels', sec: 'reels',  look: { skin: '#c99872', hair: 'short', hairC: '#151515', top: 'hoodie', topC: '#3a2440', pants: '#20222c', shoes: '#ffffff', headset: true } },
  { id: 'kira',  nombre: 'Kira',  puesto: 'Guionista de TikTok',       sec: 'tiktok', oficina: true, look: { skin: '#e9c0a0', hair: 'ponytail', hairC: '#111111', top: 'shirt', topC: '#1fb5b0', pants: '#1c1e28', shoes: '#111111' } },
  { id: 'dani',  nombre: 'Dani',  puesto: 'Operador del generador de TikTok', sec: 'tiktok', look: { skin: '#b07c58', hair: 'curly', hairC: '#1a1a1a', top: 'hoodie', topC: '#c8264a', pants: '#22242e', shoes: '#f0f0f0', glasses: true } },
  { id: 'hugo',  nombre: 'Hugo',  puesto: 'Guionista de Shorts',       sec: 'shorts', oficina: true, look: { skin: '#f2cfb3', hair: 'short', hairC: '#6b4423', top: 'blazer', topC: '#7a1f1f', pants: '#1a1c22', shoes: '#2a2a2a', beard: true } },
  { id: 'sol',   nombre: 'Sol',   puesto: 'Operadora del generador de Shorts', sec: 'shorts', look: { skin: '#d9a57f', hair: 'bun', hairC: '#b5651d', top: 'sweater', topC: '#2b2b33', pants: '#202330', shoes: '#efe7dc', headset: true } },
  { id: 'marco', nombre: 'Marco', puesto: 'Jefe de producción de vídeo largo', sec: 'largo',  look: { skin: '#c48d64', hair: 'short', hairC: '#2a2a2a', top: 'blazer', topC: '#3b3226', pants: '#1c1d24', shoes: '#4a3424', glasses: true } },
  { id: 'elsa',  nombre: 'Elsa',  puesto: 'Guionista de vídeo largo',  sec: 'largo',  oficina: true,  look: { skin: '#efc39f', hair: 'long', hairC: '#c9a227', top: 'blazer', topC: '#5a4a2a', pants: '#1f1f2a', shoes: '#1a1a1a' } },
  { id: 'gael',  nombre: 'Gael',  puesto: 'Operador del generador de vídeo largo', sec: 'largo', look: { skin: '#a8754f', hair: 'curly', hairC: '#111111', top: 'hoodie', topC: '#4a3a18', pants: '#22242e', shoes: '#ffffff', headset: true } },
  { id: 'mia',   nombre: 'Mía',   puesto: 'Impresora de miniaturas',   sec: 'mini',   look: { skin: '#e8b996', hair: 'ponytail', hairC: '#5a2d82', top: 'shirt', topC: '#e6e0d4', pants: '#34405e', shoes: '#ffffff' } },
  { id: 'muse',  nombre: 'Muse',  puesto: 'Operaciones y calendario',  sec: 'control', look: { skin: '#f0cdb0', hair: 'bun', hairC: '#20140d', top: 'blazer', topC: '#1e3a5f', pants: '#1a1c26', shoes: '#151515', glasses: true } },
  { id: 'teo',   nombre: 'Teo',   puesto: 'Control de calidad',        sec: 'calidad', look: { skin: '#d8a982', hair: 'short', hairC: '#3a2a1a', top: 'sweater', topC: '#2f4a3f', pants: '#1c1f26', shoes: '#2a2a2a' } },
];

export function crearFabrica({ scene, makeCharacter, sky = null, drop = 150 }) {
  { const mk = makeCharacter; if (mk) makeCharacter = (...a) => { const c = mk(...a); if (c?.g) c.g.userData.vivo = true; return c; }; }  // las personas nunca se fusionan
  const G = new THREE.Group(); G.name = 'fabrica'; scene.add(G);
  // En tierra firme la planta queda justo debajo de la oficina (que está en y = 0) y el almacén pegado al lado
  const SUELO = drop < 20, OFF = SUELO ? new THREE.Vector3(-56, -drop, 0) : new THREE.Vector3(0, 0, 0);
  G.position.copy(OFF);
  // 1) Quita del skyline las torres que ocuparían el solar
  if (sky) { const caja = SUELO ? new THREE.Box3(new THREE.Vector3(RECINTO.x0 - 4, -drop - 10, RECINTO.z0 - 4).add(OFF), new THREE.Vector3(RECINTO.x1 + 4, 80, RECINTO.z1 + 4).add(OFF))
      : new THREE.Box3(new THREE.Vector3(X0 - 8, -drop - 10, Z0 - 8), new THREE.Vector3(X1 + 8, 60, Z1 + 8)); const b = new THREE.Box3();
    sky.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { b.setFromObject(o); if (b.intersectsBox(caja)) o.visible = false; } }); }

  // 2) Torre bajo la fábrica, a juego con el skyline
  const ft = fachadaTex(777); ft.map.repeat.set(4, 12); ft.em.repeat.copy(ft.map.repeat);
  const torreM = new THREE.MeshStandardMaterial({ map: ft.map, emissive: 0xffffff, emissiveMap: ft.em, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.5 });
  if (!SUELO) box(X1 - X0, drop, Z1 - Z0, torreM, FX, -drop / 2 - 0.3, FZ, G, false);
  if (!SUELO) box(X1 - X0 + 0.6, 0.6, Z1 - Z0 + 0.6, std(0x1a1c22, { metalness: 0.7, roughness: 0.3 }), FX, -0.3, FZ, G);

  // 3) Planta: suelo, techo, paredes de cristal, estructura
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), std(0xffffff, { map: pisoTex, roughness: 0.32, metalness: 0.2 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(FX, 0.005, FZ); suelo.receiveShadow = true; G.add(suelo);
  const vidrio = new THREE.MeshPhysicalMaterial({ color: 0x9fc3ff, metalness: 0, roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const acero = std(0x2a2e38, { metalness: 0.85, roughness: 0.32 });
  const frente = new THREE.Group(); G.add(frente);
  const vg = (w, d, x, z, p = G) => { const m = box(w, ALTO, d, vidrio, x, ALTO / 2, z, p, false); m.receiveShadow = false; m.renderOrder = 2; };
  vg(X1 - X0, 0.06, FX, Z1, frente); vg(X1 - X0, 0.06, FX, Z0);   // al este, abierta a la nave del almacén
  vg(0.06, (Z1 - Z0) / 2 - 2, X0, Z0 + ((Z1 - Z0) / 2 - 2) / 2); vg(0.06, (Z1 - Z0) / 2 - 2, X0, Z1 - ((Z1 - Z0) / 2 - 2) / 2);
  for (let x = X0; x <= X1 + 0.01; x += 4) for (const z of [Z0, Z1]) box(0.16, ALTO, 0.16, acero, x, ALTO / 2, z, z === Z1 ? frente : G);
  for (let z = Z0; z <= Z1 + 0.01; z += 4) if (Math.abs(z - 4.2) > 1) box(0.16, ALTO, 0.16, acero, X1, ALTO / 2, z, G);
  // Techo con cerchas y lucernario
  const techo = new THREE.Group(); G.add(techo);
  box(X1 - X0, 0.25, Z1 - Z0, std(0x15171d, { roughness: 0.8 }), FX, ALTO + 0.12, FZ, techo, false);
  for (let x = X0 + 2; x < X1; x += 4) { box(0.18, 0.5, Z1 - Z0, acero, x, ALTO - 0.25, FZ, techo, false); }
  const barraLuz = glowM(0xfff4e0, 2.2);
  for (let x = X0 + 4; x < X1; x += 4) for (const z of [-9, -3, 3, 9]) box(2.6, 0.05, 0.12, barraLuz, x, ALTO - 0.55, z, techo, false);
  // remate exterior con letrero luminoso en la azotea
  // fachada industrial con su nombre (solo se ve desde fuera)
  const fachF = crearFachada({ std, glowM, box, cyl }, frente, { cx: FX, zf: Z1 + 0.05, w: X1 - X0, alto: ALTO, nombre: 'FÁBRICA JAGER', sub: 'planta de producción de contenido', puertas: [-14, 14], acceso: 0,
    cubierta: [[-21.5, 5, 'clima'], [-22, 14, 'ext'], [-21.5, 24, 'clima'], [21.5, 6, 'clima'], [22, 16, 'ext'], [22, 27, 'ext']] });
  // Luces de la planta
  const amb = new THREE.HemisphereLight(0xdfe8ff, 0x1a1c24, 0.65); amb.position.set(FX, 6, FZ); G.add(amb);
  const luces = [];
  for (const x of [38, 50, 62, 74]) { const l = new THREE.PointLight(0xfff0dc, 16, 18, 1.5); l.position.set(x, ALTO - 0.8, -4); G.add(l); luces.push(l); }
  for (const x of [42, 58, 72]) { const l = new THREE.PointLight(0xcfe0ff, 12, 16, 1.5); l.position.set(x, ALTO - 0.8, 9); G.add(l); luces.push(l); }

  // 4) Pasarela de cristal desde la oficina (x=18) hasta la fábrica (x=32)
  const pas = new THREE.Group(); G.add(pas); pas.visible = !SUELO;
  box(X0 - 18.2, 0.2, 3.2, std(0x2c2f37, { metalness: 0.6, roughness: 0.35 }), (X0 + 18.2) / 2, -0.1, 0.2, pas);
  for (const z of [-1.4, 1.8]) { const m = box(X0 - 18.2, 2.9, 0.05, vidrio, (X0 + 18.2) / 2, 1.45, z, pas, false); m.renderOrder = 2; }
  const techoP = box(X0 - 18.2, 0.05, 3.2, vidrio, (X0 + 18.2) / 2, 2.95, 0.2, pas, false); techoP.renderOrder = 2;
  for (let x = 19; x < X0; x += 2.2) { box(0.08, 3, 0.08, acero, x, 1.5, -1.4, pas); box(0.08, 3, 0.08, acero, x, 1.5, 1.8, pas); box(0.08, 0.08, 3.2, acero, x, 2.95, 0.2, pas); }
  const tiraP = glowM(0x5ce8ff, 2.2); box(X0 - 18.2, 0.03, 0.06, tiraP, (X0 + 18.2) / 2, 0.02, -1.3, pas, false); box(X0 - 18.2, 0.03, 0.06, tiraP, (X0 + 18.2) / 2, 0.02, 1.7, pas, false);
  const cartelEntrada = neon('FÁBRICA JAGER', 'planta de producción', '#f2c46b', 6.4, 1.9); cartelEntrada.position.set(X0 + 0.15, 4.4, 0.2); cartelEntrada.rotation.y = Math.PI / 2; G.add(cartelEntrada); cartelEntrada.visible = !SUELO;
  const cartelPas = neon('FÁBRICA →', null, '#5ce8ff', 2.6, 0.75); cartelPas.position.set(18.6, 2.45, 0.2); cartelPas.rotation.y = Math.PI / 2; G.add(cartelPas); cartelPas.visible = !SUELO;

  // 5) Bahías de producción: cada destino tiene su generador. Recibe por el tubo neumático el guion aprobado
  //    en la oficina y saca el vídeo en una caja a su ramal de rodillos. En la planta no hay escritorios.
  const pantallasSec = {}, monitores = {}, carteles = {}, maq = { volantes: [], capsulas: [], ventanas: [], pistones: [], balizas: [] };
  for (const s of SECCIONES) {
    const cx = (s.x0 + s.x1) / 2, col = new THREE.Color(s.color);
    const zs = zonaSuelo(s.x1 - s.x0 - 1.2, 9.5, s.color); zs.position.set(cx, 0.012, -7.4); G.add(zs);
    box(s.x1 - s.x0 - 0.6, 0.02, 0.08, glowM(col.getHex(), 2.4), cx, 0.02, -0.55, G, false);
    // pared de fondo de la bahía con la pantalla industrial (muestra lo que sale del generador)
    box(s.x1 - s.x0 - 0.2, ALTO - 0.6, 0.2, std(0x14161c, { roughness: 0.7 }), cx, (ALTO - 0.6) / 2, Z0 + 0.25, G);
    const vert = s.id !== 'largo';
    const P = pantalla(vert ? 1.8 : 4.6, vert ? 3.2 : 2.6, vert ? 540 : 1280, vert ? 960 : 720, (g, W, H) => dibujarEspera(g, W, H, s));
    P.position.set(cx, vert ? 3.7 : 3.9, Z0 + 0.42); G.add(P); pantallasSec[s.id] = P;
    const sg = neon(s.nombre, s.sub, s.color, 3.4, 1.0); sg.position.set(cx + (vert ? 3.0 : 4.4), vert ? 3.9 : 4.4, Z0 + 0.4); if (!vert) sg.scale.setScalar(0.6); G.add(sg); carteles[s.id] = sg;
    const glowL = new THREE.PointLight(col.getHex(), 7, 9, 1.8); glowL.position.set(cx, 3, Z0 + 2); G.add(glowL);
    monitores[s.id] = generador(G, cx, s, maq);
  }
  // 6) Estación de miniaturas (frente, izquierda) y sala de control (frente, centro)
  const miniP = pantalla(3.2, 1.8, 1280, 720, (g, W, H) => dibujarEspera(g, W, H, { nombre: 'MINIATURAS', color: '#b38cff', sub: 'Portadas 16:9 y 9:16' }));
  miniP.position.set(37.5, 2.4, 9.5); miniP.rotation.y = Math.PI / 2; G.add(miniP);
  const sgM = neon('MINIATURAS', null, '#b38cff', 3.2, 0.9); sgM.position.set(X0 + 0.3, 4.6, 9.5); sgM.rotation.y = Math.PI / 2; G.add(sgM);
  monitores.mini = [impresora(G, 38.55, 9.5, miniP, maq)];
  // muro de vídeo curvo de la sala de control
  const muro = new THREE.Group(); muro.position.set(58, 0, 15.2); G.add(muro);
  const ML = lienzo(2048, 600, (g, W, H) => dibujarParrilla(g, W, H, null));
  const curva = new THREE.Mesh(new THREE.CylinderGeometry(14, 14, 3.4, 48, 1, true, -0.62, 1.24), new THREE.MeshBasicMaterial({ map: ML.t, side: THREE.BackSide, toneMapped: false }));
  ML.t.wrapS = THREE.RepeatWrapping; ML.t.repeat.x = -1; curva.position.set(0, 3.1, -14); muro.add(curva);
  const sgC = neon('SALA DE CONTROL', 'Operaciones · Calidad · Calendario', '#5ce8ff', 3.6, 1.05); sgC.position.set(58, 5.75, 14.9); sgC.rotation.y = Math.PI; G.add(sgC);
  // consola en herradura
  const consola = new THREE.Group(); consola.position.set(58, 0, 11); G.add(consola);
  const R = 2.5;
  const ct = new THREE.Mesh(new THREE.TorusGeometry(R, 0.34, 10, 40, Math.PI), std(0x1c1f27, { metalness: 0.5, roughness: 0.35 }));
  ct.rotation.x = Math.PI / 2; ct.position.y = 0.92; ct.castShadow = true; consola.add(ct);
  const ctl = new THREE.Mesh(new THREE.TorusGeometry(R + 0.3, 0.025, 6, 60, Math.PI), glowM(0x5ce8ff, 2.5)); ctl.rotation.x = Math.PI / 2; ctl.position.y = 1.0; consola.add(ctl);
  for (let i = 0; i < 5; i++) { const a = Math.PI * (0.12 + i * 0.19); const m = pantalla(0.8, 0.46, 512, 300, (g, W, H) => dibujarKpi(g, W, H, i)); m.position.set(Math.cos(a) * R, 1.4, Math.sin(a) * R); consola.add(m); m.lookAt(58, 1.4, 11); }
  monitores.control = [];
  // 7) Granja de render (racks con leds)
  const leds = []; const ledM = [glowM(0x34d399, 3), glowM(0x5ce8ff, 3), glowM(0xf7b955, 3)];
  for (let i = 0; i < 5; i++) { const rx = 74 + (i % 3) * 1.6 - 0.8, rz = 8 + Math.floor(i / 3) * 3.2;
    box(1.1, 2.3, 0.9, std(0x0f1116, { metalness: 0.7, roughness: 0.3 }), rx, 1.15, rz, G);
    for (let k = 0; k < 9; k++) { const l = box(0.05, 0.05, 0.02, ledM[(i + k) % 3], rx - 0.4 + (k % 3) * 0.08, 0.4 + Math.floor(k / 3) * 0.55 + 0.2, rz + 0.46, G, false); leds.push(l); } }
  const sgR = neon('RENDER 3D', null, '#34d399', 2.8, 0.8); sgR.position.set(75.6, 3.4, 13.6); sgR.rotation.y = Math.PI; G.add(sgR);
  // 8) Almacén con estanterías, toritos, muelles y cintas de rodillos (ver almacen.js)
  const ext = SUELO ? crearExterior({ G, K: { std, glowM, box, cyl }, makeCharacter, ALTO }) : null;
  const pasa = SUELO ? crearPasarela({ G, K: { std, glowM, box, cyl }, ALTO }) : null;
  const alm = crearAlmacen({ G, makeCharacter, drop: SUELO ? 0.3 : drop, sky: SUELO ? null : sky, K: { std, glowM, box, cyl, lienzo, neon, torreM, acero, vidrio, frente, techo, ALTO } });
  // 8b) Línea de producción: una máquina por fase, de las secciones a la paletizadora (ver linea.js)
  const lin = crearLinea({ G, makeCharacter, K: { std, glowM, box, cyl, lienzo }, onEntrega: () => alm.entregar() });
  // 9) Puente grúa de 30 m que recorre la nave
  const grua = new THREE.Group(); G.add(grua); const gruaY = ALTO - 0.75, amarilloG = std(0xf2b705, { metalness: 0.45, roughness: 0.4 });
  for (const z of [Z0 + 0.7, Z1 - 0.7]) { box(X1 - X0 - 0.6, 0.26, 0.3, acero, (X0 + X1) / 2, gruaY - 0.2, z, G); for (let x = X0 + 2; x < X1; x += 8) box(0.2, 0.4, 0.5, acero, x, gruaY - 0.05, z + (z < 0 ? -0.2 : 0.2), G, false); }
  box(0.55, 0.5, Z1 - Z0 - 1.2, amarilloG, 0, gruaY + 0.1, 0, grua); for (const z of [Z0 + 0.7, Z1 - 0.7]) box(1.1, 0.3, 0.5, amarilloG, 0, gruaY - 0.05, z, grua);
  for (let z = Z0 + 2; z < Z1 - 1; z += 2.2) box(0.57, 0.04, 0.08, std(0x111111), 0, gruaY + 0.1, z, grua, false);
  const carro = new THREE.Group(); grua.add(carro); box(1.0, 0.45, 0.9, std(0x2d3038, { metalness: 0.7 }), 0, gruaY - 0.32, 0, carro); const balG = cyl(0.07, 0.07, 0.1, glowM(0xff8a00, 2), 0, gruaY - 0.04, 0.3, carro, 10);
  const cable = cyl(0.015, 0.015, 1, std(0x9aa3b2, { metalness: 0.9 }), 0, 0, 0, carro, 6); const gancho = new THREE.Group(); carro.add(gancho);
  box(0.3, 0.32, 0.22, amarilloG, 0, 0, 0, gancho); const ga = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.025, 6, 16, Math.PI * 1.4), std(0xc9ced6, { metalness: 0.9 })); ga.position.y = -0.28; gancho.add(ga);
  const sgG = neon('5 t', null, '#f2b705', 0.8, 0.3); sgG.position.set(0.3, gruaY + 0.1, 0); sgG.rotation.y = Math.PI / 2; grua.add(sgG);
  maq.balizas.push(balG);

  // 10) Plantilla (todos Claude)
  const gente = [];
  const sitio = { reels: [[36.75, -4.15]], tiktok: [[47.75, -4.15]], shorts: [[58.75, -4.15]], largo: [[70.25, -4.15], [75.75, -4.15]], mini: [[40.0, 9.5]], control: [[57.1, 11.2], [58.9, 11.2]], calidad: [[68.55, 5.85]] };
  const usados = {};
  for (const p of PLANTILLA) {
    if (p.oficina) continue;
    const lst = sitio[p.sec]; const k = usados[p.sec] = (usados[p.sec] || 0); usados[p.sec]++;
    const [x, z] = lst[k % lst.length];
    let c = null; try { c = makeCharacter ? makeCharacter(p.look, '#e0835c') : null; } catch (e) { c = null; }
    if (!c) continue;
    c.g.position.set(x, 0, z); c.g.rotation.y = p.sec === 'mini' ? -Math.PI / 2 : p.sec === 'control' ? 0 : Math.PI;
    
    c.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    if (c.head) { const cm = std(0xf4f6fa, { roughness: 0.35 }); const h = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), cm); h.position.y = 0.08; c.head.add(h); const al = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 20), cm); al.position.set(0, 0.08, 0.04); c.head.add(al); }
    c.g.userData.fabrica = p.id; G.add(c.g); gente.push({ p, c, fase: Math.random() * 10 });
  }

  const vistas = {
    fabrica: { pos: new THREE.Vector3(77, 40, 47), target: new THREE.Vector3(77, 0, -1) },   // planta + almacén
    fachada: { pos: new THREE.Vector3(76, 5.2, 44), target: new THREE.Vector3(76, 5.4, 15) },   // fachadas FÁBRICA JAGER y ALMACÉN JAGER
    reels:   { pos: new THREE.Vector3(39.5, 4.9, 5.5), target: new THREE.Vector3(39.5, 2.3, -12) },
    tiktok:  { pos: new THREE.Vector3(50.5, 4.9, 5.5), target: new THREE.Vector3(50.5, 2.3, -12) },
    shorts:  { pos: new THREE.Vector3(61.5, 4.9, 5.5), target: new THREE.Vector3(61.5, 2.3, -12) },
    largo:   { pos: new THREE.Vector3(73, 5.0, 6.5), target: new THREE.Vector3(73, 2.3, -12) },
    control: { pos: new THREE.Vector3(58, 4.9, -2.2), target: new THREE.Vector3(58, 3.0, 15) },
    mini:    { pos: new THREE.Vector3(44.5, 3.0, 11.5), target: new THREE.Vector3(37.5, 1.6, 9.0) },
    ...alm.vistas, ...lin.vistas,
  };
  if (SUELO) {
    vistas.fachada = { pos: new THREE.Vector3(66, 4.2, 74), target: new THREE.Vector3(70, 5.5, 18) };
    vistas.recinto = { pos: new THREE.Vector3(22, 19, 96), target: new THREE.Vector3(72, 3, 12) };
    vistas.entrada = { pos: new THREE.Vector3(57.5, 2.3, 37), target: new THREE.Vector3(54, 3.2, 16) };
    vistas.pasarela = { pos: new THREE.Vector3(73.2, 2.7, 2.7), target: new THREE.Vector3(87, 1.2, 2.7) };
    for (const v of Object.values(vistas)) { v.pos.add(OFF); v.target.add(OFF); }
  }
  let oficinaOculta = false, ocultos = [], revisaT = 0;
  // piezas del interior de la nave de producción (caja X0..X1 × Z0..Z1 bajo el techo): se clasifican una vez
  let interior = null, interiorTapado = false;
  function clasificarInterior() {
    const caja = new THREE.Box3(), out = [], inv = new THREE.Matrix4().copy(G.matrixWorld).invert();
    const dentro = b => b.min.x > X0 - 0.3 && b.max.x < X1 + 0.3 && b.min.z > Z0 - 0.3 && b.max.z < Z1 - 0.35 && b.max.y < ALTO + 0.1;
    const nunca = new Set([techo, frente, suelo, pas]);
    const recorre = (g, prof) => { for (const c of g.children) {
      if (nunca.has(c) || c.isLight || c.userData.vivo || !c.visible) continue;
      caja.setFromObject(c); if (caja.isEmpty()) continue; caja.applyMatrix4(inv);
      if (dentro(caja)) out.push(c); else if (prof < 3 && c.children.length) recorre(c, prof + 1); } };
    recorre(G, 0); console.log('[rendimiento] interior de la nave: ' + out.length + ' grupos se ocultan con el techo puesto'); return out;
  }
  const estado = { parrilla: null, kpi: {} };
  let t = 0;
  function update(dt) {
    t += dt; const camW = window.OFI?.camera?.position, tg = window.OFI?.controls?.target;
    const cam = camW ? camW.clone().sub(OFF) : null;
    // desde fuera y a pie de calle se ve la fachada; desde arriba, la planta por dentro
    const dentroHuella = !!cam && cam.x > X0 - 1 && cam.x < 121 && cam.z > Z0 - 1 && cam.z < Z1 + 1;
    // mirando en picado algo de dentro de la nave (vistas aéreas del almacén o la línea) → se quita el techo y se ve el interior
    const tgL = tg ? tg.clone().sub(OFF) : null;
    const picado = !!cam && !!tgL && tgL.x > X0 - 1 && tgL.x < 121 && tgL.z > Z0 - 1 && tgL.z < Z1 + 1 && (cam.y - tgL.y) / Math.max(0.1, Math.hypot(cam.x - tgL.x, cam.z - tgL.z)) > 0.36;
    const fuera = !!cam && !dentroHuella && !picado && cam.y < (SUELO ? 34 : 11) && (SUELO || (cam.z > Z1 + 1.5 && cam.x > X0 - 12 && cam.x < 140));
    // cuando la cámara mira la planta (debajo de la oficina) se ocultan las plantas de la oficina para ver la nave
    if (SUELO && tg) { const ocultar = document.body.dataset.nivel !== 'edificio' && tg.y < -1.2 && !fuera;
      if (ocultar !== oficinaOculta) { oficinaOculta = ocultar; if (window.OFI) window.OFI.oficinaOculta = ocultar; document.body.dataset.fabVista = ocultar ? '1' : '';   // la gente de la oficina (y sus nombres) tampoco se ve
        if (ocultar) { ocultos = (window.OFI?.oficina || []).filter(o => o.visible); for (const o of ocultos) o.visible = false; }
        else { for (const o of ocultos) o.visible = true; ocultos = []; } }
      else if (ocultar && (revisaT += dt) > 1) { revisaT = 0; for (const o of window.OFI?.oficina || []) if (o.visible) { o.visible = false; ocultos.push(o); } } }
    ext?.update(dt); pasa?.update(dt, lin.cajasCerca ? lin.cajasCerca() : []);
    // mirando la oficina (plantas 1, 2, terraza) la oficina se apoya sobre la cubierta de la nave: techo puesto
    const mirandoOficina = SUELO && !!tg && tg.y > -1.2 && !oficinaOculta;
    techo.visible = document.body.dataset.nivel === 'edificio' || (SUELO && fuera) || mirandoOficina; frente.visible = document.body.dataset.nivel === 'edificio' || (SUELO && fuera) || fuera; fachF.update(dt);
    // con el techo puesto (vista de fuera) el interior de la nave no se ve: no se dibuja (mitad de las llamadas de dibujo)
    if (SUELO && t > 3) { if (!interior) interior = clasificarInterior(); const tapar = techo.visible && (!dentroHuella || (cam && cam.y > ALTO + 0.4));
      if (tapar !== interiorTapado) { interiorTapado = tapar; for (const o of interior) o.visible = !tapar; } }
    alm.update(dt); lin.update(dt);
    grua.position.x = 57 + Math.sin(t * 0.045) * 16; carro.position.z = 3 + Math.sin(t * 0.07) * 8; const hy = gruaY - 1.05 - (Math.sin(t * 0.11) * 0.5 + 0.5) * 0.4;
    gancho.position.y = hy; cable.scale.y = gruaY - 0.5 - hy; cable.position.y = (gruaY - 0.5 + hy) / 2;
    for (const v of maq.volantes) v.rotation.x += dt * 2.2;
    for (const b of maq.balizas) b.material.emissiveIntensity = Math.sin(t * 8 + b.id) > 0 ? 2.6 : 0.2;
    for (const p of maq.pistones) p.m.position.y = p.y0 - Math.max(0, Math.sin(t * 2.4 + p.f)) * 0.22;
    for (const w of maq.ventanas) w.material.emissiveIntensity = 0.8 + Math.sin(t * 3 + w.id) * 0.4;
    for (const c of maq.capsulas) { c.k = (c.k + dt * c.v) % 1; const k = c.k, ruta = c.ruta; const tot = ruta.L1 + ruta.L2; let d = k * tot;
      if (d < ruta.L1) c.m.position.set(ruta.x, ruta.y, ruta.z0 + d); else c.m.position.set(ruta.x, ruta.y - (d - ruta.L1), ruta.z1); }
    for (let i = 0; i < leds.length; i++) leds[i].visible = Math.sin(t * (3 + (i % 5)) + i * 1.7) > -0.3;
    ctl.material.emissiveIntensity = 2 + Math.sin(t * 2) * 0.6;
    for (const { c, fase } of gente) {
      const k = t * 2.2 + fase;
      if (c.armL) c.armL.rotation.x = -0.9 + Math.sin(k * 4.1) * 0.08;
      if (c.armR) c.armR.rotation.x = -0.9 + Math.sin(k * 4.7 + 1) * 0.08;
      if (c.head) { c.head.rotation.y = Math.sin(k * 0.31) * 0.25; c.head.rotation.x = Math.sin(k * 0.23) * 0.05; }
      if (c.body) c.body.position.y = Math.sin(k * 0.8) * 0.01;
    }
  }
  // unir piezas fijas (miles de mallas → cientos): carga y fotogramas más ligeros
  try { const r = optimizar(G, update); console.info('[fábrica] optimizada', r); } catch (e) { console.warn('[fábrica] sin optimizar', e); }
  return {
    group: G, vistas, update, secciones: SECCIONES, plantilla: PLANTILLA,
    // Pinta una imagen (canvas/ImageBitmap/HTMLImageElement/HTMLVideoElement) o un estado en la pantalla grande de una sección
    pantalla(sec, fuente, texto) {
      const P = sec === 'mini' ? miniP : pantallasSec[sec]; if (!P) return; const L = P.userData.lienzo;
      const g = L.g, W = L.c.width, H = L.c.height; const s = SECCIONES.find(x => x.id === sec) || { nombre: 'MINIATURAS', color: '#b38cff' };
      g.clearRect(0, 0, W, H);
      if (fuente) { try { const iw = fuente.videoWidth || fuente.width, ih = fuente.videoHeight || fuente.height; const k = Math.max(W / iw, H / ih); g.drawImage(fuente, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); } catch (e) { dibujarEspera(g, W, H, s); } }
      else dibujarEspera(g, W, H, s, texto);
      L.t.needsUpdate = true;
    },
    monitor(sec, i, texto) { const m = monitores[sec]?.[i]; if (!m) return; const L = m.userData.lienzo; dibujarMonitor(L.g, L.c.width, L.c.height, texto, SECCIONES.find(x => x.id === sec)?.color || '#b38cff'); L.t.needsUpdate = true; },
    parrilla(items) { estado.parrilla = items; ML.re(items); },
    kpis(k) { estado.kpi = k; },
    almacen: alm, linea: lin,
  };
}

// Generador industrial de una bahía: bancada, cuerpo con puertas de servicio, tolva con tubo neumático desde la oficina,
// volante, prensa, boca de salida con cortina de tiras, columna de señalización y tres paneles de mando (HMI).
function generador(G, cx, s, maq) {
  const col = new THREE.Color(s.color).getHex(), Z = -6.6;
  const g = new THREE.Group(); g.position.set(cx, 0, Z); G.add(g);
  const cuerpoM = std(0xd5d9e0, { metalness: 0.5, roughness: 0.35 }), oscuro = std(0x23262e, { metalness: 0.6, roughness: 0.4 }), colM = std(col, { metalness: 0.35, roughness: 0.4 }), metal = std(0xb9c0ca, { metalness: 0.85, roughness: 0.25 });
  box(4.7, 0.22, 3.7, oscuro, 0, 0.11, 0, g);
  box(4.2, 1.9, 3.2, cuerpoM, 0, 1.17, 0, g);
  box(4.24, 0.14, 3.24, colM, 0, 1.72, 0, g);
  box(3.6, 0.35, 2.6, cuerpoM, 0, 2.28, -0.2, g);
  for (const sx of [-1, 1]) for (let k = 0; k < 6; k++) box(0.03, 0.06, 1.8, oscuro, sx * 2.115, 0.55 + k * 0.15, -0.4, g, false);
  for (const dx of [-1.3, 1.3]) { box(1.05, 1.3, 0.03, std(0xc4c9d1, { metalness: 0.5 }), dx, 0.98, 1.615, g); box(0.05, 0.25, 0.05, oscuro, dx + 0.4, 0.95, 1.65, g, false);
    const w = box(0.55, 0.3, 0.02, glowM(col, 0.9), dx, 1.35, 1.635, g, false); w.material = glowM(col, 0.9); maq.ventanas.push(w); }
  // boca de salida hacia el ramal, con cortina de tiras
  box(1.1, 0.75, 0.55, oscuro, 0, 1.02, 1.85, g);
  const tira = new THREE.MeshStandardMaterial({ color: 0x9fb8d0, transparent: true, opacity: 0.5, roughness: 0.2, depthWrite: false });
  for (let k = -3; k <= 3; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 0.01), tira); t.position.set(k * 0.13, 0.98, 2.13); g.add(t); }
  // placa del generador
  const L = lienzo(1024, 160, (gg, W, H) => { gg.fillStyle = '#14171e'; gg.fillRect(0, 0, W, H); gg.fillStyle = s.color; gg.fillRect(0, 0, 18, H); gg.fillRect(W - 18, 0, 18, H);
    gg.fillStyle = '#f3f5fb'; gg.font = '900 74px "Chakra Petch", "Arial Black", sans-serif'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('GENERADOR · ' + s.nombre, W / 2, H / 2 + 2); });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.4), new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false })); pl.position.set(0, 2.28, 1.105); g.add(pl);
  // tolva y tubo neumático hasta la pared (por ahí llegan los guiones aprobados en la oficina)
  const tolva = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 0.35, 0.8, 4, 1, true), std(0xbfc5ce, { metalness: 0.7, roughness: 0.3, side: THREE.DoubleSide })); tolva.rotation.y = Math.PI / 4; tolva.position.set(-1.45, 2.85, -0.6); tolva.castShadow = true; g.add(tolva);
  const vidT = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.22, roughness: 0.05, depthWrite: false });
  const yT = 4.05, zPared = Z0 + 0.4 - Z, L1 = yT - 3.2;
  const tv = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, L1 + 0.15, 14, 1, true), vidT); tv.position.set(-1.45, 3.2 + L1 / 2, -0.6); g.add(tv);
  const th = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, -0.6 - zPared, 14, 1, true), vidT); th.rotation.x = Math.PI / 2; th.position.set(-1.45, yT, (zPared - 0.6) / 2); g.add(th);
  for (let z = zPared + 0.6; z < -0.7; z += 1.6) { const a = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), metal); a.position.set(-1.45, yT, z); g.add(a); }
  const codoT = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), metal); codoT.position.set(-1.45, yT, -0.6); g.add(codoT);
  for (let i = 0; i < 2; i++) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), glowM(col, 2.2)); m.rotation.x = Math.PI / 2; g.add(m);
    maq.capsulas.push({ m, k: i * 0.5, v: 0.12, ruta: { x: -1.45, y: yT, z0: zPared, z1: -0.6, L1: -0.6 - zPared, L2: yT - 3.2 } }); }
  // volante y prensa
  const vol = new THREE.Group(); vol.position.set(2.2, 1.0, -0.2); g.add(vol);
  const rueda = new THREE.Mesh(new THREE.TorusGeometry(0.5, 0.07, 8, 28), std(0x30343d, { metalness: 0.8, roughness: 0.3 })); rueda.rotation.y = Math.PI / 2; vol.add(rueda);
  for (let k = 0; k < 3; k++) { const r = box(0.04, 0.9, 0.06, metal, 0.02, 0, 0, vol, false); r.rotation.x = k * Math.PI / 3; }
  maq.volantes.push(vol);
  for (const dx of [0.55, 1.25]) { cyl(0.16, 0.16, 0.3, oscuro, dx, 2.6, -0.4, g, 14); const pm = cyl(0.07, 0.07, 0.55, metal, dx, 2.95, -0.4, g, 10); maq.pistones.push({ m: pm, y0: 2.95, f: dx * 3 + cx }); }
  // columna de señalización
  const cs = new THREE.Group(); cs.position.set(1.8, 2.45, 1.0); g.add(cs); cyl(0.02, 0.02, 0.3, oscuro, 0, 0.15, 0, cs, 6);
  ['#ff3b3b', '#ffb020', '#34d399'].forEach((c, i) => { const m = cyl(0.07, 0.07, 0.12, glowM(new THREE.Color(c).getHex(), i === 2 ? 2.4 : 0.15), 0, 0.36 + (2 - i) * 0.13, 0, cs, 12); if (i === 1) { m.id2 = 1; maq.balizas.push(m); } });
  // tres paneles de mando: dos en pedestal y uno sobre la máquina
  const hmi = [];
  for (const [x, y, z, ry, rx] of [[-2.75, 1.45, 2.35, 0.25, -0.25], [2.75, 1.45, 2.35, -0.25, -0.25], [0.95, 2.62, 0.95, 0, -0.45]]) {
    if (y < 2) { box(0.1, 1.05, 0.1, oscuro, x, 0.52, z - 0.05, g); box(1.0, 0.08, 0.4, std(0xf2c200, { metalness: 0.3 }), x, 1.06, z + 0.12, g); }
    const M = pantalla(0.9, 0.52, 480, 280, (gg, W, H) => dibujarMonitor(gg, W, H, null, s.color)); M.position.set(x, y, z); M.rotation.set(rx, ry, 0, 'YXZ'); g.add(M); hmi.push(M);
  }
  return hmi;
}
// Impresora de miniaturas: plóter que saca la portada impresa (la misma que se ve en la pantalla de la pared)
function impresora(G, x, z, miniP, maq) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.PI / 2; G.add(g);
  const cuerpoM = std(0xd5d9e0, { metalness: 0.5, roughness: 0.35 }), oscuro = std(0x23262e, { metalness: 0.6, roughness: 0.4 });
  box(2.6, 0.18, 1.2, oscuro, 0, 0.09, 0, g); for (const sx of [-1.15, 1.15]) box(0.18, 0.75, 0.9, cuerpoM, sx, 0.55, 0, g);
  box(2.6, 0.42, 0.95, cuerpoM, 0, 1.12, 0, g); box(2.62, 0.08, 0.97, std(0xb38cff, { metalness: 0.3 }), 0, 1.36, 0, g);
  const hoja = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), new THREE.MeshBasicMaterial({ map: miniP.userData.lienzo.t, toneMapped: false, side: THREE.DoubleSide }));
  hoja.position.set(0, 0.78, 0.72); hoja.rotation.x = -1.05; g.add(hoja);
  const cab = box(0.2, 0.12, 0.3, std(0xb38cff), 0, 1.0, 0.45, g); maq.pistones.push({ m: cab, y0: 1.0, f: 9 });
  const M = pantalla(0.7, 0.4, 420, 250, (gg, W, H) => dibujarMonitor(gg, W, H, null, '#b38cff')); M.position.set(0.9, 1.62, 0.25); M.rotation.x = -0.35; g.add(M);
  return M;
}
function zonaSuelo(w, d, color) {
  const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * d / w); const g = c.getContext('2d'); const W = c.width, H = c.height, b = 18;
  g.fillStyle = color; g.globalAlpha = 0.06; g.fillRect(0, 0, W, H); g.globalAlpha = 1;
  g.save(); g.beginPath(); g.rect(0, 0, W, H); g.rect(b, b, W - 2 * b, H - 2 * b); g.clip('evenodd');
  g.fillStyle = '#f2c200'; g.fillRect(0, 0, W, H); g.fillStyle = '#111'; for (let i = -H; i < W + H; i += 36) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 18, 0); g.lineTo(i + 18 - H, H); g.lineTo(i - H, H); g.fill(); } g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.8, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.receiveShadow = true; return m;
}
function mesa(G, x, z, color, vertical, i, ry = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; G.add(g);
  const tab = std(0xe9e4dc, { roughness: 0.45 }), pata = std(0x1a1c22, { metalness: 0.8, roughness: 0.3 });
  box(1.9, 0.05, 0.9, tab, 0, 0.76, 0, g); for (const sx of [-0.88, 0.88]) box(0.05, 0.74, 0.8, pata, sx, 0.37, 0, g);
  box(1.9, 0.02, 0.04, glowM(new THREE.Color(color).getHex(), 2), 0, 0.74, 0.44, g, false);
  const M = pantalla(vertical ? 0.42 : 0.86, vertical ? 0.74 : 0.5, vertical ? 270 : 512, vertical ? 480 : 300, (gg, W, H) => dibujarMonitor(gg, W, H, null, color));
  M.position.set(-0.35, vertical ? 1.2 : 1.08, -0.28); g.add(M);
  const M2 = pantalla(0.7, 0.42, 420, 250, (gg, W, H) => dibujarCodigo(gg, W, H, color, i)); M2.position.set(0.42, 1.03, -0.26); M2.rotation.y = -0.25; g.add(M2);
  box(0.1, 0.3, 0.1, pata, -0.35, 0.92, -0.32, g); box(0.5, 0.02, 0.16, std(0x111111), 0.1, 0.79, 0.1, g);
  // silla
  const s = new THREE.Group(); s.position.set(0, 0, 0.75); g.add(s);
  const sm = std(0x1d2029, { roughness: 0.8 }); box(0.5, 0.08, 0.5, sm, 0, 0.48, 0, s); box(0.5, 0.6, 0.07, sm, 0, 0.82, 0.23, s); cyl(0.03, 0.03, 0.45, pata, 0, 0.24, 0, s, 8);
  M.userData.mesa = g; return M;
}
function planta(G, x, z) {
  const g = new THREE.Group(); g.position.set(x, 0, z); G.add(g);
  cyl(0.38, 0.3, 0.8, std(0x16171c, { metalness: 0.5, roughness: 0.4 }), 0, 0.4, 0, g);
  const h = std(0x2f8f5b, { roughness: 0.7 });
  for (let i = 0; i < 9; i++) { const m = new THREE.Mesh(new THREE.SphereGeometry(0.32 + Math.random() * 0.2, 10, 8), h); m.position.set((Math.random() - 0.5) * 0.6, 1.1 + Math.random() * 0.9, (Math.random() - 0.5) * 0.6); m.castShadow = true; g.add(m); }
}
function dibujarEspera(g, W, H, s, texto) {
  const gr = g.createLinearGradient(0, 0, W, H); gr.addColorStop(0, '#0b0f1c'); gr.addColorStop(1, '#151a2e'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.strokeStyle = s.color; g.globalAlpha = 0.18; g.lineWidth = 2; for (let y = 0; y < H; y += 24) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); } g.globalAlpha = 1;
  g.fillStyle = s.color; g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = s.color; g.shadowBlur = 30;
  g.font = `900 ${Math.round(Math.min(W, H) * 0.14)}px "Chakra Petch", "Arial Black", sans-serif`; g.fillText(s.nombre, W / 2, H * 0.42);
  g.shadowBlur = 0; g.fillStyle = '#c9d3ee'; g.font = `600 ${Math.round(Math.min(W, H) * 0.05)}px Figtree, sans-serif`;
  g.fillText(texto || 'Lista para producir', W / 2, H * 0.58);
  g.fillStyle = s.color; g.beginPath(); g.arc(W / 2, H * 0.72, Math.min(W, H) * 0.05, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#0b0f1c'; g.beginPath(); const r = Math.min(W, H) * 0.022; g.moveTo(W / 2 - r * 0.7, H * 0.72 - r); g.lineTo(W / 2 + r, H * 0.72); g.lineTo(W / 2 - r * 0.7, H * 0.72 + r); g.fill();
}
function dibujarMonitor(g, W, H, texto, color) {
  g.fillStyle = '#0d1120'; g.fillRect(0, 0, W, H);
  g.fillStyle = color; g.fillRect(0, 0, W, Math.round(H * 0.07));
  g.fillStyle = '#e8ecff'; g.font = `700 ${Math.round(W * 0.075)}px Figtree, sans-serif`; g.textAlign = 'left'; g.textBaseline = 'top';
  const txt = String(texto || 'Esperando encargo…'); const palabras = txt.split(/\s+/); let y = H * 0.12, linea = '';
  for (const p of palabras) { const prueba = linea ? linea + ' ' + p : p; if (g.measureText(prueba).width > W * 0.86) { g.fillText(linea, W * 0.07, y); y += W * 0.1; linea = p; if (y > H * 0.85) break; } else linea = prueba; }
  if (linea && y <= H * 0.85) g.fillText(linea, W * 0.07, y);
  g.globalAlpha = 0.35; g.fillStyle = color; for (let i = 0; i < 5; i++) g.fillRect(W * 0.07, H * 0.62 + i * H * 0.06, W * (0.3 + Math.random() * 0.55), H * 0.025); g.globalAlpha = 1;
}
function dibujarCodigo(g, W, H, color, i) {
  g.fillStyle = '#0a0d16'; g.fillRect(0, 0, W, H); const cols = ['#5ce8ff', color, '#c9d3ee', '#34d399'];
  for (let y = 14; y < H - 10; y += 18) { let x = 14 + ((y * 7 + i * 13) % 40); while (x < W - 30) { const w = 18 + ((x * 3 + y) % 70); g.fillStyle = cols[(x + y) % 4]; g.globalAlpha = 0.75; g.fillRect(x, y, w, 8); x += w + 10; } }
  g.globalAlpha = 1;
}
function dibujarKpi(g, W, H, i) {
  const n = ['EN COLA', 'GUIONES', 'EN RENDER', 'LISTOS', 'PUBLICADOS'][i]; const c = ['#c9d3ee', '#ff4fa3', '#34d399', '#5ce8ff', '#f7b955'][i];
  g.fillStyle = '#0b0f1c'; g.fillRect(0, 0, W, H); g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(3, 3, W - 6, H - 6);
  g.fillStyle = c; g.textAlign = 'center'; g.font = '700 44px Figtree, sans-serif'; g.fillText(n, W / 2, 70);
  g.font = '900 120px "Chakra Petch", "Arial Black", sans-serif'; g.fillText('·', W / 2, 200);
}
function dibujarParrilla(g, W, H, items) {
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a0e1a'); gr.addColorStop(1, '#111830'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = '#5ce8ff'; g.font = '800 54px "Chakra Petch", "Arial Black", sans-serif'; g.textAlign = 'left'; g.fillText('PARRILLA DE PUBLICACIÓN', 40, 80);
  const dias = ['LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB', 'DOM']; const cw = (W - 80) / 7;
  const hoy = new Date(); const lunes = new Date(hoy); lunes.setDate(hoy.getDate() - ((hoy.getDay() + 6) % 7));
  for (let d = 0; d < 7; d++) {
    const x = 40 + d * cw; const fecha = new Date(lunes); fecha.setDate(lunes.getDate() + d);
    const esHoy = fecha.toDateString() === hoy.toDateString();
    g.fillStyle = esHoy ? 'rgba(92,232,255,.16)' : 'rgba(255,255,255,.04)'; g.fillRect(x + 4, 110, cw - 8, H - 140);
    g.fillStyle = esHoy ? '#5ce8ff' : '#8b95b8'; g.font = '700 30px Figtree, sans-serif'; g.fillText(`${dias[d]} ${fecha.getDate()}`, x + 16, 150);
    const del = (items || []).filter(it => it.fecha && new Date(it.fecha).toDateString() === fecha.toDateString()).slice(0, 5);
    del.forEach((it, k) => { const col = { reels: '#ff4fa3', tiktok: '#25f4ee', shorts: '#ff3b3b', largo: '#f7b955' }[it.seccion] || '#c9d3ee';
      g.fillStyle = col; g.fillRect(x + 14, 180 + k * 76, 8, 60); g.fillStyle = '#e8ecff'; g.font = '600 24px Figtree, sans-serif';
      const tt = String(it.titulo || '').slice(0, 22); g.fillText(tt, x + 30, 205 + k * 76); g.fillStyle = '#8b95b8'; g.font = '500 20px Figtree, sans-serif'; g.fillText(`${it.hora || ''} · ${it.estado || ''}`, x + 30, 232 + k * 76); });
    if (!del.length) { g.fillStyle = 'rgba(139,149,184,.5)'; g.font = '500 22px Figtree, sans-serif'; g.fillText('Hueco libre', x + 16, 200); }
  }
}
