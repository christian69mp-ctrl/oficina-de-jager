// G1 «Me toca el Gordo: 400.000 €… ¿qué hago?» — formato Explicado en 3D
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, entorno, sala, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 40 });
// cine: la franja central 16:9 (608 px de 1920) enseña lo que antes enseñaba un vertical
function camara(p, l, fov = 44) { const b = fov * .8 * Math.PI / 180; cam.position.copy(p); cam.lookAt(l); cam.fov = 2 * Math.atan(Math.tan(b / 2) / .3167) * 180 / Math.PI; cam.updateProjectionMatrix(); }
const DIA = () => E.cielo(0x141826, 0x4a3420, 0x2a2018, 1.1);
const tx = (lineas, w = 1024, h = 512, fondo = '#fff7e0', rojo = null) => cartel('', { w, h, fondo, lineas, rojo });
const cart = (w, h, t) => { const m = plano(w, h, t); S.add(m); return m; };
// ---------- SALÓN (0,0,0) ----------
sala(S, 0, 0, { ancho: 40, fondo: 30, alto: 14, pared: 0xe9d3b0, suelo: 0xa8784a, suelo2: 0x96683c, luz: 0xfff0d0, intens: 120 });
const sofa = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(9, 1.8, 3.2), 0x3a5a8a); b.position.y = .9; sofa.add(b); const r = malla(new THREE.BoxGeometry(9, 2.6, .9), 0x34507c); r.position.set(0, 2.2, -1.3); sofa.add(r);
  for (const s of [-1, 1]) { const a = malla(new THREE.BoxGeometry(.9, 2.4, 3.2), 0x34507c); a.position.set(s * 4.5, 1.2, 0); sofa.add(a); } } sofa.position.set(-5, 0, -6); S.add(sofa);
const tele = cart(8, 4.5, tx([['LOTERÍA DE NAVIDAD', 70, '#ffd23a'], ['¡EL GORDO!', 150, '#ffffff']], 1024, 576, '#1a2a6a')); tele.position.set(-5, 6.5, -14.8);
{ const m = malla(new THREE.BoxGeometry(8.6, 5, .4), 0x111111); m.position.set(-5, 6.5, -15.1); S.add(m); }
const arbol = malla(new THREE.ConeGeometry(2.4, 7, 10), 0x2f7a3a); arbol.position.set(12, 3.5, -11); S.add(arbol);
for (let i = 0; i < 12; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshBasicMaterial({ color: [0xff4a4a, 0xffd23a, 0x4ab0ff][i % 3] })); const a = i * 2.4, r = 2.2 - (i / 12) * 1.8; b.position.set(12 + Math.cos(a) * r, 1 + i * .45, -11 + Math.sin(a) * r); S.add(b); }
// ventana con el cuñado asomándose
const ventana = new THREE.Group(); { const f = malla(new THREE.BoxGeometry(7, 5.4, .4), 0xffffff); ventana.add(f); const v = new THREE.Mesh(new THREE.PlaneGeometry(6.2, 4.6), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); v.position.z = .25; ventana.add(v); }
ventana.position.set(9, 6.5, -14.8); S.add(ventana);
// el décimo gigante
const decimo = new THREE.Group(); { const t = cart(5.2, 2.5, tx([['LOTERÍA NACIONAL', 64, '#1a3a8a'], ['DÉCIMO · 20 €', 90, '#c0262d'], ['SORTEO DE NAVIDAD', 56, '#1a3a8a']], 1024, 492, '#fff2c8')); S.remove(t); decimo.add(t); } S.add(decimo);
// billetes que llueven
const billTex = textura((g, w, h) => { g.fillStyle = '#7fc48a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#2f6a3a'; g.lineWidth = 10; g.strokeRect(6, 6, w - 12, h - 12); g.fillStyle = '#2f6a3a'; g.font = '900 90px Arial'; g.textAlign = 'center'; g.fillText('500 €', w / 2, h / 2 + 30); }, 256, 128);
const billetes = []; { const r = rnd(7); for (let i = 0; i < 46; i++) { const b = new THREE.Mesh(new THREE.PlaneGeometry(1.4, .7), new THREE.MeshToonMaterial({ map: billTex, side: THREE.DoubleSide })); b.userData = { x: (r() - .5) * 16, z: (r() - .5) * 8, v: .8 + r() * .8, f: r(), s: r() * 6 }; S.add(b); billetes.push(b); } }
function lluvia(t, cx, cz, alto = 13) { billetes.forEach(b => { const u = b.userData, f = (t * u.v * .25 + u.f) % 1; b.visible = true; b.position.set(cx + u.x + Math.sin(t * 2 + u.s) * .6, alto - f * alto, cz + u.z); b.rotation.set(t * 2 + u.s, t * 1.3 + u.s, t * .7); }); }
// ---------- CAJA FUERTE EN CORTE (60,0,0) ----------
sala(S, 60, 0, { ancho: 30, fondo: 24, alto: 14, pared: 0xd8c8a8, suelo: 0xa8784a, luz: 0xffd8a0, intens: 140 });
const muro = new THREE.Group(); { const ladr = textura((g, w, h) => { g.fillStyle = '#b8643a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#e8d8c0'; g.lineWidth = 6; for (let y = 0; y < h; y += 32) { g.beginPath(); g.moveTo(0, y); g.lineTo(w, y); g.stroke(); for (let x = (y / 32) % 2 ? 0 : 32; x < w; x += 64) { g.beginPath(); g.moveTo(x, y); g.lineTo(x, y + 32); g.stroke(); } } }, 256, 256);
  const mt = new THREE.MeshToonMaterial({ map: ladr }); for (const [x, w] of [[-4.2, 3], [4.2, 3]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(w, 11, 3), mt); m.position.set(x, 5.5, 0); muro.add(m); }
  for (const [y, h] of [[1.4, 2.8], [9.6, 2.8]]) { const m = new THREE.Mesh(new THREE.BoxGeometry(5.4, h, 3), mt); m.position.set(0, y, 0); muro.add(m); }
  const caja = malla(new THREE.BoxGeometry(5.2, 5.2, 2.8), 0x3a3f48); caja.position.set(0, 5.5, -.1); muro.add(caja); const hueco = malla(new THREE.BoxGeometry(4.2, 4.2, 2.2), 0x15171c, false); hueco.position.set(0, 5.5, .4); muro.add(hueco);
  const puerta = new THREE.Group(); const pp = malla(new THREE.BoxGeometry(4.4, 4.4, .4), 0x5a606c); pp.position.x = 2.2; puerta.add(pp); const rueda = malla(new THREE.TorusGeometry(.8, .15, 8, 20), 0xd0d4da); rueda.position.set(2.2, 0, .3); puerta.add(rueda);
  puerta.position.set(2.2, 5.5, 1.5); muro.add(puerta); muro.userData.puerta = puerta; } muro.position.set(60, 0, -6); S.add(muro);
