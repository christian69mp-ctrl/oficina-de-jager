// Línea de producción de la planta: la investigación y el guion se hacen en la oficina; aquí llega la orden de
// producción y cada vídeo es una caja que sale del generador de su bahía, baja por su ramal,
// recorre el colector y pasa, máquina a máquina, por todas las fases hasta la paletizadora del almacén.
// Las cajas de la cinta son la animación de la fábrica; las pantallas de cada máquina muestran datos reales
// de tus piezas (cuántas hay en cada fase, la última nota del control de calidad, la última medida de sonido…).
import * as THREE from 'three';

export const CZ = 4.2, CY = 0.82;                    // línea principal: z y altura de los rodillos
const CZ_COL = 1.0;                                  // colector (de vuelta hacia la entrada)
const X_GIRO = 35.2, X_COL0 = 74.6, X_FIN = 88;      // giro en U junto a la entrada, inicio del colector, fin en la paletizadora
const VEL = 1.15, HUECO = 0.78;                      // m/s y separación mínima entre cajas

// Las fases, en orden. tipo = qué máquina es; dwell = segundos que la caja se queda dentro
export const FASES = [
  { id: 'recepcion', n: 1, nombre: 'RECEPCIÓN',   sub: 'Guion aprobado en la oficina',  x: 39.0, color: '#5ce8ff', dwell: 1.1 },
  { id: 'voz',       n: 2, nombre: 'VOZ',         sub: 'Locución y ajuste de tiempos',  x: 44.2, color: '#b38cff', dwell: 1.5 },
  { id: 'render',    n: 3, nombre: 'RENDER 3D',   sub: 'Horno de escenas 3D',           x: 49.6, color: '#34d399', dwell: 2.0, ancho: 2.6 },
  { id: 'montaje',   n: 4, nombre: 'MONTAJE',     sub: 'Cortes cada 2–4 s · zooms',      x: 55.2, color: '#ff3b3b', dwell: 1.3 },
  { id: 'sonido',    n: 5, nombre: 'SONIDO',      sub: 'Mezcla −14 LUFS',                x: 60.0, color: '#6c9bff', dwell: 1.2 },
  { id: 'acabado',   n: 6, nombre: 'ACABADO',     sub: 'Subtítulos · color · grano',    x: 64.8, color: '#f7b955', dwell: 1.2 },
  { id: 'calidad',   n: 7, nombre: 'CALIDAD',     sub: 'Control técnico y viral',       x: 70.2, color: '#34d399', dwell: 2.1, ancho: 2.4 },
  { id: 'paquete',   n: 8, nombre: 'EMPAQUETADO', sub: 'Título · texto · miniaturas',   x: 84.0, color: '#25f4ee', dwell: 1.3 },
];
const IQ = FASES.findIndex(f => f.id === 'calidad');
const RZ0 = -4.4;   // los ramales nacen en la boca de cada generador
const RAMALES = [{ x: 39.5, color: '#ff4fa3' }, { x: 50.5, color: '#25f4ee' }, { x: 61.5, color: '#ff3b3b' }, { x: 73, color: '#f7b955' }];

// Recorrido común: colector (−x) → giro (+z) → línea principal (+x). u = metros recorridos.
const L_COL = X_COL0 - X_GIRO, L_GIRO = CZ - CZ_COL, U_LINEA = L_COL + L_GIRO, U_FIN = U_LINEA + (X_FIN - X_GIRO);
function enRecorrido(u, out) {
  if (u < L_COL) return out.set(X_COL0 - u, 0, CZ_COL);
  if (u < U_LINEA) return out.set(X_GIRO, 0, CZ_COL + (u - L_COL));
  return out.set(X_GIRO + (u - U_LINEA), 0, CZ);
}
const uDeX = x => U_LINEA + (x - X_GIRO);

