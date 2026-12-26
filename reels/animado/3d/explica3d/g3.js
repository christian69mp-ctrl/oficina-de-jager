// G3 «Cómo echar a los mosquitos de tu habitación» — niveles absurdos, estilo película
import { THREE, V, sm, eo, malla, textura } from './mundo.js';
import { cine, tx, caja, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { S, cam, comp, E, camara, cart, persona, set } = cine([0x0a1022, 0x1a2440, 0x0a1022, .6]);
set(0, 0, { ancho: 34, fondo: 28, pared: 0x2a3456, suelo: 0x3a3048, suelo2: 0x32283e, luz: 0x8aa8ff, intens: 70 });
const luna = new THREE.Mesh(new THREE.PlaneGeometry(6, 5), new THREE.MeshBasicMaterial({ color: 0x9ab8ff })); luna.position.set(-8, 7, -13.8); S.add(luna);
lampara(S, 9, 3.6, -9, 0xffb070, 25);
// cama
const cama = new THREE.Group(); { cama.add(caja(5, 1.4, 9, 0x6a4a2a, 0, .7, 0)); cama.add(caja(4.8, .6, 8.8, 0xf0f0f0, 0, 1.7, 0)); cama.add(caja(4.6, .5, 5.5, 0x4a6ad8, 0, 2.1, 1.4)); cama.add(caja(3, .6, 1.4, 0xffffff, 0, 2.2, -3.4)); cama.add(caja(5, 3.6, .5, 0x6a4a2a, 0, 1.8, -4.6)); } S.add(cama);
caja(2.4, 2.6, 2.4, 0x6a4a2a, 4.4, 1.3, -3.5, S);
const yo = persona({ ropa: 0x3d6fd8 }); 
// mosquito
function mosq() { const g = new THREE.Group(); const b = malla(new THREE.CapsuleGeometry(.12, .7, 4, 8), 0x2a2420, true, 1.08); b.rotation.z = Math.PI / 2.4; g.add(b); const c = malla(new THREE.SphereGeometry(.14, 8, 6), 0x2a2420); c.position.set(.42, .2, 0); g.add(c);
  const pico = malla(new THREE.CylinderGeometry(.015, .015, .5, 4), 0x2a2420, false); pico.rotation.z = Math.PI / 2.2; pico.position.set(.7, .12, 0); g.add(pico);
  const alas = []; for (const s of [-1, 1]) { const a = new THREE.Mesh(new THREE.PlaneGeometry(.8, .25), new THREE.MeshBasicMaterial({ color: 0xd8e8ff, transparent: true, opacity: .55, side: THREE.DoubleSide })); a.position.set(0, .15, s * .35); a.rotation.x = Math.PI / 2; g.add(a); alas.push(a); }
  for (let i = 0; i < 6; i++) { const p = malla(new THREE.CylinderGeometry(.01, .01, .9, 3), 0x2a2420, false); p.position.set(-.2 + (i % 3) * .2, -.35, (i < 3 ? -1 : 1) * .15); p.rotation.x = (i < 3 ? -1 : 1) * .5; g.add(p); }
  g.userData.alas = alas; S.add(g); return g; }
const M = mosq(); const aleteo = (t) => M.userData.alas.forEach((a, i) => a.rotation.y = Math.sin(t * 90) * .6 * (i ? 1 : -1));
const nubes = [0, 1, 2, 3, 4].map(i => { const n = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, transparent: true, opacity: .35 })); S.add(n); return n; });
const co2 = cart(2.4, 1, tx([['CO₂', 160, '#ffffff']], 512, 220, '#2a3456'));
const red = new THREE.Mesh(new THREE.ConeGeometry(4.2, 8, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .1, side: THREE.DoubleSide, depthWrite: false })); S.add(red);
const vent = new THREE.Group(); { vent.add(caja(.3, 3.4, .3, 0xdddddd, 0, 1.7, 0)); const aro = malla(new THREE.TorusGeometry(1.3, .08, 8, 24), 0xdddddd); aro.position.y = 3.8; vent.add(aro); const aspas = new THREE.Group(); for (let i = 0; i < 3; i++) { const a = caja(.5, 1.1, .05, 0x8ab0ff, 0, .55, 0); const p = new THREE.Group(); p.add(a); p.rotation.z = i * 2.09; aspas.add(p); } aspas.position.y = 3.8; vent.add(aspas); vent.userData.aspas = aspas; } S.add(vent);
const viento = [0, 1, 2, 3, 4, 5].map(i => { const l = new THREE.Mesh(new THREE.PlaneGeometry(2.4, .05), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: .5 })); S.add(l); return l; });
const casco = new THREE.Group(); { const c = malla(new THREE.SphereGeometry(1.3, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xffcc22); casco.add(c); const v = malla(new THREE.BoxGeometry(2.8, .12, 1), 0xffcc22); v.position.set(0, 0, .9); casco.add(v); const l = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6c0 })); l.position.set(0, .7, 1.1); casco.add(l); } S.add(casco);
const torreta = new THREE.Group(); { torreta.add(caja(1.2, .6, 1.2, 0x333840, 0, .3, 0)); const cab = new THREE.Group(); cab.add(caja(.8, .8, 1.4, 0x555a64, 0, 0, 0)); const caN = malla(new THREE.CylinderGeometry(.12, .12, 1.2, 8), 0x222222); caN.rotation.x = Math.PI / 2; caN.position.z = .9; cab.add(caN);
  const lz = new THREE.Mesh(new THREE.CylinderGeometry(.04, .04, 12, 6), new THREE.MeshBasicMaterial({ color: 0xff2030 })); lz.rotation.x = Math.PI / 2; lz.position.z = 7.4; cab.add(lz); cab.position.y = 1.1; torreta.add(cab); torreta.userData = { cab, lz }; } S.add(torreta);