const movil = new THREE.Group(); { const m = malla(new THREE.BoxGeometry(1.1, 2, .15), 0x111111); movil.add(m); const p = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.8), new THREE.MeshBasicMaterial({ color: 0x8ad0ff })); p.position.z = .09; movil.add(p); } S.add(movil);
const flash = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0, depthTest: false })); flash.renderOrder = 99; S.add(flash);
// ---------- BANCO (120,0,0) ----------
sala(S, 120, 0, { ancho: 36, fondo: 26, alto: 14, pared: 0xdfe4ea, suelo: 0x8a8f9a, suelo2: 0x7a7f8a, luz: 0xe8eeff, intens: 150 });
{ const m = malla(new THREE.BoxGeometry(16, 3, 2.4), 0x6a4a2a); m.position.set(120, 1.5, -3); S.add(m); const top = malla(new THREE.BoxGeometry(16.4, .3, 2.8), 0xe8e0d0); top.position.set(120, 3.1, -3); S.add(top); }
{ const b = cart(10, 2.4, tx([['BANCO', 150, '#ffffff']], 1024, 246, '#1a4a8a')); b.position.set(120, 11, -12.8); }
const fajo = new THREE.Group(); { const k = malla(new THREE.BoxGeometry(4, 5, 2.2), 0x7fc48a); k.position.y = 2.5; fajo.add(k); const tapa = malla(new THREE.BoxGeometry(4, 1.25, 2.2), 0x7fc48a); tapa.position.y = 5.65; fajo.add(tapa); fajo.userData.tapa = tapa;
  for (const y of [1.2, 3, 4.6]) { const f = malla(new THREE.BoxGeometry(4.06, .35, 2.26), 0xf2e6c0, false); f.position.y = y; fajo.add(f); } } S.add(fajo);
