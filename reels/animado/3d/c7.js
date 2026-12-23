// C7 «Onoda: 29 años en una guerra terminada» — 3D real
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, entorno, sala, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 60 });
function camara(p, l, fov = 44) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); }
const PER = (t, f) => 2 * Math.PI * Math.max(1, Math.round(f * DUR)) / DUR * t;

// ---------- SELVA (0,0,0) ----------
{ const s = malla(new THREE.BoxGeometry(400, 1, 400), 0x3f6b2a, false, 0); s.position.y = -.5; S.add(s); const r = rnd(8);
  const hojaG = new THREE.ConeGeometry(.9, 5, 5); hojaG.translate(0, 2.5, 0);
  for (let i = 0; i < 90; i++) { const x = -60 + r() * 120, z = -80 + r() * 90; if (Math.abs(x) < 7 && z > -14) continue; const h = 8 + r() * 10; const tr = malla(new THREE.CylinderGeometry(.35, .55, h, 6), 0x7a5a3a, true, 1.03); tr.position.set(x, h / 2, z); tr.rotation.z = (r() - .5) * .25; S.add(tr);
    for (let k = 0; k < 7; k++) { const hj = new THREE.Mesh(hojaG, toon([0x2f7a2a, 0x3d8f34, 0x27662a][k % 3])); hj.position.set(x, h, z); hj.rotation.order = 'YXZ'; hj.rotation.set(1.95, k / 7 * Math.PI * 2, 0); hj.scale.set(1.3, 1.2, .2); hj.castShadow = true; S.add(hj); } }
  for (let i = 0; i < 160; i++) { const x = -40 + r() * 80, z = -40 + r() * 52; if (Math.abs(x) < 4 && z > -6) continue; const f = malla(new THREE.ConeGeometry(1 + r(), 2 + r() * 2, 5), [0x4a9a3a, 0x3a8a30][i % 2], true, 0); f.position.set(x, 1, z); f.rotation.y = r() * 6; S.add(f); } }
// ---------- ISLA en el mar (600,0,0) ----------
{ const mar = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), new THREE.MeshStandardMaterial({ color: 0x1f7fb0, roughness: .3 })); mar.rotation.x = -Math.PI / 2; mar.position.set(600, 0, 0); S.add(mar);
  const is = malla(new THREE.SphereGeometry(40, 32, 16), 0x3d8f34, false, 0); is.scale.y = .25; is.position.set(600, -2, -20); S.add(is); const pl = malla(new THREE.CylinderGeometry(44, 44, .5, 32), 0xe8d9a8, false, 0); pl.position.set(600, -.1, -20); S.add(pl);
  const r = rnd(3); for (let i = 0; i < 40; i++) { const a = r() * 6.28, d = r() * 30; const c = malla(new THREE.SphereGeometry(3 + r() * 3, 8, 6), 0x2f7a2a, true, 0); c.position.set(600 + Math.cos(a) * d, 7, -20 + Math.sin(a) * d * .8); S.add(c); }
  const mt = malla(new THREE.ConeGeometry(16, 22, 8), 0x2f6a2a, false, 0); mt.position.set(592, 8, -30); S.add(mt); }
