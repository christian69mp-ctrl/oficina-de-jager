// G2 «Me tocó el Gordo… y se enteraron mis primos» — estilo película, sin caras, sin logo
import { THREE, V, sm, eo, malla, animar, textura } from './mundo.js';
import { cine, tx, caja, movilG, cocheG, sofaG, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { S, cam, comp, E, camara, cart, persona, set } = cine();
// A · salón de noche (0)
set(0, 0, { pared: 0x4a3a52, suelo: 0x6a4a32, suelo2: 0x5a3e2a, luz: 0xffc890, intens: 90 }); lampara(S, -12, 6, -8);
const sofa = sofaG(0x2e4a72); sofa.position.set(0, 0, -5); S.add(sofa);
const tele = cart(8, 4.5, tx([['NOTICIAS', 70, '#ffd23a'], ['GORDO DE NAVIDAD', 80, '#ffffff'], ['PREMIADO: ANÓNIMO', 90, '#ff5a5a']], 1024, 576, '#101a3a')); tele.position.set(-10, 6, -14.7); caja(8.6, 5, .4, 0x111111, -10, 6, -15, S);
const ventana = new THREE.Mesh(new THREE.PlaneGeometry(10, 6), new THREE.MeshBasicMaterial({ color: 0x1a2a4a })); ventana.position.set(8, 6.5, -14.8); S.add(ventana); caja(10.6, .4, .6, 0xffffff, 8, 3.4, -14.7, S); caja(10.6, .4, .6, 0xffffff, 8, 9.6, -14.7, S);
const primos = [0, 1, 2, 3, 4, 5].map(i => { const p = persona({ ropa: [0x7a3fa0, 0x2f9e44, 0xf2a33a, 0xc0262d, 0x3d6fd8, 0x888888][i] }); p.scale.setScalar(.8); return p; });
const decimo0 = 0; const decimo = cart(3.4, 1.6, tx([['LOTERÍA NACIONAL', 64, '#1a3a8a'], ['DÉCIMO · 20 €', 90, '#c0262d']], 1024, 482, '#fff2c8'));
const yo = persona({ ropa: 0x3d6fd8 });
// B · calle con balcón (60)
set(60, 0, { ancho: 50, alto: 22, pared: 0x2a2f45, suelo: 0x3a3a40, luz: 0xffb070, intens: 110 });
caja(30, 1, 5, 0xbfb6a8, 60, 9, -9, S); for (let i = 0; i < 12; i++) caja(.25, 2.4, .25, 0x222222, 47 + i * 2.4, 10.7, -6.6, S); caja(30, .25, .25, 0x222222, 60, 12, -6.6, S);
for (const x of [50, 60, 70]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), new THREE.MeshBasicMaterial({ color: 0xffc070 })); v.position.set(x, 13, -11.4); S.add(v); }
const cunado = persona({ ropa: 0xf2a33a, bigote: true });
const mega = malla(new THREE.ConeGeometry(.9, 2.2, 14, 1, true), 0xeeeeee); mega.material = mega.material.clone(); mega.material.side = THREE.DoubleSide; S.add(mega);
const grito = cart(7, 2.4, tx([['¡LE HA TOCADO', 110, '#c0262d'], ['EL GORDO!', 110, '#c0262d']], 1024, 352, '#ffffff'));
// C · cuarto oscuro con móvil gigante (120)
set(120, 0, { pared: 0x1e2233, suelo: 0x2a2a34, luz: 0x8ab0ff, intens: 60 });
const chat = textura((g, w, h) => { g.fillStyle = '#0e1621'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2c3a'; g.fillRect(0, 0, w, 120); g.fillStyle = '#fff'; g.font = '700 54px Arial'; g.fillText('Primo', 40, 80);
  const bub = (y, t, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(40, y, w - 140, 110, 30); g.fill(); g.fillStyle = '#fff'; g.font = '600 46px Arial'; g.fillText(t, 70, y + 70); };
  bub(200, '¡¡PRIMOOO!!', '#2b5278'); bub(340, '¿Cuánto tiempo?', '#2b5278'); bub(480, 'Oye, una cosita…', '#2b5278'); }, 640, 1140);
