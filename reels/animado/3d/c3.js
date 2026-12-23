// C3 «Sobrevivió a dos bombas» — 3D real (tratamiento respetuoso: destellos y nubes lejanas, nada gráfico)
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, sistemaHumo, entorno, sala, multitud, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 70 });
const lerpV = (a, b, u) => a.clone().lerp(b, u);
function camara(p, l, fov = 44) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); }
function temblor(a, t) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.cos(t * 53) * a; }

// ---------- CIUDAD japonesa 1945 (0,0,0) ----------
function ciudad(ox, seed, rotulo) {
  const g = new THREE.Group(); g.position.set(ox, 0, 0); S.add(g); const r = rnd(seed);
  const s = malla(new THREE.BoxGeometry(500, 1, 500), 0x9bb874, false, 0); s.position.y = -.5; g.add(s);
  const rio = new THREE.Mesh(new THREE.PlaneGeometry(26, 500), new THREE.MeshStandardMaterial({ color: 0x4a8fc0, roughness: .25 })); rio.rotation.x = -Math.PI / 2; rio.position.set(40, .05, 0); g.add(rio);
  const calle = malla(new THREE.BoxGeometry(10, .1, 500), 0xcab48e, false, 0); calle.position.set(0, .02, 0); g.add(calle);
  for (let i = 0; i < 160; i++) { const x = -150 + r() * 180, z = -220 + r() * 200; if (Math.abs(x) < 9 || Math.abs(x - 40) < 16) continue; const w = 5 + r() * 4, h = 3 + r() * 3;
    const c = malla(new THREE.BoxGeometry(w, h, w * .8), [0xe9dcc4, 0xd8c6a6, 0xf1e6d0][i % 3], true, 1.03); c.position.set(x, h / 2, z); g.add(c);
    const t = malla(new THREE.ConeGeometry(w * .78, 2.4, 4), [0x3d4a5a, 0x5a4a3a][i % 2], true, 1.03); t.rotation.y = Math.PI / 4; t.position.set(x, h + 1.2, z); t.scale.z = .8; g.add(t); }
  for (let i = 0; i < 30; i++) { const x = -60 + r() * 120, z = -150 + r() * 140; if (Math.abs(x) < 9) continue; const tr = malla(new THREE.SphereGeometry(2.4, 10, 8), 0x4f8a3c); tr.position.set(x, 4, z); g.add(tr); const tk = malla(new THREE.CylinderGeometry(.35, .45, 3, 6), 0x6b4a2a); tk.position.set(x, 1.5, z); g.add(tk); }
  const torii = new THREE.Group(); for (const s_ of [-1, 1]) { const p = malla(new THREE.CylinderGeometry(.5, .6, 10, 10), 0xc0392b); p.position.set(s_ * 4, 5, 0); torii.add(p); } const v1 = malla(new THREE.BoxGeometry(11.5, .9, 1), 0x221e34); v1.position.y = 10.2; torii.add(v1); const v2 = malla(new THREE.BoxGeometry(9.6, .6, .8), 0xc0392b); v2.position.y = 8.3; torii.add(v2); torii.position.set(-14, 0, -40); g.add(torii);
  const letrero = plano(9, 3, cartel(rotulo, { w: 900, h: 300, size: 140, fondo: '#fff7e0', color: '#221e34' })); letrero.position.set(8, 6, -6); g.add(letrero); const pp = malla(new THREE.CylinderGeometry(.2, .2, 6, 6), 0x5a3a1c); pp.position.set(8, 3, -6.1); g.add(pp);
  return g;
}
const hiro = ciudad(0, 11, 'HIROSHIMA'); const naga = ciudad(1800, 23, 'NAGASAKI');
// colinas en Nagasaki
for (let i = 0; i < 6; i++) { const h = malla(new THREE.SphereGeometry(60, 20, 12), 0x7ea25a, false, 0); h.scale.y = .35; h.position.set(1800 - 200 + i * 80, -5, -260); S.add(h); }

