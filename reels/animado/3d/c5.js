// C5 «La guerra de los emús» — 3D real
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, sistemaHumo, entorno, sala, multitud, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 80 });
const lerpV = (a, b, u) => a.clone().lerp(b, u);
function camara(p, l, fov = 44) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); }
function temblor(a, t) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.cos(t * 53) * a; }

// ---------- OUTBACK (0,0,0) ----------
{ const s = malla(new THREE.BoxGeometry(900, 1, 900), 0xc9a25a, false, 0); s.position.y = -.5; S.add(s); const r = rnd(3);
  for (let i = 0; i < 30; i++) { const m = malla(new THREE.SphereGeometry(40 + r() * 40, 16, 10), 0xb5683a, false, 0); m.scale.y = .35; m.position.set(-400 + r() * 800, -6, -250 - r() * 150); S.add(m); }
  for (let i = 0; i < 40; i++) { const x = -150 + r() * 300, z = -160 + r() * 140; if (Math.abs(x) < 30 && z > -60) continue; const tk = malla(new THREE.CylinderGeometry(.4, .6, 7, 6), 0xd8d0c0); tk.position.set(x, 3.5, z); S.add(tk); const c = malla(new THREE.SphereGeometry(3.2, 10, 8), 0x7a9a5a); c.scale.y = .6; c.position.set(x, 8, z); S.add(c); }
  for (let x = -120; x <= 120; x += 6) { const p = malla(new THREE.CylinderGeometry(.18, .2, 3, 6), 0x6b4a2a); p.position.set(x, 1.5, -40); S.add(p); } for (const y of [1.2, 2.4]) { const a = new THREE.Mesh(new THREE.BoxGeometry(240, .06, .06), new THREE.MeshBasicMaterial({ color: 0x333333 })); a.position.set(0, y, -40); S.add(a); }
  const casa = malla(new THREE.BoxGeometry(12, 6, 9), 0xe9dcc4); casa.position.set(-40, 3, -70); S.add(casa); const te = malla(new THREE.ConeGeometry(9.5, 4, 4), 0xa0a8b0); te.rotation.y = Math.PI / 4; te.position.set(-40, 8, -70); te.scale.z = .8; S.add(te);
  const molino = new THREE.Group(); const to = malla(new THREE.CylinderGeometry(.3, 1.2, 16, 4), 0x8a8a90); to.position.y = 8; molino.add(to); molino.position.set(-25, 0, -60); S.add(molino); }
const aspas = new THREE.Group(); for (let i = 0; i < 12; i++) { const a = malla(new THREE.BoxGeometry(.3, 3.2, .1), 0xd0d0d8, false, 0); a.position.y = 1.6; const g = new THREE.Group(); g.add(a); g.rotation.z = i / 12 * Math.PI * 2; aspas.add(g); } aspas.position.set(-25, 16, -59); S.add(aspas);
// trigo instanciado
const NT = 5000; const trigo = new THREE.InstancedMesh(new THREE.ConeGeometry(.22, 2.2, 4), toon(0xf0c64a), NT); trigo.receiveShadow = true; S.add(trigo); const tPos = [];
{ const o = new THREE.Object3D(), r = rnd(17); for (let i = 0; i < NT; i++) { const x = -60 + r() * 120, z = -36 + r() * 46; tPos.push([x, z, r()]); o.position.set(x, 1.1, z); o.rotation.set((r() - .5) * .3, 0, (r() - .5) * .3); o.updateMatrix(); trigo.setMatrixAt(i, o.matrix); } }
function aplastarTrigo(cx, cz, rad) { const o = new THREE.Object3D(); for (let i = 0; i < NT; i++) { const [x, z, q] = tPos[i]; const d = Math.hypot(x - cx, z - cz); const k = d < rad ? .3 : 1; o.position.set(x, 1.1 * k, z); o.rotation.set(d < rad ? 1.2 : (q - .5) * .3, q * 6, 0); o.scale.set(1, k, 1); o.updateMatrix(); trigo.setMatrixAt(i, o.matrix); } trigo.instanceMatrix.needsUpdate = true; }