const tijera = new THREE.Group(); { for (const s of [-1, 1]) { const h = new THREE.Group(); const hoja = malla(new THREE.BoxGeometry(5, .5, .2), 0xd8dce2); hoja.position.x = 2.5; h.add(hoja); const aro = malla(new THREE.TorusGeometry(.7, .2, 8, 16), 0xc0262d); aro.position.x = -.9; h.add(aro); h.userData.s = s; tijera.add(h); } } S.add(tijera);
const menos = cart(6, 2, tx([['−72.000 €', 170, '#d4202a']], 1024, 340, '#ffffff')); const quedan = cart(6.4, 2, tx([['328.000 €', 170, '#1f7a3a']], 1024, 320, '#ffffff'));
// ---------- OPCIONES (180,0,0) ----------
E; sala(S, 180, 0, { ancho: 60, fondo: 30, alto: 16, pared: 0xbfe0ff, suelo: 0x7aa86a, suelo2: 0x6a985a, luz: 0xffe0b0, intens: 150 });
const casa = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(7, 5, 6), 0xf2e2c4); b.position.y = 2.5; casa.add(b); const t = malla(new THREE.ConeGeometry(5.6, 3.4, 4), 0xc0462d); t.position.y = 6.7; t.rotation.y = Math.PI / 4; casa.add(t);
  const p = malla(new THREE.BoxGeometry(1.4, 2.6, .2), 0x6a4a2a); p.position.set(0, 1.3, 3.05); casa.add(p); } casa.position.set(166, 0, -6); S.add(casa);
const hipo = cart(5, 3, tx([['HIPOTECA', 120, '#221e34'], ['30 AÑOS', 80, '#555']], 1024, 614, '#ffffff', 'PAGADA')); 
const cama = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(4, 1.2, 7), 0xffffff); b.position.y = .6; cama.add(b); const m = malla(new THREE.BoxGeometry(4.2, .6, 4.5), 0x5a7ad8); m.position.set(0, 1.4, 1); cama.add(m); } cama.position.set(172, 0, -2); S.add(cama);
const zzz = cart(2, 1.4, textura((g, w, h) => { g.fillStyle = '#bfe0ff'; g.fillRect(0, 0, w, h); g.fillStyle = '#221e34'; g.font = '900 120px sans-serif'; g.fillText('Zzz', 10, 120); }, 256, 160));
const coche = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(8, 1.4, 3.6), 0xd4202a); b.position.y = 1.3; coche.add(b); const c = malla(new THREE.BoxGeometry(4, 1.2, 3.2), 0xb01a22); c.position.set(-.6, 2.5, 0); coche.add(c);
  const vid = new THREE.Mesh(new THREE.BoxGeometry(3.6, .9, 3.3), new THREE.MeshBasicMaterial({ color: 0x223044 })); vid.position.set(-.6, 2.55, 0); coche.add(vid);
  for (const x of [-2.6, 2.6]) for (const z of [-1.8, 1.8]) { const r = malla(new THREE.CylinderGeometry(.85, .85, .6, 16), 0x161616); r.rotation.x = Math.PI / 2; r.position.set(x, .85, z); coche.add(r); } } coche.position.set(184, 0, -3); S.add(coche);