// destello + nube lejana (sin detalle gráfico)
const destello = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 5.4), transparent: true, fog: false })); S.add(destello);
const luzD = new THREE.PointLight(0xfff2d0, 0, 2000, 0); S.add(luzD);
const nube = new THREE.Group(); { const m = toon(0xb9aea0); for (let i = 0; i < 18; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), m); const a = i / 18 * Math.PI * 2; b.position.set(Math.cos(a) * 1.4, 4 + Math.sin(i) * .3, Math.sin(a) * 1.4); nube.add(b); } const tallo = new THREE.Mesh(new THREE.CylinderGeometry(.7, 1.2, 4, 10), m); tallo.position.y = 2; nube.add(tallo); S.add(nube); }
function explosion(x, y, z, k, escala = 30) { destello.visible = k > 0 && k < 1; const f = Math.sin(Math.PI * cl(k)); destello.position.set(x, y, z); destello.scale.setScalar(escala * (.2 + k * 1.4)); destello.material.opacity = f; luzD.position.set(x, y + 30, z + 60); luzD.intensity = f * 6; }

// avión
const avion = new THREE.Group(); { const f = malla(new THREE.CylinderGeometry(1, .6, 16, 12), 0xc8ccd4); f.rotation.z = Math.PI / 2; avion.add(f); const a = malla(new THREE.BoxGeometry(3, .3, 26), 0xb8bcc4); avion.add(a); const c = malla(new THREE.BoxGeometry(2, .25, 8), 0xb8bcc4); c.position.x = -7; avion.add(c); const tl = malla(new THREE.BoxGeometry(2, 4, .3), 0xb8bcc4); tl.position.set(-7.5, 2, 0); avion.add(tl); for (const z of [-8, -4, 4, 8]) { const m = malla(new THREE.CylinderGeometry(.6, .6, 2, 8), 0x555a66); m.rotation.z = Math.PI / 2; m.position.set(1.4, -.4, z); avion.add(m); } S.add(avion); }

// ---------- OFICINA (600,0,0) ----------
const ofi = sala(S, 600, 0, { ancho: 40, fondo: 34, alto: 18, pared: 0xd8cbb0, suelo: 0x8a6a46, suelo2: 0x7a5a3a, intens: 60 });
const mesas = []; for (const x of [-8, 8]) { const m = new THREE.Group(); const tb = malla(new THREE.BoxGeometry(9, .5, 5), 0x6b4423); tb.position.y = 3.6; m.add(tb); for (const [a, b] of [[-4, -2], [4, -2], [-4, 2], [4, 2]]) { const p = malla(new THREE.BoxGeometry(.4, 3.6, .4), 0x4a2d14); p.position.set(a, 1.8, b); m.add(p); } const pl = plano(5, 3.4, cartel('', { w: 500, h: 340, fondo: '#dfe9f5', lineas: [['PLANO', 70, '#2a4a7a'], ['BARCO', 50, '#2a4a7a']] })); pl.rotation.x = -Math.PI / 2; pl.position.y = 3.9; m.add(pl); m.position.set(600 + x, 0, -2); ofi.parent.add(m); mesas.push(m); }
const ventanaO = new THREE.Mesh(new THREE.PlaneGeometry(14, 9), new THREE.MeshBasicMaterial({ color: 0xbfe0ff, fog: false })); ventanaO.position.set(600, 9, -16.9); S.add(ventanaO);
{ const mk = new THREE.MeshBasicMaterial({ color: 0x5a3a1c }); for (const x of [-7, 0, 7]) { const b = new THREE.Mesh(new THREE.BoxGeometry(.4, 9, .2), mk); b.position.set(600 + x, 9, -16.8); S.add(b); } const h = new THREE.Mesh(new THREE.BoxGeometry(14, .4, .2), mk); h.position.set(600, 9, -16.8); S.add(h); }