// ---------- EMÚS instanciados ----------
const NE = 260;
const mk = (geo, col) => { const m = new THREE.InstancedMesh(geo, typeof col === 'number' ? toon(col) : col, NE); m.castShadow = true; m.frustumCulled = false; S.add(m); return m; };
const eCuerpo = mk(new THREE.SphereGeometry(1, 16, 10), 0x4a3a2c), eCuello = mk(new THREE.CylinderGeometry(.22, .32, 2.6, 8), 0x6a7a8c), eCab = mk(new THREE.SphereGeometry(.42, 12, 8), 0x3a3f48),
  ePico = mk(new THREE.ConeGeometry(.18, .6, 6), 0xd9b98a), eOjo = mk(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a10 })), eOjo2 = mk(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: 0xff8a10 })), ePata = mk(new THREE.CylinderGeometry(.09, .07, 2.4, 6), 0x7a6a5a), ePata2 = mk(new THREE.CylinderGeometry(.09, .07, 2.4, 6), 0x7a6a5a),
  eCasco = mk(new THREE.SphereGeometry(.55, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x4f5a3a);
const EM = [eCuerpo, eCuello, eCab, ePico, eOjo, eOjo2, ePata, ePata2, eCasco];
const _o = new THREE.Object3D(), _m = new THREE.Matrix4(), _b = new THREE.Matrix4(), _z = new THREE.Matrix4().makeScale(0, 0, 0);
function parte(base, im, i, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) { _o.position.set(x, y, z); _o.rotation.set(rx, ry, rz); _o.scale.set(sx, sy, sz); _o.updateMatrix(); _m.multiplyMatrices(base, _o.matrix); im.setMatrixAt(i, _m); }
// e: {x,z,ry,fase,corre(0..1),picotea(0..1),casco,s}
function emus(lista) {
  for (let i = 0; i < NE; i++) { const e = lista[i];
    if (!e) { EM.forEach(m => m.setMatrixAt(i, _z)); continue; }
    const s = e.s || 1, f = e.fase || 0, c = e.corre || 0, p = e.picotea || 0; const bob = Math.abs(Math.sin(f)) * .35 * c;
    _o.position.set(e.x, e.y || 0, e.z); _o.rotation.set(0, e.ry || 0, 0); _o.scale.setScalar(s); _o.updateMatrix(); _b.copy(_o.matrix);
    parte(_b, eCuerpo, i, 0, 3 + bob, 0, 0, 0, 0, 1.15, .95, 1.5);
    const inc = .35 + c * .5 + p * 1.2; const nx = 0, ny = 3.8 + bob, nz = .9; parte(_b, eCuello, i, nx, ny + Math.cos(inc) * 1.1, nz + Math.sin(inc) * 1.1, inc, 0, 0);
    const hy = ny + Math.cos(inc) * 2.4, hz = nz + Math.sin(inc) * 2.4; parte(_b, eCab, i, 0, hy, hz, 0, 0, 0, 1, .9, 1.2); parte(_b, ePico, i, 0, hy - .08, hz + .55, Math.PI / 2 + inc * .3, 0, 0);
    parte(_b, eOjo, i, -.32, hy + .12, hz + .15); parte(_b, eOjo2, i, .32, hy + .12, hz + .15);
    const ang = Math.sin(f) * .9 * c; parte(_b, ePata, i, -.35, 1.25 + bob, Math.sin(ang) * 1.2, ang, 0, 0); parte(_b, ePata2, i, .35, 1.25 + bob, -Math.sin(ang) * 1.2, -ang, 0, 0);
    if (e.casco) parte(_b, eCasco, i, 0, hy + .2, hz, 0, 0, 0); else eCasco.setMatrixAt(i, _z);
  }
  EM.forEach(m => m.instanceMatrix.needsUpdate = true);
}
const rE = rnd(99); const EBASE = []; for (let i = 0; i < NE; i++) EBASE.push({ x: -55 + rE() * 110, z: -34 + rE() * 42, ry: rE() * 6.28, fase: rE() * 6.28, q: rE() });

// ---------- camión, ametralladora, soldados ----------
function ametralladora() { const g = new THREE.Group(); const c = malla(new THREE.CylinderGeometry(.35, .35, 3.4, 10), 0x2e3238); c.rotation.x = Math.PI / 2; c.position.set(0, 1.9, .9); g.add(c); const cj = malla(new THREE.BoxGeometry(1, 1, 1.6), 0x3a4048); cj.position.set(0, 1.9, -.4); g.add(cj);
  for (const a of [0, 2.1, 4.2]) { const p = malla(new THREE.CylinderGeometry(.08, .08, 2.2, 6), 0x2e3238); p.position.set(Math.sin(a) * .7, .9, Math.cos(a) * .7 - .3); p.rotation.set(Math.cos(a) * .4, 0, -Math.sin(a) * .4); g.add(p); }
  const fl = new THREE.Mesh(new THREE.ConeGeometry(.6, 1.8, 8), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1), transparent: true })); fl.rotation.x = Math.PI / 2; fl.position.set(0, 1.9, 3.4); g.add(fl); g.userData.fl = fl; return g; }
