// Mega Fábrica de contenido: el rascacielos de al lado, unido a la oficina por una pasarela de cristal.
// Secciones: Reels · TikTok · Shorts (verticales) y Largo (un puesto por canal), sala de control,
// granja de render, estación de miniaturas y cinta transportadora con los vídeos terminados.
import * as THREE from 'three';

export const FX = 56, FZ = 0;            // centro de la planta de la fábrica
const X0 = 32, X1 = 80, Z0 = -16, Z1 = 16, ALTO = 6.4;

export const SECCIONES = [
  { id: 'reels',  nombre: 'REELS',  sub: 'Instagram', color: '#ff4fa3', x0: 34, x1: 45 },
  { id: 'tiktok', nombre: 'TIKTOK', sub: 'TikTok',    color: '#25f4ee', x0: 45, x1: 56 },
  { id: 'shorts', nombre: 'SHORTS', sub: 'YouTube',   color: '#ff3b3b', x0: 56, x1: 67 },
  { id: 'largo',  nombre: 'LARGO',  sub: 'Canales',   color: '#f7b955', x0: 67, x1: 79 },
];

const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, metalness: 0.1, ...o });
const glowM = (c, k = 1.6) => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: k, roughness: 0.4 });
function box(w, h, d, mat, x, y, z, p, sombra = true) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); m.castShadow = sombra; m.receiveShadow = true; p.add(m); return m; }
function cyl(rt, rb, h, mat, x, y, z, p, seg = 20) { const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat); m.position.set(x, y, z); m.castShadow = true; p.add(m); return m; }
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
  { id: 'alba',  nombre: 'Alba',  puesto: 'Guionista de Reels',        sec: 'reels',  look: { skin: '#f0c8a8', hair: 'long', hairC: '#3b1f12', top: 'sweater', topC: '#c2417f', pants: '#1f1f2a', shoes: '#f5f5f5' } },
  { id: 'bruno', nombre: 'Bruno', puesto: 'Montador 3D de Reels',      sec: 'reels',  look: { skin: '#c99872', hair: 'short', hairC: '#151515', top: 'hoodie', topC: '#3a2440', pants: '#20222c', shoes: '#ffffff', headset: true } },
  { id: 'kira',  nombre: 'Kira',  puesto: 'Guionista de TikTok',       sec: 'tiktok', look: { skin: '#e9c0a0', hair: 'ponytail', hairC: '#111111', top: 'shirt', topC: '#1fb5b0', pants: '#1c1e28', shoes: '#111111' } },
  { id: 'dani',  nombre: 'Dani',  puesto: 'Montador 3D de TikTok',     sec: 'tiktok', look: { skin: '#b07c58', hair: 'curly', hairC: '#1a1a1a', top: 'hoodie', topC: '#c8264a', pants: '#22242e', shoes: '#f0f0f0', glasses: true } },
  { id: 'hugo',  nombre: 'Hugo',  puesto: 'Guionista de Shorts',       sec: 'shorts', look: { skin: '#f2cfb3', hair: 'short', hairC: '#6b4423', top: 'blazer', topC: '#7a1f1f', pants: '#1a1c22', shoes: '#2a2a2a', beard: true } },
  { id: 'sol',   nombre: 'Sol',   puesto: 'Montadora 3D de Shorts',    sec: 'shorts', look: { skin: '#d9a57f', hair: 'bun', hairC: '#b5651d', top: 'sweater', topC: '#2b2b33', pants: '#202330', shoes: '#efe7dc', headset: true } },
  { id: 'marco', nombre: 'Marco', puesto: 'Showrunner de vídeo largo', sec: 'largo',  look: { skin: '#c48d64', hair: 'short', hairC: '#2a2a2a', top: 'blazer', topC: '#3b3226', pants: '#1c1d24', shoes: '#4a3424', glasses: true } },
  { id: 'elsa',  nombre: 'Elsa',  puesto: 'Guionista de vídeo largo',  sec: 'largo',  look: { skin: '#efc39f', hair: 'long', hairC: '#c9a227', top: 'blazer', topC: '#5a4a2a', pants: '#1f1f2a', shoes: '#1a1a1a' } },
  { id: 'gael',  nombre: 'Gael',  puesto: 'Montador 3D de vídeo largo', sec: 'largo', look: { skin: '#a8754f', hair: 'curly', hairC: '#111111', top: 'hoodie', topC: '#4a3a18', pants: '#22242e', shoes: '#ffffff', headset: true } },
  { id: 'mia',   nombre: 'Mía',   puesto: 'Miniaturas y portadas',     sec: 'mini',   look: { skin: '#e8b996', hair: 'ponytail', hairC: '#5a2d82', top: 'shirt', topC: '#e6e0d4', pants: '#34405e', shoes: '#ffffff' } },
  { id: 'muse',  nombre: 'Muse',  puesto: 'Operaciones y calendario',  sec: 'control', look: { skin: '#f0cdb0', hair: 'bun', hairC: '#20140d', top: 'blazer', topC: '#1e3a5f', pants: '#1a1c26', shoes: '#151515', glasses: true } },
  { id: 'teo',   nombre: 'Teo',   puesto: 'Control de calidad',        sec: 'control', look: { skin: '#d8a982', hair: 'short', hairC: '#3a2a1a', top: 'sweater', topC: '#2f4a3f', pants: '#1c1f26', shoes: '#2a2a2a' } },
];