const arm = new THREE.Group(); { const cu = malla(new THREE.CapsuleGeometry(1, 1.8, 6, 16), 0x9aa0aa); cu.position.y = 2.3; cu.material = new THREE.MeshToonMaterial({ color: 0xa8b0bc }); arm.add(cu);
  const ye = new THREE.Mesh(new THREE.CylinderGeometry(1.25, 1.25, 2.4, 20), cu.material); ye.position.y = 4.8; arm.add(ye); const top = new THREE.Mesh(new THREE.SphereGeometry(1.25, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), cu.material); top.position.y = 6; arm.add(top);
  const vis = new THREE.Mesh(new THREE.BoxGeometry(2.2, .9, .3), new THREE.MeshToonMaterial({ color: 0x7a828e })); vis.position.set(0, 5, 1.2); arm.add(vis); arm.userData.vis = vis;
  const ran = caja(1.6, .12, .1, 0x111111, 0, 5, 1.4); arm.add(ran); arm.userData.ran = ran; } S.add(arm);
const oscuro = new THREE.Mesh(new THREE.PlaneGeometry(80, 80), new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0, depthTest: false })); oscuro.renderOrder = 98; S.add(oscuro);
const PROPS = [M, ...nubes, co2, red, vent, ...viento, casco, torreta, arm, oscuro];
function limpiar() { PROPS.forEach(o => o.visible = false); yo.visible = false; yo.rotation.set(0, 0, 0); oscuro.material.opacity = 0; }
function tumbado(sacudir = 0, t = 0) { yo.visible = true; yo.position.set(0, 2.5, 2.3); yo.rotation.set(-Math.PI / 2, 0, Math.sin(t * 18) * .15 * sacudir); }
function mvol(t, cx, cy, cz, r = 1.4) { M.visible = true; M.position.set(cx + Math.cos(t * 2.3) * r, cy + Math.sin(t * 3.1) * .4, cz + Math.sin(t * 1.7) * r); M.rotation.y = -t * 2.3; aleteo(t); M.scale.setScalar(1); }
const P = {};
P.hook = (t, lt) => { limpiar(); tumbado(1, t); mvol(t, 0, 5.2, -2.2, 1.8); M.scale.setScalar(1.6); camara(V(7 - lt * .6, 7.5, 9 - lt * .8), V(0, 3.6, -2), 46); };
P.hembras = (t, lt) => { limpiar(); M.visible = true; M.position.set(0, 5, 0); M.rotation.set(0, -.5 + lt * .1, 0); aleteo(t); M.scale.setScalar(2); camara(V(1.5 - lt * .3, 5.6, 6.5), V(0, 5, 0), 36); };
P.aire = (t, lt) => { limpiar(); tumbado(0, t); nubes.forEach((n, i) => { const f = (lt * .5 + i / 5) % 1; n.visible = true; n.position.set(f * 2.5, 3.6 + f * 3, -2.4 + f * 1.5); n.scale.setScalar(.6 + f * 1.4); n.material.opacity = .4 * (1 - f); });
  co2.visible = true; co2.position.set(1.8, 7.2, -1.2); co2.lookAt(cam.position); const k = sm(0, 2.4, lt); mvol(t * .5, 4 - k * 2.4, 6.4 - k, -.6, .3); camara(V(6, 6.4, 6.5), V(1.2, 4.8, -2), 44); };