export function crearLinea({ G, K, makeCharacter, onEntrega }) {
  const { std, glowM, box, cyl, lienzo } = K;
  const L = new THREE.Group(); L.name = 'linea'; G.add(L);
  const M4 = (x, y, z, sx = 1, sy = 1, sz = 1, rx = 0, ry = 0, rz = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));

  // ---------- Cintas de rodillos ----------
  const tramos = [
    { x0: X_COL0 + 0.5, z0: CZ_COL, x1: X_GIRO - 0.5, z1: CZ_COL },     // colector
    { x0: X_GIRO, z0: CZ_COL + 0.56, x1: X_GIRO, z1: CZ - 0.56 },        // giro
    { x0: X_GIRO - 0.5, z0: CZ, x1: X_FIN, z1: CZ },                     // línea principal
    ...RAMALES.map(r => ({ x0: r.x, z0: RZ0, x1: r.x, z1: CZ_COL - 0.56 })),
  ];
  const rod = [], bast = [], pat = [];
  for (const t of tramos) {
    const lx = t.x1 - t.x0, lz = t.z1 - t.z0, Lt = Math.hypot(lx, lz), ux = lx / Lt, uz = lz / Lt, nx = -uz, nz = ux, ry = Math.atan2(lx, lz);
    for (let s = 0.12; s < Lt; s += 0.24) rod.push(M4(t.x0 + ux * s, CY - 0.03, t.z0 + uz * s, 1, 1, 1, 0, ry, Math.PI / 2));
    for (const k of [-1, 1]) bast.push(M4(t.x0 + ux * Lt / 2 + nx * k * 0.56, CY + 0.02, t.z0 + uz * Lt / 2 + nz * k * 0.56, 1, 1, Lt, 0, ry, 0));
    for (let s = 0.4; s < Lt; s += 2.2) for (const k of [-1, 1]) pat.push(M4(t.x0 + ux * s + nx * k * 0.5, (CY - 0.1) / 2, t.z0 + uz * s + nz * k * 0.5, 1, CY - 0.1, 1));
  }
  const inst = (geo, mat, ms, sombra = true) => { const m = new THREE.InstancedMesh(geo, mat, ms.length); ms.forEach((x, i) => m.setMatrixAt(i, x)); m.castShadow = sombra; m.receiveShadow = true; L.add(m); return m; };
  inst(new THREE.CylinderGeometry(0.045, 0.045, 1.0, 10), std(0xc9ced6, { metalness: 0.9, roughness: 0.25 }), rod);
  inst(new THREE.BoxGeometry(0.06, 0.16, 1), std(0x2b5fb3, { metalness: 0.6, roughness: 0.35 }), bast);
  inst(new THREE.BoxGeometry(0.07, 1, 0.07), std(0x3a3f4a, { metalness: 0.7, roughness: 0.4 }), pat, false);
  // líneas amarillas de seguridad en el suelo a los dos lados de la línea principal y del colector
  const amar = std(0xf2c200, { emissive: 0x3a2e00 });
  for (const k of [-1, 1]) { box(X_FIN - X_GIRO + 0.4, 0.01, 0.08, amar, (X_FIN + X_GIRO) / 2, 0.012, CZ + k * 0.85, L, false); box(L_COL + 0.8, 0.01, 0.08, amar, (X_COL0 + X_GIRO) / 2, 0.012, CZ_COL + k * 0.85, L, false); }
  // flechas de sentido de la marcha pintadas en el suelo
  const flechaGeo = new THREE.ConeGeometry(0.18, 0.4, 3); flechaGeo.rotateX(Math.PI / 2);
  const flechas = [];
  for (let x = 40; x < 80; x += 6) { flechas.push(M4(x, 0.02, CZ + 1.15, 1, 0.05, 1, 0, Math.PI / 2, 0)); flechas.push(M4(x + 3, 0.02, CZ_COL - 1.15, 1, 0.05, 1, 0, -Math.PI / 2, 0)); }
  inst(flechaGeo, glowM(0xf2c200, 0.6), flechas, false);

  // ---------- Máquinas ----------
  const blancoM = std(0xdfe3ea, { metalness: 0.45, roughness: 0.32 }), oscuroM = std(0x22252d, { metalness: 0.6, roughness: 0.35 });
  const vidrioM = new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: 0.16, roughness: 0.05, metalness: 0.2, depthWrite: false });
  const estaciones = [];
  const datos = { linea: {} }; let t = 0, forzar = null;   // forzar: resultado real del último control para la próxima caja   // textos reales que pinta cada pantalla
  function placa(texto, color, w, h, num) {
    const Lz = lienzo(512, 128, (g, W, H) => {
      g.fillStyle = '#12151c'; g.fillRect(0, 0, W, H); g.fillStyle = color; g.fillRect(0, H - 10, W, 10);
      g.beginPath(); g.arc(64, H / 2 - 4, 40, 0, Math.PI * 2); g.fill();
      g.fillStyle = '#0b0d12'; g.font = '900 44px "Chakra Petch", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(String(num), 64, H / 2 - 2);
      g.fillStyle = '#f3f5fb'; g.textAlign = 'left'; let f = 60; g.font = `900 ${f}px "Chakra Petch", "Arial Black", sans-serif`;
      while (g.measureText(texto).width > W - 140 && f > 30) { f -= 4; g.font = `900 ${f}px "Chakra Petch", "Arial Black", sans-serif`; }
      g.fillText(texto, 122, H / 2 - 2);
    });
    const gr = new THREE.Group(); const mat = new THREE.MeshBasicMaterial({ map: Lz.t, toneMapped: false });
    const a = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat); gr.add(a); const b = a.clone(); b.rotation.y = Math.PI; gr.add(b); return gr;
  }
  function pantallaMaq(w, h, st) {
    const Lz = lienzo(512, 300, (g, W, H) => dibujarPantalla(g, W, H, st, datos));
    const gr = new THREE.Group(); box(w + 0.06, h + 0.06, 0.05, oscuroM, 0, 0, -0.03, gr);
    const s = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: Lz.t, toneMapped: false })); s.position.z = 0.002; gr.add(s);
    gr.userData.L = Lz; return gr;
  }
  function suelo(w, d, color) {
    const c = document.createElement('canvas'); c.width = 256; c.height = 128; const g = c.getContext('2d');
    g.fillStyle = 'rgba(0,0,0,0)'; g.clearRect(0, 0, 256, 128); g.strokeStyle = color; g.lineWidth = 10; g.strokeRect(5, 5, 246, 118);
    g.globalAlpha = 0.12; g.fillStyle = color; g.fillRect(10, 10, 236, 108);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, d), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false })); m.rotation.x = -Math.PI / 2; m.position.y = 0.014; return m;
  }

  for (const f of FASES) {
    const w = f.ancho || 1.7, col = new THREE.Color(f.color).getHex();
    const g = new THREE.Group(); g.position.set(f.x, 0, CZ); L.add(g);
    const st = { f, g, u: uDeX(f.x), activo: 0, ocupada: null, anim: {}, parpadeo: 0 };
    g.add(suelo(w + 1.2, 3.2, f.color));
    // armario trasero (lado −z) y pórtico delantero con policarbonato para ver pasar las cajas
    box(w, 1.85, 0.4, blancoM, 0, 0.925, -0.86, g);
    box(w - 0.2, 0.9, 0.02, oscuroM, 0, 1.15, -0.65, g, false);
    for (const sx of [-1, 1]) box(0.12, 1.85, 0.12, blancoM, sx * (w / 2 - 0.06), 0.925, 0.86, g);
    const vid = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.14, 0.95), vidrioM); vid.position.set(0, 1.3, 0.87); g.add(vid);
    box(w + 0.1, 0.6, 2.1, blancoM, 0, 2.15, 0, g);
    box(w + 0.12, 0.09, 2.12, std(col, { metalness: 0.3, roughness: 0.4 }), 0, 1.86, 0, g);
    st.luz = box(w - 0.24, 0.03, 1.05, glowM(col, 0.25), 0, 1.84, 0, g, false);
    // placa con número y nombre de la fase, por delante y por detrás
    const pl = placa(f.nombre, f.color, Math.min(2.2, w + 0.3), 0.55, f.n); pl.position.set(0, 2.15, 0); pl.children[0].position.z = 1.06; pl.children[1].position.z = -1.06; g.add(pl);
    // columna de señalización (verde / ámbar / rojo)
    const col0 = new THREE.Group(); col0.position.set(w / 2 - 0.12, 2.45, -0.8); g.add(col0);
    cyl(0.02, 0.02, 0.3, oscuroM, 0, 0.15, 0, col0, 6);
    st.lamp = ['#34d399', '#ffb020', '#ff3b3b'].map((c, i) => { const m = cyl(0.07, 0.07, 0.12, glowM(new THREE.Color(c).getHex(), 0.2), 0, 0.36 + i * 0.13, 0, col0, 12); return m; });
    // panel de mando con pulsadores en el poste delantero
    const pan = new THREE.Group(); pan.position.set(-w / 2 - 0.05, 1.15, 0.98); g.add(pan);
    box(0.3, 0.4, 0.14, std(0xf2c200, { metalness: 0.3 }), 0, 0, 0, pan);
    cyl(0.045, 0.045, 0.04, glowM(0x34d399, 1.2), -0.07, 0.08, 0.08, pan, 10).rotation.x = Math.PI / 2;
    cyl(0.045, 0.045, 0.04, glowM(0xff3b3b, 1.2), 0.07, 0.08, 0.08, pan, 10).rotation.x = Math.PI / 2;
    cyl(0.06, 0.06, 0.05, std(0xcc1111), 0, -0.09, 0.08, pan, 12).rotation.x = Math.PI / 2;
    // pantalla de la máquina con datos reales
    const P = pantallaMaq(0.95, 0.56, st); P.position.set(w / 2 + 0.55, 1.45, 1.05); P.rotation.y = -0.35; g.add(P);
    box(0.06, 1.15, 0.06, oscuroM, w / 2 + 0.55, 0.6, 1.0, g); st.pant = P.userData.L;
    maquinaEspecial(f, g, st, w, col);
    // las piezas animadas de cada máquina no se fusionan nunca
    for (const v of Object.values(st.anim)) for (const o of [v].flat()) if (o?.isObject3D) o.traverse(x => { x.userData.vivo = true; });
    for (const l of st.lamp) l.userData.vivo = true; st.luz.userData.vivo = true;
    estaciones.push(st);
  }

  function maquinaEspecial(f, g, st, w, col) {
    const A = st.anim;
    if (f.id === 'recepcion') {
      // tubo neumático desde el techo: por aquí bajan las órdenes de producción de la oficina
      const vidT = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.25, roughness: 0.05, depthWrite: false });
      const tubo = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 3.6, 14, 1, true), vidT); tubo.position.set(-0.45, 4.25, -0.3); g.add(tubo);
      A.capsula = new THREE.Mesh(new THREE.CapsuleGeometry(0.08, 0.2, 4, 10), glowM(col, 2.2)); A.capsula.position.set(-0.45, 4, -0.3); g.add(A.capsula);
      const lente = new THREE.Group(); lente.position.set(0.25, 1.78, 0); g.add(lente);
      cyl(0.15, 0.18, 0.28, oscuroM, 0, -0.1, 0, lente, 20); A.aro = cyl(0.12, 0.12, 0.02, glowM(col, 1), 0, -0.25, 0, lente, 20);
      A.haz = new THREE.Mesh(new THREE.ConeGeometry(0.4, 0.75, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide })); A.haz.position.set(0.25, 1.22, 0); g.add(A.haz);
    } else if (f.id === 'radar') {
      const m = new THREE.Group(); m.position.set(0, 2.45, 0); g.add(m); cyl(0.05, 0.08, 0.5, oscuroM, 0, 0.25, 0, m, 10);
      const plato = new THREE.Group(); plato.position.y = 0.55; m.add(plato);
      const dish = new THREE.Mesh(new THREE.SphereGeometry(0.5, 20, 8, 0, Math.PI * 2, 0, 0.75), std(0xe9edf3, { metalness: 0.5, roughness: 0.3, side: THREE.DoubleSide }));
      dish.rotation.x = -Math.PI / 2 - 0.5; dish.castShadow = true; plato.add(dish); cyl(0.015, 0.015, 0.45, oscuroM, 0, 0.12, 0.2, plato, 6).rotation.x = -0.9;
      const punta = new THREE.Mesh(new THREE.SphereGeometry(0.05, 10, 8), glowM(col, 2)); punta.position.set(0, 0.28, 0.38); plato.add(punta);
      A.giro = plato;
    } else if (f.id === 'guion') {
      const papel = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.9), std(0xfafafa, { side: THREE.DoubleSide, emissive: 0x222222 }));
      papel.position.set(0, 1.55, 1.02); papel.rotation.x = 0.25; g.add(papel); A.papel = papel;
      const cab = box(0.22, 0.12, 0.5, std(col), 0, 1.7, 0, g); A.cabezal = cab;
    } else if (f.id === 'gancho') {
      const lente = new THREE.Group(); lente.position.set(0, 1.78, 0); g.add(lente);
      cyl(0.17, 0.2, 0.3, oscuroM, 0, -0.1, 0, lente, 20); const aro = cyl(0.13, 0.13, 0.02, glowM(col, 1), 0, -0.26, 0, lente, 20); A.aro = aro;
      A.haz = new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.75, 24, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.0, depthWrite: false, side: THREE.DoubleSide }));
      A.haz.position.set(0, 1.22, 0); g.add(A.haz);
    } else if (f.id === 'voz') {
      for (let i = 0; i < 6; i++) box(0.24, 0.24, 0.06, std(0x2a2440, { roughness: 1 }), -w / 2 + 0.25 + (i % 3) * 0.3 + 0.2, 1.05 + Math.floor(i / 3) * 0.3, -0.64, g);
      const brazo = new THREE.Group(); brazo.position.set(0.45, 1.85, -0.6); g.add(brazo);
      box(0.04, 0.04, 0.75, oscuroM, 0, -0.08, 0.35, brazo); const mic = new THREE.Mesh(new THREE.CapsuleGeometry(0.06, 0.12, 6, 12), std(0x3b3f49, { metalness: 0.8, roughness: 0.3 }));
      mic.position.set(0, -0.22, 0.72); brazo.add(mic); const pop = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.012, 6, 20), oscuroM); pop.position.set(0, -0.22, 0.86); brazo.add(pop);
      A.mic = mic; A.onda = true;
    } else if (f.id === 'render') {
      const tira = new THREE.MeshStandardMaterial({ color: 0x9fd8c0, transparent: true, opacity: 0.45, roughness: 0.2, depthWrite: false });
      for (const sx of [-1, 1]) for (let k = -4; k <= 4; k++) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.01, 0.95, 0.11), tira); t.position.set(sx * (w / 2 - 0.05), 1.32, k * 0.12); g.add(t); }
      A.ventis = [];
      for (const sx of [-0.6, 0.6]) { cyl(0.26, 0.26, 0.08, oscuroM, sx, 2.5, 0, g, 20); const v = new THREE.Group(); v.position.set(sx, 2.56, 0); g.add(v);
        for (let k = 0; k < 4; k++) { const b = box(0.42, 0.015, 0.08, std(0x9aa3b2, { metalness: 0.8 }), 0, 0, 0, v, false); b.rotation.y = k * Math.PI / 4; } A.ventis.push(v); }
      A.interior = new THREE.PointLight(col, 0, 3.2, 2); A.interior.position.set(0, 1.4, 0); g.add(A.interior);
    } else if (f.id === 'montaje') {
      const cab = new THREE.Group(); cab.position.set(0, 1.62, 0); g.add(cab);
      box(0.5, 0.18, 0.7, std(col), 0, 0, 0, cab); box(0.02, 0.2, 0.62, std(0xdfe6ee, { metalness: 1, roughness: 0.15 }), 0, -0.18, 0, cab);
      for (const sz of [-0.4, 0.4]) cyl(0.03, 0.03, 0.4, std(0xc9ced6, { metalness: 0.9 }), 0, 0.2, sz, cab, 8);
      A.cuchilla = cab; A.chispas = new THREE.PointLight(0xffc070, 0, 2.5, 2); A.chispas.position.set(0, 1.2, 0.3); g.add(A.chispas);
    } else if (f.id === 'sonido') {
      A.conos = [];
      for (const sx of [-0.45, 0.45]) { const b = box(0.42, 0.62, 0.3, oscuroM, sx, 1.25, -0.62, g); const c = cyl(0.15, 0.15, 0.04, std(0x111318, { roughness: 0.9 }), sx, 1.32, -0.45, g, 20); c.rotation.x = Math.PI / 2; A.conos.push(c); cyl(0.05, 0.05, 0.03, std(0x1c1f27), sx, 1.06, -0.46, g, 12).rotation.x = Math.PI / 2; }
      A.onda = true;
    } else if (f.id === 'acabado') {
      A.niebla = [];
      for (const sx of [-0.45, 0, 0.45]) { cyl(0.04, 0.06, 0.16, std(0xc9ced6, { metalness: 0.9 }), sx, 1.72, 0, g, 10);
        const n = new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.55, 16, 1, true), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide })); n.position.set(sx, 1.38, 0); g.add(n); A.niebla.push(n); }
    } else if (f.id === 'calidad') {
      // arco escáner con láser rojo, empujador neumático y rampa de retrabajo
      A.laser = new THREE.Mesh(new THREE.BoxGeometry(w - 0.3, 0.012, 1.25), new THREE.MeshBasicMaterial({ color: 0xff2d2d, toneMapped: false })); g.add(A.laser);
      A.lamina = new THREE.Mesh(new THREE.PlaneGeometry(w - 0.3, 1.25), new THREE.MeshBasicMaterial({ color: 0xff2d2d, transparent: true, opacity: 0.08, depthWrite: false, side: THREE.DoubleSide })); A.lamina.rotation.x = -Math.PI / 2; g.add(A.lamina);
      const emp = new THREE.Group(); emp.position.set(0, CY + 0.2, -0.6); g.add(emp);
      cyl(0.06, 0.06, 0.4, std(0xc9ced6, { metalness: 0.9 }), 0, 0, -0.1, emp, 10).rotation.x = Math.PI / 2;
      const placaE = box(0.5, 0.3, 0.04, std(0xff3b3b), 0, 0, 0.12, emp); A.empujador = emp;
      const rampa = new THREE.Group(); rampa.position.set(0, 0, 0.75); g.add(rampa);
      const r = box(0.7, 0.04, 1.4, std(0xc8262a, { metalness: 0.4 }), 0, 0.5, 0.6, rampa); r.rotation.x = 0.33;
      for (const sx of [-0.36, 0.36]) { const b = box(0.04, 0.16, 1.4, std(0xc8262a), sx, 0.58, 0.6, rampa); b.rotation.x = 0.33; }
      const cubo = new THREE.Group(); cubo.position.set(0, 0, 2.15); g.add(cubo);
      const rojoM = std(0xb3191f, { metalness: 0.3 }); box(1.0, 0.05, 0.8, rojoM, 0, 0.03, 0, cubo); for (const [sx, sz, ww, dd] of [[-0.5, 0, 0.05, 0.8], [0.5, 0, 0.05, 0.8], [0, -0.4, 1.0, 0.05], [0, 0.4, 1.0, 0.05]]) box(ww, 0.6, dd, rojoM, sx, 0.3, sz, cubo);
      const et = placa('RETRABAJO', '#ff3b3b', 0.95, 0.24, '↺'); et.position.set(0, 0.42, 0.43); et.children[1].visible = false; cubo.add(et);
      A.cubo = cubo; A.rechazos = 0;
      // pantalla grande del control encima del pórtico
      const Pg = pantallaMaq(1.9, 1.07, { f: { ...f, id: 'calidad-grande' } }); Pg.position.set(0, 3.15, 0.2); g.add(Pg); A.grande = Pg.userData.L;
      box(0.08, 0.6, 0.08, oscuroM, -0.7, 2.7, 0.15, g); box(0.08, 0.6, 0.08, oscuroM, 0.7, 2.7, 0.15, g);
    } else if (f.id === 'paquete') {
      A.anillo = new THREE.Group(); A.anillo.position.set(0, CY + 0.2, 0); g.add(A.anillo);
      const tor = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.05, 8, 40), std(col, { metalness: 0.5 })); tor.rotation.y = Math.PI / 2; A.anillo.add(tor);
      const bob = cyl(0.07, 0.07, 0.36, std(0xeaf6ff, { roughness: 0.2 }), 0, 0.62, 0, A.anillo, 12); bob.rotation.z = 0;
      A.film = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.5, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xdff4ff, transparent: true, opacity: 0, roughness: 0.05, depthWrite: false, side: THREE.DoubleSide }));
      A.film.rotation.z = Math.PI / 2; A.film.position.set(0, CY + 0.2, 0); g.add(A.film);
    }
  }

  // ---------- Operarios de la línea (además de Teo, que está en el control de calidad) ----------
  const gente = [];
  const looks = [
    { skin: '#d9a57f', hair: 'short', hairC: '#2a1a10', top: 'shirt', topC: '#ff7a00', pants: '#1f2430', shoes: '#2a2a2a', glasses: true },
    { skin: '#f0c8a8', hair: 'ponytail', hairC: '#6b3b1a', top: 'shirt', topC: '#ff7a00', pants: '#232838', shoes: '#151515' },
    { skin: '#b07c58', hair: 'curly', hairC: '#111111', top: 'shirt', topC: '#ff7a00', pants: '#1c1f28', shoes: '#efefef' },
  ];
  function operario(look, x, z, ry, casco = 0xf2c200) {
    let c = null; try { c = makeCharacter ? makeCharacter(look, '#ff7a00') : null; } catch (e) { c = null; } if (!c) return null;
    c.g.position.set(x, 0, z); c.g.rotation.y = ry; c.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    if (c.head) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.27, 18, 10, 0, Math.PI * 2, 0, Math.PI / 2), std(casco, { roughness: 0.35 })); h.position.y = 0.08; c.head.add(h);
      const ala = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.02, 20), std(casco, { roughness: 0.35 })); ala.position.set(0, 0.08, 0.04); c.head.add(ala); }
    L.add(c.g); return c;
  }
  const est = id => FASES.find(f => f.id === id);
  for (const [id, k] of [['voz', 1], ['montaje', 2], ['paquete', 0]]) { const c = operario(looks[k], est(id).x + 0.4, CZ + 1.6, Math.PI); if (c) gente.push({ c, fijo: true, fase: Math.random() * 9 }); }
  // jefe de línea: recorre la línea con su tableta y se para en cada máquina
  const jefe = operario({ skin: '#e8b996', hair: 'short', hairC: '#3a2a1a', top: 'blazer', topC: '#20406a', pants: '#1a1c26', shoes: '#151515', beard: true }, 40, CZ + 2.4, Math.PI / 2, 0xffffff);
  const ronda = { i: 0, espera: 0, x: 40 };
  if (jefe) { const tab = box(0.22, 0.3, 0.02, glowM(0x5ce8ff, 0.8), 0.15, 0.95, 0.25, jefe.g, false); tab.rotation.x = -0.6; gente.push({ c: jefe, fijo: false, fase: 0 }); }

  // ---------- Cajas (vídeos) que recorren la línea ----------
  const NC = 64, oculto = new THREE.Matrix4().makeScale(0, 0, 0);
  const cajaI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.46, 0.34, 0.4), std(0xc8975a, { roughness: 0.9 }), NC);
  const precI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.47, 0.06, 0.41), std(0xffffff, { roughness: 0.6, emissive: 0x111111 }), NC);
  const barraI = new THREE.InstancedMesh(new THREE.BoxGeometry(0.44, 0.07, 0.012), new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NC);
  for (const m of [cajaI, precI, barraI]) { m.castShadow = m !== barraI; m.frustumCulled = false; L.add(m); }
  const cajas = []; for (let i = 0; i < NC; i++) { cajas.push({ on: false, i }); cajaI.setMatrixAt(i, oculto); precI.setMatrixAt(i, oculto); barraI.setMatrixAt(i, oculto); }
  const tmpM = new THREE.Matrix4(), tmpQ = new THREE.Quaternion(), tmpV = new THREE.Vector3(), tmpS = new THREE.Vector3(), eu = new THREE.Euler(), colTmp = new THREE.Color();
  const proxR = RAMALES.map((r, i) => 2 + i * 3.3);
  function lanzar(r) {
    const c = cajas.find(x => !x.on); if (!c) return null;
    Object.assign(c, { on: true, r, tramo: 'ramal', z: RZ0, u: 0, st: 0, prog: 0, hold: 0, entrando: 0, rech: false, giro: (Math.random() - 0.5) * 0.12, t: 0 });
    precI.setColorAt(c.i, colTmp.set(RAMALES[r].color)); precI.instanceColor.needsUpdate = true; return c;
  }
  // arranque con la línea ya llena
  for (let k = 0; k < 26; k++) { const c = lanzar(k % 4); if (!c) break; c.tramo = 'comun'; c.u = U_FIN - 1.5 - k * 3.4; if (c.u < 0) { c.u += U_FIN * 0.5; }
    c.st = FASES.findIndex(f => uDeX(f.x) > c.u); if (c.st < 0) c.st = FASES.length; c.prog = c.st; }

  const cerca = [];
  function update(dt) {
    t += dt; const dtReal = Math.min(dt, 0.5); dt = Math.min(dt, 0.05);
    // nuevas cajas en los ramales
    if (!cadena.on) for (let r = 0; r < RAMALES.length; r++) { proxR[r] -= dt; if (proxR[r] <= 0) { lanzar(r); proxR[r] = 11 + Math.random() * 6; } }
    // recorrido común: la caja de delante manda (cinta de acumulación)
    const comun = cajas.filter(c => c.on && c.tramo === 'comun').sort((a, b) => b.u - a.u);
    for (const s of estaciones) s.ocupada = null;
    for (let k = 0; k < comun.length; k++) {
      const c = comun[k], lim = k ? comun[k - 1].u - HUECO : Infinity;
      if (c.entrando > 0) { c.entrando = Math.max(0, c.entrando - VEL * 0.85 * dt); continue; }
      if (c.hold > 0) { c.hold -= dt; estaciones[c.st].ocupada = c; if (c.hold <= 0) {
          const f = FASES[c.st]; c.prog = c.st + 1;
          if (f.id === 'calidad' && (forzar ? forzar === 'rech' : Math.random() < 0.12)) { c.tramo = 'rechazo'; c.t = 0; estaciones[c.st].parpadeo = 2.5; estaciones[c.st].anim.rechazos++; }
          if (f.id === 'calidad') forzar = null; c.st++; }
        continue; }
      const sig = c.st < FASES.length ? estaciones[c.st].u : Infinity;
      let nu = Math.min(c.u + VEL * dt, lim);
      if (nu >= sig) { nu = sig; c.hold = FASES[c.st].dwell; }
      c.u = Math.max(c.u, nu);
      if (c.u >= U_FIN - 0.3) { c.on = false; onEntrega?.(); }
    }
    // ramales: esperan hueco para incorporarse al colector
    for (let r = 0; r < RAMALES.length; r++) {
      const enR = cajas.filter(c => c.on && c.tramo === 'ramal' && c.r === r).sort((a, b) => b.z - a.z);
      const u0 = X_COL0 - RAMALES[r].x, zFin = CZ_COL - 0.78;
      enR.forEach((c, k) => {
        const lim = k ? enR[k - 1].z - HUECO : zFin; c.z = Math.min(c.z + VEL * 0.85 * dt, lim);
        if (k === 0 && c.z >= zFin - 0.001 && !comun.some(o => Math.abs(o.u - u0) < HUECO + 0.05)) { c.tramo = 'comun'; c.u = u0; c.st = 0; c.entrando = CZ_COL - c.z; comun.push(c); }
      });
    }
    // dibujar cajas
    cerca.length = 0;
    for (const c of cajas) {
      if (!c.on) { cajaI.setMatrixAt(c.i, oculto); precI.setMatrixAt(c.i, oculto); barraI.setMatrixAt(c.i, oculto); continue; }
      let y = CY + 0.2, rx = 0;
      if (c.tramo === 'ramal') tmpV.set(RAMALES[c.r].x, 0, c.z);
      else if (c.tramo === 'comun') { enRecorrido(c.u, tmpV); if (c.entrando > 0) tmpV.z -= c.entrando; }
      else { // rechazada: el empujador la saca a la rampa y cae al contenedor de retrabajo
        c.t += dt; const qx = FASES[IQ].x; const k1 = Math.min(1, c.t / 0.5), k2 = Math.max(0, Math.min(1, (c.t - 0.5) / 0.9));
        tmpV.set(qx, 0, CZ + k1 * 0.75 + k2 * 1.35); y = CY + 0.2 - k2 * 0.62; rx = k2 * 0.33;
        if (c.t > 1.6) { c.on = false; continue; } }
      if (Math.abs(tmpV.x - 80) < 3.5) cerca.push({ x: tmpV.x, z: tmpV.z });
      tmpV.y = y; tmpQ.setFromEuler(eu.set(rx, c.giro, 0)); tmpM.compose(tmpV, tmpQ, tmpS.set(1, 1, 1)); cajaI.setMatrixAt(c.i, tmpM);
      tmpV.y = y + 0.01; tmpM.compose(tmpV, tmpQ, tmpS); precI.setMatrixAt(c.i, tmpM);
      // barra de progreso en el frente de la caja: crece y pasa de rojo a verde fase a fase
      const p = Math.max(0.04, c.prog / FASES.length); tmpV.set(tmpV.x - 0.22 * (1 - p), y - 0.04, tmpV.z + 0.205); tmpM.compose(tmpV, tmpQ, tmpS.set(p, 1, 1)); barraI.setMatrixAt(c.i, tmpM);
      barraI.setColorAt(c.i, colTmp.setHSL((c.prog / FASES.length) * 0.33, 0.95, 0.5));
    }
    for (const m of [cajaI, precI, barraI]) m.instanceMatrix.needsUpdate = true; if (barraI.instanceColor) barraI.instanceColor.needsUpdate = true;

    moverPieza(dtReal);
    // máquinas
    for (const s of estaciones) {
      s.activo += ((s.ocupada ? 1 : 0) - s.activo) * Math.min(1, dt * 6); const a = s.activo, A = s.anim;
      s.parpadeo = Math.max(0, s.parpadeo - dt); const rojo = s.parpadeo > 0 && Math.sin(t * 16) > 0;
      s.lamp[0].material.emissiveIntensity = !s.ocupada && !s.parpadeo ? 2.2 : 0.15;
      s.lamp[1].material.emissiveIntensity = s.ocupada && !s.parpadeo ? (Math.sin(t * 10) > 0 ? 2.6 : 0.6) : 0.15;
      s.lamp[2].material.emissiveIntensity = rojo ? 3 : 0.15;
      s.luz.material.emissiveIntensity = 0.25 + a * 2.6;
      if (A.giro) A.giro.rotation.y += dt * (0.4 + a * 2.5);
      if (A.cabezal) A.cabezal.position.x = Math.sin(t * 9) * 0.45 * a;
      if (A.papel) { A.papel.scale.y = 0.6 + 0.4 * ((t * 0.25) % 1); A.papel.position.y = 1.55 - (A.papel.scale.y - 0.6) * 0.45; }
      if (A.haz) { A.haz.material.opacity = 0.18 * a; A.aro.material.emissiveIntensity = 1 + a * 3; }
      if (A.capsula) A.capsula.position.y = 6.0 - ((t * 0.6) % 1) * 3.5;
      if (A.mic) A.mic.rotation.z = Math.sin(t * 2) * 0.05;
      if (A.ventis) A.ventis.forEach((v, i) => { v.rotation.y += dt * (3 + a * 14) * (i ? -1 : 1); });
      if (A.interior) A.interior.intensity = a * 6;
      if (A.cuchilla) { const golpe = a > 0.5 ? Math.max(0, Math.sin(t * 7)) : 0; A.cuchilla.position.y = 1.62 - golpe * 0.32; A.chispas.intensity = golpe > 0.9 ? 5 : 0; }
      if (A.conos) A.conos.forEach((c, i) => c.scale.setScalar(1 + a * 0.12 * Math.max(0, Math.sin(t * 22 + i))));
      if (A.niebla) A.niebla.forEach((n, i) => { n.material.opacity = a * (0.18 + 0.08 * Math.sin(t * 6 + i)); n.material.color.setHSL(((t * 0.15) + i * 0.12) % 1, 0.8, 0.6); });
      if (A.laser) { const yy = CY + 0.05 + (Math.sin(t * 3.2) * 0.5 + 0.5) * 0.55; A.laser.position.set(0, yy, 0); A.laser.visible = a > 0.05; A.lamina.position.set(0, yy, 0); A.lamina.material.opacity = 0.1 * a; }
      if (A.empujador) { const sale = s.parpadeo > 1.9 ? 1 : s.parpadeo > 1.5 ? (s.parpadeo - 1.5) / 0.4 : 0; A.empujador.position.z = -0.6 + sale * 0.75; }
      if (A.anillo) { A.anillo.rotation.x += dt * (0.5 + a * 9); A.film.material.opacity = 0.35 * a; }
      // pantallas: forma de onda en voz y sonido mientras trabajan
      if (A.onda && a > 0.1 && Math.floor(t * 12) !== s.ultOnda) { s.ultOnda = Math.floor(t * 12); s.pant.re(); }
    }
    if (estaciones[IQ].parpadeo > 0 && Math.floor(t * 4) !== estaciones[IQ].ultG) { estaciones[IQ].ultG = Math.floor(t * 4); estaciones[IQ].anim.grande.re(); estaciones[IQ].pant.re(); }
    else if (!estaciones[IQ].parpadeo && estaciones[IQ].ultG !== -1) { estaciones[IQ].ultG = -1; estaciones[IQ].anim.grande.re(); }

    // personas
    for (const p of gente) { const c = p.c; p.fase += dt;
      if (p.fijo) { if (c.armL) c.armL.rotation.x = -0.75 + Math.sin(p.fase * 3.1) * 0.12; if (c.armR) c.armR.rotation.x = -0.75 + Math.sin(p.fase * 2.7 + 1) * 0.12; if (c.head) c.head.rotation.y = Math.sin(p.fase * 0.4) * 0.35; continue; }
      // jefe de línea
      const obj = FASES[ronda.i].x;
      if (ronda.espera > 0) { ronda.espera -= dt; c.g.rotation.y += (Math.PI - c.g.rotation.y) * Math.min(1, dt * 5); if (c.legL) c.legL.rotation.x = c.legR.rotation.x = 0; if (c.armR) c.armR.rotation.x = -1.1; if (ronda.espera <= 0) ronda.i = (ronda.i + 1) % IQ; }
      else { const d = obj - ronda.x, paso = Math.sign(d) * Math.min(Math.abs(d), dt * 1.25); ronda.x += paso; c.g.position.x = ronda.x; c.g.rotation.y += ((d > 0 ? Math.PI / 2 : -Math.PI / 2) - c.g.rotation.y) * Math.min(1, dt * 6);
        const s = Math.sin(t * 7) * 0.5; if (c.legL) { c.legL.rotation.x = s; c.legR.rotation.x = -s; } if (c.armL) { c.armL.rotation.x = -s * 0.6; } if (c.armR) c.armR.rotation.x = -1.0;
        if (Math.abs(d) < 0.02) ronda.espera = 2.5 + Math.random() * 2; }
    }
  }

  // ---------- Pieza real en producción (modo cadena) ----------
  // Una caja dorada con su título recorre la línea al ritmo de las fases REALES que hace app.js.
  const cadena = { on: false, fase: null, u: 0, uObj: 0, y: 0, vis: 0, fin: false, alFin: null };
  const oro = new THREE.Group(); oro.visible = false; L.add(oro);
  const oroM = std(0xf2b81f, { metalness: 0.75, roughness: 0.28, emissive: 0x3a2600 });
  box(0.56, 0.4, 0.48, oroM, 0, 0, 0, oro);
  box(0.57, 0.07, 0.49, glowM(0xffe27a, 1.6), 0, 0.12, 0, oro, false);
  const halo = new THREE.Mesh(new THREE.RingGeometry(0.5, 0.62, 40), new THREE.MeshBasicMaterial({ color: 0xffd84a, transparent: true, opacity: 0.7, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }));
  halo.rotation.x = -Math.PI / 2; halo.position.y = -0.2; oro.add(halo);
  const luzOro = new THREE.PointLight(0xffc640, 0, 4); luzOro.position.y = 0.6; oro.add(luzOro);
  const etC = document.createElement('canvas'); etC.width = 512; etC.height = 128; const etT = new THREE.CanvasTexture(etC); etT.colorSpace = THREE.SRGBColorSpace;
  const etS = new THREE.Sprite(new THREE.SpriteMaterial({ map: etT, transparent: true, depthTest: false, toneMapped: false })); etS.scale.set(2.2, 0.55, 1); etS.position.y = 1.05; etS.renderOrder = 10; oro.add(etS);
  function pintarEtiqueta(titulo, fase) {
    const g = etC.getContext('2d'); g.clearRect(0, 0, 512, 128);
    g.fillStyle = 'rgba(11,15,28,.88)'; g.beginPath(); g.roundRect ? g.roundRect(4, 4, 504, 120, 22) : g.rect(4, 4, 504, 120); g.fill();
    g.strokeStyle = '#ffd84a'; g.lineWidth = 4; g.stroke();
    g.fillStyle = '#ffd84a'; g.font = '800 30px "Chakra Petch", "Arial Black", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'center';
    g.fillText(fase ? `EN CURSO · ${fase}` : 'PIEZA REAL', 256, 40);
    g.fillStyle = '#ffffff'; let f = 34; g.font = `700 ${f}px Figtree, sans-serif`; const tt = String(titulo || '').slice(0, 60);
    while (g.measureText(tt).width > 480 && f > 18) { f -= 2; g.font = `700 ${f}px Figtree, sans-serif`; }
    g.fillText(tt, 256, 88); etT.needsUpdate = true;
  }
  function moverPieza(dt) {
    if (!cadena.on) { if (cadena.vis > 0) { cadena.vis = Math.max(0, cadena.vis - dt * 2); oro.scale.setScalar(cadena.vis); oro.visible = cadena.vis > 0.01; luzOro.intensity = 0; } return; }
    // en modo cadena la línea decorativa se vacía: solo se ve la pieza real
    for (const c of cajas) if (c.on && c.tramo !== 'rechazo') c.on = false;
    const d = cadena.uObj - cadena.u; cadena.u += Math.sign(d) * Math.min(Math.abs(d), dt * Math.max(VEL * 2.2, Math.abs(d) * 0.9));
    cadena.vis = Math.min(1, cadena.vis + dt * 2); cadena.y = Math.max(0, cadena.y - dt * 2.4);
    enRecorrido(cadena.u, tmpV); oro.position.set(tmpV.x, CY + 0.22 + cadena.y + Math.sin(t * 3) * 0.02, tmpV.z);
    oro.rotation.y = Math.sin(t * 0.8) * 0.12; oro.scale.setScalar(cadena.vis); oro.visible = true;
    halo.material.opacity = 0.45 + 0.3 * Math.sin(t * 5); luzOro.intensity = 2.5;
    const i = FASES.findIndex(f => f.id === cadena.fase);
    if (i >= 0 && Math.abs(d) < 0.05) estaciones[i].ocupada = true;
    if (cadena.fin && Math.abs(d) < 0.05) { cadena.fin = false; const cb = cadena.alFin; cadena.alFin = null; cb?.(); }
  }
  // fase: id de FASES, 'entrada' (cae desde la oficina), 'salida' (cruza la pasarela al almacén) o null (fin)
  function pieza(fase, titulo) {
    if (fase === null) { cadena.on = false; cadena.fase = null; return Promise.resolve(); }
    cadena.on = true; cadena.fase = fase; pintarEtiqueta(titulo, (FASES.find(f => f.id === fase) || {}).nombre || (fase === 'salida' ? 'AL ALMACÉN' : 'ENTRADA'));
    if (fase === 'entrada') { cadena.u = cadena.uObj = 0.2; cadena.y = 3; return Promise.resolve(); }
    const f = FASES.find(x => x.id === fase); cadena.uObj = fase === 'salida' ? U_FIN - 0.2 : uDeX(f.x);
    return new Promise(r => { cadena.fin = true; cadena.alFin = r; setTimeout(() => { if (cadena.alFin === r) { cadena.fin = false; cadena.alFin = null; cadena.u = cadena.uObj; r(); } }, 9000); });
  }
  const rechazarPieza = () => { const i = FASES.findIndex(f => f.id === 'calidad'); estaciones[i].parpadeo = 2.5; estaciones[i].anim.rechazos = (estaciones[i].anim.rechazos || 0) + 1; };

  // Datos reales para las pantallas (los manda app.js)
  function estado(d) { Object.assign(datos, d || {}); for (const s of estaciones) s.pant.re(); estaciones[IQ].anim.grande?.re(); }

  const vistas = {
    linea:   { pos: new THREE.Vector3(57, 13.5, 21.5), target: new THREE.Vector3(60, 0.6, 2.4) },
    calidad: { pos: new THREE.Vector3(72.0, 3.6, 10.4), target: new THREE.Vector3(71.1, 1.9, 4.2) },
    entrada_linea: { pos: new THREE.Vector3(X_COL0 - 3.2, 3.4, CZ_COL + 5.2), target: new THREE.Vector3(X_COL0 - 0.6, 1.0, CZ_COL) },
  };
  // un plano cercano por máquina (lado del pasillo, a la altura de los ojos) y otro lateral
  for (const f of FASES) {
    vistas['f_' + f.id] = { pos: new THREE.Vector3(f.x - 2.3, 2.5, CZ + 4.3), target: new THREE.Vector3(f.x, 1.25, CZ) };
    vistas['f2_' + f.id] = { pos: new THREE.Vector3(f.x + 3.2, 1.75, CZ + 3.0), target: new THREE.Vector3(f.x - 0.6, 1.15, CZ - 0.2) };
  }
  const inspeccion = apto => { forzar = apto ? 'ok' : 'rech'; };
  return { update, estado, inspeccion, vistas, fases: FASES, cajasCerca: () => cerca, pieza, rechazarPieza, enCadena: () => cadena.on, piezaPos: v => oro.getWorldPosition(v), piezaVisible: () => oro.visible && cadena.vis > 0.3 };

  function dibujarPantalla(g, W, H, st) {
    const f = st.f, id = f.id, col = f.color, info = (datos.linea || {})[id.replace('-grande', '')] || {};
    g.fillStyle = '#0b0f1c'; g.fillRect(0, 0, W, H);
    if (id === 'calidad-grande') return dibujarCalidad(g, W, H);
    g.fillStyle = col; g.fillRect(0, 0, W, 46); g.fillStyle = '#0b0f1c'; g.font = '800 28px "Chakra Petch", "Arial Black", sans-serif'; g.textBaseline = 'middle'; g.textAlign = 'left';
    g.fillText(`FASE ${f.n} · ${f.nombre}`, 16, 24);
    g.fillStyle = '#9aa6c8'; g.font = '600 22px Figtree, sans-serif'; g.fillText(f.sub, 16, 74);
    g.fillStyle = '#ffffff'; g.font = '800 52px "Chakra Petch", "Arial Black", sans-serif'; g.fillText(info.cifra ?? '—', 16, 140);
    g.fillStyle = '#c9d3ee'; g.font = '600 22px Figtree, sans-serif'; g.fillText(String(info.etiqueta || 'Sin datos todavía'), 16, 186);
    if (info.ultimo) { g.fillStyle = '#7d89ad'; g.font = '500 20px Figtree, sans-serif'; g.fillText(('Último: ' + info.ultimo).slice(0, 44), 16, 220); }
    if (st.anim?.onda && st.activo > 0.1) { g.strokeStyle = col; g.lineWidth = 3; g.beginPath(); for (let x = 0; x < W; x += 6) { const yy = 262 + Math.sin(x * 0.07 + t * 9) * Math.random() * 26 * st.activo; x ? g.lineTo(x, yy) : g.moveTo(x, yy); } g.stroke(); }
    else { g.fillStyle = 'rgba(255,255,255,.06)'; g.fillRect(16, 252, W - 32, 18); g.fillStyle = col; g.fillRect(16, 252, (W - 32) * Math.min(1, info.barra ?? 0), 18); }
  }
  function dibujarCalidad(g, W, H) {
    const q = datos.calidad || {}, rech = estaciones[IQ]?.parpadeo > 0;
    g.fillStyle = rech ? '#3a0b10' : '#0b0f1c'; g.fillRect(0, 0, W, H);
    g.fillStyle = rech ? '#ff3b3b' : '#34d399'; g.font = '900 40px "Chakra Petch", "Arial Black", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(rech ? '✕ NO APTO · A RETRABAJO' : 'CONTROL DE CALIDAD', W / 2, 40);
    g.fillStyle = '#c9d3ee'; g.font = '600 20px Figtree, sans-serif';
    if (!q.titulo) { g.font = '800 26px Figtree, sans-serif'; g.fillText('1 · ¿Engancha en el primer segundo?', W / 2, 108); g.fillText('2 · ¿Se entiende sin sonido?', W / 2, 160); g.fillText('3 · ¿Te quedarías hasta el final?', W / 2, 212); g.font = '600 20px Figtree, sans-serif'; }   // sin datos: las 3 preguntas del control
    else {
      g.fillText(('Último: ' + q.titulo).slice(0, 46), W / 2, 92);
      g.fillStyle = q.apto ? '#34d399' : '#ffb020'; g.font = '900 86px "Chakra Petch", "Arial Black", sans-serif'; g.fillText(q.nota != null ? String(q.nota).replace('.', ',') : '—', W / 2, 168);
      g.font = '800 24px Figtree, sans-serif'; g.fillText(q.apto ? 'APTO' : q.forzado ? 'APROBADO POR EL JEFE' : 'RETOCAR', W / 2, 226);
    }
    g.fillStyle = '#7d89ad'; g.font = '600 19px Figtree, sans-serif'; g.fillText(`Aptos ${q.aptos ?? 0} · Retrabajo ${q.retrabajo ?? 0} · En cola ${q.cola ?? 0}`, W / 2, 272);
  }
}