const mg1 = ametralladora(); S.add(mg1); const mg2 = ametralladora(); S.add(mg2);
const camion = new THREE.Group(); { const ch = malla(new THREE.BoxGeometry(4.4, 1.2, 12), 0x55603e); ch.position.y = 1.8; camion.add(ch); const cab = malla(new THREE.BoxGeometry(4.2, 3.2, 3.6), 0x5f6b44); cab.position.set(0, 3.8, 3.8); camion.add(cab); const vi = new THREE.Mesh(new THREE.PlaneGeometry(3.4, 1.3), new THREE.MeshBasicMaterial({ color: 0x9fc8e8 })); vi.position.set(0, 4.5, 5.62); camion.add(vi);
  const cap = malla(new THREE.BoxGeometry(4.2, 1.6, 2), 0x5f6b44); cap.position.set(0, 2.9, 6.5); camion.add(cap); for (const [x, z] of [[-2.2, 4.5], [2.2, 4.5], [-2.2, -3.5], [2.2, -3.5]]) { const r_ = malla(new THREE.CylinderGeometry(1.1, 1.1, .7, 16), 0x1a1a1a); r_.rotation.z = Math.PI / 2; r_.position.set(x, 1.1, z); camion.add(r_); }
  const mg = ametralladora(); mg.position.set(0, 2.4, -2); camion.add(mg); camion.userData.mg = mg; S.add(camion); }
const polvo = sistemaHumo(S, 70, 0xd9b77a);
const coman = tipo({ ropa: 0x6b6a3a, bigote: true, expr: 'chulo', escala: 1.1 }); S.add(coman); { const a = malla(new THREE.CylinderGeometry(1.7, 1.7, .12, 20), 0x7a6a3a); a.position.y = 5.55; coman.add(a); const c = malla(new THREE.CylinderGeometry(.85, 1, .9, 16), 0x7a6a3a); c.position.y = 5.95; coman.add(c); const md = new THREE.Mesh(new THREE.CylinderGeometry(.25, .25, .08, 12), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .3 })); md.rotation.x = Math.PI / 2; md.position.set(-.4, 3.4, .92); coman.add(md); }
function soldado() { const s = tipo({ ropa: 0x6b6a3a, expr: 'normal' }); const c = malla(new THREE.SphereGeometry(1.2, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x5a5a3a); c.position.y = 5.2; c.scale.y = .7; s.add(c); const a = malla(new THREE.CylinderGeometry(1.5, 1.5, .1, 16), 0x5a5a3a); a.position.y = 5.2; s.add(a); S.add(s); return s; }
const sol1 = soldado(), sol2 = soldado();
function granjero(c) { const g = tipo({ ropa: c, bigote: true, expr: 'enfadado' }); const a = malla(new THREE.CylinderGeometry(1.9, 1.9, .12, 20), 0xa07a4a); a.position.y = 5.55; g.add(a); const k = malla(new THREE.CylinderGeometry(.9, 1, 1, 16), 0xa07a4a); k.position.y = 6.05; g.add(k); S.add(g); return g; }
const gr = [granjero(0x3d6fd8), granjero(0xc0262d), granjero(0x2f9e44)];
const balasG = new THREE.Group(); for (let i = 0; i < 10; i++) { const b = new THREE.Group(); const c = new THREE.Mesh(new THREE.CylinderGeometry(.35, .35, 1.6, 12), new THREE.MeshStandardMaterial({ color: 0xd9a83a, metalness: .85, roughness: .3 })); c.position.y = .8; b.add(c); const p = new THREE.Mesh(new THREE.ConeGeometry(.35, .7, 12), new THREE.MeshStandardMaterial({ color: 0xb06a3a, metalness: .8, roughness: .35 })); p.position.y = 1.95; b.add(p); b.position.set(-4.5 + i, 0, 0); balasG.add(b); } S.add(balasG);
const podio = new THREE.Group(); { const p = malla(new THREE.BoxGeometry(5, 3, 5), 0xf4efe6); p.position.y = 1.5; podio.add(p); const n = plano(2, 2, cartel('1', { w: 200, h: 200, size: 160, fondo: '#f4efe6', color: '#c9a24a', borde: null })); n.position.set(0, 1.6, 2.52); podio.add(n); const cp = new THREE.Mesh(new THREE.CylinderGeometry(.9, .4, 1.6, 16), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .25 })); cp.position.set(2.6, 4, 1.2); podio.add(cp); S.add(podio); }
const destellos = []; for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.8, 8, 6), new THREE.MeshToonMaterial({ color: 0xd9b77a, transparent: true })); S.add(d); destellos.push(d); }