// ---------- DESPACHO 1944 / 1974 (900,0,0) ----------
const desp = sala(S, 900, 0, { ancho: 30, fondo: 26, alto: 14, pared: 0xb8a888, suelo: 0x6b4a2a, intens: 60 });
{ const m = malla(new THREE.BoxGeometry(10, .6, 5), 0x5a3a1c); m.position.set(900, 3.6, -4); S.add(m); const b = plano(5, 3.4, textura((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#c0262d'; g.beginPath(); g.arc(w / 2, h / 2, h * .3, 0, 7); g.fill(); }, 300, 200)); b.position.set(900, 9, -12.9); S.add(b); }
const ordenP = plano(3, 4, cartel('', { w: 300, h: 400, fondo: '#f4ecd8', lineas: [['ORDEN', 60, '#221e34'], ['', 20, '#000'], ['NO', 70, '#c0262d'], ['RENDIRSE', 46, '#c0262d'], ['JAMÁS', 56, '#c0262d']] })); S.add(ordenP);
// ---------- aviones y folletos ----------
const avion = new THREE.Group(); { const f = malla(new THREE.CylinderGeometry(1, .5, 12, 10), 0xb8bcc4); f.rotation.z = Math.PI / 2; avion.add(f); const a = malla(new THREE.BoxGeometry(2.4, .25, 18), 0xa8acb4); avion.add(a); const c = malla(new THREE.BoxGeometry(1.6, 2.6, .25), 0xa8acb4); c.position.set(-5.6, 1.3, 0); avion.add(c); S.add(avion); }
const texFol = cartel('', { w: 300, h: 400, fondo: '#f4efe0', lineas: [['LA GUERRA', 50, '#221e34'], ['HA', 50, '#221e34'], ['TERMINADO', 46, '#c0262d']] });
const folletos = []; for (let i = 0; i < 40; i++) { const f = plano(1.4, 1.9, texFol); S.add(f); folletos.push(f); }
const texCarta = cartel('', { w: 300, h: 400, fondo: '#fff7e0', lineas: [['HIROO:', 46, '#221e34'], ['VUELVE', 50, '#c0262d'], ['A CASA', 50, '#c0262d']] });
const texPer = cartel('', { w: 300, h: 400, fondo: '#eeeae0', lineas: [['DIARIO', 46, '#221e34'], ['1959', 60, '#c0262d'], ['PAZ', 60, '#221e34']] });
const texFoto = textura((g, w, h) => { g.fillStyle = '#f4f0e8'; g.fillRect(0, 0, w, h); g.fillStyle = '#7a8a9a'; g.fillRect(w * .1, h * .08, w * .8, h * .7); g.fillStyle = '#efe2d4'; for (const x of [.32, .5, .68]) { g.beginPath(); g.arc(w * x, h * .38, 22, 0, 7); g.fill(); g.fillRect(w * x - 18, h * .46, 36, 60); } }, 300, 380);
const cartas = []; for (let i = 0; i < 18; i++) { const c = plano(1.6, 2.1, [texCarta, texPer, texFoto][i % 3]); S.add(c); cartas.push(c); }
const hojasCal = []; for (let i = 0; i < 30; i++) { const y = 1945 + i; const h = plano(3, 3.6, cartel('', { w: 300, h: 360, fondo: '#fff', lineas: [[String(y), 90, i % 5 == 4 ? '#c0262d' : '#221e34']] })); S.add(h); hojasCal.push(h); }

// ---------- personajes ----------
function fusil() { const g = new THREE.Group(); const c = malla(new THREE.BoxGeometry(.18, .18, 4.4), 0x3a2a1a); g.add(c); const cu = malla(new THREE.BoxGeometry(.3, .5, 1.4), 0x6b4423); cu.position.set(0, -.2, -2.2); g.add(cu); const ca = malla(new THREE.CylinderGeometry(.06, .06, 1.6, 6), 0x2b2b2b); ca.rotation.x = Math.PI / 2; ca.position.z = 2.9; g.add(ca); return g; }
function soldadoJ(ropa = 0x6b6a3a, expr = 'enfadado') { const s = tipo({ ropa, expr }); const g = malla(new THREE.CylinderGeometry(1.05, 1.1, .6, 20), 0x5a5a32); g.position.y = 5.55; s.add(g); const v = malla(new THREE.BoxGeometry(1.4, .1, .7), 0x4a4a2a); v.position.set(0, 5.3, 1.05); s.add(v);
  const ne = malla(new THREE.BoxGeometry(2, 1.2, .1), 0x5a5a32, true, 0); ne.position.set(0, 4.8, -1.05); s.add(ne); S.add(s); return s; }
const onoda = soldadoJ(0x6b6a3a, 'enfadado'); const rifle = fusil(); rifle.position.set(.95, 3, .6); rifle.rotation.set(-.6, 0, .1); onoda.add(rifle);
const parches = []; for (const [x, y] of [[-.5, 2.6], [.4, 1.6], [.2, 3.3]]) { const p = new THREE.Mesh(new THREE.CircleGeometry(.28, 8), toon(0x4a3a24)); p.position.set(x, y, .93); onoda.add(p); parches.push(p); }
const barba = new THREE.Mesh(new THREE.SphereGeometry(.85, 12, 8, 0, Math.PI * 2, Math.PI * .55, Math.PI * .45), toon(0x2b2b2b)); barba.position.set(0, 4.55, .25); barba.scale.set(1, 1, 1); onoda.add(barba);
const companeros = [soldadoJ(0x6b6a3a, 'normal'), soldadoJ(0x6b6a3a, 'triste'), soldadoJ(0x6b6a3a, 'normal')];
const oficial = tipo({ ropa: 0x4a5a3a, bigote: true, expr: 'enfadado', escala: 1.1 }); S.add(oficial); { const g = malla(new THREE.CylinderGeometry(1.05, 1.05, .5, 20), 0x4a5a3a); g.position.y = 5.6; oficial.add(g); const e = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshBasicMaterial({ color: 0xffd84a })); e.position.set(0, 5.65, 1.05); oficial.add(e); }
const viejoCom = tipo({ ropa: 0x2b2b3a, bigote: true, expr: 'normal' }); S.add(viejoCom); { const p = malla(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, .5), 0xdddddd); p.position.y = 4.65; viejoCom.add(p); const cor = new THREE.Mesh(new THREE.BoxGeometry(.3, 1, .1), toon(0xc0262d)); cor.position.set(0, 3.3, .92); viejoCom.add(cor); }
const suzuki = tipo({ ropa: 0xd9772a, expr: 'sorpresa' }); S.add(suzuki); { const m = malla(new THREE.BoxGeometry(1.8, 2.2, 1), 0x3d6fd8); m.position.set(0, 3, -1.3); suzuki.add(m); const pelo = malla(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, 1.1), 0x221e34); pelo.position.y = 4.7; suzuki.add(pelo); }
const rifleSuelo = fusil(); S.add(rifleSuelo);

function ocultar() { [onoda, ...companeros, oficial, viejoCom, suzuki, avion, ordenP, rifleSuelo].forEach(o => o.visible = false); folletos.forEach(f => f.visible = false); cartas.forEach(f => f.visible = false); hojasCal.forEach(f => f.visible = false); rifle.visible = true; rifle.position.set(.95, 3, .6); rifle.rotation.set(-.6, 0, .1); barba.visible = true; ordenP.scale.setScalar(1); }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const SELVA = () => E.cielo(0x6aa0c8, 0xcfe0a8, 0x8fb08a, 2.4);
// ---------- PLANOS ----------
const P = {};
function poseGancho(t) { return V(Math.sin(t * .45) * 1.4, 5.4 + t * .04, 13 - t * 1.2); }
P.s_hook = (t, lt, u, final) => { const tt = final ? t - DUR : t; SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); animar(onoda, tt, {}); onoda.position.y = Math.sin(PER(tt, .4)) * .05; camara(poseGancho(tt), V(0, 5, 0), 46); };
P.s_nombre = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, .2); setCara(onoda, 'normal'); barba.visible = false; animar(onoda, t, {}); camara(V(1 + Math.sin(lt), 5.8, 10 - lt), V(0, 5.2, 0), 40); };
P.s_isla = (t, lt) => { E.cielo(0x3f8fe8, 0xffd9a8, 0xcfe4ff); camara(V(600 + 60 - lt * 10, 70 - lt * 5, 90 - lt * 6), V(600, 0, -20), 44); };
P.s_orden = (t, lt) => { pose(oficial, 903, 0, -2, -.3); setCara(oficial, 'enfadado'); animar(oficial, t, { brazo: 2.4 }); pose(onoda, 896, 0, 2, .5); setCara(onoda, 'normal'); barba.visible = false; rifle.visible = false; ordenP.visible = true; ordenP.position.set(904.6, 5.2, .6); ordenP.scale.setScalar(.7); ordenP.rotation.set(0, -.3, -.1); camara(V(899.5, 7, 14), V(900, 5.2, -1), 48); };
P.s_fin = (t, lt) => { E.cielo(0x3f8fe8, 0xffd9a8, 0xcfe4ff); ordenP.visible = false; folletos[0].visible = true; folletos[0].position.set(0, 6, 4); folletos[0].scale.setScalar(3); folletos[0].rotation.set(0, Math.sin(t) * .2, Math.sin(t * 1.3) * .05); camara(V(0, 6, 12 - lt), V(0, 6, 4), 44); };
P.s_nadie = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'normal'); animar(onoda, t, {}); onoda.userData.cab.rotation.y = Math.sin(t * 2) * .6; camara(V(0, 6, 16 - lt), V(0, 4.5, 0), 46); };
P.s_folletos = (t, lt) => { SELVA(); avion.visible = true; avion.position.set(-60 + lt * 28, 40, -20); avion.rotation.set(0, 0, 0); folletos.forEach((f, i) => { const d = lt - i * .06; f.visible = d > 0; const r_ = Math.sin(i * 12.9) * 6; f.position.set(-60 + i * .7 * 28 * .06 * 6 + r_ * .4, 40 - d * 9, -20 + Math.cos(i * 7.1) * 8 + d * 2); f.rotation.set(d * 3 + i, d * 2, d); });
  pose(onoda, 0, 0, 6, 0); setCara(onoda, 'sorpresa'); onoda.userData.cab.rotation.x = -.5; camara(V(2, 3, 16), V(-6, 24, -12), 50); };