// ---------- REFUGIO (900,0,0) noche ----------
const ref = sala(S, 900, 0, { ancho: 26, fondo: 24, alto: 10, pared: 0x5a4a3a, suelo: 0x3a3028, intens: 25, luz: 0xffa040 });
const vela = new THREE.PointLight(0xffa040, 30, 30); vela.position.set(903, 2.4, 2); S.add(vela); { const v = malla(new THREE.CylinderGeometry(.3, .3, 1.4, 8), 0xf4efe0); v.position.set(903, .7, 2); S.add(v); const ll = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.8, .6) })); ll.scale.y = 1.6; ll.position.set(903, 1.7, 2); S.add(ll); }

// ---------- TREN en el campo (1200,0,0) ----------
const campo = new THREE.Group(); campo.position.set(1200, 0, 0); S.add(campo);
{ const s = malla(new THREE.BoxGeometry(600, 1, 400), 0x8fbf5a, false, 0); s.position.y = -.5; campo.add(s); const r = rnd(5);
  for (let i = 0; i < 40; i++) { const m = malla(new THREE.SphereGeometry(30 + r() * 30, 16, 10), [0x6f9a4a, 0x5d8a3e][i % 2], false, 0); m.scale.y = .5; m.position.set(-280 + r() * 560, -6, -120 - r() * 150); campo.add(m); }
  for (let x = -300; x < 300; x += 3) { const tv = malla(new THREE.BoxGeometry(.6, .3, 5), 0x5a3a1c, false, 0); tv.position.set(x, .15, 20); campo.add(tv); } for (const z of [18.5, 21.5]) { const rl = malla(new THREE.BoxGeometry(600, .3, .3), 0x777777, false, 0); rl.position.set(0, .45, z); campo.add(rl); }
  for (let i = 0; i < 26; i++) { const x = -280 + i * 22; const p = malla(new THREE.CylinderGeometry(.2, .2, 9, 6), 0x5a3a1c); p.position.set(x, 4.5, 12); campo.add(p); } }
const tren = new THREE.Group(); { const loco = malla(new THREE.CylinderGeometry(2, 2, 9, 16), 0x2b2b2b); loco.rotation.z = Math.PI / 2; loco.position.set(0, 3.6, 0); tren.add(loco); const cab_ = malla(new THREE.BoxGeometry(4, 6, 4.4), 0x2b2b2b); cab_.position.set(-5.5, 4.4, 0); tren.add(cab_); const ch = malla(new THREE.CylinderGeometry(.7, 1, 2.6, 10), 0x2b2b2b); ch.position.set(3, 6.6, 0); tren.add(ch);
  for (let w = 0; w < 4; w++) { const v = malla(new THREE.BoxGeometry(10, 5, 4.2), 0x5a3a2a); v.position.set(-13.5 - w * 11, 3.9, 0); tren.add(v); for (let k = -1; k <= 1; k++) { const ve = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.6), new THREE.MeshBasicMaterial({ color: 0xffe9a8 })); ve.position.set(-13.5 - w * 11 + k * 3, 4.6, 2.12); tren.add(ve); } }
  for (let x = -55; x < 6; x += 3.4) for (const z of [-2, 2]) { const r_ = malla(new THREE.CylinderGeometry(1, 1, .4, 14), 0x111111); r_.rotation.x = Math.PI / 2; r_.position.set(x, 1, z); tren.add(r_); } S.add(tren); }
const humoT = []; for (let i = 0; i < 14; i++) { const b = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 1), new THREE.MeshToonMaterial({ color: 0xe8e8ee, transparent: true })); S.add(b); humoT.push(b); }

