// Almacén de la Mega Fábrica: nave contigua (x 80–120) con estanterías de palets, un palet por pieza de contenido.
// · Las piezas PROGRAMADAS se guardan en las estanterías, cada destino en su pasillo (sin mezclar).
// · Las LISTAS (vídeo hecho, sin fecha) esperan en la zona de expedición junto a la paletizadora.
// · Las PUBLICADAS salen por su muelle (TikTok, Reels, Shorts, Largo).
// Toritos (carretillas elevadoras) con conductor, transpaletas eléctricas con el operario subido en su plataforma, cintas de rodillos
// desde cada sección hasta la paletizadora robotizada.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { crearFachada } from './fachada.js';

const AX0 = 80, AX1 = 120, Z0 = -16, Z1 = 16;
const RX0 = 82.5, NB = 9, BW = 2.75, NIV = 3, HN = 1.65;          // estanterías: 9 huecos de 2,75 m, 3 niveles
const FORK = 1.45;                                                 // del centro del torito al centro de las horquillas
const CRUCE = 110;                                                 // pasillo transversal junto a los muelles
const CINTA_Z = 4.2, CINTA_Y = 0.82, CINTA_FIN = 88;               // la cinta principal acaba en la paletizadora
const SALIDA = [92.5, CINTA_Z];                                    // palet recién paletizado
const ESPERA_X0 = 96.2, ESPERA_PASO = 1.4, ESPERA_N = 8;           // zona de expedición (piezas listas)
const ALMACEN_VACIOS = [94.4, 5.85];                               // cargador de palets vacíos de la paletizadora

// Caras de estantería: z del centro del palet, hacia dónde mira la boca (+1 → +z) y z del carril desde el que se carga
const CARAS = [
  { id: 'A', z: -14.9,  dir: 1,  carril: -12.0 },
  { id: 'B', z: -9.15,  dir: -1, carril: -12.0 },
  { id: 'C', z: -8.05,  dir: 1,  carril: -5.45 },
  { id: 'D', z: -2.85,  dir: -1, carril: -5.45 },
  { id: 'E', z: -1.75,  dir: 1,  carril: 1.2 },
  { id: 'F', z: 9.45,   dir: -1, carril: 7.0 },
  { id: 'G', z: 10.55,  dir: 1,  carril: 13.5 },
];
// Cada destino tiene su pasillo y su muelle
export const ZONAS = {
  tiktok: { caras: ['A', 'B'], pasillo: 1, muelle: 1, z: -11, nombre: 'TIKTOK', color: '#25f4ee' },
  reels:  { caras: ['C', 'D'], pasillo: 2, muelle: 2, z: -4,  nombre: 'REELS',  color: '#ff4fa3' },
  shorts: { caras: ['E'],      pasillo: 3, muelle: 3, z: 3,   nombre: 'SHORTS', color: '#ff3b3b' },
  largo:  { caras: ['F', 'G'], pasillo: 4, muelle: 4, z: 10,  nombre: 'LARGO',  color: '#f7b955' },
};
const cara = id => CARAS.find(c => c.id === id);
const bayX = b => RX0 + BW * (b + 0.5);
export function huecoTexto(h) { if (!h) return ''; const [c, b, n] = h.split('-'); return `Estantería ${c} · hueco ${String(+b + 1).padStart(2, '0')} · nivel ${+n + 1}`; }
function huecoPos(h) { const [c, b, n] = h.split('-'); const f = cara(c); if (!f) return null; return { x: bayX(+b), y: +n * HN, z: f.z, cara: f, nivel: +n }; }
// Orden de llenado: primero los huecos más cerca de los muelles y abajo
const BAY_MIN = { F: 5 };   // la cara F junto a la paletizadora solo se usa a partir del hueco 6
export function huecosDe(dest) {
  const z = ZONAS[dest]; if (!z) return [];
  const out = []; for (let b = NB - 1; b >= 0; b--) for (let n = 0; n < NIV; n++) for (const c of z.caras) if (b >= (BAY_MIN[c] || 0)) out.push(`${c}-${b}-${n}`);
  return out;
}
export function huecoLibre(dest, ocupados) { return huecosDe(dest).find(h => !ocupados.has(h)) || null; }

