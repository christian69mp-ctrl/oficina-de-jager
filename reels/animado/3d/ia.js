// «SACA MÁS A TU IA» — reel de consejo con antes/después del prompt. Estilo película, sin caras, sin logo, sin marcas.
import { THREE, V, sm, eo, malla, animar, textura } from './mundo.js';
import { cine, tx, caja, lampara, bucle } from './kit.js';
const T = __TIEMPOS__; const D = __DATOS__; const DUR = T.dur, PL = T.planos; const t0 = Object.fromEntries(PL);
const { S, cam, comp, E, camara, cart, persona, set } = cine([0x101420, 0x2a2436, 0x101420, .7]);
set(0, 0, { ancho: 40, fondo: 30, alto: 14, pared: 0x3a4258, suelo: 0x5a4a3a, suelo2: 0x4e4032, luz: 0xffd8a8, intens: 70 }); lampara(S, -6, 8, -6, 0xffc070, 50);
for (let i = 0; i < 3; i++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(5, 7), new THREE.MeshBasicMaterial({ color: 0x1a2a50 })); v.position.set(-12 + i * 7, 7, -14.8); S.add(v); }
caja(10, .3, 5, 0x6a4a2a, 0, 3.4, -2, S); for (const x of [-4.6, 4.6]) caja(.3, 3.4, 4.6, 0x4a3420, x, 1.7, -2, S);
const silla = caja(2.4, .4, 2.4, 0x222222, 0, 2.2, 2, S); caja(2.4, 3, .3, 0x222222, 0, 3.8, 3.2, S);
caja(.4, 1.6, .4, 0x222222, 0, 4.3, -3.4, S); const mon = caja(7, 4.2, .3, 0x111111, 0, 6.6, -3.6, S);
const cv = document.createElement('canvas'); cv.width = 900; cv.height = 540; const g = cv.getContext('2d'); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
const pant = new THREE.Mesh(new THREE.PlaneGeometry(6.6, 3.96), new THREE.MeshBasicMaterial({ map: tex })); pant.position.set(0, 6.6, -3.44); S.add(pant);
const luzP = new THREE.PointLight(0x9ac4ff, 18, 12); luzP.position.set(0, 6.6, -1.5); S.add(luzP);
caja(4, .15, 1.4, 0x222222, 0, 3.62, -.6, S);
function envolver(txt, w, f) { g.font = f; const pal = txt.split(' '); const L = []; let l = ''; for (const p of pal) { const k = l ? l + ' ' + p : p; if (g.measureText(k).width > w) { L.push(l); l = p; } else l = k; } if (l) L.push(l); return L; }
function pantalla(modo, lt) { g.fillStyle = '#0f1420'; g.fillRect(0, 0, 900, 540); g.fillStyle = '#1b2232'; g.fillRect(0, 0, 900, 56); g.fillStyle = '#8a93a8'; g.font = '600 28px Arial'; g.fillText('Asistente', 30, 38);
  const caja_ = (y, h, c) => { g.fillStyle = c; g.beginPath(); g.roundRect(30, y, 840, h, 18); g.fill(); };
  const escribe = (txt, y, col, n) => { const L = envolver(txt.slice(0, n), 790, '600 30px Arial'); g.fillStyle = col; L.forEach((l, i) => g.fillText(l, 55, y + 40 + i * 38)); return L.length; };
  if (modo === 'hook') { caja_(80, 70, '#2b3a55'); escribe(D.antes, 78, '#fff', 999); caja_(170, 330, '#1b2232'); g.fillStyle = '#5a6478'; for (let i = 0; i < 6; i++) g.fillRect(55, 200 + i * 44, 700 - (i % 3) * 120, 18); g.fillStyle = '#ff5a5a'; g.font = '900 160px Arial'; g.fillText('?', 760, 430); }
  if (modo === 'antes') { caja_(80, 120, '#2b3a55'); escribe(D.antes, 78, '#fff', Math.floor(lt * 28)); }
  if (modo === 'mala') { caja_(80, 70, '#2b3a55'); escribe(D.antes, 78, '#fff', 999); caja_(170, 330, '#1b2232'); const n = Math.floor(lt * 60); escribe(D.mala, 168, '#9aa3b5', n); g.fillStyle = '#ff5a5a'; g.font = '900 44px Arial'; if (lt > 1) g.fillText('GENÉRICO', 640, 490); }
  if (modo === 'despues') { caja_(80, 240, '#2b5a3a'); escribe(D.despues, 78, '#fff', Math.floor(lt * 34)); }
  if (modo === 'buena') { caja_(70, 130, '#2b5a3a'); escribe(D.despues, 64, '#d8ffe0', 999) ; caja_(215, 300, '#1b2232'); escribe(D.buena, 212, '#ffffff', Math.floor(lt * 70)); if (lt > 1.2) { g.fillStyle = '#6aff8a'; g.font = '900 44px Arial'; g.fillText('✓', 820, 500); } }
  tex.needsUpdate = true; }