// ---------- MAPA (2400,0,0) ----------
const mapa = new THREE.Group(); mapa.position.set(2400, 0, 0); S.add(mapa);
const texMapa = textura((g, w, h) => { g.fillStyle = '#2a7fd4'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8d9a8'; g.strokeStyle = '#221e34'; g.lineWidth = 6;
  g.beginPath(); g.moveTo(w * .1, h * .9); g.bezierCurveTo(w * .2, h * .6, w * .45, h * .55, w * .55, h * .35); g.bezierCurveTo(w * .65, h * .2, w * .85, h * .1, w * .95, h * .05); g.lineTo(w, 0); g.lineTo(w, h * .2); g.bezierCurveTo(w * .8, h * .3, w * .7, h * .45, w * .6, h * .55); g.bezierCurveTo(w * .45, h * .7, w * .3, h * .8, w * .2, h); g.lineTo(w * .1, h); g.fill(); g.stroke();
  g.beginPath(); g.ellipse(w * .14, h * .84, w * .08, h * .07, .3, 0, 7); g.fill(); g.stroke(); }, 1024, 1024);
const suelMapa = plano(60, 60, texMapa, false); suelMapa.rotation.x = -Math.PI / 2; mapa.add(suelMapa);
const pinH = new THREE.Group(), pinN = new THREE.Group(); for (const [p, c] of [[pinH, 0xc0262d], [pinN, 0xc0262d]]) { const b = malla(new THREE.SphereGeometry(1.2, 16, 10), c); b.position.y = 4; p.add(b); const pa = malla(new THREE.CylinderGeometry(.15, .15, 4, 6), 0x333333); pa.position.y = 2; p.add(pa); mapa.add(p); }
pinH.position.set(-6, 0, 6); pinN.position.set(-20, 0, 16);
const rutaPts = []; for (let i = 0; i <= 40; i++) { const u = i / 40; rutaPts.push(V(-6 - 14 * u, .4 + Math.sin(u * Math.PI) * 6, 6 + 10 * u)); }
const ruta = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(rutaPts), 60, .3, 8), new THREE.MeshBasicMaterial({ color: 0xffd84a })); mapa.add(ruta);
const anillo = new THREE.Mesh(new THREE.RingGeometry(4.6, 5.2, 48), new THREE.MeshBasicMaterial({ color: 0xffd84a, side: THREE.DoubleSide })); anillo.rotation.x = -Math.PI / 2; anillo.position.set(-6, .3, 6); mapa.add(anillo);

// ---------- CUMPLE 93 (1500,0,0) ----------
const casa = sala(S, 1500, 0, { ancho: 30, fondo: 26, alto: 14, pared: 0xe9d8b8, suelo: 0xb08a5a, suelo2: 0xa07a4a, intens: 70 });
const tarta = new THREE.Group(); { const b = malla(new THREE.CylinderGeometry(2.6, 2.6, 1.8, 24), 0xf6e6f0); b.position.y = 4.5; tarta.add(b); const c = malla(new THREE.CylinderGeometry(2.7, 2.7, .35, 24), 0xe85a8a); c.position.y = 5.5; tarta.add(c);
  const n = plano(2.4, 1.4, cartel('93', { w: 300, h: 180, size: 150, fondo: '#00000000', color: '#c0262d', borde: null })); n.position.set(0, 6.6, 0); tarta.add(n);
  const m = malla(new THREE.BoxGeometry(8, .5, 5), 0x6b4423); m.position.y = 3.4; tarta.add(m); for (const [a, b_] of [[-3.5, -2], [3.5, -2], [-3.5, 2], [3.5, 2]]) { const p = malla(new THREE.BoxGeometry(.4, 3.4, .4), 0x4a2d14); p.position.set(a, 1.7, b_); tarta.add(p); }
  tarta.position.set(1500, 0, 0); S.add(tarta); }
const confeti = []; { const r = rnd(9); for (let i = 0; i < 90; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(.4, .7), new THREE.MeshBasicMaterial({ color: [0xffd84a, 0xe85a8a, 0x5ab0ff, 0x7ad65a][i % 4], side: THREE.DoubleSide })); S.add(c); confeti.push({ m: c, x: (r() - .5) * 24, z: (r() - .5) * 16, d: r() * 2, w: r() * 9 }); } }

