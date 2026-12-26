// G6 «Esto le pasa a tu coche si lo dejas un año sin mover» — estilo película
import { THREE, V, sm, eo, malla, animar, textura, rnd } from './mundo.js';
import { cine, tx, caja, cocheG, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { S, cam, comp, E, camara, cart, persona, set } = cine([0x0c1020, 0x2a2030, 0x0c1020, .5]);
set(0, 0, { ancho: 60, fondo: 40, alto: 24, pared: 0x1a2030, suelo: 0x34343a, suelo2: 0x2e2e34, luz: 0xffb070, intens: 70 });
const farola = new THREE.Group(); { farola.add(caja(.3, 11, .3, 0x333333, 0, 5.5, 0)); farola.add(caja(2, .3, .3, 0x333333, .9, 11, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(.45, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffc070 })); b.position.set(1.8, 10.7, 0); farola.add(b); } farola.position.set(-3, 0, -5); S.add(farola);
lampara(S, -1.2, 10.4, -5, 0xffb060, 90);
for (let i = 0; i < 6; i++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(3, 4), new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffc070 : 0x2a3450 })); v.position.set(-20 + i * 8, 9, -19.6); S.add(v); }
const coche = cocheG(0x3d6fd8); coche.position.set(4, 0, -3); S.add(coche);
const carro = coche.children[0]; const colorCoche = (k) => carro.material.color.setRGB(.24 * (1 - k) + .45 * k, .44 * (1 - k) + .42 * k, .85 * (1 - k) + .38 * k);
carro.material = carro.material.clone(); coche.children[1].material = carro.material;
// disco de freno (en la rueda delantera)
const disco = malla(new THREE.CylinderGeometry(.6, .6, .1, 24), 0xb8bcc4); disco.material = disco.material.clone(); disco.rotation.x = Math.PI / 2; disco.position.set(6.6, .85, -.85); S.add(disco);
// capó abierto + batería
const capo = caja(3, .15, 3.4, 0x3d6fd8, 0, 0, 0, S); capo.material = carro.material;
const bat = caja(1.2, .9, .8, 0x222222, 10, 2.2, -3, S); const led = new THREE.Mesh(new THREE.SphereGeometry(.12, 8, 6), new THREE.MeshBasicMaterial({ color: 0x2f9e44 })); led.position.set(10.3, 2.75, -2.7); S.add(led);
const bornes = [-1, 1].map(s => caja(.15, .25, .15, s < 0 ? 0x222222 : 0xc0262d, 10 + s * .35, 2.75, -3, S));
// depósito en corte
const tanque = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1, 1.4), new THREE.MeshBasicMaterial({ color: 0xf2c030, transparent: true, opacity: .8 })); tanque.position.set(4, 1.1, -3); S.add(tanque);
// ratones
const ratones = [0, 1, 2].map(i => { const g = new THREE.Group(); g.userData.s = 1; const b = malla(new THREE.SphereGeometry(.4, 12, 8), 0x8a8a90); b.scale.set(1.5, .8, .9); b.position.y = .32; g.add(b);
  for (const s of [-1, 1]) { const o = malla(new THREE.SphereGeometry(.16, 8, 6), 0xd8a0a8); o.position.set(.45, .7, s * .2); g.add(o); }
  const c = malla(new THREE.CylinderGeometry(.03, .03, 1.2, 4), 0xd8a0a8, false); c.rotation.z = Math.PI / 2.3; c.position.set(-1, .3, 0); g.add(c); S.add(g); return g; });
const cables = [0xc0262d, 0xf2c030, 0x3d6fd8, 0x2f9e44].map((c, i) => { const m = malla(new THREE.CylinderGeometry(.06, .06, 2.4, 6), c, false); m.rotation.z = Math.PI / 2; m.position.set(9.4, 1.9 + i * .14, -1.6); S.add(m); return m; });
const chispa = new THREE.Mesh(new THREE.SphereGeometry(.2, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff080 })); S.add(chispa);
// hojas y polvo
const hojas = []; { const r = rnd(5); for (let i = 0; i < 40; i++) { const h = new THREE.Mesh(new THREE.PlaneGeometry(.5, .35), new THREE.MeshToonMaterial({ color: [0xb0602a, 0xd8902a, 0x8a4a20][i % 3], side: THREE.DoubleSide })); { const x = (r() - .5) * 7.6; h.userData = { x, z: (r() - .5) * 3.2, y: Math.abs(x + .6) < 2 ? 3.13 : 2.02, r: r() * 6 }; } S.add(h); hojas.push(h); } }
const recibo = cart(2.4, 3.2, tx([['SEGURO', 110, '#221e34'], ['RECIBO', 80, '#555'], ['', 30, '#000'], ['A PAGAR', 70, '#c0262d']], 1024, 1365, '#ffffff'));
const llave = new THREE.Group(); { llave.add(caja(.5, .7, .15, 0x222222, 0, 0, 0)); llave.add(caja(.9, .15, .1, 0xc8ccd4, .65, 0, 0)); } S.add(llave);
const yo = persona({ ropa: 0x3d6fd8 });
const PROPS = [capo, bat, led, ...bornes, tanque, ...ratones, ...cables, chispa, ...hojas, recibo, llave];
function limpiar(edad = 0) { PROPS.forEach(o => o.visible = false); if (carro.material.transparent) { carro.material.transparent = false; carro.material.opacity = 1; carro.material.depthWrite = true; carro.material.needsUpdate = true; } yo.visible = false; colorCoche(edad); coche.children.forEach(c => { if (c.geometry && c.geometry.type === 'SphereGeometry') c.material.color.set(0xfff2c0); }); coche.userData.ruedas.forEach(r => r.scale.set(1, 1, 1));
  hojas.forEach((h, i) => { const u = h.userData; h.visible = i < edad * 40; h.position.set(4 + u.x, u.y, -3 + u.z); h.rotation.set(-Math.PI / 2 + .3, u.r, 0); }); }