export function crearAlmacen({ G, K, makeCharacter, drop, sky }) {
  const { std, glowM, box, cyl, lienzo, neon, torreM, acero, vidrio, frente, techo, ALTO } = K;
  const A = new THREE.Group(); A.name = 'almacen'; G.add(A);
  const CX = (AX0 + AX1) / 2;

  // ---------- Solar, torre y suelo ----------
  if (sky) { const caja = new THREE.Box3(new THREE.Vector3(AX0 - 8, -drop - 10, Z0 - 8), new THREE.Vector3(AX1 + 8, 60, Z1 + 8)); const bb = new THREE.Box3();
    sky.traverse(o => { if (o.isMesh && !o.isInstancedMesh && o.visible) { bb.setFromObject(o); if (bb.intersectsBox(caja)) o.visible = false; } }); }
  if (drop > 1) box(AX1 - AX0, drop, Z1 - Z0, torreM, CX, -drop / 2 - 0.3, 0, A, false);
  if (drop > 1) box(AX1 - AX0 + 0.6, 0.6, Z1 - Z0 + 0.6, std(0x1a1c22, { metalness: 0.7, roughness: 0.3 }), CX, -0.3, 0, A);
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(AX1 - AX0, Z1 - Z0), std(0xffffff, { map: sueloTex(), roughness: 0.42, metalness: 0.15 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(CX, 0.006, 0); suelo.receiveShadow = true; A.add(suelo);

  // ---------- Cerramientos: panel sándwich al fondo, muelles al este, cristal delante ----------
  const panelM = std(0xffffff, { map: panelTex(), roughness: 0.55, metalness: 0.35 });
  box(AX1 - AX0, ALTO, 0.2, panelM, CX, ALTO / 2, Z0 + 0.1, A);
  const vgF = box(AX1 - AX0, ALTO, 0.06, vidrio, CX, ALTO / 2, Z1, frente, false); vgF.renderOrder = 2;
  for (let x = AX0 + 4; x <= AX1 + 0.01; x += 4) { box(0.18, ALTO, 0.18, acero, x, ALTO / 2, Z1, frente); box(0.18, ALTO, 0.18, acero, x, ALTO / 2, Z0 + 0.25, A); }
  // muro de muelles (x = 120) con 4 puertas
  const PUERTA = 3.0, PH = 3.2;
  const muelles = [];
  const zs = Object.values(ZONAS).map(z => z.z).sort((a, b) => a - b);
  let zc = Z0;
  for (const zd of zs) { const a = zd - PUERTA / 2; if (a > zc) box(0.25, ALTO, a - zc, panelM, AX1 - 0.12, ALTO / 2, (a + zc) / 2, A); box(0.25, ALTO - PH, PUERTA, panelM, AX1 - 0.12, PH + (ALTO - PH) / 2, zd, A); zc = zd + PUERTA / 2; }
  box(0.25, ALTO, Z1 - zc, panelM, AX1 - 0.12, ALTO / 2, (Z1 + zc) / 2, A);
  // techo de la nave (se oculta igual que el de la fábrica)
  box(AX1 - AX0, 0.25, Z1 - Z0, std(0x15171d, { roughness: 0.8 }), CX, ALTO + 0.12, 0, techo, false);
  for (let x = AX0 + 2; x < AX1; x += 4) box(0.18, 0.5, Z1 - Z0, acero, x, ALTO - 0.25, 0, techo, false);
  const fachA = crearFachada({ std, glowM, box, cyl }, frente, { cx: CX, zf: Z1 + 0.05, w: AX1 - AX0, alto: ALTO, nombre: 'ALMACÉN JAGER', sub: 'logística y expedición', color: '#ffb020', puertas: [-10, 4, 12], acceso: -3,
    cubierta: [[-14, 7, 'ext'], [-6, 10, 'clima'], [8, 8, 'ext'], [15, 4, 'clima']] });

  // ---------- Luz: campanas industriales ----------
  const campanaM = std(0x30343d, { metalness: 0.8, roughness: 0.3 }), bombillaM = glowM(0xfff3dc, 3.2);
  for (let x = 86; x < AX1; x += 8) for (const z of [-11.5, -3.5, 4.5, 12.5]) {
    const c = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.55, 0.42, 16, 1, true), campanaM); c.position.set(x, ALTO - 0.6, z); A.add(c);
    const b = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), bombillaM); b.rotation.x = Math.PI / 2; b.position.set(x, ALTO - 0.82, z); A.add(b);
    box(0.03, 0.6, 0.03, acero, x, ALTO - 0.15, z, A, false);
  }
  for (const [x, z, k] of [[89, -8, 18], [104, -8, 18], [90, 8, 16], [106, 8, 16], [115, 0, 12]]) { const l = new THREE.PointLight(0xfff1dc, k, 20, 1.4); l.position.set(x, ALTO - 1, z); A.add(l); }

  // ---------- Estanterías de palets (instanciadas) ----------
  const azul = std(0x1f4fa8, { metalness: 0.55, roughness: 0.4 }), naranja = std(0xf26a1b, { metalness: 0.4, roughness: 0.45 });
  const rejilla = std(0xffffff, { map: rejillaTex(), alphaTest: 0.5, metalness: 0.7, roughness: 0.45, side: THREE.DoubleSide });
  const piezas = { pie: [], larg: [], diag: [], rej: [], prot: [] };
  const M4 = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
  const ALTO_EST = NIV * HN + 0.25, FONDO = 1.1;
  for (const f of CARAS) {
    const zf = f.z + f.dir * FONDO / 2, zb = f.z - f.dir * FONDO / 2;  // boca y trasera
    for (let b = 0; b <= NB; b++) { const x = RX0 + b * BW;
      for (const z of [zf, zb]) piezas.pie.push(M4(x, ALTO_EST / 2, z, 1, ALTO_EST, 1));
      for (let k = 0; k < NIV; k++) piezas.diag.push(M4(x, k * HN + HN / 2 + 0.1, f.z, 1, Math.hypot(HN, FONDO), 1, Math.atan2(FONDO, HN) * (k % 2 ? 1 : -1)));
      piezas.prot.push(M4(x, 0.3, zf + f.dir * 0.12, 1, 1, 1));
    }
    for (let b = 0; b < NB; b++) { const x = bayX(b);
      for (let n = 1; n <= NIV; n++) { const y = n * HN - 0.06; for (const z of [zf, zb]) piezas.larg.push(M4(x, y, z, 1, 1, 1));
        if (n < NIV) piezas.rej.push(M4(x, y + 0.055, f.z, 1, 1, 1)); }
    }
  }
  const inst = (geo, mat, arr) => { const m = new THREE.InstancedMesh(geo, mat, arr.length); arr.forEach((mm, i) => m.setMatrixAt(i, mm)); m.castShadow = true; m.receiveShadow = true; A.add(m); return m; };
  inst(new THREE.BoxGeometry(0.09, 1, 0.07), azul, piezas.pie);
  inst(new THREE.BoxGeometry(BW - 0.1, 0.12, 0.05), naranja, piezas.larg);
  inst(new THREE.BoxGeometry(0.03, 1, 0.03), azul, piezas.diag);
  inst(new THREE.BoxGeometry(BW - 0.12, 0.02, FONDO - 0.04), rejilla, piezas.rej);
  inst(new THREE.BoxGeometry(0.22, 0.6, 0.14), std(0xf2c200, { roughness: 0.5 }), piezas.prot);
  // carteles de pasillo colgados (cara al cruce y cara a la fábrica)
  const carteles = [];
  for (const [dest, z] of Object.entries(ZONAS)) {
    const zz = cara(z.caras[0]).carril;
    for (const [x, ry] of [[CRUCE - 1.4, Math.PI / 2], [RX0 - 0.6, -Math.PI / 2]]) {
      const s = cartel(`PASILLO ${z.pasillo}`, dest === 'shorts' ? 'SHORTS · LARGO' : z.nombre, z.color, 2.4, 0.9); s.position.set(x, 5.4, zz); s.rotation.y = ry; A.add(s); carteles.push(s);
      box(0.02, 0.6, 0.02, acero, x, 6.15, zz - 0.8, A, false); box(0.02, 0.6, 0.02, acero, x, 6.15, zz + 0.8, A, false);
    }
    if (dest === 'largo') { const s = cartel('PASILLO 4', 'LARGO', z.color, 2.4, 0.9); s.position.set(CRUCE - 1.4, 5.4, 13.5); s.rotation.y = Math.PI / 2; A.add(s); }
  }
  const sgAl = neon('ALMACÉN JAGER', 'programados · un palet por vídeo', '#ffb020', 5.2, 1.5); sgAl.position.set(95, 5.65, Z0 + 0.25); A.add(sgAl);

  // ---------- Muelles de carga ----------
  const portonM = std(0xffffff, { map: portonTex(), roughness: 0.5, metalness: 0.4 });
  const semaforos = {};
  for (const [dest, z] of Object.entries(ZONAS)) {
    const zd = z.z;
    // exterior iluminado del color de la red social
    const ext = new THREE.Mesh(new THREE.PlaneGeometry(PUERTA, PH), new THREE.MeshBasicMaterial({ map: exteriorTex(z.color, z.nombre), toneMapped: false }));
    ext.position.set(AX1 + 0.05, PH / 2, zd); ext.rotation.y = -Math.PI / 2; A.add(ext);
    box(0.3, 0.7, PUERTA, portonM, AX1 - 0.25, PH - 0.35, zd, A);                       // persiana a medio subir
    cyl(0.35, 0.35, PUERTA + 0.2, std(0x50555f, { metalness: 0.6 }), AX1 - 0.35, PH + 0.25, zd, A).rotation.x = Math.PI / 2;
    for (const s of [-1, 1]) { box(0.16, PH, 0.16, std(0xf2c200), AX1 - 0.3, PH / 2, zd + s * (PUERTA / 2 + 0.08), A);
      box(0.25, 0.35, 0.12, std(0x111111, { roughness: 0.9 }), AX1 - 0.4, 0.5, zd + s * (PUERTA / 2 - 0.2), A); }
    box(2.4, 0.04, PUERTA - 0.2, std(0x5a5f69, { metalness: 0.8, roughness: 0.35 }), AX1 - 1.4, 0.02, zd, A);   // rampa niveladora
    const sm = cartel(`MUELLE ${z.muelle}`, z.nombre, z.color, 2.6, 0.8); sm.position.set(AX1 - 0.3, PH + 0.95, zd); sm.rotation.y = -Math.PI / 2; A.add(sm);
    const sem = new THREE.Group(); sem.position.set(AX1 - 0.3, 2.2, zd - PUERTA / 2 - 0.45); A.add(sem);
    box(0.12, 0.5, 0.26, std(0x111111), 0, 0, 0, sem);
    const rojo = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), glowM(0xff2a2a, 2.4)); rojo.position.set(-0.07, 0.11, 0); sem.add(rojo);
    const verde = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 10), glowM(0x22ff77, 2.4)); verde.position.set(-0.07, -0.11, 0); sem.add(verde);
    semaforos[dest] = { rojo, verde, hasta: 0 };
  }
  const sgMu = neon('MUELLES', 'de salida · publicación', '#ffb020', 4.6, 1.35); sgMu.position.set(AX1 - 0.3, 5.7, 0); sgMu.rotation.y = -Math.PI / 2; A.add(sgMu);

  // ---------- Palets ----------
  const paletGeo = geoPalet(), maderaM = std(0xc49a62, { roughness: 0.85 });
  const cartonM = std(0xffffff, { map: cartonTex(), roughness: 0.9 });
  const filmM = new THREE.MeshStandardMaterial({ color: 0xe8f4ff, transparent: true, opacity: 0.22, roughness: 0.15, metalness: 0.1, depthWrite: false });
  function paletVacio(n = 1) { const g = new THREE.Group(); for (let i = 0; i < n; i++) { const m = new THREE.Mesh(paletGeo, maderaM); m.position.y = i * 0.145; m.castShadow = true; m.receiveShadow = true; g.add(m); } return g; }
  function paletCarga(color, alto = 0.95) {
    const g = paletVacio(1);
    const c = new THREE.Mesh(new THREE.BoxGeometry(1.04, alto, 0.92), cartonM); c.position.y = 0.145 + alto / 2; c.castShadow = true; c.receiveShadow = true; g.add(c);
    const f = new THREE.Mesh(new THREE.BoxGeometry(1.08, alto + 0.02, 0.96), filmM); f.position.y = c.position.y; f.renderOrder = 3; g.add(f);
    const cm = glowM(new THREE.Color(color).getHex(), 0.5);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(0.07, alto, 0.07), cm); e.position.set(sx * 0.53, c.position.y, sz * 0.47); g.add(e); }
    g.userData.alto = alto + 0.145; return g;
  }
  // Palet de contenido: carga + etiqueta con destino, título, fecha y hueco
  const paletes = new Map();   // id -> {g, item, lienzo, sitio}
  function paletContenido(it) {
    const z = ZONAS[it.dest] || ZONAS.tiktok;
    const g = paletCarga(z.color, 0.9);
    const L = lienzo(512, 330, (gg, W, H) => etiqueta(gg, W, H, it, z));
    const em = new THREE.MeshBasicMaterial({ map: L.t, toneMapped: false });
    for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.PlaneGeometry(0.86, 0.55), em); e.position.set(0, 0.62, s * 0.485); if (s < 0) e.rotation.y = Math.PI; g.add(e); }
    g.userData.pieza = it.id; g.traverse(o => { o.userData.pieza = it.id; });
    return { g, L };
  }
  // Escena del palet: en estantería, en espera o en muelle
  function colocar(g, sitio) {
    if (sitio.tipo === 'hueco') { const p = huecoPos(sitio.h); g.position.set(p.x, p.y + (p.nivel ? 0.005 : 0), p.z); g.rotation.y = 0; }
    else if (sitio.tipo === 'espera') { g.position.set(ESPERA_X0 + sitio.i * ESPERA_PASO, 0, CINTA_Z); g.rotation.y = 0; }
    else if (sitio.tipo === 'cola') { const z = ZONAS[sitio.dest]; g.position.set(colaX(sitio.i), 0.04, z.z); g.rotation.y = Math.PI / 2; }
    else if (sitio.tipo === 'muelle') { const z = ZONAS[sitio.dest]; g.position.set(AX1 - 1.4 - sitio.i * 1.35, 0.04, z.z); g.rotation.y = Math.PI / 2; }
    if (g.parent !== A) A.add(g);
  }
  // Pilas de palets vacíos y cargador de la paletizadora
  const pilaFrente = paletVacio(9); pilaFrente.position.set(113.6, 0, 15.1); A.add(pilaFrente);
  const pilaFondo = paletVacio(8); pilaFondo.position.set(113.6, 0, -15.0); A.add(pilaFondo);
  const pila2 = paletVacio(6); pila2.position.set(115.0, 0, 15.1); A.add(pila2);
  const cargador = paletVacio(6); cargador.position.set(ALMACEN_VACIOS[0], 0, ALMACEN_VACIOS[1]); A.add(cargador);

  // Las cintas de rodillos y las cajas viven en linea.js (línea de producción); aquí solo llegan al final
  let llegadas = 0;

  // ---------- Paletizadora robotizada ----------
  const robot = new THREE.Group(); robot.position.set(90.2, 0, 6.2); A.add(robot);
  const amarillo = std(0xf5b400, { metalness: 0.35, roughness: 0.4 }), gris = std(0x2d3038, { metalness: 0.7, roughness: 0.35 });
  cyl(0.45, 0.55, 0.35, gris, 0, 0.18, 0, robot);
  const rBase = new THREE.Group(); rBase.position.y = 0.35; robot.add(rBase);
  cyl(0.32, 0.38, 0.5, amarillo, 0, 0.25, 0, rBase);
  const hombro = new THREE.Group(); hombro.position.y = 0.6; rBase.add(hombro);
  box(0.26, 1.5, 0.3, amarillo, 0, 0.75, 0, hombro);
  const codo = new THREE.Group(); codo.position.y = 1.5; hombro.add(codo);
  cyl(0.17, 0.17, 0.4, gris, 0, 0, 0, codo).rotation.z = Math.PI / 2;
  box(0.2, 0.2, 1.6, amarillo, 0, 0, 0.8, codo);
  const muneca = new THREE.Group(); muneca.position.z = 1.6; codo.add(muneca);
  box(0.42, 0.1, 0.42, gris, 0, -0.1, 0, muneca); box(0.36, 0.28, 0.34, std(0xc8975a, { roughness: 0.9 }), 0, -0.32, 0, muneca).visible = false;
  const cajaRobot = muneca.children[muneca.children.length - 1];
  // valla de seguridad
  const vallaM = new THREE.MeshStandardMaterial({ color: 0xf2c200, wireframe: true, transparent: true, opacity: 0.55 });
  for (const [x, z, w, ry] of [[88.6, 7.4, 3.2, 0], [91.9, 7.4, 1.8, 0]]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.6, 8, 4), vallaM); v.position.set(x, 0.8, z); v.rotation.y = ry; A.add(v); }
  const sgPal = cartel('PALETIZADORA', 'robot', '#ffb020', 2.2, 0.7); sgPal.position.set(90.2, 3.0, 7.45); A.add(sgPal);
  // palet que se va montando a la salida
  const enMontaje = paletVacio(1); enMontaje.userData.vivo = true; enMontaje.position.set(SALIDA[0], 0, SALIDA[1]); A.add(enMontaje);
  const capas = []; for (let i = 0; i < 12; i++) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.3, 0.44), std(0xc8975a, { roughness: 0.9 })); c.position.set(-0.26 + (i % 2) * 0.52, 0.3 + Math.floor(i / 4) * 0.31, -0.23 + (Math.floor(i / 2) % 2) * 0.46); c.visible = false; c.castShadow = true; enMontaje.add(c); capas.push(c); }
  for (const c of capas) c.userData.vivo = true; cajaRobot.userData.vivo = true;
  let montadas = 0, robotT = 0, robotCarga = false;

  // ---------- Vehículos ----------
  const vehiculos = [];
  // UNIFORME de almacén: mono azul marino, chaleco fosforito con dos bandas reflectantes y tirantes,
  // bandas reflectantes en las perneras y casco. Materiales compartidos por todos los operarios.
  const UNI = {
    fluo: new THREE.MeshStandardMaterial({ color: 0xd8ff1f, emissive: 0xb6ff00, emissiveIntensity: 0.42, roughness: 0.55 }),
    fluoN: new THREE.MeshStandardMaterial({ color: 0xff8a00, emissive: 0xff6a00, emissiveIntensity: 0.4, roughness: 0.55 }),
    refl: new THREE.MeshStandardMaterial({ color: 0xf2f4f7, emissive: 0x9aa3ad, emissiveIntensity: 0.55, metalness: 0.85, roughness: 0.18 }),
    casco: new THREE.MeshStandardMaterial({ color: 0xf2c200, roughness: 0.35 }),
  };
  const G_BANDA = new THREE.TorusGeometry(0.24, 0.019, 6, 28), G_PIERNA = new THREE.TorusGeometry(0.088, 0.016, 6, 18), G_TIRANTE = new THREE.BoxGeometry(0.045, 0.36, 0.012);
  const G_CASCO = new THREE.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), G_ALA = new THREE.CylinderGeometry(0.31, 0.31, 0.02, 20);
  function hiVis(c, color = 0xd8ff1f) {
    if (!c) return;
    const vest = color === 0xff7a00 ? UNI.fluoN : UNI.fluo;
    if (c.torso) {
      const P = c.torso.parent, ty = c.torso.position.y;
      const v = new THREE.Mesh(c.torso.geometry, vest); v.position.copy(c.torso.position); v.scale.copy(c.torso.scale).multiplyScalar(1.07); v.scale.y = c.torso.scale.y * 0.86; v.position.y -= 0.03; P.add(v);
      for (const dy of [-0.13, 0.03]) { const b = new THREE.Mesh(G_BANDA, UNI.refl); b.rotation.x = Math.PI / 2; b.scale.set(1.04, 0.83, 1); b.position.set(0, ty + dy, 0); P.add(b); }
      for (const sx of [-0.09, 0.09]) for (const sz of [1, -1]) { const t = new THREE.Mesh(G_TIRANTE, UNI.refl); t.position.set(sx, ty + 0.12, sz * 0.192); t.rotation.x = sz * -0.12; P.add(t); }
    }
    for (const pierna of [c.legL, c.legR]) if (pierna) for (const dy of [-0.3, -0.4]) { const b = new THREE.Mesh(G_PIERNA, UNI.refl); b.rotation.x = Math.PI / 2; b.position.set(0, dy, 0); pierna.add(b); }
    if (c.head) { const k = new THREE.Mesh(G_CASCO, UNI.casco); k.position.y = 0.08; c.head.add(k); const a = new THREE.Mesh(G_ALA, UNI.casco); a.position.set(0, 0.08, 0.04); c.head.add(a); }
  }
  const UNIFORME = { top: 'sweater', topC: '#1c2640', pants: '#1c2640', shoes: '#141414' };
  function persona(look, chaleco) { let c = null; try { c = makeCharacter ? makeCharacter({ ...look, ...UNIFORME, glasses: false }, '#d8ff1f') : null; } catch (e) { c = null; } if (c) { c.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); hiVis(c, chaleco); } return c; }
  const LOOKS = [
    { skin: '#e0b08a', hair: 'short', hairC: '#2a1a10', top: 'sweater', topC: '#33415c', pants: '#2b3242', shoes: '#1a1a1a' },
    { skin: '#b9845f', hair: 'curly', hairC: '#111111', top: 'shirt', topC: '#3d4a3a', pants: '#252a36', shoes: '#222222', beard: true },
    { skin: '#f0c8a8', hair: 'ponytail', hairC: '#6b3a1a', top: 'sweater', topC: '#4a3a5a', pants: '#20242e', shoes: '#f0f0f0' },
    { skin: '#c99872', hair: 'bun', hairC: '#1b1b1b', top: 'shirt', topC: '#24384f', pants: '#2a2d36', shoes: '#111111' },
    { skin: '#d9a57f', hair: 'short', hairC: '#5a3a1a', top: 'sweater', topC: '#3b3b44', pants: '#262a34', shoes: '#333333', glasses: true },
    { skin: '#a8754f', hair: 'short', hairC: '#151515', top: 'shirt', topC: '#46393a', pants: '#21242c', shoes: '#111111' },
    { skin: '#efc39f', hair: 'long', hairC: '#c9a227', top: 'sweater', topC: '#2e4057', pants: '#1f222b', shoes: '#eeeeee' },
  ];

  function torito(x, z, th, look) {
    const g = new THREE.Group(); g.userData.vivo = true; g.position.set(x, 0, z); g.rotation.y = th; A.add(g);
    const chasis = std(0xf2b705, { metalness: 0.35, roughness: 0.38 }), negro = std(0x17181c, { roughness: 0.7 }), metal = std(0x3a3e48, { metalness: 0.8, roughness: 0.3 });
    box(1.05, 0.55, 1.5, chasis, 0, 0.5, -0.05, g);
    box(1.08, 0.62, 0.45, std(0x2a2c33, { metalness: 0.5 }), 0, 0.62, -0.72, g);      // contrapeso
    box(0.5, 0.12, 0.45, negro, 0, 0.83, -0.22, g); box(0.5, 0.5, 0.1, negro, 0, 1.1, -0.45, g); // asiento
    const volante = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.025, 6, 16), negro); volante.position.set(0, 1.18, 0.32); volante.rotation.x = -0.9; g.add(volante);
    box(0.05, 0.4, 0.05, negro, 0, 0.95, 0.42, g);
    for (const sx of [-0.5, 0.5]) for (const sz of [-0.62, 0.62]) box(0.05, 1.45, 0.05, metal, sx, 1.45 + 0.05, sz, g); // tejadillo
    box(1.05, 0.05, 1.3, metal, 0, 2.2, 0, g);
    for (let i = -2; i <= 2; i++) box(0.03, 0.03, 1.3, metal, i * 0.2, 2.24, 0, g, false);
    for (const [sx, sz, r] of [[-0.48, 0.45, 0.26], [0.48, 0.45, 0.26], [-0.45, -0.6, 0.22], [0.45, -0.6, 0.22]]) { const w = cyl(r, r, 0.22, negro, sx, r, sz, g, 14); w.rotation.z = Math.PI / 2; }
    const faro = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), glowM(0xff8a00, 2.5)); faro.position.set(0, 2.32, -0.5); g.add(faro);
    // punto azul de seguridad en el suelo delante
    const pto = new THREE.Mesh(new THREE.CircleGeometry(0.35, 20), new THREE.MeshBasicMaterial({ color: 0x3aa0ff, transparent: true, opacity: 0.55, depthWrite: false, toneMapped: false })); pto.rotation.x = -Math.PI / 2; pto.position.set(0, 0.015, 3.2); g.add(pto);
    // mástil: exterior fijo, interior que sube, tablero con horquillas
    const mastil = new THREE.Group(); mastil.position.z = 0.85; g.add(mastil);
    for (const sx of [-0.34, 0.34]) box(0.08, 2.15, 0.1, metal, sx, 1.1, 0, mastil);
    box(0.76, 0.08, 0.1, metal, 0, 2.15, 0, mastil);
    const interior = new THREE.Group(); mastil.add(interior);
    for (const sx of [-0.26, 0.26]) box(0.07, 2.0, 0.08, metal, sx, 1.05, 0.06, interior);
    box(0.6, 0.07, 0.08, metal, 0, 2.05, 0.06, interior);
    const tablero = new THREE.Group(); tablero.position.z = 0.1; mastil.add(tablero);
    box(0.9, 0.5, 0.06, std(0x2a2c33, { metalness: 0.6 }), 0, 0.3, 0.02, tablero);
    for (const sx of [-0.28, 0.28]) { box(0.12, 0.6, 0.05, metal, sx, 0.3, 0.07, tablero); box(0.12, 0.05, 1.12, metal, sx, 0.025, 0.62, tablero); }
    const conductor = persona(look);
    if (conductor) { conductor.g.position.set(0, 0.92 - 0.56, -0.2); g.add(conductor.g); if (conductor.legL) conductor.legL.rotation.x = -1.45; if (conductor.legR) conductor.legR.rotation.x = -1.45;
      if (conductor.armL) conductor.armL.rotation.x = -1.0; if (conductor.armR) conductor.armR.rotation.x = -1.0; }
    const v = { tipo: 'torito', g, tablero, interior, faro, pto, conductor, x, z, th, y: 0, v: 0, carga: null, pasos: [], ocupado: false };
    v.setY = y => { v.y = y; tablero.position.y = y; interior.position.y = Math.max(0, y + 0.55 - 2.0); };
    v.setY(0.08); vehiculos.push(v); return v;
  }
  function transpaleta(x, z, th, look) {
    const g = new THREE.Group(); g.userData.vivo = true; g.position.set(x, 0, z); g.rotation.y = th; A.add(g);
    const cuerpo = std(0xe8501a, { metalness: 0.3, roughness: 0.45 }), metal = std(0x3a3e48, { metalness: 0.8, roughness: 0.3 });
    box(0.72, 1.0, 0.5, cuerpo, 0, 0.55, -0.1, g); box(0.72, 0.14, 0.52, std(0x222222), 0, 0.07, -0.1, g);
    for (const sx of [-0.2, 0.2]) box(0.17, 0.08, 1.15, metal, sx, 0.08, 0.72, g);
    const timon = new THREE.Group(); timon.position.set(0, 1.0, -0.32); timon.rotation.x = -0.75; g.add(timon);
    box(0.05, 0.05, 0.75, metal, 0, 0, -0.37, timon); box(0.34, 0.08, 0.1, std(0x222222), 0, 0, -0.75, timon);
    // transpaleta eléctrica con plataforma: el operario va subido detrás, protegido por los brazos laterales
    box(0.74, 0.06, 0.5, std(0x2a2d33, { metalness: 0.6 }), 0, 0.13, -0.62, g);
    for (const sx of [-0.4, 0.4]) { box(0.05, 0.05, 0.55, metal, sx, 0.95, -0.6, g); box(0.05, 0.8, 0.05, metal, sx, 0.55, -0.35, g); }
    const luzA = cyl(0.05, 0.05, 0.08, std(0xff8a00, { emissive: 0xff8a00, emissiveIntensity: 2 }), 0.28, 1.1, -0.1, g, 10);
    const op = persona(look);
    if (op) { op.g.position.set(0, 0.16, -0.66); g.add(op.g); if (op.armL) op.armL.rotation.x = -0.75; if (op.armR) op.armR.rotation.x = -0.75; }
    const v = { tipo: 'transpaleta', g, op: null, subido: op, faro: luzA, x, z, th, y: 0, v: 0, carga: null, pasos: [], fase: Math.random() * 6 };
    v.setY = y => { v.y = y; }; vehiculos.push(v); return v;
  }
  const T1 = torito(112.5, 12.0, Math.PI, LOOKS[0]);     // palets vacíos al cargador de la paletizadora
  const T2 = torito(100, -12.0, -Math.PI / 2, LOOKS[1]); // pasillos 1 y 2
  const T3 = torito(103, 1.2, -Math.PI / 2, LOOKS[2]);   // pasillos 3 y 4
  const P1 = transpaleta(116.5, -8.0, 0, LOOKS[3]);
  const P2 = transpaleta(116.5, 7.0, Math.PI, LOOKS[4]);
  // operarios de muelle con escáner
  const muellistas = [];
  for (const [x, z, ry, l] of [[118.3, -0.6, -Math.PI / 2, LOOKS[5]], [118.3, 6.6, -Math.PI / 2 + 0.3, LOOKS[6]]]) {
    const c = persona(l); if (!c) continue; c.g.position.set(x, 0, z); c.g.rotation.y = ry; A.add(c.g);
    const esc = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.16, 0.04), std(0x1a1a1a)); esc.position.set(0.1, -0.32, 0.12); if (c.armR) { c.armR.add(esc); c.armR.rotation.x = -0.7; }
    muellistas.push({ c, fase: Math.random() * 5 });
  }

  // ---------- Rutas ----------
  const carrilDe = z => { const ls = [-12.0, -5.45, 1.2, 7.0, 13.5]; return ls.reduce((a, b) => Math.abs(b - z) < Math.abs(a - z) ? b : a); };
  function ruta(v, x, z) {
    const pts = []; const enMuelles = xx => xx >= CRUCE - 0.5;
    if (Math.abs(v.z - z) < 0.05 && !(enMuelles(v.x) !== enMuelles(x))) { pts.push([x, z]); return pts.map(p => ({ t: 'ir', x: p[0], z: p[1] })); }
    if (!enMuelles(v.x)) pts.push([CRUCE, v.z]);
    if (!enMuelles(x)) pts.push([CRUCE, z]);
    pts.push([x, z]);
    return pts.map(p => ({ t: 'ir', x: p[0], z: p[1] }));
  }
  // posición final de los pasos encolados (para encadenar rutas)
  function finDe(v) { let x = v.x, z = v.z; for (const p of v.pasos) if (p.t === 'ir') { x = p.x; z = p.z; } else if (p.t === 'avanzar') { /* vuelve al carril antes de seguir */ } return { x, z }; }
  function irA(v, x, z) { const f = finDe(v); const tmp = { x: f.x, z: f.z }; v.pasos.push(...ruta(tmp, x, z)); }
  // Recoger de / dejar en un hueco de estantería
  function opHueco(v, h, coger, al) {
    const p = huecoPos(h); const lane = p.cara.carril; const th = p.cara.z < lane ? Math.PI : 0; const ad = Math.max(0, Math.abs(lane - p.z) - FORK);
    irA(v, p.x, lane);
    v.pasos.push({ t: 'mirar', th }, { t: 'horq', y: p.y + (coger ? 0.04 : 0.2) }, { t: 'avanzar', d: ad });
    if (coger) v.pasos.push({ t: 'horq', y: p.y + 0.2 }, { t: 'fn', f: al });
    else v.pasos.push({ t: 'horq', y: p.y + 0.02 }, { t: 'fn', f: al });
    v.pasos.push({ t: 'avanzar', d: -ad }, { t: 'horq', y: 0.12 });
  }
  // Recoger de / dejar en un punto del suelo (espera, salida de la paletizadora)
  function opSuelo(v, x, z, lane, coger, al) {
    const th = z < lane ? Math.PI : 0; const ad = Math.max(0, Math.abs(lane - z) - FORK);
    irA(v, x, lane);
    v.pasos.push({ t: 'mirar', th }, { t: 'horq', y: coger ? 0.04 : 0.15 }, { t: 'avanzar', d: ad });
    v.pasos.push({ t: 'horq', y: coger ? 0.15 : 0.02 }, { t: 'fn', f: al }, { t: 'avanzar', d: -ad }, { t: 'horq', y: 0.12 });
  }
  function opMuelle(v, dest, al) {
    const z = ZONAS[dest]; const x = AX1 - 1.4;
    irA(v, CRUCE + 1, z.z); v.pasos.push({ t: 'mirar', th: Math.PI / 2 }, { t: 'avanzar', d: x - FORK - (CRUCE + 1) }, { t: 'horq', y: 0.03 }, { t: 'fn', f: al }, { t: 'avanzar', d: -(x - FORK - (CRUCE + 1)) }, { t: 'horq', y: 0.12 });
  }
  const cogerCarga = (v, obj) => { v.carga = obj; if (obj.parent) obj.parent.remove(obj); if (v.tipo === 'torito') { obj.position.set(0, 0.05, 0.62); obj.rotation.set(0, 0, 0); v.tablero.add(obj); } else { obj.position.set(0, 0.14, 0.72); obj.rotation.set(0, 0, 0); v.g.add(obj); } };
  const soltar = v => { const o = v.carga; v.carga = null; if (o?.parent) o.parent.remove(o); return o; };

  // Rondas cuando no hay trabajo: revisión de huecos con la horquilla
  function ronda(v, lanes) {
    const lane = lanes[Math.floor(Math.random() * lanes.length)];
    const caras = CARAS.filter(c => c.carril === lane); const c = caras[Math.floor(Math.random() * caras.length)];
    const bm = BAY_MIN[c.id] || 0; const b = bm + Math.floor(Math.random() * (NB - bm)), n = Math.floor(Math.random() * NIV);
    irA(v, bayX(b), lane); v.pasos.push({ t: 'mirar', th: c.z < lane ? Math.PI : 0 }, { t: 'horq', y: n * HN + 0.3 }, { t: 'esperar', s: 1.2 + Math.random() * 1.5 }, { t: 'horq', y: 0.12 });
  }
  function rondaVacios(v) {
    // pila de vacíos (delante) → cargador de la paletizadora
    const pila = paletVacio(3);
    irA(v, 113.6, 13.5); v.pasos.push({ t: 'mirar', th: 0 }, { t: 'horq', y: 0.04 }, { t: 'avanzar', d: 0.15 }, { t: 'horq', y: 0.3 }, { t: 'fn', f: () => cogerCarga(v, pila) }, { t: 'avanzar', d: -0.15 }, { t: 'horq', y: 0.3 });
    opSuelo(v, ALMACEN_VACIOS[0], ALMACEN_VACIOS[1], 7.0, false, () => { soltar(v); });
    v.pasos.push({ t: 'esperar', s: 2 });
  }
  function rondaTranspaleta(v, docks, pilaZ) {
    const d = docks[Math.floor(Math.random() * docks.length)]; const zd = ZONAS[d].z;
    v.pasos.push({ t: 'ir', x: 115.6, z: zd + 0.95 }, { t: 'mirar', th: Math.PI / 2 }, { t: 'esperar', s: 1.0 }, { t: 'fn', f: () => cogerCarga(v, paletVacio(3)) },
      { t: 'ir', x: 113.6, z: pilaZ - Math.sign(pilaZ) * 2.0 }, { t: 'mirar', th: pilaZ > 0 ? 0 : Math.PI }, { t: 'esperar', s: 0.8 }, { t: 'fn', f: () => soltar(v) }, { t: 'esperar', s: 2 + Math.random() * 3 });
  }

  // ---------- Inventario (datos reales): flujo estanterías → cola del muelle → camión ----------
  // · LISTO (sin programar): en su estantería, la deja un torito.
  // · PROGRAMADO: las 5 próximas salidas de cada muelle esperan en la cola delante del muelle, ordenadas por hora
  //   (la primera, pegada a la puerta); las demás siguen en la estantería hasta que haya sitio.
  // · A su hora, la primera de la cola entra rodando en el camión y espera la confirmación de Jager.
  // · PUBLICADO (Jager confirma): el camión sale por la puerta del recinto y vuelve otro vacío.
  let primera = true; const sitioDe = new Map(); const reservaEspera = new Set();
  const trabajos = { T2: [], T3: [] };
  const COLA_N = 5, COLA_PASO = 1.35;
  const colaX = i => AX1 - 1.4 - i * COLA_PASO;
  function toritoPara(lane) { return lane < 0 ? T2 : T3; }
  const toritoDest = d => toritoPara(ZONAS[d].z < 0 ? -12 : 7);
  const horaDe = it => it.fecha ? new Date(`${it.fecha}T${it.hora || '12:00'}`).getTime() : Infinity;
  let ultimoInv = [];
  function inventario(items) {
    ultimoInv = items;
    const vistos = new Set(), quiero = new Map(), ahora = Date.now();
    for (const d of Object.keys(ZONAS)) {
      const cam = camiones[d];
      const prog = items.filter(i => i.estado === 'programado' && i.dest === d).sort((a, b) => horaDe(a) - horaDe(b));
      let k = 0;
      for (const it of prog) {
        if (cam && cam.carga === it.id) { quiero.set(it.id, { tipo: 'camion', dest: d }); continue; }
        if (k === 0 && cam && !cam.carga && cam.estado === 'atracado' && horaDe(it) <= ahora) { quiero.set(it.id, { tipo: 'camion', dest: d }); continue; }
        if (k < COLA_N) quiero.set(it.id, { tipo: 'cola', dest: d, i: k++ });
        else if (it.hueco && huecoPos(it.hueco)) quiero.set(it.id, { tipo: 'hueco', h: it.hueco });
      }
      // publicadas: si iban en el camión, el camión sale; si no, se cargan ahora y salen
      for (const it of items.filter(i => i.estado === 'publicado' && i.dest === d)) {
        if (!paletes.has(it.id) && !(cam && cam.carga === it.id)) continue;   // ya salió hace tiempo
        quiero.set(it.id, { tipo: 'camion', dest: d, salir: true });
      }
      cam?.panel(prog.slice(0, 4));
    }
    for (const it of items) if (it.estado === 'listo' && it.hueco && huecoPos(it.hueco)) quiero.set(it.id, { tipo: 'hueco', h: it.hueco });
    for (const it of items) {
      const s = quiero.get(it.id); if (!s) continue; vistos.add(it.id);
      let e = paletes.get(it.id);
      const clave = JSON.stringify([it.titulo, it.fecha, it.hora, it.estado, it.hueco, it.dest]);
      if (!e) { const pc = paletContenido(it); e = { ...pc, item: it, clave, sitio: null }; paletes.set(it.id, e); e.L.re = () => { const z = ZONAS[e.item.dest] || ZONAS.tiktok; const L = e.L; L.g.clearRect(0, 0, L.c.width, L.c.height); etiqueta(L.g, L.c.width, L.c.height, e.item, z); L.t.needsUpdate = true; }; }
      e.item = it; if (e.clave !== clave) { e.clave = clave; e.L.re(); }
      const antes = e.sitio; e.sitio = s;
      if (s.tipo === 'camion') { const cam = camiones[s.dest]; if (e.enCamino) continue;
        if (cam.carga !== it.id) { if (cam.carga || cam.estado !== 'atracado') { e.sitio = antes || { tipo: 'cola', dest: s.dest, i: 0 }; if (!antes) colocar(e.g, e.sitio); continue; } cam.cargar(e, primera || !antes); }
        if (s.salir) cam.salir(); continue; }
      if (primera || !antes) { if (!e.enCamino) colocar(e.g, s); continue; }
      if (e.enCamino || JSON.stringify(antes) === JSON.stringify(s)) continue;
      // movimientos con torito: de la paletizadora o de la cola a la estantería, y de la estantería a la cola
      if (s.tipo === 'hueco') {
        const v = toritoPara(cara(s.h.split('-')[0]).carril); e.enCamino = true;
        if (!v.trabajo) v.pasos.length = 0; v.trabajo = true; v.pasos.push({ t: 'horq', y: 0.12 });
        if (antes.tipo === 'cola') opCola(v, antes.dest, antes.i, true, () => cogerCarga(v, e.g));
        else { const deSalida = antes.tipo !== 'espera'; const origen = deSalida ? SALIDA : [ESPERA_X0 + antes.i * ESPERA_PASO, CINTA_Z];
          if (deSalida) { colocar(e.g, { tipo: 'espera', i: 0 }); e.g.position.set(SALIDA[0], 0, SALIDA[1]); enMontaje.visible = false; }
          opSuelo(v, origen[0], origen[1], 1.2, true, () => { cogerCarga(v, e.g); if (deSalida) { enMontaje.visible = true; montadas = 0; capas.forEach(c => c.visible = false); } }); }
        opHueco(v, s.h, false, () => { soltar(v); e.enCamino = false; colocar(e.g, e.sitio); });
        v.pasos.push({ t: 'fn', f: () => { v.trabajo = false; } });
      } else if (s.tipo === 'cola' && antes.tipo === 'cola' && antes.dest === s.dest) deslizar(e, s);
      else if (s.tipo === 'cola') {
        const v = toritoDest(s.dest); e.enCamino = true; if (!v.trabajo) v.pasos.length = 0; v.trabajo = true; v.pasos.push({ t: 'horq', y: 0.12 });
        if (antes.tipo === 'hueco') opHueco(v, antes.h, true, () => cogerCarga(v, e.g));
        else { const o = antes.tipo === 'espera' ? [ESPERA_X0 + antes.i * ESPERA_PASO, CINTA_Z] : SALIDA; opSuelo(v, o[0], o[1], 1.2, true, () => cogerCarga(v, e.g)); }
        opCola(v, s.dest, s.i, false, () => { soltar(v); e.enCamino = false; colocar(e.g, e.sitio); });
        v.pasos.push({ t: 'fn', f: () => { v.trabajo = false; } });
      } else colocar(e.g, s);
    }
    for (const [id, e] of paletes) if (!vistos.has(id) && !e.enCamino && !e.enCamion) { if (e.g.parent) e.g.parent.remove(e.g); paletes.delete(id); }
    if (items.length) primera = false;
  }
  // el torito entra por el pasillo transversal y deja/coge en la cola de su muelle (de cara a la puerta)
  function opCola(v, dest, i, coger, al) {
    const zd = ZONAS[dest].z, x = colaX(i);
    irA(v, CRUCE + 0.6, zd); v.pasos.push({ t: 'mirar', th: Math.PI / 2 }, { t: 'horq', y: coger ? 0.04 : 0.15 }, { t: 'avanzar', d: x - FORK - (CRUCE + 0.6) });
    v.pasos.push({ t: 'horq', y: coger ? 0.15 : 0.02 }, { t: 'fn', f: al }, { t: 'avanzar', d: -(x - FORK - (CRUCE + 0.6)) }, { t: 'horq', y: 0.12 });
  }
  const tweens = [];
  function deslizar(e, s) { const a = e.g.position.clone(); colocar(e.g, s); const b = e.g.position.clone(); e.g.position.copy(a); tweens.push({ g: e.g, a, b, t: 0, dur: 1.4 }); }

  // ---------- Camiones: uno por muelle; salen por la puerta del recinto y vuelve otro vacío ----------
  const camiones = {};
  const TRL = 7.0, CABL = 2.2, CAM_L = TRL + 0.3 + CABL;           // remolque, cabina, largo total
  const XPARK = AX1 + 0.55 + CAM_L / 2;                           // centro del camión atracado (trasera pegada al muelle)
  const PUERTA_R = 56, CALLE_Z = 17.5, PASILLO_X = 133.2, AVENIDA_Z = 67.5;
  function camion(dest) {
    const Z = ZONAS[dest], zd = Z.z;
    const g = new THREE.Group(); A.add(g);
    const lado = lienzo(512, 160, (gg, W, H) => { gg.fillStyle = '#eef0f3'; gg.fillRect(0, 0, W, H); gg.fillStyle = Z.color; gg.fillRect(0, H - 30, W, 30);
      gg.fillStyle = '#14171e'; gg.font = '900 76px "Chakra Petch", Arial'; gg.textAlign = 'center'; gg.textBaseline = 'middle'; gg.fillText('JAGER', W / 2, 62);
      gg.font = '800 26px "Chakra Petch", Arial'; gg.fillText(`CONTENIDO · ${Z.nombre}`, W / 2, 112); });
    const blanco = std(0xeef0f3, { roughness: 0.5 }), ladoM = std(0xffffff, { map: lado.t, roughness: 0.5 });
    // remolque (frente del camión hacia +z local)
    const rem = new THREE.Mesh(new THREE.BoxGeometry(2.5, 2.9, TRL), [ladoM, ladoM, blanco, blanco, blanco, blanco]); rem.position.set(0, 1.95, -CAM_L / 2 + TRL / 2); rem.castShadow = true; g.add(rem);
    box(2.52, 0.14, TRL + 0.02, std(new THREE.Color(Z.color).getHex(), { emissive: new THREE.Color(Z.color).getHex(), emissiveIntensity: 0.25 }), 0, 0.55, rem.position.z, g);
    // interior visible por la trasera (suelo y luz) y puertas traseras que se abren
    box(2.3, 0.05, TRL - 0.2, std(0x6b5a45, { roughness: 0.9 }), 0, 0.53, rem.position.z, g, false);
    const pts = []; for (const s of [-1, 1]) { const pg = new THREE.Group(); pg.position.set(s * 1.25, 1.95, -CAM_L / 2); g.add(pg); box(1.25, 2.85, 0.05, blanco, -s * 0.625, 0, -0.03, pg); pts.push({ pg, s }); }
    const cab = new THREE.Group(); cab.position.z = CAM_L / 2 - CABL / 2; g.add(cab);
    box(2.45, 2.5, CABL, std(new THREE.Color(Z.color).getHex(), { metalness: 0.45, roughness: 0.35 }), 0, 1.75, 0, cab);
    box(2.3, 0.95, 0.05, std(0x111722, { metalness: 0.6, roughness: 0.1 }), 0, 2.35, CABL / 2 + 0.01, cab);
    for (const sx of [-0.85, 0.85]) { const f = new THREE.Mesh(new THREE.CircleGeometry(0.16, 14), glowM(0xfff4d6, 2)); f.position.set(sx, 0.95, CABL / 2 + 0.02); cab.add(f); }
    const pilotos = []; for (const sx of [-1.05, 1.05]) { const f = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 0.14), glowM(0xff2a2a, 0.6)); f.position.set(sx, 0.75, -CAM_L / 2 - 0.02); f.rotation.y = Math.PI; g.add(f); pilotos.push(f); }
    for (const z of [-CAM_L / 2 + 1.0, -CAM_L / 2 + 2.1, CAM_L / 2 - 0.9]) for (const sx of [-1.12, 1.12]) { const w = cyl(0.5, 0.5, 0.32, std(0x111111), sx, 0.5, z, g, 14); w.rotation.z = Math.PI / 2; }
    const conductor = persona(LOOKS[(zd + 20) % LOOKS.length | 0] || LOOKS[0], 0xff7a00); if (conductor) { conductor.g.position.set(-0.55, 1.05, 0.2); cab.add(conductor.g); }
    // panel de salidas colgado sobre la cola del muelle (mira hacia dentro del almacén)
    const pan = lienzo(512, 300, () => {}); const panM = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 1.4), new THREE.MeshBasicMaterial({ map: pan.t, toneMapped: false }));
    panM.position.set(AX1 - 4.2, 3.7, zd); panM.rotation.y = -Math.PI / 2; A.add(panM);
    box(0.04, 0.6, 0.04, std(0x333333), AX1 - 4.2, 4.7, zd, A, false);
    const c = { pts, dest, g, x: XPARK, z: zd, th: Math.PI / 2, estado: 'atracado', carga: null, cargaE: null, ruta: [], v: 0, puertas: 1, esperaT: 0, conductor, pilotos,
      panel(prox) { const gg = pan.g, W = 512, H = 300; gg.fillStyle = '#0b0f1c'; gg.fillRect(0, 0, W, H); gg.fillStyle = Z.color; gg.fillRect(0, 0, W, 56);
        gg.fillStyle = '#0b0f1c'; gg.font = '900 32px "Chakra Petch", Arial'; gg.textBaseline = 'middle'; gg.textAlign = 'left'; gg.fillText(`SALIDAS · MUELLE ${Z.muelle}`, 16, 30);
        gg.font = '700 26px "Chakra Petch", Arial'; gg.textAlign = 'right'; gg.fillText(c.estado === 'atracado' ? (c.carga ? 'CARGADO' : 'EN MUELLE') : c.estado === 'llegando' ? 'LLEGANDO' : 'EN RUTA', W - 14, 30);
        gg.textAlign = 'left';
        if (!prox.length) { gg.fillStyle = '#7d89ad'; gg.font = '600 26px Figtree, sans-serif'; gg.fillText('Sin salidas programadas', 16, 110); }
        prox.forEach((it, i) => { const y = 96 + i * 54; gg.fillStyle = i ? '#c9d3ee' : '#ffd84a'; gg.font = '800 30px "Chakra Petch", Arial'; const d = it.fecha ? new Date(it.fecha + 'T12:00') : null;
          gg.fillText(`${d ? `${d.getDate()}/${d.getMonth() + 1}` : '—'} ${it.hora || ''}`, 16, y); gg.font = '600 24px Figtree, sans-serif'; gg.fillStyle = '#ffffff';
          let t = String(it.titulo || ''); while (gg.measureText(t).width > 300 && t.length > 4) t = t.slice(0, -2); if (t !== String(it.titulo || '')) t += '…'; gg.fillText(t, 190, y); });
        pan.t.needsUpdate = true; },
      // palet de la cola (o de la estantería) que entra rodando en el remolque
      cargar(e, ya) {
        c.carga = e.item.id; c.cargaE = e; e.enCamion = true;
        const dentro = () => { if (e.g.parent) e.g.parent.remove(e.g); e.g.position.set(0, 0.55, -CAM_L / 2 + 1.2); e.g.rotation.set(0, 0, 0); g.add(e.g); c.panel([]); inventario(ultimoInv); };
        if (ya) { dentro(); return; }
        const a = e.g.position.clone(), b = new THREE.Vector3(AX1 + 1.6, 0.55, zd); tweens.push({ g: e.g, a, b, t: 0, dur: 2.4, fin: dentro });
      },
      salir() { if (c.estado !== 'atracado' || c.saliendo) return; c.saliendo = true; c.esperaT = 2.2; }
    };
    camiones[dest] = c; c.g.userData.vivo = true; c.panel([]);
    return c;
  }
  for (const d of Object.keys(ZONAS)) camion(d);
  // rutas: del muelle a la calle interior, a la puerta corredera y fuera por la avenida (y la vuelta)
  function rutaSalida(c) { const zd = c.z; return [[XPARK + 2.5, zd], [PASILLO_X - 1.0, zd + (zd < CALLE_Z ? 2.2 : -2.2)], [PASILLO_X, zd + (zd < CALLE_Z ? 5 : -5)], [PASILLO_X, CALLE_Z - 1.5], [PASILLO_X - 3, CALLE_Z], [PUERTA_R + 4, CALLE_Z], [PUERTA_R - 1.2, CALLE_Z + 3], [PUERTA_R - 1.2, AVENIDA_Z - 3], [PUERTA_R - 5, AVENIDA_Z], [PUERTA_R - 70, AVENIDA_Z]].map(([x, z]) => ({ x, z })); }
  function rutaLlegada(c) { const zd = c.z, s = zd < CALLE_Z ? 1 : -1; return [[PUERTA_R + 60, AVENIDA_Z + 1.5], [PUERTA_R + 6, AVENIDA_Z + 1.5], [PUERTA_R + 1.2, AVENIDA_Z - 3], [PUERTA_R + 1.2, CALLE_Z + 2.5], [PUERTA_R + 5, CALLE_Z - 0.6], [PASILLO_X - 3, CALLE_Z - 0.6], [PASILLO_X, CALLE_Z - 3], [PASILLO_X, zd - s * 3.4], [PASILLO_X - 0.6, zd - s * 5.2]].map(([x, z]) => ({ x, z }))
    .concat([{ x: XPARK + 4.2, z: zd - s * 0.6, rev: true }, { x: XPARK, z: zd, rev: true }]); }
  function moverCamion(c, dt) {
    const p = c.ruta[0]; if (!p) return true;
    const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz);
    const vmax = p.rev ? 1.6 : 6.5; c.v = Math.min(vmax, c.v + dt * 2.2);
    if (d < 0.15) { c.ruta.shift(); if (!c.ruta.length) { c.x = p.x; c.z = p.z; c.v = 0; return true; } return false; }
    const st = Math.min(d, c.v * dt); c.x += dx / d * st; c.z += dz / d * st;
    let th = Math.atan2(dx, dz); if (p.rev) th += Math.PI; const dd = ang(th - c.th); c.th += Math.sign(dd) * Math.min(Math.abs(dd), dt * (p.rev ? 0.9 : 1.6));
    return false;
  }
  function actualizarCamiones(dt) {
    for (const c of Object.values(camiones)) {
      if (c.estado === 'atracado') {
        c.puertas += ((c.saliendo ? 0 : 1) - c.puertas) * Math.min(1, dt * 2.5);
        if (c.saliendo) { c.esperaT -= dt; if (c.esperaT <= 0) { c.saliendo = false; c.estado = 'saliendo'; c.ruta = rutaSalida(c); c.v = 0; const sf = semaforos[c.dest]; if (sf) sf.hasta = tiempo + 8; c.panel([]); } }
      } else if (c.estado === 'saliendo') {
        if (moverCamion(c, dt)) { c.estado = 'fuera'; c.g.visible = false; c.fuera = 6 + Math.random() * 4;
          if (c.cargaE) { const e = c.cargaE; if (e.g.parent) e.g.parent.remove(e.g); paletes.delete(e.item.id); } c.carga = null; c.cargaE = null; }
      } else if (c.estado === 'fuera') { c.fuera -= dt; if (c.fuera <= 0) { c.estado = 'llegando'; c.ruta = rutaLlegada(c); const p0 = c.ruta.shift(); c.x = p0.x; c.z = p0.z; c.th = -Math.PI / 2; c.g.visible = true; c.v = 0; c.puertas = 0; } }
      else if (c.estado === 'llegando') { if (moverCamion(c, dt)) { c.estado = 'atracado'; c.th = Math.PI / 2; c.x = XPARK; c.z = ZONAS[c.dest].z; inventario(ultimoInv); } }
      c.g.position.set(c.x, 0, c.z); c.g.rotation.y = c.th;
      for (const { pg, s } of c.pts) pg.rotation.y = s * c.puertas * 1.75;
      const frena = c.estado !== 'atracado' && c.v < 1.2; for (const f of c.pilotos) f.material.emissiveIntensity = frena ? 3 : 0.6;
    }
    for (let i = tweens.length - 1; i >= 0; i--) { const w = tweens[i]; w.t += dt / w.dur; const k = Math.min(1, w.t), e = k * k * (3 - 2 * k); w.g.position.lerpVectors(w.a, w.b, e); if (k >= 1) { tweens.splice(i, 1); w.fin?.(); } }
  }
  const estadoCamiones = () => Object.values(camiones).map(c => ({ dest: c.dest, estado: c.estado, carga: c.carga, x: +c.x.toFixed(1), z: +c.z.toFixed(1) }));

  // ---------- Animación ----------
  let tiempo = 0;
  const ang = a => { while (a > Math.PI) a -= Math.PI * 2; while (a < -Math.PI) a += Math.PI * 2; return a; };
  function paso(v, dt) {
    if (!v.pasos.length) {
      if (v === T1) rondaVacios(v); else if (v === T2) ronda(v, [-12.0, -5.45]); else if (v === T3) ronda(v, [1.2, 7.0, 13.5]);
      else if (v === P1) rondaTranspaleta(v, ['tiktok', 'reels'], -15.0); else if (v === P2) rondaTranspaleta(v, ['shorts', 'largo'], 15.1);
      return 0;
    }
    const s = v.pasos[0]; let mov = 0;
    const giro = (th, k = 2.0) => { const d = ang(th - v.th); const st = Math.sign(d) * Math.min(Math.abs(d), k * dt); v.th += st; return Math.abs(d) < 0.01; };
    if (s.t === 'ir') {
      const dx = s.x - v.x, dz = s.z - v.z, dist = Math.hypot(dx, dz);
      if (dist < 0.03) { v.x = s.x; v.z = s.z; v.v = 0; v.pasos.shift(); return 0; }
      if (!s.giro) { if (giro(Math.atan2(dx, dz))) s.giro = true; else return 0; }
      const vmax = v.tipo === 'torito' ? 3.0 : 1.3; v.v = Math.min(vmax, v.v + dt * 1.6, Math.sqrt(2 * 1.6 * dist) + 0.05);
      const st = Math.min(dist, v.v * dt); v.th = Math.atan2(dx, dz); v.x += dx / dist * st; v.z += dz / dist * st; mov = st;
    } else if (s.t === 'mirar') { if (giro(s.th)) v.pasos.shift(); }
    else if (s.t === 'avanzar') { s.hecho = s.hecho || 0; const st = Math.min(Math.abs(s.d) - s.hecho, 0.9 * dt); v.x += Math.sin(v.th) * st * Math.sign(s.d); v.z += Math.cos(v.th) * st * Math.sign(s.d); s.hecho += st; mov = st; if (s.hecho >= Math.abs(s.d) - 1e-4) v.pasos.shift(); }
    else if (s.t === 'horq') { const d = s.y - v.y; const st = Math.sign(d) * Math.min(Math.abs(d), 0.75 * dt); v.setY(v.y + st); if (Math.abs(d) < 0.005) v.pasos.shift(); }
    else if (s.t === 'esperar') { s.r = (s.r ?? s.s) - dt; if (s.r <= 0) v.pasos.shift(); }
    else if (s.t === 'fn') { v.pasos.shift(); s.f(); }
    return mov;
  }
  function update(dt) {
    fachA.update(dt);
    tiempo += dt; actualizarCamiones(Math.min(dt, 0.5)); dt = Math.min(dt, 0.05);
    for (const v of vehiculos) {
      const m = paso(v, dt);
      v.g.position.set(v.x, 0, v.z); v.g.rotation.y = v.th;
      if (v.faro) v.faro.visible = Math.sin(tiempo * 9 + v.x) > 0;
      if (v.op) { v.fase += m * 4.2; const s = Math.sin(v.fase) * (m > 0 ? 0.55 : 0); if (v.op.legL) v.op.legL.rotation.x = s; if (v.op.legR) v.op.legR.rotation.x = -s; }
      if (v.conductor?.head) v.conductor.head.rotation.y = Math.sin(tiempo * 0.7 + v.x) * 0.3;
    }
    for (const { c, fase } of muellistas) { if (c.head) c.head.rotation.y = Math.sin(tiempo * 0.5 + fase) * 0.5; if (c.armR) c.armR.rotation.x = -0.7 + Math.sin(tiempo * 1.3 + fase) * 0.15; }
    for (const [d, s] of Object.entries(semaforos)) { const ok = tiempo < s.hasta; s.verde.material.emissiveIntensity = ok ? 2.6 : 0.15; s.rojo.material.emissiveIntensity = ok ? 0.15 : 2.2; }
    const llegada = llegadas > 0; if (llegada && !robotCarga) llegadas--;
    // robot: coge la caja al final de la cinta y la deja en el palet
    if (llegada && !robotCarga) { robotCarga = true; robotT = 0; }
    if (robotCarga) { robotT += dt / 2.4; const k = Math.min(1, robotT);
      const a0 = Math.atan2(CINTA_FIN - 0.4 - 90.2, CINTA_Z - 6.2), a1 = Math.atan2(SALIDA[0] - 90.2, SALIDA[1] - 6.2);
      const e = k < 0.5 ? k * 2 : (1 - k) * 2; rBase.rotation.y = a0 + (a1 - a0) * (k < 0.5 ? 0 : Math.min(1, (k - 0.5) * 3));
      hombro.rotation.x = 0.35 + 0.25 * Math.sin(k * Math.PI); codo.rotation.x = 0.55 - 0.3 * Math.sin(k * Math.PI * 2); muneca.rotation.x = -(hombro.rotation.x + codo.rotation.x) + 0.0;
      cajaRobot.visible = k > 0.12 && k < 0.82;
      if (k >= 0.82 && !robotCarga.puesto) { robotCarga = { puesto: true }; if (enMontaje.visible) { if (montadas < capas.length) capas[montadas++].visible = true; else { montadas = 0; capas.forEach(c => c.visible = false); } } }
      if (robotT >= 1) { robotCarga = false; }
    } else { rBase.rotation.y += (Math.atan2(CINTA_FIN - 0.4 - 90.2, CINTA_Z - 6.2) - rBase.rotation.y) * Math.min(1, dt * 2); hombro.rotation.x = 0.35; codo.rotation.x = 0.55; muneca.rotation.x = -0.9; }
  }

  // ---------- Clic en un palet ----------
  const ray = new THREE.Raycaster();
  function pick(ndc, camera) {
    ray.setFromCamera(ndc, camera);
    const objs = []; for (const e of paletes.values()) objs.push(e.g);
    const h = ray.intersectObjects(objs, true)[0]; return h?.object?.userData?.pieza || null;
  }

  const vistas = {
    almacen: { pos: new THREE.Vector3(97, 15, 27), target: new THREE.Vector3(99, 1.2, -2) },
    muelles: { pos: new THREE.Vector3(111.5, 3.4, -9.5), target: new THREE.Vector3(119.5, 1.3, 1.5) },
    cintas: { pos: new THREE.Vector3(83.2, 3.6, 0.4), target: new THREE.Vector3(91.5, 0.9, 5.4) },
  };
  const estadoDebug = () => ({ v: vehiculos.map(v => ({ t: v.tipo, x: +v.x.toFixed(1), z: +v.z.toFixed(1), y: +v.y.toFixed(2), pasos: v.pasos.length, carga: !!v.carga, trabajo: !!v.trabajo })), camino: [...paletes.values()].filter(e => e.enCamino).map(e => e.item.id), sitios: [...paletes.values()].map(e => e.item.id + ':' + JSON.stringify(e.sitio)) });
  const entregar = () => { llegadas = Math.min(3, llegadas + 1); };
  return { update, inventario, pick, vistas, huecoLibre, huecosDe, estadoDebug, entregar, estadoCamiones, camiones, vehiculos: () => ({ T1, T2, T3, P1, P2 }), operarios: () => muellistas };
}

