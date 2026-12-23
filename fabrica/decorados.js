// Mega Fábrica · decorados (fondos) y objetos protagonistas, hechos con primitivas.
import { THREE, V, col, hex, toon, basico, metal, brillo, malla, caja, esfera, cil, geo, contorno, textura, cartel, plano, cielo, luces, suelo, rnd, rrect, fuente, INKC, chispas, gradiente } from './kit3d.js';

export const FONDOS = ['estudio', 'oficina', 'calle', 'ciudad', 'selva', 'desierto', 'espacio', 'playa', 'noche'];

function ventanas(cBase = '#5b6b8a', luz = '#ffe39a', prob = .35, seed = 1, cols = 4, filas = 8) {
  const r = rnd(seed);
  return textura((g, w, h) => {
    g.fillStyle = cBase; g.fillRect(0, 0, w, h);
    const cw = w / cols, ch = h / filas;
    for (let i = 0; i < cols; i++) for (let j = 0; j < filas; j++) {
      g.fillStyle = r() < prob ? luz : '#26304a'; g.fillRect(i * cw + cw * .18, j * ch + ch * .2, cw * .64, ch * .6);
      g.fillStyle = 'rgba(255,255,255,.18)'; g.fillRect(i * cw + cw * .18, j * ch + ch * .2, cw * .64, ch * .08);
    }
  }, 128, 256);
}
function edificio(S, x, z, w, h, d, base, seed, { luz = '#ffe39a', prob = .3, emis = false } = {}) {
  const t = ventanas(base, luz, prob, seed, Math.max(2, Math.round(w / 1.6)), Math.max(3, Math.round(h / 1.8)));
  const mat = emis ? new THREE.MeshBasicMaterial({ map: t }) : new THREE.MeshToonMaterial({ map: t, gradientMap: gradiente() });
  const m = new THREE.Mesh(geo('caja'), mat); m.scale.set(w, h, d); m.position.set(x, h / 2, z); m.castShadow = true; m.receiveShadow = true; contorno(m, 1 + .12 / Math.min(w, d)); S.add(m);
  const tj = caja(w * 1.04, .4, d * 1.04, col(base).multiplyScalar(.7)); tj.position.set(x, h + .2, z); S.add(tj);
  return m;
}
function arbol(S, x, z, s = 1, c = '#4f9a3c', tipo = 0) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
  const tr = cil(.3, .42, 3, '#7a4f2a'); tr.position.y = 1.5; g.add(tr);
  if (tipo === 1) { for (let i = 0; i < 3; i++) { const c_ = malla(geo('cono', 14), col(c).multiplyScalar(1 - i * .08), { s: [2.2 - i * .5, 2.4, 2.2 - i * .5] }); c_.position.y = 3.6 + i * 1.3; g.add(c_); } }
  else { const a = esfera(1.9, c); a.position.y = 4.6; g.add(a); const b = esfera(1.3, col(c).multiplyScalar(1.1)); b.position.set(.9, 5.6, .4); g.add(b); const d = esfera(1.2, col(c).multiplyScalar(.9)); d.position.set(-1, 5.2, -.3); g.add(d); }
  return g;
}
function palmera(S, x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.scale.setScalar(s); S.add(g);
  for (let i = 0; i < 7; i++) { const sg = cil(.32 - i * .02, .36 - i * .02, 1.05, '#9a6a3a'); sg.position.set(i * .12, .5 + i * 1.0, 0); sg.rotation.z = -.05; g.add(sg); }
  for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; const h = malla(geo('esfera', 14, 8), '#3f9a4a', { s: [2.6, .22, .7] }); h.position.set(.85 + Math.cos(a) * 1.9, 7.1 - .5, Math.sin(a) * 1.9); h.rotation.y = -a; h.rotation.z = -.35; g.add(h); }
  return g;
}
function farola(S, x, z, luzOn = false) {
  const p = cil(.12, .16, 7, '#2a2a36'); p.position.set(x, 3.5, z); S.add(p);
  const b = cil(.5, .3, .5, '#2a2a36'); b.position.set(x, 7.1, z); S.add(b);
  const l = new THREE.Mesh(geo('esfera', 12, 8), luzOn ? brillo('#ffd890', 3) : basico('#fff4d0')); l.scale.setScalar(.32); l.position.set(x, 6.75, z); S.add(l);
  if (luzOn) { const pl = new THREE.PointLight(0xffc870, 30, 16, 1.6); pl.position.set(x, 6.3, z); S.add(pl); }
}