export function crearFabrica({ scene, makeCharacter, sky = null, drop = 150 }) {
  const G = new THREE.Group(); G.name = 'fabrica'; scene.add(G);
  // 1) Quita del skyline las torres que ocuparían el solar
  if (sky) { const caja = new THREE.Box3(new THREE.Vector3(X0 - 8, -drop - 10, Z0 - 8), new THREE.Vector3(X1 + 8, 60, Z1 + 8)); const b = new THREE.Box3();
    sky.traverse(o => { if (o.isMesh && !o.isInstancedMesh) { b.setFromObject(o); if (b.intersectsBox(caja)) o.visible = false; } }); }

  // 2) Torre bajo la fábrica, a juego con el skyline
  const ft = fachadaTex(777); ft.map.repeat.set(4, 12); ft.em.repeat.copy(ft.map.repeat);
  const torreM = new THREE.MeshStandardMaterial({ map: ft.map, emissive: 0xffffff, emissiveMap: ft.em, emissiveIntensity: 0.85, roughness: 0.35, metalness: 0.5 });
  box(X1 - X0, drop, Z1 - Z0, torreM, FX, -drop / 2 - 0.3, FZ, G, false);
  box(X1 - X0 + 0.6, 0.6, Z1 - Z0 + 0.6, std(0x1a1c22, { metalness: 0.7, roughness: 0.3 }), FX, -0.3, FZ, G);

  // 3) Planta: suelo, techo, paredes de cristal, estructura
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(X1 - X0, Z1 - Z0), std(0xffffff, { map: pisoTex, roughness: 0.32, metalness: 0.2 }));
  suelo.rotation.x = -Math.PI / 2; suelo.position.set(FX, 0.005, FZ); suelo.receiveShadow = true; G.add(suelo);
  const vidrio = new THREE.MeshPhysicalMaterial({ color: 0x9fc3ff, metalness: 0, roughness: 0.05, transmission: 0.0, transparent: true, opacity: 0.1, side: THREE.DoubleSide, depthWrite: false });
  const acero = std(0x2a2e38, { metalness: 0.85, roughness: 0.32 });
  const frente = new THREE.Group(); G.add(frente);
  const vg = (w, d, x, z, p = G) => { const m = box(w, ALTO, d, vidrio, x, ALTO / 2, z, p, false); m.receiveShadow = false; m.renderOrder = 2; };
  vg(X1 - X0, 0.06, FX, Z1, frente); vg(X1 - X0, 0.06, FX, Z0); vg(0.06, Z1 - Z0, X1, FZ);
  vg(0.06, (Z1 - Z0) / 2 - 2, X0, Z0 + ((Z1 - Z0) / 2 - 2) / 2); vg(0.06, (Z1 - Z0) / 2 - 2, X0, Z1 - ((Z1 - Z0) / 2 - 2) / 2);
  for (let x = X0; x <= X1 + 0.01; x += 4) for (const z of [Z0, Z1]) box(0.16, ALTO, 0.16, acero, x, ALTO / 2, z, z === Z1 ? frente : G);
  for (let z = Z0; z <= Z1 + 0.01; z += 4) box(0.16, ALTO, 0.16, acero, X1, ALTO / 2, z, G);
  // Techo con cerchas y lucernario
  const techo = new THREE.Group(); G.add(techo);
  box(X1 - X0, 0.25, Z1 - Z0, std(0x15171d, { roughness: 0.8 }), FX, ALTO + 0.12, FZ, techo, false);
  for (let x = X0 + 2; x < X1; x += 4) { box(0.18, 0.5, Z1 - Z0, acero, x, ALTO - 0.25, FZ, techo, false); }
  const barraLuz = glowM(0xfff4e0, 2.2);
  for (let x = X0 + 4; x < X1; x += 4) for (const z of [-9, -3, 3, 9]) box(2.6, 0.05, 0.12, barraLuz, x, ALTO - 0.55, z, techo, false);
  // remate exterior con letrero luminoso en la azotea
  const corona = neon('MEGA FÁBRICA', null, '#5ce8ff', 14, 3.2); corona.position.set(FX, ALTO + 2.0, Z1 + 0.2); techo.add(corona);
  // Luces de la planta
  const amb = new THREE.HemisphereLight(0xdfe8ff, 0x1a1c24, 0.65); amb.position.set(FX, 6, FZ); G.add(amb);
  const luces = [];
  for (const x of [38, 50, 62, 74]) { const l = new THREE.PointLight(0xfff0dc, 16, 18, 1.5); l.position.set(x, ALTO - 0.8, -4); G.add(l); luces.push(l); }
  for (const x of [42, 58, 72]) { const l = new THREE.PointLight(0xcfe0ff, 12, 16, 1.5); l.position.set(x, ALTO - 0.8, 9); G.add(l); luces.push(l); }

  // 4) Pasarela de cristal desde la oficina (x=18) hasta la fábrica (x=32)
  const pas = new THREE.Group(); G.add(pas);
  box(X0 - 18.2, 0.2, 3.2, std(0x2c2f37, { metalness: 0.6, roughness: 0.35 }), (X0 + 18.2) / 2, -0.1, 0.2, pas);
  for (const z of [-1.4, 1.8]) { const m = box(X0 - 18.2, 2.9, 0.05, vidrio, (X0 + 18.2) / 2, 1.45, z, pas, false); m.renderOrder = 2; }
  const techoP = box(X0 - 18.2, 0.05, 3.2, vidrio, (X0 + 18.2) / 2, 2.95, 0.2, pas, false); techoP.renderOrder = 2;
  for (let x = 19; x < X0; x += 2.2) { box(0.08, 3, 0.08, acero, x, 1.5, -1.4, pas); box(0.08, 3, 0.08, acero, x, 1.5, 1.8, pas); box(0.08, 0.08, 3.2, acero, x, 2.95, 0.2, pas); }
  const tiraP = glowM(0x5ce8ff, 2.2); box(X0 - 18.2, 0.03, 0.06, tiraP, (X0 + 18.2) / 2, 0.02, -1.3, pas, false); box(X0 - 18.2, 0.03, 0.06, tiraP, (X0 + 18.2) / 2, 0.02, 1.7, pas, false);
  const cartelEntrada = neon('MEGA FÁBRICA', 'de contenido', '#5ce8ff', 6.4, 1.9); cartelEntrada.position.set(X0 + 0.15, 4.4, 0.2); cartelEntrada.rotation.y = Math.PI / 2; G.add(cartelEntrada);
  const cartelPas = neon('FÁBRICA →', null, '#5ce8ff', 2.6, 0.75); cartelPas.position.set(18.6, 2.45, 0.2); cartelPas.rotation.y = Math.PI / 2; G.add(cartelPas);

  // 5) Secciones verticales + largo
  const pantallasSec = {}, monitores = {}, carteles = {};
  for (const s of SECCIONES) {
    const cx = (s.x0 + s.x1) / 2, col = new THREE.Color(s.color);
    // franja de luz en el suelo y moqueta de sección
    const moq = new THREE.Mesh(new THREE.PlaneGeometry(s.x1 - s.x0 - 0.6, 14), std(new THREE.Color(s.color).multiplyScalar(0.07).getHex(), { roughness: 0.95 }));
    moq.rotation.x = -Math.PI / 2; moq.position.set(cx, 0.012, -7.6); moq.receiveShadow = true; G.add(moq);
    box(s.x1 - s.x0 - 0.6, 0.02, 0.08, glowM(col.getHex(), 2.4), cx, 0.02, -0.55, G, false);
    // pared de fondo de sección con pantalla vertical gigante
    box(s.x1 - s.x0 - 0.2, ALTO - 0.6, 0.2, std(0x14161c, { roughness: 0.7 }), cx, (ALTO - 0.6) / 2, Z0 + 0.25, G);
    const vert = s.id !== 'largo';
    const P = pantalla(vert ? 2.3 : 5.2, vert ? 4.1 : 2.9, vert ? 540 : 1280, vert ? 960 : 720, (g, W, H) => dibujarEspera(g, W, H, s));
    P.position.set(cx, vert ? 2.75 : 3.0, Z0 + 0.42); G.add(P); pantallasSec[s.id] = P;
    const sg = neon(s.nombre, s.sub, s.color, 4.2, 1.25); sg.position.set(cx, ALTO - 1.0, Z0 + 0.4); G.add(sg); carteles[s.id] = sg;
    const glowL = new THREE.PointLight(col.getHex(), 7, 9, 1.8); glowL.position.set(cx, 3, Z0 + 2); G.add(glowL);
    // puestos
    const puestos = s.id === 'largo' ? [[-3.6, -9.5], [0, -9.5], [3.6, -9.5], [-3.6, -5], [0, -5], [3.6, -5]] : [[-2.4, -8], [2.4, -8], [0, -4.2]];
    monitores[s.id] = puestos.map(([dx, dz], i) => mesa(G, cx + dx, dz, s.color, vert, i));
  }
  // 6) Estación de miniaturas (frente, izquierda) y sala de control (frente, centro)
  const miniP = pantalla(3.2, 1.8, 1280, 720, (g, W, H) => dibujarEspera(g, W, H, { nombre: 'MINIATURAS', color: '#b38cff', sub: 'Portadas 16:9 y 9:16' }));
  miniP.position.set(37.5, 2.4, 9.5); miniP.rotation.y = Math.PI / 2; G.add(miniP);
  const sgM = neon('MINIATURAS', null, '#b38cff', 3.2, 0.9); sgM.position.set(X0 + 0.3, 4.6, 9.5); sgM.rotation.y = Math.PI / 2; G.add(sgM);
  monitores.mini = [mesa(G, 39.5, 9.5, '#b38cff', false, 0, Math.PI / 2)];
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
  // 8) Cinta transportadora con los vídeos terminados (de Largo a Publicación)
  const cinta = new THREE.Group(); G.add(cinta);
  box(40, 0.12, 1.1, std(0x16181e, { metalness: 0.4, roughness: 0.5 }), 56, 0.75, 4.2, cinta);
  for (const z of [3.62, 4.78]) box(40, 0.08, 0.06, glowM(0x5ce8ff, 1.4), 56, 0.83, z, cinta, false);
  for (let x = 37; x <= 75; x += 3) { box(0.1, 0.75, 0.1, acero, x, 0.37, 3.75, cinta); box(0.1, 0.75, 0.1, acero, x, 0.37, 4.65, cinta); }
  const arco = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 12, 40, Math.PI), glowM(0x34d399, 2.4)); arco.position.set(36.4, 0.8, 4.2); arco.rotation.y = Math.PI / 2; G.add(arco);
  const sgP = neon('PUBLICAR', null, '#34d399', 2.2, 0.62); sgP.position.set(36.4, 2.75, 4.2); sgP.rotation.y = Math.PI / 2; G.add(sgP);
  const cajasCol = SECCIONES.map(s => s.color);
  const cajas = []; const cajaGeo = new THREE.BoxGeometry(0.32, 0.56, 0.06);
  for (let i = 0; i < 14; i++) { const c = new THREE.Mesh(cajaGeo, glowM(new THREE.Color(cajasCol[i % 4]).getHex(), 1.3)); c.position.set(75 - i * 2.85, 1.12, 4.2); c.rotation.y = Math.PI / 2; G.add(c); cajas.push(c); }
  // 9) Zona de descanso + plantas
  for (const [x, z] of [[33.5, -14], [33.5, 14], [78.5, -14], [78.5, 2], [47, 14.2], [69, 14.2]]) planta(G, x, z);
  const sofaM = std(0x2a2d3a, { roughness: 0.9 });
  box(3.2, 0.45, 1, sofaM, 44, 0.3, 13.4, G); box(3.2, 0.6, 0.25, sofaM, 44, 0.75, 13.85, G);
  box(3.2, 0.45, 1, sofaM, 72, 0.3, 13.4, G); box(3.2, 0.6, 0.25, sofaM, 72, 0.75, 13.85, G);

  // 10) Plantilla (todos Claude)
  const gente = [];
  const sitio = { reels: [[37.1, -7.2], [41.9, -7.2]], tiktok: [[48.1, -7.2], [52.9, -7.2]], shorts: [[59.1, -7.2], [63.9, -7.2]], largo: [[69.4, -8.7], [73, -8.7], [76.6, -4.2]], mini: [[40.3, 9.5]], control: [[57.1, 11.2], [58.9, 11.2]] };
  const usados = {};
  for (const p of PLANTILLA) {
    const lst = sitio[p.sec]; const k = usados[p.sec] = (usados[p.sec] || 0); usados[p.sec]++;
    const [x, z] = lst[k % lst.length];
    let c = null; try { c = makeCharacter ? makeCharacter(p.look, '#e0835c') : null; } catch (e) { c = null; }
    if (!c) continue;
    c.g.position.set(x, 0, z); c.g.rotation.y = p.sec === 'mini' ? -Math.PI / 2 : p.sec === 'control' ? 0 : Math.PI;
    
    c.g.traverse(o => { if (o.isMesh) o.castShadow = true; });
    c.g.userData.fabrica = p.id; G.add(c.g); gente.push({ p, c, fase: Math.random() * 10 });
  }

  const vistas = {
    fabrica: { pos: new THREE.Vector3(56, 30, 36), target: new THREE.Vector3(56, 0, -0.5) },
    reels:   { pos: new THREE.Vector3(39.5, 5.6, 6.5), target: new THREE.Vector3(39.5, 2.3, -12) },
    tiktok:  { pos: new THREE.Vector3(50.5, 5.6, 6.5), target: new THREE.Vector3(50.5, 2.3, -12) },
    shorts:  { pos: new THREE.Vector3(61.5, 5.6, 6.5), target: new THREE.Vector3(61.5, 2.3, -12) },
    largo:   { pos: new THREE.Vector3(73, 6.2, 8), target: new THREE.Vector3(73, 2.3, -12) },
    control: { pos: new THREE.Vector3(58, 4.4, 1.5), target: new THREE.Vector3(58, 2.4, 15) },
    mini:    { pos: new THREE.Vector3(45, 3.2, 9.5), target: new THREE.Vector3(37, 2.2, 9.5) },
  };
  const estado = { parrilla: null, kpi: {} };
  let t = 0;
  function update(dt) {
    t += dt; techo.visible = frente.visible = document.body.dataset.nivel === 'edificio';
    for (const c of cajas) { c.position.x -= dt * 1.1; if (c.position.x < 36.4) c.position.x += 14 * 2.85; c.visible = c.position.x > 36.6; }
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
  };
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