// ---------- personajes ----------
const yama = tipo({ ropa: 0x3e4a5e, expr: 'normal' }); S.add(yama);
const gafas = new THREE.Group(); for (const s_ of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 6, 16), new THREE.MeshBasicMaterial({ color: 0x221e34 })); a.position.set(s_ * .42, 4.75, 1.08); gafas.add(a); } yama.add(gafas);
const venda = new THREE.Group(); { const m = toon(0xffffff); const v1 = new THREE.Mesh(new THREE.TorusGeometry(1.12, .16, 8, 24), m); v1.rotation.x = Math.PI / 2; v1.position.y = 5.25; v1.scale.set(1, 1, 1); venda.add(v1); const v2 = new THREE.Mesh(new THREE.TorusGeometry(1.15, .14, 8, 24), m); v2.position.y = 4.6; v2.rotation.set(Math.PI / 2, 0, .5); v2.scale.set(1, 1, .5); venda.add(v2);
  for (const s_ of [-1, 1]) { const b = new THREE.Mesh(new THREE.CylinderGeometry(.2, .2, .9, 8), m); b.position.set(s_ * .95, 2.3, 0); venda.add(b); } yama.add(venda); }
const viejo = tipo({ ropa: 0x3e4a5e, expr: 'feliz' }); S.add(viejo); { const p = malla(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, .5), 0xdddddd); p.position.y = 4.65; viejo.add(p); const g2 = gafas.clone(); viejo.add(g2); }
const jefe = tipo({ ropa: 0x2b2b2b, bigote: true, expr: 'enfadado', escala: 1.12 }); S.add(jefe);
const familia = multitud(S, 12, [0xe85a8a, 0x5ab0ff, 0x7ad65a, 0xffb347], null);
const pasajeros = multitud(S, 30, [0x5a5a6a, 0x6a5a4a, 0x4a5a6a], 0x333333);

function ocultar() { [yama, viejo, jefe, avion, nube].forEach(o => o.visible = false); destello.visible = false; luzD.intensity = 0; familia.visible(false); pasajeros.visible(false); confeti.forEach(c => c.m.visible = false); humoT.forEach(h => h.visible = false); venda.visible = false; ventanaO.material.color.set(0xbfe0ff); tren.position.set(1200, 0, 20); tren.rotation.y = 0; }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
function humoTren(t) { humoT.forEach((h, i) => { const d = ((t * .9 + i / 14) % 1); h.visible = true; h.position.copy(tren.position).add(V(3 - d * 14, 7.5 + d * 6, 0)); h.scale.setScalar(.6 + d * 2.4); h.material.opacity = 1 - d; }); }

// ---------- PLANOS ----------
const P = {};
function poseGancho(t) { return V(Math.sin(t * .5) * 1.2, 5.2 + t * .04, 13 - t * 1.4); }
P.s_hook = (t, lt, u, final) => { const tt = final ? t - DUR : t; E.cielo(0x5a8fd0, 0xffcf9a, 0xe0d8c8);
  pose(yama, 0, 0, 0, 0); venda.visible = true; setCara(yama, 'sorpresa'); animar(yama, tt, {});
  nube.visible = true; nube.position.set(-60, 0, -200); nube.scale.setScalar(14); nube.rotation.y = tt * .05;
  camara(poseGancho(tt), V(0, 5.8, 0), 46); };
P.s_otra = (t, lt) => { E.cielo(0x5a8fd0, 0xffcf9a, 0xe0d8c8); pose(yama, 1800, 0, 0, 0); venda.visible = true; setCara(yama, 'sorpresa'); animar(yama, t, {});
  explosion(1800 + 10, 22, -200, cl(lt / 1.6), 22); camara(V(1800 + 4, 5, 14 - lt), V(1800, 7, 0), 46); temblor(.12 * Math.sin(Math.PI * cl(lt / 1.6)), t); };
