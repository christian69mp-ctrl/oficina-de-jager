// G5 «TU SUELDO vs LOS PRECIOS» — variante B sin voz: metáfora en contraste (escalera vs ascensor)
import { THREE, V, sm, eo, malla, animar } from './mundo.js';
import { cine, tx, caja, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { S, cam, comp, E, camara, cart, persona } = cine([0x101830, 0x3a2a40, 0x101830, .9]);
const FH = 8, NF = 22;
// edificio en corte: forjados, escalera en zigzag a la izquierda, hueco de ascensor de cristal a la derecha
for (let f = 0; f <= NF; f++) { caja(16, .4, 8, 0x8a8a96, 0, f * FH, 0, S); const n = cart(2.4, 1.2, tx([['PISO ' + f, 110, '#ffffff']], 512, 256, '#221e34')); n.position.set(-9.4, f * FH + 2, 3.2); }
caja(16, NF * FH, .4, 0x4a5068, 0, NF * FH / 2, -4, S); caja(.1,.1,.1,0,0,0,0);
for (let f = 0; f < NF; f++) for (let k = 0; k < 8; k++) { const d = f % 2 ? 7 - k : k; caja(.7, 1, 3, 0xb0a490, -7 + d * .7, f * FH + .5 + k * 1, -1.5, S); }
const hueco = new THREE.Mesh(new THREE.BoxGeometry(4, NF * FH, 4), new THREE.MeshBasicMaterial({ color: 0x9ad0ff, transparent: true, opacity: .12, depthWrite: false })); hueco.position.set(5.5, NF * FH / 2, 0); S.add(hueco);
const cabina = new THREE.Group(); { cabina.add(caja(3.6, .3, 3.6, 0xd8b04a, 0, 0, 0)); cabina.add(caja(3.6, .3, 3.6, 0xd8b04a, 0, 6, 0)); for (const x of [-1.7, 1.7]) cabina.add(caja(.2, 6, .2, 0xd8b04a, x, 3, 1.7)); } S.add(cabina);
const boton = new THREE.Mesh(new THREE.SphereGeometry(.25, 10, 8), new THREE.MeshBasicMaterial({ color: 0x66ff88 })); boton.position.set(3.2, 3.6, 2.1); S.add(boton);
for (let f = 0; f <= NF; f += 3) lampara(S, 0, f * FH + 3.5, 2, 0xffc890, 40);
const etiqueta = (p, txt, col) => { const c = cart(2.4, .7, tx([[txt, 120, '#ffffff']], 1024, 300, col)); S.remove(c); c.position.set(0, 2.6, 1); p.add(c); };
const sueldo = persona({ ropa: 0x2f9e44, escala: .75 }); etiqueta(sueldo, 'TU SUELDO', '#1f7a3a');
const precios = persona({ ropa: 0xc0262d, escala: 1.15 }); etiqueta(precios, 'LOS PRECIOS', '#c0262d');
const gotas = [0, 1, 2].map(() => { const g = new THREE.Mesh(new THREE.SphereGeometry(.15, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8ad0ff })); S.add(g); return g; });
const fiesta = [0, 1, 2, 3, 4, 5, 6, 7].map(i => { const c = new THREE.Mesh(new THREE.PlaneGeometry(.3, .5), new THREE.MeshBasicMaterial({ color: [0xffd23a, 0xff4a8a, 0x4ab0ff, 0x6aff8a][i % 4], side: THREE.DoubleSide })); S.add(c); return c; });
// sube por la escalera: posición en función de los peldaños recorridos
function enEscalera(p, f) { const fl = Math.floor(f), fr = f - fl, d = fl % 2 ? 1 - fr : fr; p.position.set(-7 + d * 4.9, fl * FH + .2 + fr * FH, -1.5); p.rotation.set(0, fl % 2 ? -Math.PI / 2 : Math.PI / 2, 0); }
function limpiar() { gotas.forEach(g => g.visible = false); fiesta.forEach(c => c.visible = false); sueldo.visible = precios.visible = true; sueldo.rotation.set(0, 0, 0); precios.rotation.set(0, 0, 0); }
function sudor(t) { gotas.forEach((g, i) => { const f = (t * 1.5 + i / 3) % 1; g.visible = true; g.position.set(sueldo.position.x + (i - 1) * .5, sueldo.position.y + 4.2 - f, sueldo.position.z + .6); }); }
function confeti(t, y) { fiesta.forEach((c, i) => { const f = (t * .7 + i / 8) % 1; c.visible = true; c.position.set(5.5 + Math.sin(i * 2.3) * 1.4, y + 6 - f * 5, 1.2 + Math.cos(i) * .5); c.rotation.set(t * 3 + i, t * 2, 0); }); }
const P = {};
P.hook = (t, lt) => { limpiar(); cabina.position.set(5.5, .2, 0); sueldo.position.set(-1, .2, 2.5); precios.position.set(2.5, .2, 2.5); animar(sueldo, t, { saludo: 1 }); camara(V(.5, 4, 14 - lt * 1.2), V(.5, 3, 0), 44); };
P.boton = (t, lt) => { limpiar(); cabina.position.set(5.5, .2, 0); sueldo.position.set(-1, .2, 2.5); sueldo.rotation.y = -1; precios.position.set(2.8, .2, 2.4); precios.rotation.y = .9; precios.userData.brazos[1].rotation.set(-1.4, 0, .5); boton.material.color.set(lt > .8 ? 0xffee44 : 0x66ff88);
  camara(V(5 - lt * .4, 3.6, 10), V(2.5, 3, 1), 38); };