const movil = movilG(); movil.userData.pant.material = new THREE.MeshBasicMaterial({ map: chat }); movil.scale.setScalar(3.2); S.add(movil);
// D · rellano con ascensor (180)
set(180, 0, { pared: 0x6a5a48, suelo: 0x8a7a66, suelo2: 0x7a6a56, luz: 0xfff0c8, intens: 120 });
caja(6, 9, .4, 0x9aa0a8, 186, 4.5, -14.7, S); caja(.2, 9, .5, 0x333333, 186, 4.5, -14.5, S); caja(.6, 1.2, .2, 0x222222, 190, 4.5, -14.6, S);
const vecino = persona({ ropa: 0x2f9e44, sombrero: 'boina' }); const bolsa = caja(1.4, 1.6, .8, 0xd8c8a0, 0, 0, 0, S);
// E · bar (240)
set(240, 0, { pared: 0x5a3a2a, suelo: 0x4a3020, luz: 0xffb070, intens: 110 }); lampara(S, 240, 9, -2, 0xffc070, 50);
caja(5, .3, 3, 0x7a5032, 242, 3, -1, S); caja(.4, 3, .4, 0x333333, 242, 1.5, -1, S);
const comp_ = persona({ ropa: 0x55595f }); const pizarra = cart(7, 4.4, textura((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#221e34'; g.font = '900 64px Arial'; g.fillText('NEGOCIO', 40, 90); g.fillText('QUE NO PUEDE', 40, 170); g.fillText('FALLAR', 40, 250);
  g.strokeStyle = '#2f9e44'; g.lineWidth = 18; g.beginPath(); g.moveTo(60, 600); g.lineTo(300, 480); g.lineTo(480, 520); g.lineTo(900, 300); g.stroke(); g.fillStyle = '#2f9e44'; g.beginPath(); g.moveTo(940, 280); g.lineTo(860, 280); g.lineTo(920, 350); g.fill(); }, 1024, 640));