P.s_nombre = (t, lt) => { pose(yama, 600 - 8, 0, 3, .3); setCara(yama, 'feliz'); animar(yama, t, { brazo: 1.2 }); camara(V(600 - 4 + lt * .5, 6.5, 13 - lt), V(600 - 8, 4.5, 2), 42); };
P.s_viaje = (t, lt) => { E.cielo(0x5aa6f0, 0xffe0b0, 0xe6eef5); tren.position.x = 1200 - 40 + lt * 18; humoTren(t); camara(V(tren.position.x - 8, 8, 58), tren.position.clone().add(V(-12, 4, 0)), 46); };
P.s_avion = (t, lt) => { E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); pose(yama, 0, 0, 0, Math.PI * .9); setCara(yama, 'sorpresa'); yama.userData.cab.rotation.x = -.5; animar(yama, t, {});
  avion.visible = true; avion.position.set(-70 + lt * 30, 75, -90); avion.rotation.y = .3; camara(V(2, 2.5, 9), V(-20, 60, -100), 50); };
P.s_destello = (t, lt) => { E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); pose(yama, 0, 0, 0, 0); setCara(yama, 'sorpresa'); animar(yama, t, {}); explosion(30, 40, -240, cl(lt / 2), 32); camara(V(3, 6, 13), V(0, 6, 0), 44); temblor(.2 * Math.sin(Math.PI * cl(lt / 2)), t); };
P.s_3km = (t, lt) => { const k = eo(lt / 1); anillo.scale.setScalar(.2 + k * .8); camara(V(2400 - 6, 34 - lt * 2, 26), V(2400 - 8, 0, 4), 44); };
P.s_herido = (t, lt) => { E.cielo(0x8a8a90, 0xc9a68a, 0xb0a8a0, 1.6); pose(yama, 0, 0, 0, 0); venda.visible = true; setCara(yama, 'triste'); animar(yama, t, {}); nube.visible = true; nube.position.set(-60, 0, -200); nube.scale.setScalar(14); camara(V(Math.sin(lt * .5) * 2, 5.5, 11 - lt * .6), V(0, 5, 0), 42); };
P.s_vivo = (t, lt) => { E.cielo(0x8a8a90, 0xc9a68a, 0xb0a8a0, 1.6); pose(yama, 0, 0, 0, 0); venda.visible = true; setCara(yama, 'feliz'); animar(yama, t, { brazo: 2.4 }); camara(V(0, 5, 9), V(0, 5, 0), 44); };
P.s_refugio = (t, lt) => { pose(yama, 899, 0, -1, .3); venda.visible = true; setCara(yama, 'triste'); yama.position.y = -.6; animar(yama, t, {}); vela.intensity = 30 + Math.sin(t * 17) * 4; camara(V(903, 5, 10 - lt * .5), V(900, 3, 0), 44); };
P.s_tren = (t, lt) => { E.cielo(0x5aa6f0, 0xffe0b0, 0xe6eef5); tren.position.x = 1200 + 30 - lt * 22; humoTren(t); tren.rotation.y = Math.PI; camara(V(tren.position.x + 4, 9, 56), tren.position.clone().add(V(10, 4, 0)), 46); };
P.s_nagasaki = (t, lt) => { E.cielo(0x5a8fd0, 0xffcf9a, 0xe0d8c8); pose(yama, 1800, 0, 0, Math.PI * .1); venda.visible = true; setCara(yama, 'normal'); animar(yama, t, { andar: 0 }); camara(V(1800 + 7 - lt * 1.5, 7, 22), V(1805, 5, -4), 48); };
P.s_trabajo = (t, lt) => { const d = cl(lt / 2); pose(yama, 600 - 14 + d * 8, 0, 6, .8); venda.visible = true; setCara(yama, 'normal'); animar(yama, t, { andar: lt < 2 ? 1 : 0 }); camara(yama.position.clone().add(V(3, 3, 13)), yama.position.clone().add(V(0, 4, 0)), 44); };
P.s_cuenta = (t, lt) => { pose(yama, 600 - 3, 0, 4, Math.PI / 2.4); venda.visible = true; setCara(yama, 'sorpresa'); animar(yama, t, { brazo: 1.6 + Math.sin(t * 8) * .4 }); pose(jefe, 600 + 3, 0, 4, -Math.PI / 2.4); setCara(jefe, 'normal'); animar(jefe, t, {}); camara(V(600, 6.5, 22), V(600, 4.5, 4), 44); };
P.s_loco = (t, lt) => { pose(jefe, 600 + 3, 0, 4, -Math.PI / 2.6); setCara(jefe, 'enfadado'); animar(jefe, t, { brazo: 2.4 + Math.sin(t * 10) * .3 }); pose(yama, 600 - 3, 0, 4, Math.PI / 2.4); venda.visible = true; setCara(yama, 'triste'); camara(V(600 + 1 + lt * .3, 6.5, 15 - lt * .5), V(600 + 2, 5, 4), 42); };
P.s_otro = (t, lt) => { const k = cl(lt / 2.2); const f = Math.sin(Math.PI * k); ventanaO.material.color.setRGB(.75 + f * 5, .88 + f * 5, 1 + f * 4.5); pose(jefe, 600 + 3, 0, 4, Math.PI); setCara(jefe, 'sorpresa'); pose(yama, 600 - 3, 0, 4, Math.PI); venda.visible = true; setCara(yama, 'sorpresa'); camara(V(600, 6, 19), V(600, 6, -10), 48); temblor(.2 * f, t); };
P.s_sigueme = (t, lt) => { pose(yama, 600 - 3, 0, 4, 0); venda.visible = true; setCara(yama, 'sorpresa'); camara(V(600 - 3, 5.5, 12), V(600 - 3, 5, 4), 44); };
P.s_increible = (t, lt) => { E.cielo(0x5a8fd0, 0xffcf9a, 0xe0d8c8); pose(yama, 1800, 0, 0, 0); venda.visible = true; setCara(yama, 'sorpresa'); animar(yama, t, {}); camara(V(1800 + Math.sin(lt) * 3, 5.5, 10 - lt), V(1800, 5.4, 0), 42); };
P.s_sobrevive = (t, lt) => { E.cielo(0x5a8fd0, 0xffcf9a, 0xe0d8c8); pose(yama, 1800, 0, 0, 0); venda.visible = true; setCara(yama, 'feliz'); animar(yama, t, { saludo: 1 }); yama.position.y = Math.abs(Math.sin(t * 5)) * .6; camara(V(1800, 6, 12), V(1800, 5, 0), 44); };
P.s_93 = (t, lt) => { pose(viejo, 1500, 0, -4, 0); setCara(viejo, 'feliz'); animar(viejo, t, { saludo: 1 });
  familia.visible(true); familia.poner(i => { const a = -1.2 + i / 11 * 2.4; return { x: 1500 + Math.sin(a) * 9, y: 0, z: -4 + Math.cos(a) * -1 - 2, ry: -a * .4, s: i % 3 ? 1 : .7, salto: Math.abs(Math.sin(t * 7 + i)) * .6 }; });
  confeti.forEach(c => { const d = lt - c.d * .4; c.m.visible = d > 0; c.m.position.set(1500 + c.x, Math.max(.3, 13 - d * 5), c.z); c.m.rotation.set(d * c.w, d * 2, 0); });
  camara(V(1500, 8, 16 - lt), V(1500, 5, -2), 46); };

window.frame = (t) => {
  ocultar(); E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff);
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  const [nom, t0] = PL[k], t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0), final = k == PL.length - 1;
  P[nom](t, lt, u, final);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