const P = {};
P.hook = (t, lt) => { limpiar(0); const a = .6 + lt * .18; camara(V(4 + Math.cos(a) * 15, 4.5, -3 + Math.sin(a) * 15), V(4, 1.8, -3), 44); };
P.s1 = (t, lt) => { limpiar(.05); const k = sm(.3, 2.6, lt); disco.material.color.setRGB(.72 * (1 - k) + .6 * k, .74 * (1 - k) + .3 * k, .77 * (1 - k) + .12 * k); camara(V(7.3 - lt * .1, 1.3, 2.6 - lt * .15), V(6.6, .85, -.8), 30); };
P.mes = (t, lt) => { limpiar(.1); capo.visible = true; capo.position.set(9.2, 3.6, -3); capo.rotation.set(0, 0, 1.1); bat.visible = true; led.visible = true; bornes.forEach(b => b.visible = true); led.material.color.set(lt > 1.4 ? 0xff2030 : 0x2f9e44);
  camara(V(13, 5.5 - lt * .2, 1.5), V(10, 2.4, -3), 34); };
P.m3 = (t, lt) => { limpiar(.25); const k = sm(.3, 3, lt); coche.userData.ruedas.forEach(r => { r.scale.set(1, 1, 1); r.scale.x = 1 + k * .25; }); coche.userData.ruedas[3].scale.set(1 + k * .5, 1, 1); coche.position.y = -k * .25;
  camara(V(8.5 - lt * .2, .7, 3.5), V(6.6, .7, -1.2), 34); };
P.m6 = (t, lt) => { limpiar(.4); coche.position.y = -.25; carro.material.transparent = true; carro.material.opacity = .3; carro.material.depthWrite = false; carro.material.needsUpdate = true; tanque.visible = true; const k = sm(.2, 2.4, lt); tanque.material.color.setRGB(.95 * (1 - k) + .45 * k, .75 * (1 - k) + .3 * k, .19 * (1 - k) + .08 * k); camara(V(4 + lt * .2, 2.6, 4.5), V(4, 1.1, -3), 32); };
P.ratones = (t, lt) => { limpiar(.55); coche.position.y = -.25; ratones.forEach((r, i) => { r.visible = true; r.scale.setScalar(1.8); r.position.set(-3 + lt * 2.6 - i * 2.2, 0, 1.5 + i * .9 - lt * .3); r.rotation.y = -.15; r.children[0].position.y = .32 + Math.abs(Math.sin(t * 18 + i)) * .12; });
  camara(V(-1 + lt * .8, 2, 8), V(-1 + lt * 1.6, .6, 1), 40); };
P.cables = (t, lt) => { limpiar(.6); coche.position.y = -.25; capo.visible = true; capo.position.set(9.2, 3.6, -3); capo.rotation.set(0, 0, 1.1); cables.forEach((c, i) => { c.visible = true; c.scale.y = i == 1 && lt > .8 ? .5 : 1; });
  const r = ratones[0]; r.visible = true; r.scale.setScalar(1); r.position.set(9.6, 1.5, -1.2); r.rotation.y = Math.PI; r.children[0].rotation.z = Math.sin(t * 30) * .1; chispa.visible = Math.sin(t * 25) > .6; chispa.position.set(9.3, 2.1, -1.5); camara(V(11, 3, 2.2), V(9.4, 2, -1.5), 30); };
P.anio = (t, lt) => { limpiar(1); coche.position.y = -.25; yo.visible = true; yo.position.set(-6 + Math.min(5, lt * 2.2), 0, 1.5); yo.rotation.set(0, Math.PI / 2, 0); animar(yo, t, { andar: lt < 2.2 ? 1 : 0 });
  if (lt > 1.8) { llave.visible = true; llave.position.set(yo.position.x + 1, 3.2, 2.2); llave.rotation.z = -sm(1.9, 2.3, lt) * 1.4; } camara(V(-8 + lt * .6, 4, 12), V(1, 2, -2), 44); };
P.nada = (t, lt) => { limpiar(1); coche.position.y = -.25; coche.children.forEach(c => { if (c.geometry && c.geometry.type === 'SphereGeometry') c.material.color.set(Math.sin(t * 40) > .7 && lt < .4 ? 0xfff2c0 : 0x333333); }); camara(V(14 - lt * .3, 2.2, 1), V(8, 1.4, -3), 36); };
P.seguro = (t, lt) => { limpiar(1); coche.position.y = -.25; recibo.visible = true; const k = eo(lt * 1.5); recibo.position.set(3.2, 7 - k * 3.6, -3 + k * .2); recibo.rotation.set(-1.1 * k, .2, Math.sin(t * 3) * .2 * (1 - k)); camara(V(1.5, 6.5, 5 - lt * .3), V(3.2, 3.2, -3), 38); };
P.cta = (t, lt) => { limpiar(1); coche.position.y = -.25; camara(V(-10 + lt * 1, 9, 16), V(3, 1.5, -3), 44); };
bucle(PL, P, DUR, cam, E, comp);