// ---------- Texturas y geometrías ----------
function geoPalet() {
  const gs = [];
  const b = (w, h, d, x, y, z) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); gs.push(g); };
  for (const x of [-0.5, 0, 0.5]) { b(0.1, 0.022, 1.0, x, 0.011, 0); for (const z of [-0.43, 0, 0.43]) b(0.1, 0.078, 0.14, x, 0.061, z); }
  for (const z of [-0.43, 0, 0.43]) b(1.1, 0.022, 0.14, 0, 0.111, z);
  for (const z of [-0.44, -0.29, -0.145, 0, 0.145, 0.29, 0.44]) b(1.1, 0.022, 0.1, 0, 0.134, z);
  return mergeGeometries(gs);
}
function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
function cartonTex() { return cv(256, 256, (g, W, H) => { g.fillStyle = '#c8975a'; g.fillRect(0, 0, W, H); for (let i = 0; i < 2500; i++) { g.fillStyle = `rgba(90,60,30,${Math.random() * 0.12})`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
  g.strokeStyle = 'rgba(70,45,20,.55)'; g.lineWidth = 3; for (const k of [0, 0.5, 1]) { g.beginPath(); g.moveTo(k * W, 0); g.lineTo(k * W, H); g.moveTo(0, k * H); g.lineTo(W, k * H); g.stroke(); }
  g.fillStyle = 'rgba(210,180,120,.7)'; g.fillRect(0, H * 0.22, W, 10); g.fillRect(0, H * 0.72, W, 10); }); }
function rejillaTex() { const t = cv(64, 64, (g, W, H) => { g.clearRect(0, 0, W, H); g.strokeStyle = '#a7adb7'; g.lineWidth = 5; for (let i = 0; i <= W; i += 16) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, H); g.moveTo(0, i); g.lineTo(W, i); g.stroke(); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 4); return t; }
function panelTex() { const t = cv(256, 256, (g, W, H) => { g.fillStyle = '#5b616d'; g.fillRect(0, 0, W, H); for (let x = 0; x < W; x += 32) { const gr = g.createLinearGradient(x, 0, x + 32, 0); gr.addColorStop(0, '#6c7380'); gr.addColorStop(0.5, '#4f5560'); gr.addColorStop(1, '#666d79'); g.fillStyle = gr; g.fillRect(x, 0, 32, H); } g.fillStyle = 'rgba(0,0,0,.25)'; g.fillRect(0, H - 6, W, 6); });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(10, 1); return t; }
function portonTex() { const t = cv(128, 128, (g, W, H) => { for (let y = 0; y < H; y += 16) { const gr = g.createLinearGradient(0, y, 0, y + 16); gr.addColorStop(0, '#9aa1ad'); gr.addColorStop(1, '#5f6672'); g.fillStyle = gr; g.fillRect(0, y, W, 16); } });
  t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 3); return t; }