function ocultar() { [mg1, mg2, camion, coman, sol1, sol2, balasG, podio, ...gr].forEach(o => o.visible = false); destellos.forEach(d => d.visible = false); mg1.userData.fl.visible = mg2.userData.fl.visible = camion.userData.mg.userData.fl.visible = false; camion.rotation.set(0, 0, 0); }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const quietos = (t, extra = {}) => EBASE.map((b, i) => i < (extra.n ?? 120) ? { x: b.x, z: b.z, ry: b.ry, fase: t * 3 + b.fase, corre: 0, picotea: Math.max(0, Math.sin(t * 2.3 + b.fase * 3)) } : null);
function correrDesde(t, cx, cz, lt, n = 160, vel = 14) { return EBASE.map((b, i) => { if (i >= n) return null; const a = Math.atan2(b.z - cz, b.x - cx) + (b.q - .5) * .6; const d = Math.hypot(b.x - cx, b.z - cz) * .3 + lt * vel * (.7 + b.q * .6); return { x: cx + Math.cos(a) * d, z: cz + Math.sin(a) * d, ry: Math.PI / 2 - a, fase: t * 14 + b.fase, corre: 1 }; }); }

// ---------- PLANOS ----------
const P = {};
function poseGancho(t) { return V(Math.sin(t * .4) * 1.5, 5.5 + t * .05, 16 - t * 1.2); }
P.s_hook = (t, lt, u, final) => { const tt = final ? t - DUR : t; E.cielo(0x3f8fe8, 0xffc890, 0xf2d8b0); aplastarTrigo(0, 6, 0.01);
  const L = quietos(tt, { n: 60 }); L[0] = { x: 0, z: 2, ry: 0, fase: 0, corre: 0, picotea: 0, s: 1.2 }; emus(L);
  pose(sol1, -5, 0, -2, .5); setCara(sol1, 'sorpresa'); animar(sol1, tt, {}); camara(poseGancho(tt), V(0, 5, 0), 46); };
P.s_pajaros = (t, lt) => { const L = quietos(t, { n: 40 }); L[0] = { x: 0, z: 2, ry: Math.sin(t * 3) * .4, fase: 0, corre: 0, picotea: 0, s: 1.3 }; emus(L); camara(V(1.5, 7.5, 9 - lt * .8), V(0, 7.2, 4), 40); };
P.s_veinte = (t, lt) => { emus(EBASE.map((b, i) => ({ x: b.x * 1.2, z: b.z * 1.2, ry: b.ry, fase: t * 3 + b.fase, corre: 0, picotea: Math.max(0, Math.sin(t * 2.3 + b.fase * 3)) }))); camara(V(-20 + lt * 6, 70 - lt * 4, 80), V(0, 0, -12), 46); };
P.s_trigo = (t, lt) => { aplastarTrigo(-10 + lt * 8, -10, 6 + lt * 6); emus(EBASE.map((b, i) => i < 90 ? { x: -20 + (b.x * .4) + lt * 8, z: -10 + b.z * .3, ry: Math.PI / 2, fase: t * 8 + b.fase, corre: .5, picotea: .3 } : null)); camara(V(14, 6, 18), V(-6 + lt * 4, 3, -10), 46); };
P.s_granjeros = (t, lt) => { gr.forEach((g, i) => { pose(g, -6 + i * 6, 0, 4, (i - 1) * -.3); setCara(g, 'enfadado'); animar(g, t + i, { brazo: 2.3 + Math.sin(t * 9 + i) * .3 }); }); emus(quietos(t, { n: 30 })); camara(V(0, 6, 22 - lt), V(0, 4.5, 4), 44); };
P.s_mandan = (t, lt) => { const d = lt * 3; pose(coman, -3, 0, 6 + d, 0); animar(coman, t, { andar: 1 }); setCara(coman, 'chulo'); pose(sol1, -7, 0, 2 + d, 0); animar(sol1, t + .3, { andar: 1 }); pose(sol2, 1, 0, 2 + d, 0); animar(sol2, t + .6, { andar: 1 }); pose(camion, 4, 0, -10 + d, 0); emus(quietos(t, { n: 0 }));
  camara(V(-3, 6, 34 + d), V(-3, 4, 4 + d), 44); };