const yo = persona({ ropa: 0x3d6fd8 });
const marcador = cart(3, 4, textura((q, w, h) => { q.fillStyle = '#ffd23a'; q.beginPath(); q.moveTo(40, 0); q.lineTo(w - 40, 0); q.lineTo(w - 40, h); q.lineTo(w / 2, h - 120); q.lineTo(40, h); q.fill(); }, 300, 400));
const flecha = cart(4, 3, textura((q, w, h) => { q.fillStyle = '#4ab0ff'; q.beginPath(); q.moveTo(0, h * .35); q.lineTo(w * .6, h * .35); q.lineTo(w * .6, 0); q.lineTo(w, h / 2); q.lineTo(w * .6, h); q.lineTo(w * .6, h * .65); q.lineTo(0, h * .65); q.fill(); }, 400, 300));
marcador.material.transparent = true; marcador.material.alphaTest = .5; flecha.material.transparent = true; flecha.material.alphaTest = .5;
const amigo = persona({ ropa: 0xf2a33a });
function base(t, tecleo = 0) { marcador.visible = flecha.visible = amigo.visible = false; yo.visible = true; yo.position.set(0, .9, 1.6); yo.rotation.set(0, Math.PI, 0); const b = yo.userData.brazos; const k = tecleo ? Math.sin(t * 22) * .15 : 0; b[0].rotation.set(-1.25 + k, 0, -.25); b[1].rotation.set(-1.25 - k, 0, .25); }
const P = {};
P.hook = (t, lt) => { base(t); pantalla('hook', lt); const b = yo.userData.brazos; b[0].rotation.set(-2.6, 0, -.9); b[1].rotation.set(-2.6, 0, .9); yo.userData.cab.rotation.z = Math.sin(t * 2) * .15; camara(V(-5 + lt * .6, 8, 9 - lt * .5), V(0, 5.8, -3), 44); };
P.antes = (t, lt) => { base(t, 1); pantalla('antes', lt); camara(V(.3, 7.1, 1.4 - lt * .1), V(0, 6.6, -3.4), 62); };
P.mala = (t, lt) => { base(t); pantalla('mala', lt); camara(V(-.3 - lt * .1, 7.1, 1.4), V(0, 6.6, -3.4), 62); };
P.ahora = (t, lt) => { base(t, 1); pantalla('antes', 0); camara(V(6 - lt * .5, 4, 6), V(0, 4.8, -1), 44); };
P.despues = (t, lt) => { base(t, 1); pantalla('despues', lt); camara(V(.2 + lt * .05, 7.1, 1.4 - lt * .05), V(0, 6.6, -3.4), 62); };
P.preguntas = (t, lt) => { base(t, 1); pantalla('buena', lt); camara(V(-.2, 7.1, 1.4), V(0, 6.6, -3.4), 62); };
P.buena = (t, lt) => { base(t); pantalla('buena', lt + (D.preguntas ? 3 : 0)); const b = yo.userData.brazos; if (lt > 1) { b[1].rotation.set(0, 0, 2.6); } camara(V(-3.8, 8.6, 6 - lt * .3), V(0, 6.2, -3), 44); };
P.guarda = (t, lt) => { base(t); pantalla('buena', 9); marcador.visible = true; marcador.position.set(2.6, 7 + (1 - eo(lt * 2)) * 4, -.5); marcador.lookAt(cam.position); camara(V(4, 6.5, 7), V(1, 6, -2), 44); };
P.pasa = (t, lt) => { base(t); pantalla('buena', 9); yo.rotation.y = Math.PI / 2; amigo.visible = true; amigo.position.set(6, .2, 1.6); amigo.rotation.set(0, -Math.PI / 2, 0); flecha.visible = true; flecha.position.set(1.5 + eo(lt * 1.5) * 2.5, 6.4, 1.6); flecha.lookAt(cam.position);
  yo.userData.brazos[1].rotation.set(0, 0, 1.6); camara(V(3, 5.5, 13 - lt * .5), V(3, 4.5, 1), 44); };
bucle(PL, P, DUR, cam, E, comp);