P.sube = (t, lt) => { limpiar(); const y = eo(lt / 2.2) * 10 * FH; cabina.position.set(5.5, .2 + y, 0); precios.position.set(5.5, .5 + y, .3); precios.userData.brazos[1].rotation.set(0, 0, 2.4 + Math.sin(t * 10) * .3); sueldo.position.set(-1, .2, 2.5); sueldo.rotation.y = .6; sueldo.userData.cab.rotation.x = -.4;
  camara(V(14, 2 + y * .55, 18), V(4, 2 + y * .7, 0), 46); };
P.escalera = (t, lt) => { limpiar(); enEscalera(sueldo, lt * .35); animar(sueldo, t, { andar: 1 }); sudor(t); precios.visible = false; cabina.position.set(5.5, 10 * FH + .2, 0); camara(V(-2, sueldo.position.y + 4, 11), V(-3.5, sueldo.position.y + 2, -1.5), 40); };
P.piso10 = (t, lt) => { limpiar(); cabina.position.set(5.5, 10 * FH + .2, 0); precios.position.set(5.5, 10 * FH + .5, .3); precios.position.y += Math.abs(Math.sin(t * 6)) * .5; precios.userData.brazos[0].rotation.z = -2.6; precios.userData.brazos[1].rotation.z = 2.6; confeti(t, 10 * FH); sueldo.visible = false;
  camara(V(8 - lt * .4, 10 * FH + 4, 12), V(5, 10 * FH + 3, 0), 40); };
P.piso2 = (t, lt) => { limpiar(); precios.visible = false; sueldo.position.set(-6, 2 * FH + .2, 1.5); sueldo.rotation.set(0, .4, 0); sueldo.position.y -= .9; sudor(t); sueldo.userData.cab.rotation.x = .3; cabina.position.set(5.5, 10 * FH + .2, 0);
  camara(V(-2 + lt * .2, 2 * FH + 3.5, 9), V(-5, 2 * FH + 2, 0), 38); };
P.cima = (t, lt) => { limpiar(); const f = 9 + sm(0, 1.6, lt); enEscalera(sueldo, f); if (lt > 1.6) { sueldo.position.set(-1 + Math.min(2, (lt - 1.6) * 2), 10 * FH + .2, 2); sueldo.rotation.y = Math.PI / 2; } animar(sueldo, t, { andar: lt < 2.2 ? 1 : 0 }); sudor(t);
  cabina.position.set(5.5, 10 * FH + .2, 0); precios.position.set(5.5, 10 * FH + .5, .3); precios.rotation.y = -.8; camara(V(2, 10 * FH + 5, 15), V(1, 10 * FH + 2.5, 0), 44); };
P.otra = (t, lt) => { limpiar(); sueldo.position.set(1.5, 10 * FH + .2, 2); sueldo.rotation.y = .6; const y = 10 * FH + eo(lt / 2) * 10 * FH; cabina.position.set(5.5, y + .2, 0); precios.position.set(5.5, y + .5, .3); precios.userData.brazos[1].rotation.set(0, 0, 2.4 + Math.sin(t * 10) * .3);
  camara(V(13, 10 * FH + 3 + (y - 10 * FH) * .5, 17), V(4, 10 * FH + 2 + (y - 10 * FH) * .6, 0), 46); };
P.mira = (t, lt) => { limpiar(); precios.visible = false; sueldo.position.set(1.5, 10 * FH + .2, 2); sueldo.rotation.y = 0; sueldo.userData.cab.rotation.x = -.5; cabina.position.set(5.5, 20 * FH + .2, 0);
  camara(V(4.5, 10 * FH + 1.2, 9), V(3, 10 * FH + 8, 0), 52); };
bucle(PL, P, DUR, cam, E, comp);