P.s_ametras = (t, lt) => { pose(mg1, -1.8, 0, 0, .25); pose(mg2, 1.8, 0, 0, -.25); emus(quietos(t, { n: 0 })); camara(V(Math.sin(lt * .8) * 3, 5, 12 - lt), V(0, 2.2, 0), 42); };
P.s_facil = (t, lt) => { pose(coman, 0, 0, 4, 0); setCara(coman, 'chulo'); animar(coman, t, { brazo: 1.0 }); pose(mg1, 3, 0, 4, 0); emus(quietos(t, { n: 0 })); camara(V(1, 6, 13 - lt), V(0, 5, 4), 42); };
P.s_disparan = (t, lt) => { pose(mg1, 0, 0, 30, Math.PI); pose(sol1, -1.6, 0, 31.5, Math.PI); animar(sol1, t, { brazo: 1.4 }); const fl = mg1.userData.fl; fl.visible = Math.sin(t * 60) > 0; fl.scale.setScalar(.8 + Math.random() * .3);
  destellos.forEach((d, i) => { const k = ((lt * 2 + i / 6) % 1); d.visible = true; d.position.set(-10 + i * 4, .5 + k * 2, -8 + (i % 3) * 5); d.scale.setScalar(.5 + k * 3); d.material.opacity = 1 - k; });
  emus(lt < .8 ? quietos(t, { n: 150 }) : correrDesde(t, 0, -8, lt - .8, 150)); camara(V(3, 5.5, 40), V(0, 2, 16), 48); temblor(.08, t); };
P.s_corren = (t, lt) => { emus(correrDesde(t, 0, -5, lt + 1.5, 200, 16)); camara(V(0, 16 + lt * 3, 36 + lt * 3), V(0, 0, -8), 50); };
P.s_camion = (t, lt) => { pose(camion, -30 + lt * 14, 0, 5, Math.PI / 2); polvo.dibujar(t, [{ pos: camion.position.clone().add(V(-6, .5, 0)), t0: t - 1.2, dur: 1.2, n: 30, abre: 3, sube: 1.5, size: .9, vida: 1.2, seed: Math.floor(t * 4) }]); emus(correrDesde(t, -40 + lt * 10, 5, lt + 2, 60, 12).map(e => e && { ...e, ry: Math.PI / 2, x: e.x + 30 }));
  camara(V(camion.position.x - 6, 7, 30), camion.position.clone().add(V(8, 2, 0)), 46); };
P.s_baches = (t, lt) => { pose(camion, -10 + lt * 10, 0, 5, Math.PI / 2); camion.rotation.z = Math.sin(t * 13) * .12; camion.rotation.x = Math.sin(t * 9) * .08; camion.position.y = Math.abs(Math.sin(t * 11)) * .8;
  const mg = camion.userData.mg; mg.userData.fl.visible = Math.sin(t * 50) > .3; mg.rotation.y = Math.sin(t * 7) * .9; polvo.dibujar(t, [{ pos: camion.position.clone().add(V(-5, .5, 0)), t0: t - 1.2, dur: 1.2, n: 30, abre: 3, sube: 1.5, size: 1, vida: 1.2, seed: Math.floor(t * 4) }]);
  emus(correrDesde(t, 0, 0, lt + 2, 50, 10)); camara(camion.position.clone().add(V(-3, 6, 11)), camion.position.clone().add(V(2, 3, 0)), 46); temblor(.25, t); };