function exteriorTex(color, nombre) { return cv(256, 280, (g, W, H) => { const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0b1020'); gr.addColorStop(0.55, color); gr.addColorStop(1, '#ffffff'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.fillStyle = 'rgba(255,255,255,.9)'; g.font = '900 34px "Chakra Petch", Arial, sans-serif'; g.textAlign = 'center'; g.fillText('→ ' + nombre, W / 2, H * 0.4); }); }
function sueloTex() {
  const k = 48, W = 40 * k, H = 32 * k;
  const X = x => (x - AX0) * k, Zp = z => (z - Z0) * k;
  return cv(W, H, (g) => {
    g.fillStyle = '#3a3d44'; g.fillRect(0, 0, W, H);
    for (let i = 0; i < 26000; i++) { const v = 50 + Math.random() * 30; g.fillStyle = `rgba(${v},${v},${v + 4},.28)`; g.fillRect(Math.random() * W, Math.random() * H, 2, 2); }
    g.strokeStyle = 'rgba(0,0,0,.35)'; g.lineWidth = 2; for (let x = 0; x <= W; x += 6 * k) { g.beginPath(); g.moveTo(x, 0); g.lineTo(x, H); g.stroke(); } for (let y = 0; y <= H; y += 6 * k) { g.beginPath(); g.moveTo(0, y); g.lineTo(W, y); g.stroke(); }
    // bordes de pasillo (amarillo) frente a cada cara de estantería
    g.fillStyle = '#f2c200';
    for (const c of CARAS) { const zf = c.z + c.dir * 0.62; g.fillRect(X(RX0 - 0.2), Zp(zf) - 0.05 * k, (NB * BW + 0.4) * k, 0.1 * k); }
    // pasillo transversal y zona de muelles
    g.fillRect(X(CRUCE - 1.6), Zp(Z0 + 0.6), 0.1 * k, (Z1 - Z0 - 1.2) * k); g.fillRect(X(CRUCE + 1.6), Zp(Z0 + 0.6), 0.1 * k, (Z1 - Z0 - 1.2) * k);
    // franjas de peligro frente a cada muelle
    for (const z of Object.values(ZONAS)) { const x0 = X(AX1 - 3.2), y0 = Zp(z.z - 1.6), w = 0.5 * k, h = 3.2 * k; g.save(); g.beginPath(); g.rect(x0, y0, w, h); g.clip(); for (let i = -20; i < 40; i++) { g.fillStyle = i % 2 ? '#f2c200' : '#111'; g.beginPath(); g.moveTo(x0, y0 + i * 12); g.lineTo(x0 + w, y0 + i * 12 - w); g.lineTo(x0 + w, y0 + i * 12 - w + 12); g.lineTo(x0, y0 + i * 12 + 12); g.fill(); } g.restore();
      g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `900 ${0.55 * k}px "Chakra Petch", Arial`; g.save(); g.translate(X(AX1 - 4.2), Zp(z.z)); g.rotate(Math.PI / 2); g.textAlign = 'center'; g.fillText(z.nombre, 0, 0); g.restore(); }
    // paso de peatones verde junto a la fachada
    g.fillStyle = 'rgba(40,200,110,.55)'; g.fillRect(X(AX0 + 0.5), Zp(Z1 - 1.3), (CRUCE - 2 - AX0 - 0.5) * k, 0.9 * k);
    g.fillStyle = 'rgba(255,255,255,.75)'; g.font = `800 ${0.42 * k}px Figtree, Arial`; g.textAlign = 'left'; for (let x = AX0 + 2; x < CRUCE - 4; x += 8) g.fillText('PEATONES', X(x), Zp(Z1 - 0.7));
    // rótulos de pasillo pintados
    g.font = `900 ${0.7 * k}px "Chakra Petch", Arial`; g.textAlign = 'center';
    for (const [d, z] of Object.entries(ZONAS)) { const zz = CARAS.find(c => c.id === z.caras[0]).carril; g.fillStyle = z.color; g.globalAlpha = 0.7; g.fillText(`P${z.pasillo} · ${d === 'shorts' ? 'SHORTS / LARGO' : z.nombre}`, X(RX0 + 4), Zp(zz) + 0.25 * k); g.globalAlpha = 1; }
    // flechas de sentido en el pasillo transversal
    g.fillStyle = 'rgba(255,255,255,.6)'; for (let z = Z0 + 3; z < Z1 - 2; z += 5) { g.beginPath(); g.moveTo(X(CRUCE), Zp(z) - 0.5 * k); g.lineTo(X(CRUCE) + 0.4 * k, Zp(z)); g.lineTo(X(CRUCE) - 0.4 * k, Zp(z)); g.fill(); }
  });
}
function cartel(t1, t2, color, w, h) {
  const tex = cv(512, 192, (g, W, H) => {
    g.fillStyle = '#12141a'; g.fillRect(0, 0, W, H); g.fillStyle = color; g.fillRect(0, 0, W, 14); g.fillRect(0, H - 8, W, 8);
    g.textAlign = 'center'; g.fillStyle = '#ffffff'; g.font = '900 62px "Chakra Petch", "Arial Black", sans-serif'; g.fillText(t1, W / 2, 86);
    g.fillStyle = color; g.font = '800 44px "Chakra Petch", Arial, sans-serif'; g.fillText(t2, W / 2, 152);
  });
  const g = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
  const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); g.add(a);
  const b = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); b.rotation.y = Math.PI; b.position.z = -0.01; g.add(b);
  return g;
}
const DIAS = ['DOM', 'LUN', 'MAR', 'MIÉ', 'JUE', 'VIE', 'SÁB'];
function etiqueta(g, W, H, it, z) {
  g.fillStyle = '#fbfaf6'; g.fillRect(0, 0, W, H);
  g.fillStyle = z.color; g.fillRect(0, 0, W, 70);
  g.fillStyle = '#0d0f14'; g.font = '900 44px "Chakra Petch", "Arial Black", sans-serif'; g.textAlign = 'left'; g.fillText(z.nombre, 18, 50);
  g.textAlign = 'right'; g.font = '800 26px "Chakra Petch", Arial'; const est = (it.estado || '').toUpperCase(); g.fillText(est, W - 16, 46);
  g.textAlign = 'left'; g.fillStyle = '#111'; g.font = '800 34px Figtree, Arial, sans-serif';
  const pal = String(it.titulo || '').split(/\s+/); let lin = '', y = 116, n = 0;
  for (const p of pal) { const t = lin ? lin + ' ' + p : p; if (g.measureText(t).width > W - 36 && lin) { g.fillText(lin, 18, y); y += 40; lin = p; if (++n >= 3) { lin = ''; break; } } else lin = t; }
  if (lin && n < 3) g.fillText(lin, 18, y);
  g.fillStyle = '#333'; g.font = '700 28px Figtree, Arial';
  let f = '';
  if (it.fecha) { const d = new Date(it.fecha + 'T12:00'); f = `${DIAS[d.getDay()]} ${d.getDate()}/${d.getMonth() + 1}${it.hora ? ' · ' + it.hora : ''}`; }
  g.fillText(f || 'Sin fecha', 18, H - 54);
  g.font = '700 22px Figtree, Arial'; g.fillStyle = '#666'; g.fillText(it.hueco ? huecoTexto(it.hueco).replace('Estantería', 'Est.') : '', 18, H - 20);
  // código de barras decorativo
  g.fillStyle = '#111'; let x = W - 170; for (let i = 0; i < 40; i++) { const w = 1 + ((i * 7 + (it.id || '').length * 3) % 4); g.fillRect(x, H - 92, w, 72); x += w + 2; if (x > W - 14) break; }
}
