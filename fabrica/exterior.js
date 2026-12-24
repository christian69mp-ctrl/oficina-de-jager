// Recinto de la empresa a pie de calle: verja perimetral con puerta corredera, barrera y caseta de seguridad,
// aparcamiento de empleados, aceras, jardineras, mástiles, monolito JAGER, camión en los muelles,
// torre de escalera y ascensor hasta las oficinas, y gente que entra y sale.
// Coordenadas locales de la fábrica: planta x 32–80, almacén x 80–120, fachada en z = 16.
import * as THREE from 'three';

function cv(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); f(g, w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }
export const RECINTO = { x0: 20, x1: 136, z0: -22, z1: 58, puerta: 56 };

export function crearExterior({ G, K, makeCharacter, ALTO }) {
  const { std, glowM, box, cyl } = K; const E = new THREE.Group(); E.name = 'exterior'; G.add(E);
  const { x0, x1, z0, z1, puerta } = RECINTO;
  // ---------- Suelo: asfalto, aceras, césped y marcas del aparcamiento ----------
  const suelo = cv(1024, 1024, (g, W, H) => {
    const X = x => (x - x0) / (x1 - x0) * W, Z = z => (z - z0) / (z1 - z0) * H;
    g.fillStyle = '#2a2c31'; g.fillRect(0, 0, W, H);
    let s = 9; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < 26000; i++) { g.fillStyle = r() < 0.5 ? 'rgba(255,255,255,.035)' : 'rgba(0,0,0,.06)'; g.fillRect(r() * W, r() * H, 2, 2); }
    // césped perimetral y jardineras
    g.fillStyle = '#2f5a2a'; g.fillRect(X(x0), Z(z1 - 3), W, H); g.fillRect(X(x0), Z(z0), X(30) - X(x0), H);
    g.fillRect(X(36), Z(24), X(52) - X(36), Z(50) - Z(24)); g.fillRect(X(60), Z(18.5), X(78) - X(60), Z(22) - Z(18.5));
    // aceras
    g.fillStyle = '#8d8f94'; g.fillRect(X(30), Z(16), X(122) - X(30), Z(19) - Z(16)); g.fillRect(X(puerta - 2.5), Z(16), X(puerta + 2.5) - X(puerta - 2.5), Z(z1) - Z(16));
    g.fillRect(X(30), Z(-21), X(33) - X(30), Z(16) - Z(-21));
    // plazas de aparcamiento (dos filas de 2,5 m)
    g.strokeStyle = '#e8e8e8'; g.lineWidth = 3;
    for (const zf of [26, 37]) { for (let x = 62; x <= 116; x += 2.6) { g.beginPath(); g.moveTo(X(x), Z(zf)); g.lineTo(X(x), Z(zf + 5)); g.stroke(); } g.beginPath(); g.moveTo(X(62), Z(zf + 5)); g.lineTo(X(116), Z(zf + 5)); g.stroke(); }
    g.fillStyle = '#2f6fe0'; for (const x of [62.2, 64.8]) g.fillRect(X(x) + 3, Z(26) + 3, X(x + 2.4) - X(x) - 6, Z(31) - Z(26) - 6);
    g.fillStyle = '#fff'; g.font = 'bold 22px Arial'; g.textAlign = 'center'; for (const x of [63.5, 66.1]) g.fillText('♿', X(x), Z(28.8));
    // flechas y paso de peatones
    g.fillStyle = '#f2b705'; for (let x = puerta - 2.2; x < puerta + 2.2; x += 0.9) g.fillRect(X(x), Z(22.5), X(x + 0.5) - X(x), Z(25) - Z(22.5));
    g.fillStyle = '#e8e8e8'; g.font = 'bold 30px Arial'; g.fillText('ENTRADA', X(puerta + 6), Z(54)); g.fillText('SALIDA', X(puerta - 6), Z(54));
    g.fillText('MUELLES →', X(124), Z(20)); g.fillText('VISITAS', X(64), Z(24.5));
    // patio de camiones frente a los muelles
    g.strokeStyle = '#f2b705'; g.lineWidth = 4; for (const z of [-11, -3, 5, 13]) { g.beginPath(); g.moveTo(X(120.5), Z(z)); g.lineTo(X(134), Z(z)); g.stroke(); }
  });
  const pl = new THREE.Mesh(new THREE.PlaneGeometry(x1 - x0, z1 - z0), std(0xffffff, { map: suelo, roughness: 0.95 }));
  pl.rotation.x = -Math.PI / 2; pl.position.set((x0 + x1) / 2, -0.02, (z0 + z1) / 2); pl.receiveShadow = true; E.add(pl);
  // bordillos
  const bord = std(0xb9bbc0, { roughness: 0.8 });
  box(122 - 30, 0.16, 0.25, bord, 76, 0.08, 19, E);

  // ---------- Verja perimetral con puerta corredera ----------
  const negro = std(0x1c1f24, { metalness: 0.7, roughness: 0.4 });
  const barrotes = cv(256, 128, (g, W, H) => { g.clearRect(0, 0, W, H); g.fillStyle = '#20242b'; for (let x = 4; x < W; x += 16) g.fillRect(x, 0, 5, H); g.fillRect(0, 6, W, 7); g.fillRect(0, H - 14, W, 7); });
  barrotes.wrapS = THREE.RepeatWrapping;
  const verjaM = (len) => { const t = barrotes.clone(); t.needsUpdate = true; t.wrapS = THREE.RepeatWrapping; t.repeat.set(len / 2, 1); return new THREE.MeshStandardMaterial({ map: t, transparent: true, alphaTest: 0.5, side: THREE.DoubleSide, metalness: 0.6, roughness: 0.45 }); };
  const tramo = (ax, az, bx, bz) => { const len = Math.hypot(bx - ax, bz - az); const m = new THREE.Mesh(new THREE.PlaneGeometry(len, 2.1), verjaM(len));
    m.position.set((ax + bx) / 2, 1.25, (az + bz) / 2); m.rotation.y = -Math.atan2(bz - az, bx - ax); E.add(m);
    box(len, 0.2, 0.25, std(0x8a8d93, { roughness: 0.9 }), (ax + bx) / 2, 0.1, (az + bz) / 2, E).rotation.y = m.rotation.y;
    for (let k = 0; k <= len; k += 2.5) { const f = k / len; box(0.1, 2.4, 0.1, negro, ax + (bx - ax) * f, 1.2, az + (bz - az) * f, E); } };
  tramo(x0, z1, puerta - 4.2, z1); tramo(puerta + 4.2, z1, x1, z1);
  tramo(x0, z0, x0, z1); tramo(x1, z0, x1, z1); tramo(x0, z0, x1, z0);
  // pilares de la puerta y corredera
  for (const s of [-1, 1]) { box(0.7, 2.8, 0.7, std(0x2b2f37, { metalness: 0.5 }), puerta + s * 4.2, 1.4, z1, E); box(0.8, 0.12, 0.8, glowM(0xf2c46b, 1.4), puerta + s * 4.2, 2.86, z1, E, false); }
  const corredera = new THREE.Mesh(new THREE.PlaneGeometry(8, 2.1), verjaM(8)); corredera.position.set(puerta, 1.25, z1 + 0.25); E.add(corredera);
  // barrera y caseta de seguridad
  const caseta = new THREE.Group(); caseta.position.set(puerta + 6.6, 0, z1 - 2.6); E.add(caseta);
  box(3.0, 0.2, 2.4, std(0x8a8d93), 0, 0.1, 0, caseta); box(2.8, 2.5, 2.2, std(0xe9ecf1, { roughness: 0.5 }), 0, 1.45, 0, caseta);
  box(2.95, 0.15, 2.35, std(0x2b2f37, { metalness: 0.6 }), 0, 2.78, 0, caseta);
  box(2.0, 0.9, 0.04, std(0x9fc3ff, { metalness: 0.3, roughness: 0.05, emissive: 0xffd99a, emissiveIntensity: 0.35 }), 0, 1.7, 1.11, caseta);
  box(0.04, 0.9, 1.4, std(0x9fc3ff, { metalness: 0.3, roughness: 0.05, emissive: 0xffd99a, emissiveIntensity: 0.35 }), -1.41, 1.7, 0, caseta);
  const segTex = cv(256, 64, (g, W, H) => { g.fillStyle = '#14171e'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2c46b'; g.font = '900 34px "Chakra Petch", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SEGURIDAD', W / 2, H / 2); });
  const segP = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.45), new THREE.MeshBasicMaterial({ map: segTex, toneMapped: false })); segP.position.set(0, 2.55, 1.13); caseta.add(segP);
  const guardia = makeCharacter ? makeCharacter({ skin: '#c99872', hair: 'short', hairC: '#151515', top: 'shirt', topC: '#1b2a4a', pants: '#1b2a4a', shoes: '#111111' }, '#f2c46b') : null; if (guardia) { guardia.g.position.set(0.3, 0.2, 0.2); guardia.g.rotation.y = 0.4; caseta.add(guardia.g); }
  const barreras = [];
  for (const [bx, s] of [[puerta + 3.4, -1], [puerta - 3.4, 1]]) { const b = new THREE.Group(); b.position.set(bx, 0, z1 - 1.2); E.add(b);
    box(0.4, 1.0, 0.4, std(0xf2b705), 0, 0.5, 0, b); const brazo = new THREE.Group(); brazo.position.set(0, 0.95, 0); b.add(brazo);
    const rayas = cv(256, 16, (g, W, H) => { for (let x = 0; x < W; x += 32) { g.fillStyle = (x / 32) % 2 ? '#e11d1d' : '#ffffff'; g.fillRect(x, 0, 32, H); } });
    const bm = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.09, 0.09), new THREE.MeshStandardMaterial({ map: rayas })); bm.position.x = s * 1.5; brazo.add(bm);
    barreras.push({ brazo, s, fase: bx > puerta ? 0 : 4 }); }
  // monolito con el nombre
  const mono = new THREE.Group(); mono.position.set(puerta - 9, 0, z1 - 3.2); E.add(mono);
  box(6.4, 0.4, 1.6, std(0x8a8d93), 0, 0.2, 0, mono); box(6.0, 2.2, 1.0, std(0x14171e, { metalness: 0.5, roughness: 0.3 }), 0, 1.5, 0, mono);
  const monTex = cv(1024, 360, (g, W, H) => { g.fillStyle = '#14171e'; g.fillRect(0, 0, W, H); g.textAlign = 'center'; g.textBaseline = 'middle'; g.shadowColor = '#f2c46b'; g.shadowBlur = 30; g.fillStyle = '#f2c46b'; g.font = '900 170px "Chakra Petch", Arial'; g.fillText('JAGER', W / 2, H * 0.42); g.shadowBlur = 0; g.fillStyle = '#e8ecff'; g.font = '600 46px Figtree, Arial'; g.fillText('OFICINAS · FÁBRICA · ALMACÉN', W / 2, H * 0.82); });
  const mp = new THREE.Mesh(new THREE.PlaneGeometry(5.8, 2.05), new THREE.MeshBasicMaterial({ map: monTex, toneMapped: false })); mp.position.set(0, 1.5, 0.51); mono.add(mp);
  // mástiles con banderas
  const banderas = [];
  [['#f2c46b', '#14171e'], ['#ffffff', '#f2c46b'], ['#14171e', '#f2c46b']].forEach(([a, b], i) => { const x = 24 + i * 1.7, z = 20.5;   // a un lado: no tapan el rótulo de la fachada
    cyl(0.05, 0.07, 7, std(0xd0d4da, { metalness: 0.9, roughness: 0.2 }), x, 3.5, z, E, 10);
    const t = cv(128, 80, g => { g.fillStyle = a; g.fillRect(0, 0, 128, 80); g.fillStyle = b; g.font = '900 52px "Chakra Petch", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('J', 64, 42); });
    const geo = new THREE.PlaneGeometry(1.5, 0.95, 10, 1); const f = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 })); f.position.set(x + 0.78, 6.4, z); E.add(f);
    banderas.push({ geo, base: Float32Array.from(geo.attributes.position.array), fase: i }); });
  // árboles y farolas
  const arbol = (x, z, s = 1) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); E.add(g); cyl(0.12, 0.18, 2.4, std(0x5a4636), 0, 1.2, 0, g, 8);
    for (let i = 0; i < 5; i++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.9 + (i % 2) * 0.25, 0), std([0x2f6b34, 0x3b7d3a, 0x2a5d30][i % 3], { roughness: 0.9, flatShading: true })); m.position.set(Math.sin(i * 2.4) * 0.6, 2.7 + (i % 3) * 0.45, Math.cos(i * 2.4) * 0.6); m.castShadow = true; g.add(m); } };
  for (let z = 26; z <= 48; z += 5.5) { arbol(38, z); arbol(50, z, 0.9); }
  for (let x = 24; x < 132; x += 9) if (Math.abs(x - puerta) > 9) arbol(x, z1 - 1.5, 0.85);
  for (let z = -16; z < 50; z += 9) arbol(25.5, z, 0.9);
  const farolas = [];
  const farola = (x, z) => { cyl(0.07, 0.1, 5.2, negro, x, 2.6, z, E, 8); box(0.7, 0.1, 0.25, negro, x + 0.3, 5.2, z, E); const l = box(0.5, 0.04, 0.2, glowM(0xfff1d6, 2.6), x + 0.4, 5.13, z, E, false); farolas.push(l); };
  for (const x of [64, 78, 92, 106, 118]) { farola(x, 33.5); }
  for (const z of [24, 34, 44]) { farola(puerta - 3, z); farola(puerta + 3, z); }
  // coches aparcados
  const coche = (x, z, color, ry) => { const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; E.add(g); const paint = std(color, { metalness: 0.7, roughness: 0.3 });
    box(1.75, 0.6, 4.1, paint, 0, 0.58, 0, g); box(1.6, 0.55, 2.2, std(0x111722, { metalness: 0.6, roughness: 0.15 }), 0, 1.15, -0.2, g);
    for (const sx of [-0.85, 0.85]) for (const sz of [-1.3, 1.3]) { const w = cyl(0.33, 0.33, 0.22, std(0x111111), sx, 0.33, sz, g, 14); w.rotation.z = Math.PI / 2; }
    for (const sx of [-0.55, 0.55]) { box(0.35, 0.12, 0.05, glowM(0xfff2d0, 0.8), sx, 0.68, 2.06, g, false); box(0.35, 0.1, 0.05, glowM(0xff2a2a, 0.8), sx, 0.7, -2.06, g, false); } return g; };
  const colores = [0x1e3a8a, 0xd9d9de, 0x111111, 0x8a1f2b, 0x4b5563, 0xf4f1ea, 0x0f766e, 0x2a2d33, 0xb45309, 0x64748b];
  let ci = 0; for (const [zf, ry] of [[28.5, 0], [39.5, Math.PI]]) for (let x = 63.3; x < 116; x += 2.6) { if (((x * 7) | 0) % 5 === 0) continue; coche(x, zf, colores[ci++ % colores.length], ry); }
  // camión con remolque en el muelle 2
  // (los camiones de verdad viven en almacen.js: atracan, cargan, salen por la puerta y vuelven)
  const cam = new THREE.Group(); cam.visible = false;
  const remTex = cv(512, 128, (g, W, H) => { g.fillStyle = '#eef0f3'; g.fillRect(0, 0, W, H); g.fillStyle = '#14171e'; g.font = '900 70px "Chakra Petch", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('JAGER', W / 2, H / 2); g.fillStyle = '#f2c46b'; g.fillRect(0, H - 14, W, 14); });
  const rem = new THREE.Mesh(new THREE.BoxGeometry(2.5, 3.0, 8.5), [std(0xeef0f3), std(0xeef0f3), std(0xeef0f3), std(0xeef0f3), std(0xffffff, { map: remTex }), std(0xffffff, { map: remTex })]);
  rem.position.set(0, 2.0, 0); rem.rotation.y = Math.PI / 2; rem.castShadow = true; cam.add(rem);
  box(2.4, 2.4, 2.2, std(0xf2c46b, { metalness: 0.5, roughness: 0.35 }), -5.6, 1.6, 0, cam); box(0.05, 1.0, 2.0, std(0x111722, { metalness: 0.6, roughness: 0.1 }), -6.82, 2.2, 0, cam);
  for (const x of [-5.6, 2.5, 3.6]) for (const s of [-1, 1]) { const w = cyl(0.5, 0.5, 0.3, std(0x111111), x, 0.5, s * 1.1, cam, 14); w.rotation.x = Math.PI / 2; }
  // torre de escalera y ascensor de cristal hasta las oficinas (encima de la planta)
  const torre = new THREE.Group(); torre.position.set(29, 0, 10); E.add(torre);
  const hT = ALTO + 4.2;
  box(3.4, 0.25, 4.2, std(0x8a8d93), 0, 0.12, 0, torre);
  const vid = new THREE.MeshPhysicalMaterial({ color: 0x9fc3ff, roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.25, side: THREE.DoubleSide, depthWrite: false });
  box(3.2, hT, 4.0, vid, 0, hT / 2, 0, torre, false);
  for (const sx of [-1.6, 1.6]) for (const sz of [-2, 2]) box(0.12, hT, 0.12, negro, sx, hT / 2, sz, torre);
  for (let y = 0; y <= hT; y += ALTO / 2 + 0.1) box(3.3, 0.12, 4.1, negro, 0, y, 0, torre);
  for (let k = 0; k < 18; k++) { const y = (k / 18) * (ALTO + 0.4); box(1.2, 0.08, 0.35, std(0x6b7078, { metalness: 0.7 }), -0.8, y + 0.1, -1.7 + (k % 9) * 0.42 * (Math.floor(k / 9) % 2 ? -1 : 1) + (Math.floor(k / 9) % 2 ? 1.7 : 0), torre); }
  const cabina = box(1.3, 2.2, 1.3, std(0xd0d4da, { metalness: 0.8, roughness: 0.2, emissive: 0xfff1d6, emissiveIntensity: 0.3 }), 0.8, 1.2, 0.8, torre);
  const tTex = cv(512, 96, (g, W, H) => { g.fillStyle = '#14171e'; g.fillRect(0, 0, W, H); g.fillStyle = '#f2c46b'; g.font = '900 54px "Chakra Petch", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('OFICINAS ↑', W / 2, H / 2); });
  const tp = new THREE.Mesh(new THREE.PlaneGeometry(3.0, 0.56), new THREE.MeshBasicMaterial({ map: tTex, toneMapped: false })); tp.position.set(0, 3.0, 2.06); torre.add(tp);
  // marquesina para bicis y fumadores no: zona de descanso con bancos y papeleras junto a la entrada
  for (const x of [puerta - 8, puerta + 8]) { box(2.0, 0.08, 0.5, std(0x9a6b43, { roughness: 0.8 }), x, 0.46, 20.2, E); for (const s of [-0.8, 0.8]) box(0.08, 0.46, 0.5, negro, x + s, 0.23, 20.2, E); }

  // ---------- Gente que entra y sale ----------
  const RUTAS = [
    [[puerta, z1 + 2], [puerta, 21], [puerta, 16.8]],                       // de la calle a la entrada
    [[puerta, 16.8], [puerta + 1, 22], [puerta + 1, z1 + 2]],                // salida a la calle
    [[70, 30.6], [70, 33], [puerta + 1.6, 33], [puerta + 1.6, 21], [puerta + 0.6, 16.8]],   // del aparcamiento a la entrada
    [[puerta + 0.6, 16.8], [puerta + 1.6, 20], [puerta + 1.6, 34], [96, 34], [96, 31]],      // a su coche
    [[puerta - 1, 17.5], [40, 17.5], [31, 17.5], [31, 12.2]],                // hacia las oficinas por la torre de escalera
    [[31, 12.2], [31, 17.8], [puerta - 1.2, 17.8], [puerta - 1.2, z1 + 2]],
    [[121.5, 6], [121.5, 14], [100, 17.6], [puerta + 2, 17.6], [puerta + 0.4, 16.8]],      // del muelle a la planta
  ];
  const LOOKS = [
    { skin: '#e0b08a', hair: 'short', hairC: '#2a1a10', top: 'shirt', topC: '#f4f1ea', pants: '#2b3242', shoes: '#1a1a1a' },
    { skin: '#f0c8a8', hair: 'long', hairC: '#6b3a1a', top: 'sweater', topC: '#8a1f2b', pants: '#20242e', shoes: '#f0f0f0' },
    { skin: '#b9845f', hair: 'curly', hairC: '#111111', top: 'sweater', topC: '#2e4057', pants: '#252a36', shoes: '#222222', beard: true },
    { skin: '#c99872', hair: 'bun', hairC: '#1b1b1b', top: 'shirt', topC: '#f2b705', pants: '#2a2d36', shoes: '#111111' },
    { skin: '#d9a57f', hair: 'short', hairC: '#5a3a1a', top: 'sweater', topC: '#0f766e', pants: '#262a34', shoes: '#333333', glasses: true },
    { skin: '#efc39f', hair: 'ponytail', hairC: '#c9a227', top: 'shirt', topC: '#33415c', pants: '#1f222b', shoes: '#eeeeee' },
    { skin: '#a8754f', hair: 'short', hairC: '#151515', top: 'shirt', topC: '#ff7a1a', pants: '#21242c', shoes: '#111111' },
    { skin: '#e8b996', hair: 'short', hairC: '#3a2a1a', top: 'sweater', topC: '#4a3a5a', pants: '#1c2333', shoes: '#222222' },
  ];
  const caminantes = [];
  for (let i = 0; i < 9; i++) { let c = null; try { c = makeCharacter ? makeCharacter(LOOKS[i % LOOKS.length], ['#ffb020', '#5ce8ff', '#ff4fa3', '#34d399'][i % 4]) : null; } catch (e) { c = null; } if (!c) break;
    c.g.traverse(o => { if (o.isMesh) o.castShadow = true; }); E.add(c.g);
    const w = { c, ruta: RUTAS[i % RUTAS.length], tramo: 0, k: Math.random(), v: 1.15 + Math.random() * 0.35, fase: Math.random() * 6, espera: i * 1.7 }; caminantes.push(w); }
  let t = 0;
  function update(dt) {
    t += dt;
    for (const b of barreras) { const ab = Math.max(0, Math.sin((t + b.fase) * 0.35)); b.brazo.rotation.z = b.s * -ab * 1.45; }
    corredera.position.x = puerta + Math.max(0, Math.sin(t * 0.12)) * 0; // la corredera queda abierta de día
    for (const f of banderas) { const p = f.geo.attributes.position; for (let i = 0; i < p.count; i++) { const x = f.base[i * 3]; p.setZ(i, Math.sin(x * 3.2 - t * 4 + f.fase) * 0.09 * (x + 0.75)); } p.needsUpdate = true; }
    for (const w of caminantes) {
      if (w.espera > 0) { w.espera -= dt; w.c.g.visible = false; continue; } w.c.g.visible = true;
      const r = w.ruta, a = r[w.tramo], b = r[w.tramo + 1]; const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
      w.k += dt * w.v / L; if (w.k >= 1) { w.k = 0; w.tramo++; if (w.tramo >= r.length - 1) { w.tramo = 0; w.espera = 2 + Math.random() * 6; w.ruta = RUTAS[(RUTAS.indexOf(r) + 1 + Math.floor(Math.random() * 3)) % RUTAS.length]; continue; } }
      const x = a[0] + (b[0] - a[0]) * w.k, z = a[1] + (b[1] - a[1]) * w.k; w.c.g.position.set(x, 0, z); w.c.g.rotation.y = Math.atan2(b[0] - a[0], b[1] - a[1]);
      w.fase += dt * w.v * 5.2; const s = Math.sin(w.fase) * 0.5; if (w.c.legL) w.c.legL.rotation.x = s; if (w.c.legR) w.c.legR.rotation.x = -s; if (w.c.armL) w.c.armL.rotation.x = -s * 0.6; if (w.c.armR) w.c.armR.rotation.x = s * 0.6;
    }
    cabina.position.y = 1.2 + (Math.sin(t * 0.25) * 0.5 + 0.5) * (ALTO + 0.3);
  }
  return { update };
}

// Separación planta–almacén: muro de panel con una pasarela de cristal por la que pasan la cinta y las personas,
// con cortinas de lamas de PVC en las dos bocas que se apartan cuando pasa una caja.
export function crearPasarela({ G, K, ALTO, x = 80, z0 = -16, z1 = 16, za = -1.2, zb = 6.6 }) {
  const { std, box } = K; const P = new THREE.Group(); P.name = 'pasarela'; G.add(P);
  const panel = std(0x3b4252, { metalness: 0.4, roughness: 0.55 });
  box(0.3, ALTO, za - z0, panel, x, ALTO / 2, (z0 + za) / 2, P); box(0.3, ALTO, z1 - zb, panel, x, ALTO / 2, (zb + z1) / 2, P);
  box(0.3, ALTO - 3.4, zb - za, panel, x, 3.4 + (ALTO - 3.4) / 2, (za + zb) / 2, P);
  const vid = new THREE.MeshPhysicalMaterial({ color: 0xbfe0ff, roughness: 0.04, metalness: 0.1, transparent: true, opacity: 0.18, side: THREE.DoubleSide, depthWrite: false });
  const L = 5.0, x0 = x - L / 2;
  for (const z of [za, zb]) { const m = box(L, 3.2, 0.05, vid, x, 1.6, z, P, false); m.renderOrder = 3; }
  const tejado = box(L, 0.05, zb - za, vid, x, 3.25, (za + zb) / 2, P, false); tejado.renderOrder = 3;
  const marco = std(0x232831, { metalness: 0.85, roughness: 0.3 });
  for (const xx of [x0, x0 + L / 2, x0 + L]) { for (const z of [za, zb]) box(0.1, 3.3, 0.1, marco, xx, 1.65, z, P); box(0.1, 0.1, zb - za, marco, xx, 3.28, (za + zb) / 2, P); }
  box(L, 0.04, 0.1, K.glowM(0x5ce8ff, 2), x, 0.03, za + 0.15, P, false); box(L, 0.04, 0.1, K.glowM(0x5ce8ff, 2), x, 0.03, zb - 0.15, P, false);
  // cortinas de lamas
  const lamaM = new THREE.MeshStandardMaterial({ color: 0xcfe9ff, transparent: true, opacity: 0.42, roughness: 0.15, side: THREE.DoubleSide, depthWrite: false });
  const lamas = [];
  for (const xb of [x0, x0 + L]) for (let z = za + 0.12; z < zb - 0.08; z += 0.2) { const piv = new THREE.Group(); piv.position.set(xb, 3.2, z); P.add(piv);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.22, 3.15), lamaM); m.position.y = -1.575; m.rotation.y = Math.PI / 2; m.renderOrder = 4; piv.add(m); lamas.push({ piv, z, xb, f: Math.random() * 6 }); }
  const rotTex = (() => { const c = document.createElement('canvas'); c.width = 512; c.height = 96; const g = c.getContext('2d'); g.fillStyle = '#14171e'; g.fillRect(0, 0, 512, 96); g.fillStyle = '#5ce8ff'; g.font = '900 44px "Chakra Petch", Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('PASARELA → ALMACÉN', 256, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  for (const s of [-1, 1]) { const r = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 0.64), new THREE.MeshBasicMaterial({ map: rotTex, toneMapped: false })); r.position.set(x + s * 0.17, 3.9, (za + zb) / 2); r.rotation.y = s * Math.PI / 2; P.add(r); }
  let t = 0;
  // cajas: posiciones x,z de las cajas de la línea cerca de la pasarela (las da linea.js)
  return { update(dt, cajas = []) { t += dt;
    for (const l of lamas) { let emp = 0; for (const c of cajas) { const dx = Math.abs(c.x - l.xb), dz = Math.abs(c.z - l.z); if (dx < 0.7 && dz < 0.45) emp = Math.max(emp, (0.7 - dx) / 0.7); }
      l.a = (l.a || 0) + ((emp * 0.9 + Math.sin(t * 1.3 + l.f) * 0.03) - (l.a || 0)) * Math.min(1, dt * 8); l.piv.rotation.z = l.a; } } };
}