P.n1 = (t, lt) => { limpiar(); tumbado(0, t); red.visible = true; red.position.set(0, 5.6, -.6); camara(V(9 - lt * .4, 6.8, 9), V(0, 4, -1), 44); };
P.n1b = (t, lt) => { limpiar(); tumbado(1, t); red.visible = true; red.position.set(0, 5.6, -.6); mvol(t, .4, 4.4, -1.4, .9); M.scale.setScalar(1.5); camara(V(6.5, 6.4, 7), V(.2, 4.2, -1.4), 34); };
P.n2 = (t, lt) => { limpiar(); tumbado(0, t); vent.visible = true; vent.position.set(4.6, 0, 3); vent.rotation.y = -2.3; vent.userData.aspas.rotation.z = t * 30; camara(V(9, 5, 9 - lt * .5), V(3, 3.6, 1), 44); };
P.n2v = (t, lt) => { limpiar(); vent.visible = true; vent.position.set(4.6, 0, 3); vent.rotation.y = -2.3; vent.userData.aspas.rotation.z = t * 30;
  viento.forEach((l, i) => { const f = (lt * 1.5 + i / 6) % 1; l.visible = true; l.position.set(3.6 - f * 7, 3 + (i % 3) * .7, 2 - f * 6); l.rotation.y = -.75; });
  M.visible = true; M.position.set(2.6 - lt * 4, 4.2 + Math.sin(t * 9) * .3, 1.2 - lt * 3.4); M.rotation.set(Math.sin(t * 7) * .8, t * 6, Math.cos(t * 5)); aleteo(t); M.scale.setScalar(1.4); camara(V(-1, 5.2, 8), V(0, 4, -.5), 46); };
P.n2b = (t, lt) => { limpiar(); tumbado(0, t); vent.visible = true; vent.position.set(4.6, 0, 3); vent.rotation.y = -2.3; vent.userData.aspas.rotation.z = t * 30; camara(V(-4 + lt * .4, 6.4, 6), V(1, 3.2, -1), 42); };
P.n3 = (t, lt) => { limpiar(); tumbado(0, t); casco.visible = true; casco.position.set(0, 3.3, -4.8 + .2); casco.rotation.set(-Math.PI / 2 + .1, 0, 0); camara(V(3.2 - lt * .3, 6.6, -1 + lt * .2), V(0, 3, -4.4), 38); };
P.n4 = (t, lt) => { limpiar(); tumbado(0, t); torreta.visible = true; torreta.position.set(4.4, 2.6, -3.5); const c = torreta.userData.cab; c.rotation.set(Math.sin(t * 2) * .15 - .1, -2.4 + Math.sin(t * 1.3) * .5, 0); torreta.userData.lz.visible = Math.sin(t * 7) > 0;
  mvol(t, 0, 6, 2, 2.2); camara(V(10 - lt * .5, 6.4, 6), V(2.5, 3.6, -2), 44); };
P.n5 = (t, lt) => { limpiar(); arm.visible = true; arm.position.set(7, 0, 5); arm.rotation.y = .2; arm.userData.vis.position.y = 6.2; arm.userData.ran.visible = false; camara(V(4 - lt * .5, 3 + lt * .4, 11 - lt * .8), V(7, 4.4, 5), 44); };
P.n5b = (t, lt) => { limpiar(); arm.visible = true; arm.position.set(7, 0, 5); arm.rotation.y = .2; const k = sm(0, .5, lt); arm.userData.vis.position.y = 6.2 - k * 1.2; arm.userData.ran.visible = k > .99; camara(V(8.2, 5.2, 10 - lt * .4), V(7, 5, 5), 34); };
P.n5c = (t, lt) => { limpiar(); arm.visible = true; arm.position.set(7, 0, 5); arm.rotation.y = .2; arm.userData.vis.position.y = 5; camara(V(0 + lt * .3, 5, 12), V(7, 4.4, 5), 40); oscuro.material.opacity = .25 + lt * .05; oscuro.position.copy(cam.position).add(cam.getWorldDirection(V(0, 0, 0)).multiplyScalar(1)); oscuro.lookAt(cam.position); oscuro.visible = true; };
P.bzz = (t, lt) => { limpiar(); M.visible = true; M.position.set(0, 0, 0); M.position.set(50, 5, 0); aleteo(t); M.scale.setScalar(1.4); M.rotation.set(0, Math.sin(t) * .4, 0); const s = Math.sin(t * 50) * .03; camara(V(50 + s, 5.3, 3.4 - lt * .4), V(50, 5, 0), 34); };
P.dentro = (t, lt) => { limpiar(); arm.visible = true; arm.position.set(7, 0, 5); arm.rotation.set(0, .2, Math.sin(t * 22) * .08); arm.userData.vis.position.y = 5; camara(V(12 - lt * .5, 4.4, 12), V(7, 4, 5), 42); };
P.cta = (t, lt) => { limpiar(); tumbado(0, t); red.visible = true; red.position.set(0, 5.6, -.6); vent.visible = true; vent.position.set(4.6, 0, 3); vent.rotation.y = -2.3; vent.userData.aspas.rotation.z = t * 30; torreta.visible = true; torreta.position.set(4.4, 2.6, -3.5); torreta.userData.lz.visible = false;
  camara(V(0, 13 - lt * .6, 14), V(0, 2, -1), 44); };
// set negro para el plano dentro de la armadura
{ const l = new THREE.PointLight(0xffd080, 8, 6); l.position.set(51, 6, 2); S.add(l); }
bucle(PL, P, DUR, cam, E, comp);