// F · banco (300)
set(300, 0, { pared: 0xc8ccd4, suelo: 0x6a6f7a, suelo2: 0x5a5f6a, luz: 0xe8eeff, intens: 120 });
caja(14, 3, 2.4, 0x3a3f48, 300, 1.5, -4, S); caja(14.4, .3, 2.8, 0xe8e0d0, 300, 3.1, -4, S); { const b = cart(10, 2.4, tx([['BANCO', 150, '#ffffff']], 1024, 246, '#1a4a8a')); b.position.set(300, 11, -14.7); }
const mesa = caja(6, .3, 3.5, 0x6a4a2a, 0, 0, 0, S); const movil2 = movilG(); movil2.userData.pant.material = new THREE.MeshBasicMaterial({ map: textura((g, w, h) => { g.fillStyle = '#0e1621'; g.fillRect(0, 0, w, h); g.fillStyle = '#fff'; g.font = '900 90px Arial'; g.textAlign = 'center'; g.fillText('BANCO', w / 2, 300); g.font = '600 56px Arial'; g.fillStyle = '#9fe8a8'; g.fillText('llamando…', w / 2, 400); g.fillStyle = '#2f9e44'; g.beginPath(); g.arc(w / 2, 900, 90, 0, 7); g.fill(); }, 600, 1140) }); movil2.rotation.x = -Math.PI / 2; S.add(movil2);
const llam = cart(5, 2.2, tx([['BANCO', 110, '#ffffff'], ['LLAMADA (3)', 80, '#9fe8a8']], 1024, 450, '#0e1621'));
const banquero = persona({ ropa: 0x1e2a5a }); const carpeta = cart(2.6, 1.8, tx([['INVERSIÓN', 120, '#1a4a8a'], ['+++', 120, '#2f9e44']], 1024, 700, '#ffffff'));
// G · concesionario (360)
set(360, 0, { ancho: 50, pared: 0xe8e8f0, suelo: 0xd0d0d8, suelo2: 0xc0c0c8, luz: 0xffffff, intens: 160 });
const coche = cocheG(0xd4202a); coche.position.set(360, 0, -3); S.add(coche);
const precio = cart(4.2, 2.4, tx([['PRECIO', 90, '#221e34'], ['PAGA: TÚ', 120, '#c0262d']], 1024, 585, '#fff6c8'));
// H · cocina (420)
set(420, 0, { pared: 0xe8d8b0, suelo: 0xb0a090, suelo2: 0xa09080, luz: 0xfff0d0, intens: 120 }); caja(16, 3.2, 2.6, 0xffffff, 420, 1.6, -12, S); caja(5, .3, 3, 0x8a6a4a, 418, 3, -1, S);
const madre = persona({ ropa: 0xd86a9a, escala: .92 }); const testa = cart(2.6, 3.4, tx([['TESTAMENTO', 110, '#221e34'], ['', 40, '#000'], ['Yo, abajo firmante…', 60, '#555'], ['_____________', 60, '#555']], 1024, 1340, '#fffdf2'));
const TODOS = [yo, cunado, vecino, comp_, banquero, madre, ...primos]; const PROPS = [decimo, mega, grito, movil, bolsa, pizarra, mesa, movil2, llam, carpeta, precio, testa];
function limpiar() { PROPS.forEach(o => o.visible = false); TODOS.forEach(p => { p.visible = false; p.rotation.set(0, 0, 0); }); }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const brazos = (p, a, b) => { const B = p.userData.brazos; B[0].rotation.set(a[0], 0, a[1]); B[1].rotation.set(b[0], 0, b[1]); };
const P = {};
P.hook = (t, lt) => { limpiar(); pose(yo, 0, Math.abs(Math.sin(t * 5)) * .7, -2.6, 0); brazos(yo, [0, -2.7], [0, 2.7]); decimo.visible = true; decimo.position.set(0, yo.position.y + 7.6, -2.4); decimo.rotation.set(0, Math.sin(t * 3) * .15, 0);
  primos.forEach((p, i) => { const s = eo((lt - .4 - i * .25) * 2.5); pose(p, 4.2 + i * 1.6, -4 + s * 4 + Math.sin(t * 3 + i) * .1, -14.2, 0); });
  camara(V(-2 + lt * .5, 3.2, 13 - lt * 1.4), V(2.5, 5.2, -6), 50); };
P.loterias = (t, lt) => { limpiar(); pose(yo, -4, 0, 0, 2.6); camara(V(-6.4 + lt * .3, 5.6, -5 - lt * .4), V(-10, 6, -14.7), 40); };
P.cunado = (t, lt) => { limpiar(); pose(cunado, 60, 9.5, -8.4, 0); brazos(cunado, [-1.5, -.3], [0, 2.4 + Math.sin(t * 9) * .3]); mega.visible = true; mega.position.set(59.2, 13.1, -6.6); mega.rotation.set(Math.PI / 2 + .2, 0, 0);
  grito.visible = lt > .3; grito.position.set(61.5, 13.6, -3.5); grito.scale.setScalar(.5 + eo((lt - .3) * 4) * .5); grito.lookAt(cam.position);
  camara(V(63.5 - lt * .8, 5.5, 7), V(60, 12.6, -7), 50); };
P.d1 = (t, lt) => { limpiar(); pose(yo, 115.2, 0, 3.4, -.6); brazos(yo, [-1.4, -.2], [-1.4, .2]); movil.visible = true; movil.position.set(120, 5.2, -1); movil.rotation.set(0, -.1, Math.sin(t * 40) * .02 * (lt < 1));
  camara(V(117.2 + lt * .3, 6.4, 8.5), V(118.4, 5.4, -1), 40); };
P.d2 = (t, lt) => { limpiar(); pose(yo, 180 - 6 + Math.min(3.5, lt * 1.5), 0, 2, Math.PI / 2); animar(yo, t, { andar: lt < 2.3 ? 1 : 0 }); bolsa.visible = true; bolsa.position.set(yo.position.x + .6, 1.8, 3.1);
  pose(vecino, 186, 0, -11, 0); brazos(vecino, [0, -.35], [0, 2.4 + Math.sin(t * 9) * .35]); camara(V(170 + lt * .8, 4.6, 12), V(181, 4, -5), 46); };