P.s_trampa = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); animar(onoda, t, { brazo: 2.2 }); folletos[0].visible = true; folletos[0].position.set(.6, 4.2 - eo(lt / 1) * 4, 1.4); folletos[0].rotation.set(-eo(lt) * 1.5, 0, lt * 2); camara(V(1, 6, 10 - lt * .5), V(0, 5, 0), 42); };
P.s_escondido = (t, lt) => { SELVA(); pose(onoda, -2, -1.2 + Math.sin(t * 2) * .1, -4, .4); setCara(onoda, 'enfadado'); camara(V(4 + lt, 3.5, 12 - lt), V(-2, 3, -4), 44); };
P.s_anos = (t, lt) => { SELVA(); hojasCal.forEach((h, i) => { const d = lt * 12 - i; h.visible = d > -1 && d < 5; const k = Math.max(0, d); h.position.set(0 + k * 3, 6 + k * 1.2 - k * k * .5, 2 + k * 2); h.rotation.set(k * .8, k * 1.2, k * .2); }); pose(onoda, -4, 0, -4, .3); setCara(onoda, 'normal'); camara(V(0, 6.5, 12), V(0, 6, 0), 46); };
P.s_companeros = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'triste'); companeros.forEach((c, i) => { const d = lt - (i + 1) * 1; pose(c, -6 + i * 4 + (i >= 1 ? 2 : 0), 0, -2, 0); c.visible = d < 0; setCara(c, 'normal'); animar(c, t + i, {}); }); camara(V(0, 6.5, 18), V(0, 4, -1), 46); };
P.s_solo = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'triste'); camara(V(0, 9, 22), V(0, 4, 0), 44); };
P.s_cartas = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); cartas.forEach((c, i) => { const d = lt - i * .12; c.visible = d > 0; c.position.set(((i * 37) % 9) - 4, Math.max(.2, 14 - d * 7), 2 + ((i * 13) % 5)); c.rotation.set(d > 1.9 ? -Math.PI / 2 : d * 3, d * 2, 0); }); camara(V(2, 7, 16 - lt * .5), V(0, 4, 2), 46); };
P.s_propaganda = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); animar(onoda, t, { brazo: 2.3 + Math.sin(t * 9) * .4 }); onoda.userData.cab.rotation.y = Math.sin(t * 9) * .4; camara(V(0, 5.8, 9), V(0, 5.2, 0), 40); };
P.s_sigueme = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); camara(V(0, 5.6, 11), V(0, 5, 0), 44); };
P.s_suzuki = (t, lt) => { SELVA(); const d = cl(lt / 2); pose(suzuki, 8 - d * 4, 0, 4, -Math.PI / 2); animar(suzuki, t, { andar: lt < 2 ? 1 : 0 }); setCara(suzuki, lt > 2 ? 'sorpresa' : 'feliz'); pose(onoda, -3, 0, 2, Math.PI / 2); setCara(onoda, 'sorpresa'); camara(V(1, 6.5, 18), V(1, 4, 2), 46); };
P.s_dijo = (t, lt) => { SELVA(); pose(onoda, -2, 0, 2, Math.PI / 3); setCara(onoda, 'enfadado'); animar(onoda, t, { brazo: 1.8 }); pose(suzuki, 3, 0, 3, -Math.PI / 2); setCara(suzuki, 'sorpresa'); camara(V(-4, 6, 13), V(0, 5, 2), 42); };
P.s_comandante = (t, lt) => { E.cielo(0x3f8fe8, 0xffd9a8, 0xcfe4ff); avion.visible = true; avion.position.set(600 - 80 + lt * 30, 30 - lt * 2, 20); avion.rotation.set(0, 0, -.05); camara(V(600 + 20, 26, 90), avion.position, 44); };
P.s_orden2 = (t, lt) => { SELVA(); pose(viejoCom, 3, 0, 2, -Math.PI / 3); setCara(viejoCom, 'normal'); animar(viejoCom, t, { brazo: 2.2 }); ordenP.visible = true; ordenP.position.set(2, 5.8, 3.5); ordenP.rotation.set(0, -Math.PI / 3, 0); pose(onoda, -3, 0, 2, Math.PI / 3); setCara(onoda, 'sorpresa'); camara(V(0, 6.5, 14 - lt * .5), V(0, 5, 2), 44); };
P.s_entrega = (t, lt) => { SELVA(); pose(onoda, -2, 0, 2, Math.PI / 3); setCara(onoda, lt > 1.2 ? 'triste' : 'normal'); const k = eo(lt / 1.4); rifle.visible = false; rifleSuelo.visible = true; rifleSuelo.position.set(-1 + k * 2.4, 3.2 - k * .2, 3); rifleSuelo.rotation.set(0, Math.PI / 2, 0); pose(viejoCom, 3, 0, 2, -Math.PI / 3); setCara(viejoCom, 'feliz'); animar(viejoCom, t, { brazo: 1.4 }); animar(onoda, t, { brazo: 1.4 }); camara(V(0, 6, 12), V(0, 4.5, 2), 42); };
P.s_loop = (t, lt) => { SELVA(); pose(onoda, 0, 0, 0, 0); setCara(onoda, 'enfadado'); camara(V(0, 6, 15), V(0, 5, 0), 46); };

window.frame = (t) => {
  ocultar(); SELVA();
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  let [nom, t0] = PL[k]; const t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0), final = k == PL.length - 1;
  if (final) nom = 's_hook';
  P[nom](t, lt, u, final);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
