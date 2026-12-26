// G4 «Detrás de mi armario hay una habitación secreta» — estilo película
import { THREE, V, sm, eo, malla, animar, textura } from './mundo.js';
import { cine, tx, caja, sofaG, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { S, cam, comp, E, camara, cart, persona, set } = cine([0x101420, 0x2a2030, 0x101420, .7]);
// dormitorio (z>0) y habitación secreta detrás (z<0), separadas por la pared x
set(0, 0, { ancho: 40, fondo: 40, alto: 12, pared: 0x5a6a7a, suelo: 0x8a6a4a, suelo2: 0x7a5a3a, luz: 0xffe0b0, intens: 80 });
const pared = new THREE.Group(); { const m = new THREE.MeshToonMaterial({ color: 0x6a7a8a }); for (const [x, w] of [[-12, 16], [12, 16]]) { const p = new THREE.Mesh(new THREE.BoxGeometry(w, 12, .5), m); p.position.set(x, 6, 0); pared.add(p); } const sup = new THREE.Mesh(new THREE.BoxGeometry(8, 3, .5), m); sup.position.set(0, 10.5, 0); pared.add(sup); } S.add(pared);
// pladur (pared falsa) que se monta
const pladur = caja(8, 9, .4, 0xe8e4dc, 0, 4.5, -.1, S);
// armario: cuerpo + fondo-puerta con bisagras
const arm = new THREE.Group(); { for (const x of [-4, 4]) arm.add(caja(.3, 9, 3.6, 0x8a5a32, x, 4.5, 1.8)); arm.add(caja(8, .3, 3.6, 0x8a5a32, 0, 9, 1.8)); arm.add(caja(8, .3, 3.6, 0x8a5a32, 0, .15, 1.8)); arm.add(caja(7.6, .12, .12, 0xcccccc, 0, 7.8, 1.6)); } S.add(arm);
const puertasA = [-1, 1].map(s => { const p = new THREE.Group(); p.add(caja(4, 8.7, .2, 0xa06a3a, -s * 2, 4.5, 0)); p.position.set(s * 4, 0, 3.75); S.add(p); return p; });
const fondo = new THREE.Group(); { fondo.add(caja(7.6, 8.6, .2, 0x7a4a28, 3.8, 4.4, 0)); for (const y of [2, 7]) fondo.add(caja(.2, .6, .3, 0x333333, .05, y, .1)); } fondo.position.set(-3.8, 0, .25); S.add(fondo);
const iman = caja(.5, .5, .3, 0xc0262d, 3.6, 4.4, .4, S);
const ropa = [0, 1, 2, 3, 4].map(i => { const g = new THREE.Group(); g.add(caja(.08, .6, .08, 0xdddddd, 0, -.3, 0)); g.add(caja(1.6, 3, .4, [0xc0262d, 0x2f9e44, 0xf2a33a, 0x3d6fd8, 0x7a3fa0][i], 0, -2.1, 0)); g.position.set(-2.6 + i * 1.3, 7.8, 1.6); S.add(g); return g; });
const cajas = [0, 1, 2, 3].map(i => caja(2, 1.6, 1.6, 0xb08a5a, 0, 0, 0, S));
const metro = cart(4, .8, tx([['← 1 METRO →', 120, '#221e34']], 1024, 200, '#ffd23a'));
// sala secreta
const sofa = sofaG(0x7a3fa0); sofa.position.set(0, 0, -6); sofa.scale.setScalar(.7); S.add(sofa);
const tele = cart(5, 2.8, tx([['', 10, '#000']], 512, 288, '#1a3a8a')); tele.position.set(0, 4.6, -.5); tele.rotation.y = Math.PI;
const nevera = caja(1.6, 2.4, 1.6, 0xeeeeee, -4.5, 1.2, -6, S); const luzS = new THREE.PointLight(0xffd080, 0, 20); luzS.position.set(0, 9, -5); S.add(luzS);
const bombilla = new THREE.Mesh(new THREE.SphereGeometry(.4, 10, 8), new THREE.MeshBasicMaterial({ color: 0x444444 })); bombilla.position.set(0, 10.5, -5); S.add(bombilla);
const yo = persona({ ropa: 0x3d6fd8 }); const madre = persona({ ropa: 0xd86a9a, escala: .92 });
const PROPS = [pladur, iman, metro, tele, ...cajas, ...ropa];
function limpiar(luz = 0) { PROPS.forEach(o => o.visible = false); [yo, madre].forEach(p => { p.visible = false; p.rotation.set(0, 0, 0); }); fondo.rotation.y = 0; puertasA[0].rotation.y = 0; puertasA[1].rotation.y = 0; luzS.intensity = luz; bombilla.material.color.set(luz ? 0xfff0b0 : 0x444444); ropa.forEach(r => r.visible = true); }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const abiertoA = (k) => { puertasA[0].rotation.y = -k * 1.7; puertasA[1].rotation.y = k * 1.7; };
const P = {};
P.hook = (t, lt) => { limpiar(60); abiertoA(1); fondo.rotation.y = -1.2 * sm(.3, 1.6, lt); pladur.visible = false; ropa.forEach(r => r.visible = false); pose(yo, 0, 0, 7, Math.PI); tele.visible = true;
  camara(V(Math.sin(lt * .3) * 3, 5.4, 15 - lt * 1.2), V(0, 4.6, -2), 46); };
P.asi = (t, lt) => { limpiar(); pose(yo, 2, 0, 9, Math.PI + .3); camara(V(-6 + lt * .8, 6, 16), V(0, 4.6, 2), 44); };
P.vacio = (t, lt) => { limpiar(); abiertoA(1); const k = sm(0, 1.4, lt); ropa.forEach((r, i) => { const f = sm(i * .25, i * .25 + .6, lt); r.position.set(-2.6 + i * 1.3 + f * (6 + i), 7.8 - f * 5, 1.6 + f * 6); r.rotation.z = f * 1.2; });
  pose(yo, 5, 0, 6, -.8); yo.userData.brazos[1].rotation.set(-1.4, 0, .3); camara(V(9, 6.6, 15), V(1, 4.4, 2), 46); };
P.pared = (t, lt) => { limpiar(); ropa.forEach(r => r.visible = false); pladur.visible = true; pladur.position.y = 4.5 - 9 * (1 - eo(lt * 1.2)); camara(V(-7 + lt * .5, 6, -12), V(0, 4.5, 0), 44); pose(yo, 3, 0, -4, -2.4); };
P.hueco = (t, lt) => { limpiar(); ropa.forEach(r => r.visible = false); pladur.visible = false; metro.visible = true; metro.position.set(0, 6.5, -1); metro.rotation.y = Math.PI; camara(V(9, 8.5, -11), V(0, 5, -2), 40); };
P.puerta = (t, lt) => { limpiar(); abiertoA(.55); ropa.forEach(r => r.visible = false); fondo.rotation.y = -.9 * Math.abs(Math.sin(lt * 1.6)); camara(V(3.5 - lt * .3, 5.2, -11), V(0, 4.4, 0), 42); };
P.iman = (t, lt) => { limpiar(); abiertoA(.55); ropa.forEach(r => r.visible = false); iman.visible = true; fondo.rotation.y = -.7 * (1 - sm(.2, .7, lt)); camara(V(3.4, 5, 4.5), V(3.4, 4.4, .3), 30); };
P.abrir = (t, lt) => { limpiar(); abiertoA(1); pose(yo, 0, 0, 6, Math.PI); const b = yo.userData.brazos; b[1].rotation.set(-1.6, 0, 0); const k = sm(.6, 1.6, lt); fondo.rotation.y = -1.2 * k; ropa.forEach((r, i) => { r.rotation.z = i == 2 ? -sm(.2, .6, lt) * .5 : 0; });
  camara(V(-2.4, 7, 14 - lt * .6), V(1, 6, 1), 40); };
P.dentro = (t, lt) => { limpiar(55); tele.visible = true; pose(yo, 0, 1.2, -6, Math.PI); camara(V(6 - lt * .6, 6, -14), V(0, 3, -3), 48); };
P.nevera = (t, lt) => { limpiar(55); tele.visible = true; pose(yo, -2, 0, -9, .8); camara(V(-9 + lt * .4, 4, -12), V(-4.5, 2, -6), 40); };
P.luz = (t, lt) => { limpiar(lt > .5 ? 55 : 0); tele.visible = true; camara(V(2, 4, -13), V(0, 9.5, -5), 42); };
P.nadie = (t, lt) => { limpiar(); abiertoA(0); pose(yo, 5, 0, 9, Math.PI - .5); yo.userData.brazos[1].rotation.set(-2.6, 0, .2); camara(V(0 + lt * .5, 5.4, 18), V(1, 5, 3), 44); };
P.madre = (t, lt) => { limpiar(55); abiertoA(1); fondo.rotation.y = -1.2; pose(madre, 0, 0, -5, Math.PI); madre.userData.brazos[0].rotation.set(0, 0, -.9); madre.userData.brazos[1].rotation.set(0, 0, .9); tele.visible = true; pose(yo, 0, 0, 3, Math.PI);
  camara(V(3.5 - lt * .4, 5.2, -14), V(0, 4.2, -3), 42); };
P.cta = (t, lt) => { limpiar(55); abiertoA(1); fondo.rotation.y = -1.2; ropa.forEach(r => r.visible = false); tele.visible = true; camara(V(-7 + lt * .5, 7, -17), V(0, 3.4, -2), 48); };
bucle(PL, P, DUR, cam, E, comp);