P.d2b = (t, lt) => { limpiar(); pose(vecino, 186, 0, -11, -.2); brazos(vecino, [0, -.35], [0, 2.4 + Math.sin(t * 9) * .35]); vecino.userData.cab.rotation.z = Math.sin(t * 3) * .1; camara(V(184 - lt * .2, 4.2, -4 + lt * .6), V(186, 4.6, -11), 36); };
P.d3 = (t, lt) => { limpiar(); pose(comp_, 235.5, 0, -4.5, .5); brazos(comp_, [0, -.35], [-1.2 - Math.sin(t * 5) * .4, 1]); pizarra.visible = true; pizarra.position.set(232, 5.6, -7); pizarra.rotation.y = .3; pose(yo, 245, 0, 1, -1.3);
  camara(V(244 - lt * .5, 5.6, 10), V(234.5, 4.8, -5.5), 46); };
P.d4 = (t, lt) => { limpiar(); mesa.visible = true; mesa.position.set(296, 3, 6); movil2.visible = true; const zz = Math.sin(t * 60) * .05; movil2.position.set(296 + zz, 3.25, 6); movil2.scale.setScalar(1.6);
  llam.visible = lt > .4; llam.position.set(296, 4.6, 4.4); llam.lookAt(cam.position); llam.scale.setScalar(.7 + (Math.floor(lt * 1.2) % 3) * .08); camara(V(296.5, 9.5, 12.5 - lt * .5), V(296, 3.8, 5.6), 40); };
P.d4b = (t, lt) => { limpiar(); pose(banquero, 300, 0, -7, 0); brazos(banquero, [-1.3, -.3], [-1.3, .3]); carpeta.visible = true; carpeta.position.set(300, 4.4, -5.6); pose(yo, 302.4, 0, 2, Math.PI);
  camara(V(303.5 - lt * .4, 5.6, 6), V(300, 4.6, -6), 40); };
P.d5 = (t, lt) => { limpiar(); pose(cunado, 366, 0, 1, -.7); brazos(cunado, [0, -.35], [-1.4, 1.2]); cunado.userData.cab.rotation.y = .4; pose(yo, 368.5, 0, 3, -1.1); coche.rotation.y = lt * .12;
  camara(V(352 + lt * 1.2, 3.4, 14), V(362, 2.6, -2), 50); };
P.d5b = (t, lt) => { limpiar(); precio.visible = true; precio.position.set(364.2, 3.8, -1.2); precio.rotation.set(-.1, -.2, 0); coche.rotation.y = .4; camara(V(366.5 - lt * .3, 4.6, 5.4 - lt * .4), V(364.2, 3.8, -1.2), 34); };
P.d6 = (t, lt) => { limpiar(); pose(madre, 417, 0, -1, .5); brazos(madre, [-1.4, -.3], [-1.4, .3]); testa.visible = true; testa.position.set(418.4, 4.4, .9); testa.rotation.y = .5; pose(yo, 424, 0, 2, -1.6);
  camara(V(427 - lt * .6, 4.6, 7), V(418.5, 4.2, 0), 42); };
P.cta = (t, lt) => { limpiar(); pose(yo, 0, 0, -4.6, 0); decimo.visible = true; decimo.position.set(0, 3.3, -3.0); decimo.rotation.set(-.2, 0, 0); brazos(yo, [-1.3, -.4], [-1.3, .4]);
  primos.forEach((p, i) => { pose(p, 4.2 + i * 1.6, Math.abs(Math.sin(t * 6 + i)) * .3, -14.2, 0); brazos(p, [0, -.35], [-2.2 + Math.sin(t * 12 + i) * .4, .2]); });
  camara(V(0, 4.2, 6 - lt * .5), V(0, 4.2, -6), 44); };
bucle(PL, P, DUR, cam, E, comp);