// construye un fondo en S (escena); devuelve { anim(t) }
export function fondo(S, nombre = 'estudio', pal = [], op = {}) {
  const P = (i, d) => pal[i] || d;
  const r = rnd(op.seed || 11);
  const anims = [];
  switch (nombre) {
    case 'oficina': {
      cielo(S, { arriba: '#8fc4ff', horizonte: '#e8f2ff' });
      luces(S, { sol: 1.6, hemi: 1.3, hemiA: '#fff4e6', hemiB: '#7a6a5a', dir: V(-10, 20, 14) });
      const pared = P(4, '#e9e1d2');
      const tx = textura((g, w, h) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#b98b5a' : '#a97b4c'; g.fillRect(i * w / 8, j * h / 8, w / 8, h / 8); } }, 256, 256, { rep: [10, 10] });
      suelo(S, 0, { tam: 80, tex: tx });
      const fondoP = caja(60, 18, .6, pared, { borde: 0 }); fondoP.position.set(0, 9, -10); S.add(fondoP);
      const zocalo = caja(60, .8, .8, '#7a5a3a', { borde: 0 }); zocalo.position.set(0, .4, -9.7); S.add(zocalo);
      for (const s of [-1, 1]) { const lat = caja(.6, 18, 40, col(pared).multiplyScalar(.92), { borde: 0 }); lat.position.set(s * 16, 9, 8); S.add(lat); }
      // ventana con ciudad
      const vista = plano(12, 7, textura((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7ab8f5'); gr.addColorStop(1, '#d9ecff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const q = rnd(4); for (let i = 0; i < 14; i++) { const bw = 30 + q() * 50, bh = 60 + q() * 160, bx = i * 40 - 10; g.fillStyle = ['#8aa0c0', '#7890b4', '#9cb0cc'][i % 3]; g.fillRect(bx, h - bh, bw, bh); g.fillStyle = 'rgba(255,255,255,.5)'; for (let y = h - bh + 8; y < h - 6; y += 14) for (let x = bx + 5; x < bx + bw - 6; x += 10) g.fillRect(x, y, 5, 7); } }, 512, 300), { alpha: false }); vista.position.set(-5, 9.5, -9.6); S.add(vista);
      const marco = caja(12.6, .5, .5, '#f6f2ea'); marco.position.set(-5, 6, -9.5); S.add(marco); const m2 = marco.clone(); m2.position.y = 13; S.add(m2);
      for (const x of [-11.2, -5, 1.2]) { const v = caja(.4, 7.4, .5, '#f6f2ea'); v.position.set(x, 9.5, -9.5); S.add(v); }
      // estantería + cuadro + reloj
      const est = caja(5, 6, 1.4, '#8a5a35'); est.position.set(8.5, 3, -9); S.add(est);
      for (let i = 0; i < 9; i++) { const l = caja(.45, 1.3 + r() * .4, 1, ['#d64545', '#3d6fd8', '#f2b33a', '#2f9e60', '#7b3fa0'][i % 5]); l.position.set(6.6 + i * .48, (i < 5 ? 1.3 : 4.1) + .15, -8.6); S.add(l); }
      const cuadro = plano(4.2, 3, cartel('IDEAS', { w: 512, h: 380, fondo: P(0, '#ffd83a'), size: 120, radio: 10 }), { luz: true }); cuadro.position.set(9, 10.5, -9.6); S.add(cuadro);
      const rel = cil(1.2, 1.2, .3, '#ffffff'); rel.rotation.x = Math.PI / 2; rel.position.set(3.5, 13.5, -9.5); S.add(rel);
      const ag = caja(.12, .9, .1, INKC, { borde: 0 }); ag.position.set(3.5, 13.5, -9.25); S.add(ag); anims.push(t => { ag.rotation.z = -t * 2; ag.position.set(3.5 + Math.sin(t * 2) * .4, 13.5 + Math.cos(t * 2) * .4, -9.25); });
      // mesa con monitor
      const mesa = caja(7, .35, 3, '#c79a62'); mesa.position.set(-6.5, 3.3, -6); S.add(mesa);
      for (const [a, b] of [[-3.2, -1.2], [3.2, -1.2], [-3.2, 1.2], [3.2, 1.2]]) { const p = caja(.25, 3.2, .25, '#5a3a20'); p.position.set(-6.5 + a, 1.6, -6 + b); S.add(p); }
      const mon = caja(3.6, 2.3, .25, '#22202c', { r: .08 }); mon.position.set(-6.5, 5, -6.6); S.add(mon);
      const pant = plano(3.3, 2, textura((g, w, h) => { g.fillStyle = '#1b1f3b'; g.fillRect(0, 0, w, h); const q = rnd(8); for (let i = 0; i < 9; i++) { g.fillStyle = ['#ff8a5c', '#7ad6ff', '#c9a6ff', '#ffd83a'][i % 4]; g.fillRect(14 + (i % 3) * 10, 14 + i * 13, 60 + q() * 150, 7); } }, 256, 160), { alpha: false }); pant.material.color.setScalar(1.6); pant.position.set(-6.5, 5, -6.46); S.add(pant);
      const pie = caja(.3, 1, .3, '#22202c'); pie.position.set(-6.5, 3.9, -6.7); S.add(pie);
      // planta
      const mac = cil(.8, .6, 1.4, '#e06a4a'); mac.position.set(5, .7, -6); S.add(mac);
      for (let i = 0; i < 6; i++) { const h = malla(geo('esfera', 12, 8), '#3f9a4a', { s: [.4, 1.6, .25] }); const a = i / 6 * Math.PI * 2; h.position.set(5 + Math.cos(a) * .5, 2.3, -6 + Math.sin(a) * .5); h.rotation.set(Math.sin(a) * .4, a, Math.cos(a) * .4); S.add(h); }
      // luz cálida de techo
      const pl = new THREE.PointLight(0xffe2b0, 60, 40, 1.5); pl.position.set(0, 14, 2); S.add(pl);
      break;
    }
    case 'calle': case 'ciudad': {
      const tarde = nombre === 'ciudad';
      cielo(S, tarde ? { arriba: '#3a4fa8', horizonte: '#ffb27a', sol: V(-.3, .08, -1) } : { arriba: '#4d9cf0', horizonte: '#dff0ff', sol: V(.5, .5, -1) });
      luces(S, tarde ? { sol: 2.2, colorSol: '#ffcf9e', hemiA: '#a8b8ff', hemiB: '#7a5a4a', dir: V(-20, 18, -10), area: 26 } : { area: 26 });
      S.fog = new THREE.Fog(tarde ? 0xe8a888 : 0xcfe4ff, 60, 220);
      suelo(S, '#8a8f98', { tam: 400 });
      const asf = caja(12, .1, 300, '#3a3d48', { borde: 0 }); asf.position.set(0, .05, -100); asf.rotation.y = 0; S.add(asf);
      for (let z = 6; z > -200; z -= 6) { const l = caja(.3, .12, 2.6, '#f4f0e0', { borde: 0 }); l.position.set(0, .1, z); S.add(l); }
      for (const s of [-1, 1]) { const ac = caja(5, .35, 300, '#c9c4b8', { borde: 0 }); ac.position.set(s * 8.5, .18, -100); S.add(ac); }
      const cols = ['#e07a5f', '#f2cc8f', '#81b29a', '#6d7fcc', '#d4a5a5', '#a8dadc'];
      for (const s of [-1, 1]) for (let i = 0; i < 12; i++) {
        const h = tarde ? 14 + r() * 30 : 8 + r() * 10, w = 7 + r() * 3;
        edificio(S, s * (15 + w / 2), 6 - i * 11, w, h, 9, cols[(i * 3 + (s > 0 ? 1 : 0)) % cols.length], i * 7 + (s > 0 ? 3 : 0), { prob: tarde ? .45 : .2 });
      }
      if (tarde) for (let i = 0; i < 16; i++) edificio(S, -60 + i * 8, -150 - r() * 20, 7, 30 + r() * 50, 8, '#4a4f78', 100 + i, { prob: .5, emis: true });
      for (let z = 4; z > -80; z -= 14) { farola(S, -6.6, z, tarde); farola(S, 6.6, z - 7, tarde); }
      for (let z = -2; z > -80; z -= 18) { arbol(S, 9, z, .8); arbol(S, -9, z - 9, .8); }
      // coche aparcado
      const coche = objeto('coche', { color: P(1, '#e04a4a') }); coche.scale.setScalar(.9); coche.position.set(-4.2, 0, -8); coche.rotation.y = Math.PI / 2; S.add(coche);
      break;
    }
    case 'selva': {
      cielo(S, { arriba: '#5fa8d8', horizonte: '#e6f0c0', sol: V(.4, .4, -1) });
      luces(S, { sol: 2.4, colorSol: '#fff2c8', hemiA: '#cfeaff', hemiB: '#3a5a2a', area: 26 });
      S.fog = new THREE.Fog(0xbcd8a8, 40, 160);
      suelo(S, '#5f9a3e');
      for (let i = 0; i < 6; i++) { const m = esfera(40, ['#4f8a3c', '#5d9a44'][i % 2], { borde: 0 }); m.scale.set(40, 16, 30); m.position.set(-120 + i * 50, -6, -140); S.add(m); }
      for (let i = 0; i < 38; i++) { const a = r() * Math.PI - Math.PI, d = 9 + r() * 40; const x = Math.cos(a) * d * 1.4, z = Math.sin(a) * d - 4; if (Math.abs(x) < 6 && z > -8) continue; (i % 3 === 0 ? palmera(S, x, z, .8 + r() * .5) : arbol(S, x, z, .9 + r() * .7, ['#3f8a34', '#4f9a3c', '#2f7a3a'][i % 3], i % 4 === 1 ? 1 : 0)); }
      for (let i = 0; i < 24; i++) { const h = malla(geo('esfera', 10, 8), '#3e8a3a', { s: [1.2, .7, 1.2] }); h.position.set((r() - .5) * 30, .3, -3 - r() * 16); S.add(h); }
      for (let i = 0; i < 6; i++) { const f = esfera(.3, ['#ff4d6d', '#ffd83a', '#ff8a1f'][i % 3]); f.position.set((r() - .5) * 14, .7, -2 - r() * 6); S.add(f); }
      break;
    }
    case 'desierto': {
      cielo(S, { arriba: '#3f8fe8', horizonte: '#ffe0a8', sol: V(.6, .35, -1) });
      luces(S, { sol: 2.8, colorSol: '#fff0d0', hemiA: '#ffe8c8', hemiB: '#b8864a', area: 26 });
      S.fog = new THREE.Fog(0xf2d8a8, 60, 260);
      suelo(S, '#e8c27a');
      for (let i = 0; i < 9; i++) { const m = esfera(1, ['#e2b86a', '#d9ad5c'][i % 2], { borde: 0 }); m.scale.set(30 + r() * 20, 6 + r() * 5, 20); m.position.set(-120 + i * 30, -2, -60 - r() * 60); S.add(m); }
      for (let i = 0; i < 3; i++) { const p = malla(geo('cono', 4), '#d8b070', { s: [14 - i * 3, 16 - i * 3, 14 - i * 3] }); p.rotation.y = Math.PI / 4; p.position.set(-50 + i * 22, (16 - i * 3) / 2, -130); S.add(p); }
      for (let i = 0; i < 9; i++) { const x = (r() - .5) * 50, z = -6 - r() * 40; if (Math.abs(x) < 5) continue; const c = new THREE.Group(); c.position.set(x, 0, z); const tr = cil(.5, .5, 4, '#3f9a5a'); tr.position.y = 2; c.add(tr); for (const s of [-1, 1]) { const b = cil(.35, .35, 1.6, '#3f9a5a'); b.position.set(s * .9, 2.4 + (s > 0 ? .5 : 0), 0); c.add(b); const bb = cil(.35, .35, .9, '#3f9a5a'); bb.rotation.z = Math.PI / 2; bb.position.set(s * .5, 1.7 + (s > 0 ? .5 : 0), 0); c.add(bb); } c.scale.setScalar(.8 + r() * .6); S.add(c); }
      for (let i = 0; i < 8; i++) { const ro = malla(geo('dodeca'), '#b88a5a', { s: .5 + r() }); ro.position.set((r() - .5) * 30, .3, -3 - r() * 20); S.add(ro); }
      break;
    }
    case 'espacio': {
      cielo(S, { arriba: '#05051a', horizonte: '#1a1240', abajo: '#05051a', estrellas: 900 });
      luces(S, { sol: 3.0, colorSol: '#ffffff', hemiA: '#6a7aff', hemiB: '#1a1030', hemi: .7, dir: V(-20, 16, 12), area: 26 });
      const sl = suelo(S, '#9a98a8'); sl.material = toon('#9a98a8');
      for (let i = 0; i < 12; i++) { const c = malla(geo('toro', .25, 8, 28), '#8a8898', { s: 1 + r() * 2.5, borde: 0 }); c.scale.y *= 1; c.rotation.x = Math.PI / 2; c.position.set((r() - .5) * 60, .05, -4 - r() * 50); c.scale.z = .5; S.add(c); }
      const pl = esfera(30, P(1, '#e0743a'), { borde: 1.02 }); pl.position.set(45, 50, -160); S.add(pl);
      const an = new THREE.Mesh(new THREE.RingGeometry(38, 52, 64), new THREE.MeshBasicMaterial({ color: col('#f2d8a0'), side: THREE.DoubleSide, transparent: true, opacity: .85 })); an.position.copy(pl.position); an.rotation.set(1.2, .3, .2); S.add(an);
      const ti = esfera(9, '#3d8ff0', { borde: 1.03 }); ti.position.set(-50, 38, -140); S.add(ti);
      const mo = esfera(1.3, '#cfcfd8'); mo.position.set(-36, 44, -120); S.add(mo);
      anims.push(t => { pl.rotation.y = t * .1; an.rotation.z = .2 + t * .02; });
      // bandera
      const ms = cil(.08, .08, 5, '#d0d0d8'); ms.position.set(4.5, 2.5, -4); S.add(ms);
      const ba = plano(2.4, 1.5, cartel('★', { w: 256, h: 160, fondo: P(0, '#ffd83a'), size: 110, radio: 6 }), { luz: true }); ba.position.set(5.75, 4.2, -4); S.add(ba);
      break;
    }
    case 'playa': {
      cielo(S, { arriba: '#2f8fe8', horizonte: '#cdeeff', sol: V(-.4, .3, -1) });
      luces(S, { sol: 2.7, hemiA: '#e8f6ff', hemiB: '#c8a070', area: 26 });
      suelo(S, '#f0d79a');
      const marT = textura((g, w, h) => { g.fillStyle = '#1f8fd0'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 3; for (let y = 8; y < h; y += 22) { g.beginPath(); for (let x = 0; x <= w; x += 8) g.lineTo(x, y + Math.sin(x * .1 + y) * 3); g.stroke(); } }, 256, 256, { rep: [20, 20] });
      const mar = new THREE.Mesh(geo('plano'), new THREE.MeshBasicMaterial({ map: marT })); mar.scale.set(600, 400, 1); mar.rotation.x = -Math.PI / 2; mar.position.set(0, .06, -214); S.add(mar);
      const espuma = caja(600, .08, 1.2, '#ffffff', { borde: 0 }); espuma.position.set(0, .1, -14.5); S.add(espuma);
      anims.push(t => { marT.offset.set(t * .02, t * .05); espuma.position.z = -14.5 + Math.sin(t * 1.3) * .6; });
      palmera(S, -9, -6, 1.1); palmera(S, 10, -9, 1.3); palmera(S, -14, -11, .9);
      const som = new THREE.Group(); const pa = cil(.1, .1, 5, '#f4f4f4'); pa.position.y = 2.5; som.add(pa);
      const tela = new THREE.Mesh(new THREE.ConeGeometry(3, 1.2, 12, 1, true), new THREE.MeshToonMaterial({ gradientMap: gradiente(), side: THREE.DoubleSide, map: textura((g, w, h) => { for (let i = 0; i < 12; i++) { g.fillStyle = i % 2 ? '#ffffff' : P(2, '#ff4d6d'); g.fillRect(i * w / 12, 0, w / 12, h); } }, 256, 32) })); contorno(tela, 1.03); tela.position.y = 5.2; som.add(tela); som.position.set(6, 0, -4); som.rotation.z = .1; S.add(som);
      const toalla = caja(2, .05, 3.6, P(0, '#ffd83a'), { borde: 0 }); toalla.position.set(5, .05, -2); S.add(toalla);
      const balon = esfera(.6, '#ffffff'); balon.position.set(-4, .6, -1); S.add(balon);
      anims.push(t => { balon.rotation.z = -t; });
      break;
    }
    case 'noche': {
      cielo(S, { arriba: '#070b24', horizonte: '#2a2f6a', estrellas: 700 });
      luces(S, { sol: 1.1, colorSol: '#9fb6ff', hemiA: '#4a5aa8', hemiB: '#141428', hemi: .9, dir: V(-14, 24, 10), area: 26 });
      S.fog = new THREE.Fog(0x1a1f4a, 50, 200);
      suelo(S, '#2e3350');
      const luna = new THREE.Mesh(geo('esfera', 32, 16), brillo('#fff6d8', 2.2)); luna.scale.setScalar(8); luna.position.set(-30, 60, -150); S.add(luna);
      for (let i = 0; i < 18; i++) edificio(S, -70 + i * 8, -50 - r() * 30, 7, 12 + r() * 30, 8, '#2a2f55', 200 + i, { prob: .55, emis: true, luz: '#ffd27a' });
      for (let z = 2; z > -40; z -= 12) { farola(S, -6, z, true); farola(S, 6, z - 6, true); }
      const banco = new THREE.Group(); const as = caja(4, .3, 1.2, '#8a5a35'); as.position.y = 1.3; banco.add(as); const re = caja(4, 1.2, .25, '#8a5a35'); re.position.set(0, 2.1, -.55); banco.add(re); for (const s of [-1, 1]) { const p = caja(.2, 1.3, 1, '#2a2a36'); p.position.set(s * 1.7, .65, 0); banco.add(p); } banco.position.set(-5, 0, -5); S.add(banco);
      break;
    }
    case 'estudio': default: {
      // ciclorama con degradado de la paleta + tiras LED
      const c1 = P(3, '#1b1f3b'), c2 = P(1, '#3d6fd8');
      cielo(S, { arriba: c1, horizonte: col(c2).lerp(col(c1), .35).getStyle(), abajo: c1 });
      luces(S, { sol: 2.2, colorSol: '#fff4e8', hemiA: '#e8eeff', hemiB: col(c1).multiplyScalar(.9).getStyle(), hemi: 1.3, dir: V(10, 24, 20), area: 20 });
      const cic = new THREE.Mesh(new THREE.CylinderGeometry(40, 40, 60, 64, 1, true, Math.PI * .3, Math.PI * 1.4), new THREE.MeshToonMaterial({ color: col(c2).lerp(col(c1), .55), gradientMap: gradiente(), side: THREE.BackSide }));
      cic.position.set(0, 29.9, 18); cic.receiveShadow = true; S.add(cic);
      const sl = suelo(S, col(c2).lerp(col(c1), .6), { tam: 120 });
      const pod = cil(7.5, 7.8, .5, col(c1).lerp(new THREE.Color(1, 1, 1), .15)); pod.position.y = .25; S.add(pod);
      const aro = new THREE.Mesh(geo('toro', .05, 8, 64), brillo(P(0, '#ffd83a'), 2.2)); aro.scale.setScalar(7.6); aro.rotation.x = Math.PI / 2; aro.position.y = .52; S.add(aro);
      const leds = [];
      for (let i = 0; i < 6; i++) { const a = [-.95, -.65, -.38, .38, .65, .95][i]; const t = new THREE.Mesh(geo('caja'), brillo(i % 2 ? P(0, '#ffd83a') : P(2, '#ff4d6d'), 1.8)); t.scale.set(.35, 26, .35); t.position.set(Math.sin(a) * 34, 14, 18 - Math.cos(a) * 34 + 1); S.add(t); leds.push(t); }
      const ch = chispas(S, 14, P(0, '#fff2b0'), { caja: [26, 14, 10], centro: V(0, 8, -10), tam: .4 }); anims.push(t => ch.dibujar(t));
      anims.push(t => leds.forEach((l, i) => { l.material.color.copy(col(i % 2 ? P(0, '#ffd83a') : P(2, '#ff4d6d'))).multiplyScalar(1.2 + Math.max(0, Math.sin(t * 2 + i)) * 1.2); }));
      break;
    }
  }
  return { anim: (t) => anims.forEach(f => f(t)) };
}

// ---------------- objetos protagonistas (≈ 4 unidades de alto, centrados en el origen) ----------------
export const OBJETOS = ['telefono', 'dinero', 'reloj', 'cohete', 'trofeo', 'bombilla', 'cerebro', 'corona', 'bomba', 'llave', 'libro', 'robot', 'ordenador', 'avion', 'coche', 'globo_terraqueo', 'calavera', 'corazon', 'rayo', 'lupa', 'diamante', 'regalo', 'microfono', 'camara', 'candado', 'estrella'];
const ALIAS = { movil: 'telefono', móvil: 'telefono', billetes: 'dinero', monedas: 'dinero', euro: 'dinero', dolar: 'dinero', mundo: 'globo_terraqueo', planeta: 'globo_terraqueo', globo: 'globo_terraqueo', portatil: 'ordenador', laptop: 'ordenador', pc: 'ordenador', idea: 'bombilla', cráneo: 'calavera', craneo: 'calavera', amor: 'corazon', corazón: 'corazon', energia: 'rayo', buscar: 'lupa', copa: 'trofeo', premio: 'trofeo', mic: 'microfono', micrófono: 'microfono', cámara: 'camara', joya: 'diamante', avión: 'avion' };
export function normalizarObjeto(n) { n = String(n || '').toLowerCase().trim().replace(/\s+/g, '_'); n = ALIAS[n] || n; return OBJETOS.includes(n) ? n : 'estrella'; }
function extruir(shape, prof, color, bevel = .12, mat = null) {
  const g = new THREE.ExtrudeGeometry(shape, { depth: prof, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 3, curveSegments: 24 }); g.center();
  return malla(g, color, { borde: 1.035, mat });
}
function formaCorazon(s = 1) { const x = 0, y = 0, h = new THREE.Shape(); h.moveTo(x, y - 1.6 * s); h.bezierCurveTo(x - .4 * s, y - 1.1 * s, x - 2 * s, y - .4 * s, x - 2 * s, y + .6 * s); h.bezierCurveTo(x - 2 * s, y + 1.6 * s, x - .6 * s, y + 2 * s, x, y + 1 * s); h.bezierCurveTo(x + .6 * s, y + 2 * s, x + 2 * s, y + 1.6 * s, x + 2 * s, y + .6 * s); h.bezierCurveTo(x + 2 * s, y - .4 * s, x + .4 * s, y - 1.1 * s, x, y - 1.6 * s); return h; }
function formaEstrella(R = 2, r = .9, n = 5) { const s = new THREE.Shape(); for (let i = 0; i <= n * 2; i++) { const a = Math.PI / 2 + i * Math.PI / n, q = i % 2 ? r : R; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(Math.cos(a) * q, Math.sin(a) * q); } return s; }
export function pantallaTex(txt = '', { w = 512, h = 1024, fondo = '#101425', acento = '#ffd83a' } = {}) {
  return textura((g) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#2b3a8a'); gr.addColorStop(1, '#7a3fa0'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = 'rgba(255,255,255,.9)'; g.font = fuente(Math.round(w * .2), 700); g.textAlign = 'center'; g.fillText('12:00', w / 2, h * .2); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) { g.fillStyle = ['#ff5f6d', '#ffd83a', '#35c3ff', '#7ad65a'][(i + j) % 4]; rrect(g, w * .1 + i * w * .21, h * .4 + j * w * .23, w * .15, w * .15, 18); g.fill(); } }, w, h);
}
export function objeto(nombre, { color = null, color2 = null } = {}) {
  nombre = normalizarObjeto(nombre);
  const g = new THREE.Group(); const a = (o, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
  const C = (d) => color || d, C2 = (d) => color2 || d;
  switch (nombre) {
    case 'telefono': { a(caja(2.2, 4.4, .35, C('#22202c'), { r: .3 }), 0, 0, 0); const p = plano(1.95, 4.1, pantallaTex(), { doble: false, alpha: false }); p.material.color.setScalar(1.4); a(p, 0, 0, .19); const c = new THREE.Mesh(geo('cajar', .5), basico(INKC)); c.scale.set(.6, .14, .05); a(c, 0, 1.88, .2); break; }
    case 'dinero': {
      const bt = textura((q, w, h) => { q.fillStyle = '#7fc97a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#2f6a3a'; q.lineWidth = 10; q.strokeRect(12, 12, w - 24, h - 24); q.fillStyle = '#2f6a3a'; q.beginPath(); q.arc(w / 2, h / 2, h * .3, 0, 7); q.fill(); q.fillStyle = '#bff0b0'; q.font = fuente(h * .42); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('€', w / 2, h / 2 + 4); q.fillStyle = '#2f6a3a'; q.font = fuente(h * .2); q.fillText('100', w * .15, h * .22); q.fillText('100', w * .85, h * .78); }, 256, 128);
      const mb = new THREE.MeshToonMaterial({ map: bt, gradientMap: gradiente() });
      for (let i = 0; i < 9; i++) { const b = new THREE.Mesh(geo('caja'), [toon('#5aa85a'), toon('#5aa85a'), toon('#e8f5e0'), mb, toon('#5aa85a'), toon('#5aa85a')]); b.scale.set(3.4, .12, 1.7); b.rotation.y = (i % 3 - 1) * .08; b.castShadow = true; contorno(b, 1.02); a(b, 0, -1.4 + i * .13, 0); }
      const tf = new THREE.Mesh(geo('caja'), mb); tf.scale.set(3.4, 1.7, .02); tf.rotation.x = -Math.PI / 2; a(tf, 0, -1.4 + 8 * .13 + .07, 0);
      const fa = caja(.5, .14, 1.78, '#f2d16b', { borde: 0 }); a(fa, 0, -.9, 0);
      for (let i = 0; i < 6; i++) { const m = malla(geo('cil', 1, 1, 28), '#ffc83a', { s: [.62, .14, .62], mat: metal('#ffc83a', .3) }); const k = i % 3; a(m, 1.6 + (i > 2 ? .9 : 0) - .45, -1.38 + k * .16, 1.4 - (i > 2 ? .6 : 0)); }
      break;
    }
    case 'reloj': { const cu = malla(geo('cil', 1, 1, 40), C('#e8e8f0'), { s: [2, .5, 2], mat: metal(C('#d8d8e0'), .25) }); cu.rotation.x = Math.PI / 2; a(cu); const es = plano(3.5, 3.5, textura((q, w, h) => { q.fillStyle = '#fffdf6'; q.beginPath(); q.arc(w / 2, h / 2, w / 2, 0, 7); q.fill(); q.fillStyle = '#1d1a2e'; for (let i = 0; i < 12; i++) { const an = i / 12 * Math.PI * 2; q.save(); q.translate(w / 2, h / 2); q.rotate(an); q.fillRect(-5, -w * .44, 10, i % 3 ? 22 : 44); q.restore(); } }, 256, 256), { doble: false }); a(es, 0, 0, .27); const ag1 = caja(.14, 1.2, .06, INKC, { borde: 0 }); const ag2 = caja(.1, 1.55, .06, '#e03a3a', { borde: 0 }); const p1 = new THREE.Group(), p2 = new THREE.Group(); ag1.position.y = .5; ag2.position.y = .65; p1.add(ag1); p2.add(ag2); a(p1, 0, 0, .32); a(p2, 0, 0, .36); g.userData.anim = (t) => { p1.rotation.z = -t * .5; p2.rotation.z = -t * 6; }; const co = malla(geo('cil', 1, 1, 16), '#d8d8e0', { s: [.25, .4, .25] }); a(co, 0, 2.2, 0); for (const s of [-1, 1]) { const cp = malla(geo('esfera', 16, 10), C2('#e03a3a'), { s: [.55, .4, .55] }); a(cp, s * 1.3, 2.05, 0); } break; }
    case 'cohete': { const c = a(cil(.9, .9, 3, C('#e4e6ee'), { seg: 28 }), 0, 0, 0); const pu = malla(geo('cono', 28), C2('#e03a3a'), { s: [.9, 1.5, .9] }); a(pu, 0, 2.25, 0); const ve = malla(geo('cil', 1, 1, 24), '#7ad6ff', { s: [.42, .14, .42] }); ve.rotation.x = Math.PI / 2; a(ve, 0, .6, .85); const ar = new THREE.Mesh(geo('toro', .2, 8, 24), metal('#c8ccd4', .3)); ar.scale.setScalar(.45); a(ar, 0, .6, .86); for (let i = 0; i < 3; i++) { const an = i / 3 * Math.PI * 2; const al = caja(.12, 1.3, 1, C2('#e03a3a')); al.position.set(Math.cos(an) * 1, -1.1, Math.sin(an) * 1); al.rotation.y = -an; g.add(al); } const to = malla(geo('cil', .7, 1, 20), '#5a5a68', { s: [.75, .5, .75] }); a(to, 0, -1.75, 0); const fu = new THREE.Mesh(geo('cono', 16), brillo('#ffb03a', 3)); fu.scale.set(.55, 1.6, .55); fu.rotation.x = Math.PI; a(fu, 0, -2.75, 0); const fu2 = new THREE.Mesh(geo('cono', 16), brillo('#fff6c0', 4)); fu2.scale.set(.3, 1, .3); fu2.rotation.x = Math.PI; a(fu2, 0, -2.4, 0); g.userData.anim = (t) => { const k = 1 + Math.sin(t * 40) * .12; fu.scale.set(.55 * k, 1.6 * (2 - k), .55 * k); }; break; }
    case 'trofeo': { const m = metal(C('#ffc83a'), .22); const copa = new THREE.Mesh(new THREE.LatheGeometry([[0, 0], [.4, .05], [1.2, .5], [1.45, 1.4], [1.5, 2.2], [1.4, 2.25], [1.3, 1.45], [1.05, .6], [.3, .2], [0, .2]].map(p => new THREE.Vector2(p[0], p[1])), 40), m); copa.castShadow = true; contorno(copa, 1.03); a(copa, 0, -.3, 0); for (const s of [-1, 1]) { const asa = new THREE.Mesh(geo('toro', .14, 10, 24, Math.PI * 1.2), m); asa.scale.setScalar(.6); asa.rotation.z = s > 0 ? -Math.PI / 2 + .1 : Math.PI / 2 - .1; asa.rotation.y = s > 0 ? 0 : Math.PI; a(asa, s * 1.45, 1.1, 0); } const pie = new THREE.Mesh(geo('cil', .3, .5, 20), m); pie.scale.set(1, 1, 1); a(pie, 0, -.8, 0); const ba = caja(2.2, .7, 1.6, '#3a2a4a', { r: .08 }); a(ba, 0, -1.6, 0); const pl = plano(1.4, .4, cartel('Nº1', { w: 256, h: 80, fondo: '#ffd83a', size: 60, radio: 8, borde: null }), { doble: false }); a(pl, 0, -1.6, .82); const es = extruir(formaEstrella(.5, .22), .15, '#ffe680', .04, m); a(es, 0, .8, 1.25); break; }
    case 'bombilla': { const vid = new THREE.Mesh(geo('esfera', 32, 20), new THREE.MeshToonMaterial({ color: col(C('#ffe680')), emissive: col(C('#ffcc33')), emissiveIntensity: .55, gradientMap: gradiente(), transparent: true, opacity: .92 })); vid.scale.set(1.5, 1.6, 1.5); contorno(vid, 1.03); a(vid, 0, .6, 0); const fi = new THREE.Mesh(geo('toro', .12, 8, 20, Math.PI), brillo('#fff3b0', 3)); fi.scale.setScalar(.5); a(fi, 0, .35, 0); const gl = new THREE.Mesh(geo('esfera', 16, 10), new THREE.MeshBasicMaterial({ color: col('#ffe680').multiplyScalar(1.6), transparent: true, opacity: .35, depthWrite: false })); gl.scale.setScalar(.7); a(gl, 0, .5, 0); const ro = new THREE.Mesh(geo('cil', 1, 1, 20), metal('#c8ccd4', .3)); ro.scale.set(.7, 1.1, .7); a(ro, 0, -1.3, 0); for (let i = 0; i < 4; i++) { const an = new THREE.Mesh(geo('toro', .12, 8, 24), metal('#a8acb4', .3)); an.scale.setScalar(.72); an.rotation.x = Math.PI / 2; a(an, 0, -1.65 + i * .24, 0); } const pu = cil(.3, .2, .3, INKC, { borde: 0 }); a(pu, 0, -1.95, 0); const l = new THREE.PointLight(0xffe08a, 40, 18, 1.4); a(l, 0, .8, 1.5); g.userData.anim = (t) => { vid.material.emissiveIntensity = .5 + Math.sin(t * 6) * .12; }; break; }
    case 'cerebro': { const c = col(C('#ff9fb8')); for (let i = 0; i < 26; i++) { const an = i / 26 * Math.PI * 2, f = (i % 2 ? 1 : .8); for (const s of [-1, 1]) { const b = malla(geo('esfera', 14, 10), c.clone().multiplyScalar(.95 + (i % 3) * .04), { s: [.65, .55, .7], borde: 1.08 }); b.position.set(s * (.25 + Math.abs(Math.sin(an)) * 1.0) , .2 + Math.cos(an) * 1.3 * f, Math.sin(an * 1.3) * .9); g.add(b); } } const ce = malla(geo('esfera', 16, 10), c.clone().multiplyScalar(.85), { s: [.9, .6, .8] }); a(ce, 0, -1.1, -.6); const tr = cil(.3, .2, 1, c.clone().multiplyScalar(.8)); a(tr, 0, -1.6, -.2); break; }
    case 'corona': { const m = metal(C('#ffc83a'), .2); const b = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.4, 1.2, 40, 1, true), m); b.material.side = THREE.DoubleSide; contorno(b, 1.03); a(b, 0, -.6, 0); for (let i = 0; i < 8; i++) { const an = i / 8 * Math.PI * 2; const p = new THREE.Mesh(geo('cono', 10), m); p.scale.set(.42, 1.3, .42); a(p, Math.cos(an) * 1.5, .6, Math.sin(an) * 1.5); const bo = new THREE.Mesh(geo('esfera', 12, 8), m); bo.scale.setScalar(.2); a(bo, Math.cos(an) * 1.5, 1.3, Math.sin(an) * 1.5); const j = new THREE.Mesh(geo('ico', 0), metal(['#ff3355', '#35c3ff', '#3dff8a', '#c66bff'][i % 4], .1, .3)); j.scale.setScalar(.28); a(j, Math.cos(an) * 1.62, -.6, Math.sin(an) * 1.62); } const ba = new THREE.Mesh(geo('toro', .22, 10, 40), m); ba.scale.setScalar(1.5); ba.rotation.x = Math.PI / 2; a(ba, 0, -1.2, 0); break; }
    case 'bomba': { const cu = esfera(1.8, C('#2a2838')); a(cu, 0, -.3, 0); const br = new THREE.Mesh(geo('esfera', 16, 10), basico('#ffffff', 1)); br.scale.set(.35, .25, .1); br.material = new THREE.MeshBasicMaterial({ color: 0x8a88a0 }); a(br, -.7, .6, 1.5); const bo = cil(.55, .6, .5, '#4a4858'); a(bo, 0, 1.55, 0); const me = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 1.75, 0), V(.2, 2.3, 0), V(.6, 2.5, .1), V(.9, 2.3, 0)]), 20, .08, 6), toon('#c8a070')); a(me); const fu = new THREE.Mesh(geo('esfera', 10, 8), brillo('#ffcf40', 4)); fu.scale.setScalar(.22); a(fu, .92, 2.3, 0); g.userData.anim = (t) => fu.scale.setScalar(.18 + Math.abs(Math.sin(t * 30)) * .14); break; }
    case 'llave': { const m = metal(C('#ffc83a'), .25); const an = new THREE.Mesh(geo('toro', .32, 12, 32), m); an.scale.setScalar(1); contorno(an, 1.04); a(an, 0, 1.4, 0); const ca = new THREE.Mesh(geo('cil', 1, 1, 16), m); ca.scale.set(.26, 3, .26); a(ca, 0, -.9, 0); for (const [y, l] of [[-2, .9], [-1.5, .6]]) { const d = new THREE.Mesh(geo('caja'), m); d.scale.set(l, .3, .2); a(d, l / 2, y, 0); } break; }
    case 'libro': { const tapa = C('#c0392b'); const b = caja(2.6, 3.4, .9, '#fbf6e8', { r: .04 }); a(b); for (const z of [-.48, .48]) { const t = caja(2.75, 3.55, .1, tapa); a(t, .07, 0, z); } const lo = caja(.16, 3.55, 1.06, tapa, { borde: 0 }); a(lo, -1.3, 0, 0); const tit = plano(2, 1.1, cartel('LIBRO', { w: 400, h: 220, fondo: '#ffd83a', size: 90, radio: 10 }), { doble: false }); tit.userData.titulo = true; a(tit, .1, .5, .54); break; }
    case 'robot': { const m = metal('#c8ccd8', .35, .6); const cu = new THREE.Mesh(geo('cajar', .15), m); cu.scale.set(2, 2, 1.5); contorno(cu, 1.04); a(cu, 0, -.8, 0); const ca = new THREE.Mesh(geo('cajar', .2), m); ca.scale.set(2, 1.5, 1.5); contorno(ca, 1.04); a(ca, 0, 1.2, 0); const vis = new THREE.Mesh(geo('cajar', .1), basico('#1b1f3b')); vis.scale.set(1.6, .8, .1); a(vis, 0, 1.25, .76); const ojos = []; for (const s of [-1, 1]) { const o = new THREE.Mesh(geo('esfera', 12, 8), brillo(C('#35c3ff'), 3)); o.scale.set(.18, .18, .05); a(o, s * .4, 1.3, .82); ojos.push(o); } const an = cil(.05, .05, .8, '#8a8ea0', { borde: 0 }); a(an, 0, 2.3, 0); const bo = new THREE.Mesh(geo('esfera', 12, 8), brillo('#ff4d6d', 3)); bo.scale.setScalar(.18); a(bo, 0, 2.75, 0); for (const s of [-1, 1]) { const br = cil(.2, .2, 1.4, '#8a8ea0'); br.rotation.z = s * .3; a(br, s * 1.25, -.7, 0); const pa = new THREE.Mesh(geo('esfera', 12, 8), m); pa.scale.setScalar(.32); a(pa, s * 1.45, -1.45, 0); } const pe = plano(1, .5, cartel('AI', { w: 200, h: 100, fondo: '#ffd83a', size: 70, radio: 10, borde: null }), { doble: false }); a(pe, 0, -.6, .77); g.userData.anim = (t) => { const k = (t % 3) < .1 ? .1 : 1; ojos.forEach(o => o.scale.y = .18 * k); bo.visible = (t * 2 % 1) < .6; }; break; }
    case 'ordenador': { const ba = caja(4.2, .22, 2.8, C('#c8ccd4'), { r: .05 }); a(ba, 0, -1.4, .6); const te = plano(3.6, 2, textura((q, w, h) => { q.fillStyle = '#2a2a34'; q.fillRect(0, 0, w, h); q.fillStyle = '#4a4a58'; for (let i = 0; i < 12; i++) for (let j = 0; j < 4; j++) q.fillRect(6 + i * 21, 6 + j * 22, 17, 17); }, 256, 100), { doble: false }); te.rotation.x = -Math.PI / 2; a(te, 0, -1.28, .9); const ta = new THREE.Group(); const tp = caja(4.2, 2.8, .16, C('#c8ccd4'), { r: .05 }); tp.position.y = 1.4; ta.add(tp); const pa = plano(3.8, 2.4, textura((q, w, h) => { q.fillStyle = '#14182e'; q.fillRect(0, 0, w, h); const qq = rnd(3); for (let i = 0; i < 12; i++) { q.fillStyle = ['#ff8a5c', '#7ad6ff', '#c9a6ff', '#ffd83a', '#7ad65a'][i % 5]; q.fillRect(20 + (i % 4) * 16, 18 + i * 19, 60 + qq() * 220, 9); } }, 512, 320), { doble: false, alpha: false }); pa.material.color.setScalar(1.5); pa.position.set(0, 1.4, .09); ta.add(pa); ta.position.set(0, -1.3, -.8); ta.rotation.x = -.18; g.add(ta); break; }
    case 'avion': { const c = C('#e4e6ee'); const fu = cil(.7, .55, 6, c); fu.rotation.z = Math.PI / 2; a(fu); const mo = malla(geo('esfera', 20, 12), c, { s: [1.1, .7, .7] }); a(mo, 3, 0, 0); const co = malla(geo('esfera', 20, 12), c, { s: [.9, .55, .55] }); a(co, -3, 0, 0); const al = caja(1.6, .16, 7.5, C2('#3d6fd8')); a(al, .2, -.1, 0); const es = caja(1, .12, 2.6, C2('#3d6fd8')); a(es, -2.8, .2, 0); const de = caja(1, 1.4, .12, C2('#e03a3a')); a(de, -2.9, .8, 0); for (let i = 0; i < 5; i++) { const v = new THREE.Mesh(geo('esfera', 10, 8), basico('#3a6ab0')); v.scale.set(.18, .18, .05); a(v, 1.6 - i * .7, .25, .66); } for (const s of [-1, 1]) { const tu = cil(.35, .35, 1, '#b8bcc4'); tu.rotation.z = Math.PI / 2; a(tu, .4, -.55, s * 2); } g.scale.setScalar(.75); break; }
    case 'coche': { const c = C('#e04a4a'); const cu = caja(4.6, 1.2, 2.2, c, { r: .3 }); a(cu, 0, 1.1, 0); const ca = caja(2.6, 1.1, 2, c, { r: .3 }); a(ca, -.3, 2.1, 0); for (const s of [-1, 1]) { const v = caja(2.3, .8, .05, '#bfe6ff', { borde: 0 }); a(v, -.3, 2.15, s * 1.01); } const pa = caja(.05, .8, 1.8, '#bfe6ff', { borde: 0 }); a(pa, .99, 2.15, 0); for (const x of [-1.5, 1.5]) for (const z of [-1.05, 1.05]) { const r_ = cil(.55, .55, .45, '#22202c'); r_.rotation.x = Math.PI / 2; a(r_, x, .55, z); const lla = new THREE.Mesh(geo('cil', 1, 1, 16), metal('#d8d8e0', .3)); lla.scale.set(.28, .47, .28); lla.rotation.x = Math.PI / 2; a(lla, x, .55, z); } for (const z of [-.7, .7]) { const f = new THREE.Mesh(geo('esfera', 10, 8), brillo('#fff6c0', 2.5)); f.scale.set(.1, .2, .25); a(f, 2.3, 1.2, z); } break; }
    case 'globo_terraqueo': { const t = new THREE.Mesh(geo('esfera', 48, 32), new THREE.MeshToonMaterial({ map: texMundo(), gradientMap: gradiente() })); t.scale.setScalar(1.8); contorno(t, 1.03); t.rotation.z = .4; a(t, 0, .4, 0); g.userData.anim = (tt) => { t.rotation.y = tt * .6; }; const ar = new THREE.Mesh(geo('toro', .05, 8, 48, Math.PI * 1.2), metal('#ffc83a', .25)); ar.scale.setScalar(2.05); ar.rotation.z = .4 + Math.PI * .4; a(ar, 0, .4, 0); const pi = new THREE.Mesh(geo('cil', .4, 1, 20), metal('#ffc83a', .25)); pi.scale.set(.9, .5, .9); a(pi, 0, -1.7, 0); break; }
    case 'calavera': { const c = C('#f4efe4'); const cr = esfera(1.6, c); cr.scale.set(1.6, 1.5, 1.5); a(cr, 0, .5, 0); const mn = caja(1.8, 1, 1.4, c, { r: .3 }); a(mn, 0, -.8, .35); for (const s of [-1, 1]) { const o = new THREE.Mesh(geo('esfera', 16, 10), basico('#1d1a2e')); o.scale.set(.45, .5, .2); a(o, s * .6, .4, 1.4); } const na = new THREE.Mesh(geo('cono', 3), basico('#1d1a2e')); na.scale.set(.2, .35, .1); na.rotation.z = Math.PI; a(na, 0, -.15, 1.5); for (let i = 0; i < 5; i++) { const d = caja(.22, .38, .1, '#fffdf6', { borde: 1.15 }); a(d, -.5 + i * .25, -.9, 1.08); } break; }
    case 'corazon': { const h = extruir(formaCorazon(.95), .9, C('#ff3355'), .25); h.rotation.z = Math.PI; a(h); g.userData.anim = (t) => { const k = 1 + Math.pow(Math.abs(Math.sin(t * 3.2)), 6) * .12; h.scale.setScalar(k); }; break; }
    case 'rayo': { const s = new THREE.Shape(); [[.3, 2.4], [-1.2, -.2], [-.1, -.2], [-.6, -2.4], [1.3, .5], [.1, .5], [.9, 2.4]].forEach((p, i) => i ? s.lineTo(p[0], p[1]) : s.moveTo(p[0], p[1])); const r_ = extruir(s, .6, C('#ffd83a'), .12, new THREE.MeshToonMaterial({ color: col(C('#ffd83a')), emissive: col(C('#ffb000')), emissiveIntensity: .5, gradientMap: gradiente() })); a(r_); break; }
    case 'lupa': { const m = metal('#c8ccd4', .25); const ar = new THREE.Mesh(geo('toro', .16, 12, 40), m); ar.scale.setScalar(1.3); contorno(ar, 1.04); a(ar, 0, .7, 0); const vi = new THREE.Mesh(geo('cil', 1, 1, 40), new THREE.MeshStandardMaterial({ color: 0xbfe6ff, transparent: true, opacity: .35, roughness: .05, metalness: .1 })); vi.scale.set(1.25, .08, 1.25); vi.rotation.x = Math.PI / 2; a(vi, 0, .7, 0); const ma = cil(.28, .32, 2, C('#22202c')); ma.rotation.z = .7; a(ma, -1.45, -1.05, 0); break; }
    case 'diamante': { const d = new THREE.Mesh(new THREE.OctahedronGeometry(1.8, 0), new THREE.MeshStandardMaterial({ color: col(C('#7ad6ff')), metalness: .3, roughness: .05, flatShading: true, envMapIntensity: 2 })); d.scale.set(1, 1.2, 1); contorno(d, 1.03); a(d); break; }
    case 'regalo': { const b = caja(3, 2.6, 3, C('#ff4d6d')); a(b, 0, -.6, 0); const t = caja(3.3, .6, 3.3, C('#ff4d6d')); a(t, 0, .95, 0); const c2 = C2('#ffd83a'); const c_a = caja(.5, 3.3, 3.35, c2, { borde: 0 }); a(c_a, 0, -.3, 0); const c_b = caja(3.35, 3.3, .5, c2, { borde: 0 }); a(c_b, 0, -.3, 0); for (const s of [-1, 1]) { const l = malla(geo('toro', .3, 10, 24), c2, { s: .55 }); l.rotation.set(0, Math.PI / 2, s * .6); a(l, s * .5, 1.55, 0); } break; }
    case 'microfono': { const ca = new THREE.Mesh(geo('esfera', 24, 16), new THREE.MeshStandardMaterial({ color: 0x9aa0aa, metalness: .9, roughness: .45, wireframe: false })); ca.scale.setScalar(1.05); contorno(ca, 1.04); a(ca, 0, 1.3, 0); const re = new THREE.Mesh(geo('toro', .1, 8, 32), metal('#d8d8e0', .2)); re.scale.setScalar(1.05); re.rotation.x = Math.PI / 2; a(re, 0, 1.1, 0); const cu = cil(.5, .35, 2.6, C('#22202c')); a(cu, 0, -.6, 0); const an = new THREE.Mesh(geo('cil', 1, 1, 16), brillo('#ff4d6d', 2)); an.scale.set(.52, .1, .52); a(an, 0, .3, 0); break; }
    case 'camara': { const cu = caja(3.6, 2.4, 1.6, C('#22202c'), { r: .25 }); a(cu); const ob = cil(.9, .9, 1, '#3a3a48'); ob.rotation.x = Math.PI / 2; a(ob, .2, 0, 1.1); const le = new THREE.Mesh(geo('cil', 1, 1, 24), new THREE.MeshStandardMaterial({ color: 0x2a3a8a, metalness: .6, roughness: .1 })); le.scale.set(.65, .1, .65); le.rotation.x = Math.PI / 2; a(le, .2, 0, 1.62); const bo = cil(.3, .3, .3, '#e03a3a'); a(bo, 1.2, 1.3, .2); const fl = caja(.8, .4, .1, '#e8e8f0', { borde: 0 }); a(fl, -1.1, .8, .82); break; }
    case 'candado': { const cu = caja(2.6, 2.2, 1.1, C('#ffc83a'), { r: .2, mat: metal(C('#ffc83a'), .25) }); a(cu, 0, -.6, 0); const ar = new THREE.Mesh(geo('toro', .22, 10, 32, Math.PI), metal('#c8ccd4', .25)); ar.scale.setScalar(.85); contorno(ar, 1.04); a(ar, 0, .5, 0); for (const s of [-1, 1]) { const p = new THREE.Mesh(geo('cil', 1, 1, 12), metal('#c8ccd4', .25)); p.scale.set(.19, .5, .19); a(p, s * .85, .35, 0); } const oj = new THREE.Mesh(geo('cil', 1, 1, 16), basico(INKC)); oj.scale.set(.22, .1, .22); oj.rotation.x = Math.PI / 2; a(oj, 0, -.5, .58); break; }
    default: { const e = extruir(formaEstrella(2, .9), .7, C('#ffd83a'), .18, new THREE.MeshToonMaterial({ color: col(C('#ffd83a')), emissive: col(C('#ff9a00')), emissiveIntensity: .25, gradientMap: gradiente() })); a(e); }
  }
  g.traverse(o => { if (o.isMesh && !o.userData.ink) o.castShadow = true; });
  return g;
}