const ticket = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 1), new THREE.MeshToonMaterial({ map: textura((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#221e34'; g.font = '700 26px monospace'; for (let i = 0; i < 40; i++) g.fillText(i % 5 == 0 ? 'SEGURO ......... €€€' : i % 5 == 1 ? 'GARAJE ......... €€' : i % 5 == 2 ? 'GASOLINA ....... €€' : i % 5 == 3 ? 'RUEDAS ......... €€€' : 'REVISIÓN ....... €€', 20, 40 + i * 48); }, 512, 2000), side: THREE.DoubleSide })); S.add(ticket);
const barras = [0, 1, 2, 3, 4].map(i => { const b = malla(new THREE.BoxGeometry(1.2, 1, 1.2), 0x2f9e44); b.position.set(195 + i * 1.8, 0, -6); S.add(b); return b; });
const flecha = malla(new THREE.ConeGeometry(.8, 1.6, 4), 0x2f9e44); S.add(flecha);
// ---------- personajes ----------
const yo = tipo({ ropa: 0x3d6fd8 }); S.add(yo);
const cunado = tipo({ ropa: 0xf2a33a, bigote: true }); S.add(cunado);
const haci = tipo({ ropa: 0x55595f, sombrero: 'boina', escala: 1.05 }); S.add(haci); { const c = cart(1.6, .5, tx([['HACIENDA', 160, '#ffffff']], 1024, 320, '#c0262d')); S.remove(c); c.position.set(0, 2.9, .95); haci.add(c); }
const TODOS = [yo, cunado, haci];
const PIEL = toon(0xcdb59a); TODOS.forEach(p => { p.userData.cab.material = PIEL; p.traverse(o => { if (o.isMesh && o.geometry.type === 'TorusGeometry' && o.parent === p) o.visible = false; }); });
const setCara0 = () => {};
const PROPS = [decimo, movil, fajo, tijera, menos, quedan, hipo, zzz, ticket, flecha, ...barras, ...billetes];
function limpiar() { PROPS.forEach(o => o.visible = false); flash.material.opacity = 0; TODOS.forEach(p => { p.visible = false; p.rotation.set(0, 0, 0); p.scale.setScalar(p === haci ? 1.05 : 1); const b = p.userData.brazos; b[0].rotation.set(0, 0, -.35); b[1].rotation.set(0, 0, .35); p.userData.cab.rotation.set(0, 0, 0); setCara0(p, 'normal'); });
  fajo.userData.tapa.position.set(0, 5.65, 0); fajo.userData.tapa.rotation.set(0, 0, 0); muro.userData.puerta.rotation.y = 0; }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const sujeta = (p) => { const b = p.userData.brazos; b[0].rotation.set(-1.3, 0, -.4); b[1].rotation.set(-1.3, 0, .4); };
function decimoEn(p, dz = 2, dy = 3.6, s = 1) { decimo.visible = true; decimo.scale.setScalar(s); decimo.position.set(p.position.x, p.position.y + dy, p.position.z + dz); decimo.rotation.set(0, p.rotation.y, 0); }
const P = {};
// 1 gancho: el décimo gigante, salta de alegría y le llueven billetes; la tele grita ¡EL GORDO!
P.s_hook = (t, lt) => { DIA(); limpiar(); pose(yo, 0, Math.abs(Math.sin(t * 6)) * .9, 2, 0); setCara0(yo, 'feliz'); const b = yo.userData.brazos; b[0].rotation.set(0, 0, -2.6); b[1].rotation.set(0, 0, 2.6);
  decimo.visible = true; decimo.scale.setScalar(1.1); decimo.position.set(0, yo.position.y + 7.4, 3.2); decimo.rotation.set(0, Math.sin(t * 3) * .15, Math.sin(t * 5) * .08); lluvia(t, 0, 2);
  camara(V(Math.sin(lt * .5) * 2, 5.6, 18 - lt * .9), V(0, 5.6, 0), 50); };
// 2 secreto: dedo en la boca… y el cuñado asomado a la ventana
P.s_secreto = (t, lt) => { DIA(); limpiar(); pose(yo, 2, 0, 0, -.2); setCara0(yo, 'chulo'); const b = yo.userData.brazos; b[1].rotation.set(-2.6, 0, .25); decimoEn(yo, 1.4, 2.6, .55); decimo.position.x -= 1.6;
  const sube = sm(0, .5, lt - 1.6); pose(cunado, 12 + 2.6 - sube * 1.6, 0, -11.2, -.5); cunado.rotation.z = .35 * sube; setCara0(cunado, 'sorpresa');
  const k = lt < 2.4 ? 0 : 1; camara(k ? V(8, 5.5, 2) : V(1, 5.2, 10 - lt * .5), k ? V(12.5, 4.6, -11) : V(2, 4.6, 0), k ? 40 : 40); };
// 3 foto al décimo por delante y por detrás, con flash
P.s_foto = (t, lt) => { DIA(); limpiar(); pose(yo, 60 - 4, 0, 1, .5); setCara0(yo, 'normal'); const b = yo.userData.brazos; b[1].rotation.set(-1.5, 0, .2); b[0].rotation.set(-1.1, 0, -.3);
  movil.visible = true; movil.position.set(60 - 3.2, 4.4, 2.8); movil.rotation.set(0, .5, 0); decimo.visible = true; decimo.scale.setScalar(.6); decimo.position.set(60 - .4, 4.2, 4.4); decimo.rotation.set(0, (lt > 1.4 ? Math.PI : 0) - .5 + Math.sin(t * 2) * .05, 0);
  const fl = Math.max(0, 1 - Math.abs(lt - .7) * 6) + Math.max(0, 1 - Math.abs(lt - 2.1) * 6); flash.material.opacity = fl * .85; flash.position.copy(V(60 - 2, 5, 9)); flash.lookAt(V(60 - 2, 5, 20));
  camara(V(60 + 3, 5.4, 12 - lt * .6), V(60 - 1.5, 4.4, 2.5), 40); };
// 4 a la caja fuerte (muro en corte) · el décimo es al portador
P.s_caja = (t, lt) => { DIA(); limpiar(); const ab = 1 - sm(1.6, 2.4, lt); muro.userData.puerta.rotation.y = -1.9 * ab; pose(yo, 60 + 3.4, 0, -2.2, -.6); setCara0(yo, 'chulo');
  const ent = sm(.2, 1.3, lt); decimo.visible = true; decimo.scale.setScalar(.55); decimo.position.set(60 + 2.4 - ent * 2.4, 5.4, -2.6 - ent * 3); decimo.rotation.set(0, -ent * .3, 0);
  camara(V(60 + 6 - lt * .6, 6.4, 7.5), V(60, 5.4, -6), 44); };
// 5 al banco: el de Hacienda espera en la ventanilla
P.s_banco = (t, lt) => { DIA(); limpiar(); pose(yo, 120 + 4 - Math.min(3, lt * 1.2), 0, 3, -1.3); animar(yo, t, { andar: lt < 2.4 ? 1 : 0 }); setCara0(yo, 'feliz');
  fajo.visible = true; fajo.position.set(120 + 2.5, 3.25, -3); pose(haci, 120 - 3, 0, -6, .5); setCara0(haci, lt > 2.6 ? 'chulo' : 'normal'); haci.userData.brazos[1].rotation.set(0, 0, 1.2 + Math.sin(t * 4) * .2);
  tijera.visible = lt > 2.6; tijera.position.set(120 - 1.6, 6.2, -5.4); tijera.rotation.set(0, 0, .3); tijera.children.forEach(h => h.rotation.z = h.userData.s * (.35 + Math.sin(t * 9) * .2));
  camara(V(112 + lt * .4, 6.8, 13), V(120.5, 4.6, -3.5), 46); };
// 6 ¡tijeretazo! −72.000 € salen volando
P.s_tijera = (t, lt) => { DIA(); limpiar(); fajo.visible = true; fajo.position.set(120, 3.25, -3); pose(haci, 120 - 3, 0, -6, .5); setCara0(haci, 'feliz'); haci.userData.brazos[1].rotation.set(0, 0, 1.6);
  const cerr = sm(.05, .3, lt); tijera.visible = true; tijera.position.set(120 + 2.6 - cerr * 2.6, 3.25 + 5.0, -1.6); tijera.rotation.set(0, Math.PI / 2, 0); tijera.children.forEach(h => h.rotation.z = h.userData.s * .55 * (1 - cerr));
  const vu = Math.max(0, lt - .3); const tp = fajo.userData.tapa; tp.position.set(-vu * 3, 5.65 + vu * 4 - vu * vu * 2, vu * 2); tp.rotation.set(vu * 3, 0, vu * 4);
  menos.visible = lt > .3; menos.position.set(119.6, 9.0 + Math.min(1, vu) * .5, 1.8); menos.scale.setScalar(.6 + eo(vu * 3) * .5); menos.lookAt(cam.position);
  pose(yo, 120 + 4.5, 0, 2.5, -.9); setCara0(yo, 'sorpresa'); const b = yo.userData.brazos; b[0].rotation.z = -2.6; b[1].rotation.z = 2.6;
  camara(V(120 + 1, 6.5 + Math.sin(lt * 50) * .08 * (lt < .6), 12), V(120, 5.2, -3), 44); };
// 7 te quedan 328.000 €
P.s_quedan = (t, lt) => { DIA(); limpiar(); fajo.visible = true; fajo.position.set(120, 3.25, -3); fajo.userData.tapa.position.set(0, -50, 0); pose(yo, 120 + 3.2, 0, -.6, -.7); setCara0(yo, 'feliz'); sujeta(yo);
  quedan.visible = true; quedan.position.set(120, 10.8, -3); quedan.scale.setScalar(.6 + eo(lt * 3) * .45); quedan.lookAt(cam.position);
  camara(V(120 + 1.4 + lt * .4, 7, 13 - lt * .6), V(120, 6, -3), 44); };
// 8 opción 1: hipoteca PAGADA y a dormir
P.s_op1 = (t, lt) => { DIA(); limpiar(); hipo.visible = true; hipo.position.set(166, 9 + Math.sin(t * 2) * .2, -2.4); hipo.rotation.set(0, 0, Math.sin(t * 1.5) * .05);
  pose(yo, 172, 2.0, -2.6, 0); yo.rotation.x = -Math.PI / 2; setCara0(yo, 'feliz'); zzz.visible = true; zzz.position.set(173 + (lt % 1.5) * .4, 4.5 + (lt % 1.5) * .8, -1); zzz.lookAt(cam.position);
  camara(V(169 + lt * .4, 8, 17 - lt * .5), V(169, 4.6, -3), 48); };
// 9 opción 2: el deportivo… y la factura del seguro que no se acaba
P.s_op2 = (t, lt) => { DIA(); limpiar(); coche.rotation.y = Math.sin(lt * .4) * .1; pose(yo, 184 + 4.6, 0, 1.6, -.5); setCara0(yo, lt < 1.6 ? 'feliz' : 'sorpresa');
  const d = sm(1.4, 3.2, lt); ticket.visible = lt > 1.3; ticket.scale.set(1, 1 + d * 7, 1); ticket.position.set(184 + 6.6, 5.4 - d * 3.4, 3.4); ticket.rotation.set(-.1, -.25, 0);
  const b = yo.userData.brazos; if (lt < 1.6) { b[0].rotation.z = -2.5; b[1].rotation.z = 2.5; } else { b[1].rotation.set(-1.2, 0, .3); b[0].rotation.set(0, 0, -.9); }
  camara(V(184 + 5 - lt * .4, 6, 16), V(188.5, 3.8, 0), 52); };
// 10 opción 3: invierte (barras que suben) mirando a los lados para que no se entere nadie
P.s_op3 = (t, lt) => { DIA(); limpiar(); barras.forEach((b, i) => { const h = 1 + i * 1.4 * sm(i * .35, i * .35 + .8, lt); b.visible = true; b.scale.y = h; b.position.y = h / 2; });
  flecha.visible = true; const hm = 1 + 4 * 1.4 * sm(1.4, 2.2, lt); flecha.position.set(195 + 4 * 1.8, hm + 1, -6); flecha.rotation.set(0, Math.PI / 4, 0);
  pose(yo, 192, 0, -2, .4); setCara0(yo, 'chulo'); yo.userData.cab.rotation.y = Math.sin(t * 3) * .7; yo.userData.brazos[1].rotation.set(-1.3, 0, .3);
  camara(V(195 + Math.sin(lt * .4) * 2, 6, 12 - lt * .4), V(195, 4, -4), 48); };
// 11 ¡el cuñado! aparece por detrás
P.s_cunado = (t, lt) => { DIA(); limpiar(); barras.forEach((b, i) => { const h = 1 + i * 1.4; b.visible = true; b.scale.y = h; b.position.y = h / 2; }); pose(yo, 192, 0, -2, .4); setCara0(yo, 'sorpresa'); const b = yo.userData.brazos; b[0].rotation.z = -2.6; b[1].rotation.z = 2.6;
  const s = eo(lt * 3); pose(cunado, 189.6, -3 + s * 3, -4.2, .6); setCara0(cunado, 'feliz'); cunado.userData.brazos[1].rotation.set(0, 0, 2.4 + Math.sin(t * 10) * .3);
  camara(V(193, 5.6, 8.5), V(191, 4.4, -3), 42); };
// 12 «¿y tú qué harías?» a cámara con el décimo
P.s_cta = (t, lt) => { DIA(); limpiar(); pose(yo, 0, 0, 2, 0); setCara0(yo, 'feliz'); sujeta(yo); decimoEn(yo, 2.2, 4.2, .8); lluvia(t * .5, 0, 2);
  camara(V(0, 5.6, 12 - lt * .8), V(0, 5, 2), 44); };
P.s_loop = P.s_hook;
window.frame = (t) => {
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  let [nom, t0] = PL[k]; const lt = t - t0, final = k == PL.length - 1;
  if (final) P.s_hook(t, t - DUR); else P[nom](t, lt);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