P.s_atasca = (t, lt) => { pose(mg1, 0, 0, 0, 0); pose(sol1, -2, 0, -1, .5); setCara(sol1, 'triste'); animar(sol1, t, { brazo: 2.2 + Math.sin(t * 12) * .3 }); polvo.dibujar(t, [{ pos: V(0, 2.2, 2.6), t0: t - 1.5, dur: 1.5, n: 20, abre: .6, sube: 2, size: .35, vida: 1.5, seed: 3 }]); polvo.arr.forEach(m => m.material.color.set(0x777780)); emus(quietos(t, { n: 0 })); camara(V(3, 4, 8), V(0, 2.4, 0), 42); };
P.s_retiran = (t, lt) => { E.cielo(0x3a4a8a, 0xff9a5a, 0xe0a070, 2.2); const d = lt * 2; [coman, sol1, sol2].forEach((s, i) => { pose(s, -3 + i * 3, 0, -d, Math.PI); animar(s, t + i * .3, { andar: 1 }); setCara(s, 'triste'); }); emus(quietos(t, { n: 80 })); camara(V(0, 7, 14), V(0, 4, -8), 46); };
P.s_otra = (t, lt) => { const d = lt * 3; [coman, sol1, sol2].forEach((s, i) => { pose(s, -3 + i * 3, 0, -10 + d, 0); animar(s, t + i * .3, { andar: 1 }); setCara(s, 'enfadado'); }); emus(quietos(t, { n: 0 })); camara(V(2, 5, 12 + d), V(0, 4, -6 + d), 44); };
P.s_balas = (t, lt) => { balasG.visible = true; balasG.position.set(0, 0, 4); balasG.children.forEach((b, i) => { const k = eo((lt * 4 - i * .35)); b.visible = k > 0; b.position.y = (1 - k) * 8; }); const L = quietos(t, { n: 0 }); L[0] = { x: 0, z: -2, ry: 0, s: 1, picotea: 0 }; emus(L); camara(V(0, 7, 18), V(0, 3, 1), 44); };
P.s_sigueme = (t, lt) => { const L = quietos(t, { n: 30 }); L[0] = { x: 0, z: 2, ry: 0, s: 1.3 }; emus(L); camara(V(0, 7.5, 10), V(0, 7.2, 4), 42); };
P.s_loco = (t, lt) => { pose(coman, 0, 0, 0, 0); setCara(coman, 'sorpresa'); animar(coman, t, {}); emus(quietos(t, { n: 0 })); camara(V(0, 6, 10 - lt * 1.5), V(0, 5, 0), 40); };
P.s_dijo = (t, lt) => { pose(coman, 0, 0, 8, Math.PI); animar(coman, t, { saludo: 1 }); setCara(coman, 'feliz');
  emus(EBASE.map((b, i) => i < 24 ? { x: -10 + (i % 8) * 2.9, z: -2 - Math.floor(i / 8) * 4, ry: 0, fase: 0, corre: 0, picotea: 0, casco: true } : null)); camara(V(4, 6.5, 20 - lt * .6), V(0, 4, 0), 46); };
P.s_ganan = (t, lt) => { pose(podio, 0, 0, 0, 0); const L = EBASE.map((b, i) => i < 30 ? { x: Math.cos(Math.PI + i / 29 * Math.PI) * 15, z: Math.sin(Math.PI + i / 29 * Math.PI) * 8 - 3, ry: Math.sin(t * 4 + i) * .5, fase: t * 10 + i, corre: .8 } : null); L[40] = { x: 0, y: 3, z: 0, ry: 0, s: 1, picotea: 0 }; emus(L);
  camara(V(0, 12, 26 - lt * 2), V(0, 7, 0), 44); };

window.frame = (t) => {
  ocultar(); polvo.arr.forEach(m => m.material.color.set(0xd9b77a)); E.cielo(0x3f8fe8, 0xffc890, 0xf2d8b0); polvo.dibujar(t, []); aspas.rotation.z = 2 * Math.PI * Math.round(DUR / 3) / DUR * t;
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  const [nom, t0] = PL[k], t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0), final = k == PL.length - 1;
  if (!['s_trigo', 's_hook'].includes(nom)) aplastarTrigo(0, 6, 13);
  P[nom](t, lt, u, final);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