// ---------------- mapa del mundo (equirectangular, contornos simplificados) ----------------
export const CONTINENTES = [
  // [lon, lat] aproximados
  [[-168, 66], [-140, 70], [-95, 72], [-80, 64], [-62, 60], [-55, 50], [-66, 44], [-76, 36], [-81, 25], [-90, 29], [-97, 26], [-97, 19], [-88, 15], [-83, 9], [-79, 8], [-92, 15], [-105, 20], [-110, 23], [-117, 33], [-124, 40], [-124, 48], [-133, 56], [-150, 60], [-165, 61]],
  [[-80, 9], [-72, 12], [-62, 10], [-50, 0], [-35, -6], [-39, -14], [-41, -22], [-48, -26], [-58, -34], [-63, -41], [-66, -55], [-73, -50], [-73, -38], [-71, -25], [-70, -16], [-77, -10], [-81, -4], [-80, 1]],
  [[-10, 36], [-9, 43], [-2, 44], [-4, 48], [2, 51], [8, 54], [10, 58], [5, 62], [14, 69], [26, 71], [40, 67], [32, 60], [28, 56], [24, 54], [30, 46], [28, 41], [23, 38], [18, 40], [12, 44], [10, 44], [3, 43], [-1, 38], [-5, 36]],
  [[-17, 21], [-16, 13], [-8, 5], [5, 5], [9, 4], [10, -2], [13, -8], [12, -17], [15, -27], [18, -34], [26, -34], [33, -27], [35, -22], [40, -15], [40, -6], [43, 0], [51, 11], [43, 12], [38, 18], [33, 28], [25, 32], [11, 33], [10, 37], [-2, 36], [-6, 35], [-10, 30]],
  [[28, 41], [36, 37], [36, 33], [34, 28], [43, 13], [52, 16], [58, 22], [56, 26], [50, 30], [57, 26], [62, 25], [67, 24], [72, 20], [77, 8], [80, 15], [87, 21], [92, 22], [98, 16], [100, 6], [104, 1], [103, 10], [109, 12], [106, 20], [111, 21], [117, 24], [122, 31], [121, 38], [125, 40], [130, 43], [135, 44], [142, 52], [140, 58], [155, 60], [163, 61], [170, 66], [178, 69], [150, 72], [130, 72], [113, 76], [98, 77], [80, 73], [68, 70], [56, 69], [44, 68], [40, 65], [32, 60], [40, 55], [48, 48], [50, 42], [44, 41]],
  [[114, -22], [122, -18], [129, -15], [136, -12], [142, -11], [146, -19], [153, -26], [151, -34], [145, -39], [138, -35], [131, -31], [117, -35], [114, -28]],
  [[-55, 82], [-30, 83], [-20, 75], [-22, 70], [-42, 60], [-50, 64], [-55, 70], [-68, 76], [-60, 80]],
  [[130, 33], [133, 35], [140, 41], [142, 44], [141, 38], [140, 35], [136, 34], [131, 31]],
  [[-6, 50], [-3, 52], [-5, 55], [-3, 58], [0, 57], [1, 53], [1, 51]],
  [[44, -25], [47, -24], [50, -16], [49, -12], [44, -17]],
  [[95, 5], [105, -6], [115, -8], [118, -8], [110, -2], [118, 4], [119, 7], [109, 2], [100, 2]],
  [[-180, -70], [-120, -73], [-60, -64], [0, -70], [60, -67], [120, -66], [180, -70], [180, -90], [-180, -90]],
];
let _mundo = null;
export function texMundo({ mar = '#2b7fd4', tierra = '#8fd16a', borde = '#1d1a2e' } = {}) {
  if (_mundo) return _mundo;
  _mundo = textura((g, w, h) => {
    const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#3a8fe0'); gr.addColorStop(.5, mar); gr.addColorStop(1, '#3a8fe0'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.strokeStyle = 'rgba(255,255,255,.12)'; g.lineWidth = 2; for (let i = 1; i < 12; i++) { g.beginPath(); g.moveTo(i * w / 12, 0); g.lineTo(i * w / 12, h); g.stroke(); } for (let j = 1; j < 6; j++) { g.beginPath(); g.moveTo(0, j * h / 6); g.lineTo(w, j * h / 6); g.stroke(); }
    const X = (lon) => (lon + 180) / 360 * w, Y = (lat) => (90 - lat) / 180 * h;
    for (const cont of CONTINENTES) {
      g.beginPath(); cont.forEach(([lo, la], i) => i ? g.lineTo(X(lo), Y(la)) : g.moveTo(X(lo), Y(la))); g.closePath();
      g.fillStyle = cont[0][1] < -60 ? '#f4f8ff' : tierra; g.lineJoin = 'round'; g.lineWidth = 6; g.strokeStyle = borde; g.stroke(); g.fill();
    }
    // manchas de relieve
    g.fillStyle = 'rgba(60,120,50,.35)'; const q = rnd(12); for (let i = 0; i < 300; i++) { const x = q() * w, y = h * .15 + q() * h * .6; const d = g.getImageData(x | 0, y | 0, 1, 1).data; if (d[1] > 150 && d[2] < 150) { g.beginPath(); g.arc(x, y, 3 + q() * 8, 0, 7); g.fill(); } }
  }, 2048, 1024);
  _mundo.userData.compartido = true; return _mundo;
}
export function latlon(lat, lon, r) { const phi = (90 - lat) * Math.PI / 180, th = (lon + 180) * Math.PI / 180; return V(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th)); }
