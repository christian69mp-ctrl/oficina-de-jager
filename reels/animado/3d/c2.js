// C2 «Robaron la Mona Lisa… y nadie se dio cuenta» — 3D real
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, sistemaHumo, sistemaFuego, entorno, sala, multitud, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp, bokeh } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 70 });
const PER = (t, f) => Math.sin(2 * Math.PI * Math.max(1, Math.round(f * DUR)) / DUR * t);
const lerpV = (a, b, u) => a.clone().lerp(b, u);
function camara(p, l, fov = 44, foco = null) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); bokeh.uniforms.focus.value = foco || p.distanceTo(l); }
function temblor(a, t) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.cos(t * 53) * a; }

// ---------- texturas ----------
const texMona = textura((g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#7f8f6a'); gr.addColorStop(.45, '#5c6a45'); gr.addColorStop(1, '#2d2a1c'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.fillStyle = '#8b7a4f'; g.beginPath(); g.moveTo(0, h * .42); g.quadraticCurveTo(w * .2, h * .3, w * .35, h * .44); g.lineTo(0, h * .55); g.fill(); g.beginPath(); g.moveTo(w, h * .38); g.quadraticCurveTo(w * .8, h * .3, w * .62, h * .45); g.lineTo(w, h * .52); g.fill();
  g.fillStyle = '#1f1a12'; g.beginPath(); g.moveTo(w * .18, h); g.quadraticCurveTo(w * .22, h * .55, w * .5, h * .5); g.quadraticCurveTo(w * .78, h * .55, w * .82, h); g.fill();
  g.fillStyle = '#2a2016'; g.beginPath(); g.ellipse(w * .5, h * .3, w * .17, h * .17, 0, 0, 7); g.fill();
  g.fillStyle = '#d9b27a'; g.beginPath(); g.ellipse(w * .5, h * .32, w * .12, h * .14, 0, 0, 7); g.fill(); g.beginPath(); g.moveTo(w * .4, h * .52); g.quadraticCurveTo(w * .5, h * .62, w * .6, h * .52); g.lineTo(w * .58, h * .46); g.lineTo(w * .42, h * .46); g.fill();
  g.fillStyle = '#d9b27a'; g.beginPath(); g.ellipse(w * .46, h * .86, w * .14, h * .05, -.2, 0, 7); g.fill();
  g.fillStyle = '#3a2a18'; g.beginPath(); g.ellipse(w * .45, h * .3, 6, 3, 0, 0, 7); g.ellipse(w * .55, h * .3, 6, 3, 0, 0, 7); g.fill(); g.strokeStyle = '#7a4a30'; g.lineWidth = 3; g.beginPath(); g.arc(w * .5, h * .35, 18, .25 * Math.PI, .75 * Math.PI); g.stroke(); }, 300, 450);
function cuadroAzar(seed) { const r = rnd(Math.abs(seed) * 7 + 3); return textura((g, w, h) => { const c = ['#3b5d8c', '#8c3b3b', '#5c8c3b', '#c9a24a', '#4a4a7a', '#8c6a3b']; g.fillStyle = c[Math.floor(r() * 6)]; g.fillRect(0, 0, w, h); for (let i = 0; i < 6; i++) { g.fillStyle = c[Math.floor(r() * 6)]; g.beginPath(); g.ellipse(r() * w, r() * h, 20 + r() * 60, 20 + r() * 60, 0, 0, 7); g.fill(); } }, 128, 160); }
const madera = toon(0x8a5a2b), oro = new THREE.MeshStandardMaterial({ color: 0xd9a83a, metalness: .85, roughness: .3 });
function marco(w, h, tex) { const g = new THREE.Group(); const f = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, h + 1.2, .5), oro); f.castShadow = true; g.add(f); const p = plano(w, h, tex, false); p.position.z = .27; g.add(p); return g; }

// ---------- GALERÍA (0,0,0) ----------
const gal = sala(S, 0, 0, { ancho: 76, fondo: 44, alto: 26, pared: 0x8e2f35, suelo: 0x9a6a3c, suelo2: 0x7a4f2a, intens: 120 });
{ for (const x of [-26, -13, 13, 26]) { const m = marco(6 + (x % 3), 8, cuadroAzar(x + 40)); m.position.set(x, 10, -21.5); gal.add(m); } for (const z of [-12, 0, 12]) for (const sx of [-1, 1]) { const m = marco(7, 6, cuadroAzar(z * 3 + sx + 9)); m.position.set(sx * 37.6, 10, z); m.rotation.y = -sx * Math.PI / 2; gal.add(m); }
  const banco = malla(new THREE.BoxGeometry(10, 1.6, 3), 0x5a3a1c); banco.position.set(0, .8, 4); gal.add(banco);
  for (const x of [-34, 34]) { const c = malla(new THREE.CylinderGeometry(.15, .15, 3, 8), 0xd9a83a); c.position.set(x * .3, 1.5, -15); gal.add(c); } }
const mona = marco(5, 7.5, texMona); mona.position.set(0, 10, -21.5); gal.add(mona);
const ganchos = []; for (const [x, y] of [[-2.2, 13.6], [2.2, 13.6], [-2.2, 6.4], [2.2, 6.4]]) { const k = malla(new THREE.CylinderGeometry(.18, .18, .8, 8), 0x333333); k.rotation.x = Math.PI / 2; k.position.set(x, y, -21.7); gal.add(k); ganchos.push(k); }
const silla = new THREE.Group(); { const a = malla(new THREE.BoxGeometry(2.4, .4, 2.4), 0x6b4423); a.position.y = 2.2; silla.add(a); const r = malla(new THREE.BoxGeometry(2.4, 3, .3), 0x6b4423); r.position.set(0, 3.8, -1.1); silla.add(r); for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) { const p = malla(new THREE.BoxGeometry(.25, 2.2, .25), 0x4a2d14); p.position.set(x, 1.1, z); silla.add(p); } silla.position.set(-12, 0, -8); silla.rotation.y = .6; gal.add(silla); }
const alarma = []; for (const x of [-20, 20]) { const l = new THREE.SpotLight(0xff2020, 0, 90, .5, .5); l.position.set(x, 24, 0); gal.add(l); gal.add(l.target); alarma.push(l); }
const bulto = malla(new THREE.BoxGeometry(5.6, 8, .9), 0xf8f8f8); S.add(bulto);

// ---------- LOUVRE exterior (300,0,0) ----------
const fuera = new THREE.Group(); fuera.position.set(300, 0, 0); S.add(fuera);
{ const suelo = malla(new THREE.BoxGeometry(260, 1, 200), 0xd8c9a6, false, 0); suelo.position.y = -.5; fuera.add(suelo);
  const rio = new THREE.Mesh(new THREE.PlaneGeometry(260, 30), new THREE.MeshStandardMaterial({ color: 0x3f7fb0, roughness: .3 })); rio.rotation.x = -Math.PI / 2; rio.position.set(0, .05, 70); fuera.add(rio);
  const fach = malla(new THREE.BoxGeometry(140, 20, 14), 0xeadfc6); fach.position.set(0, 10, -20); fuera.add(fach);
  const techo = malla(new THREE.BoxGeometry(140, 6, 12), 0x55606e); techo.position.set(0, 23, -20); techo.scale.z = .9; fuera.add(techo);
  const pab = malla(new THREE.BoxGeometry(30, 30, 18), 0xf0e6cf); pab.position.set(0, 15, -18); fuera.add(pab); const cu = malla(new THREE.CylinderGeometry(6, 14, 10, 4), 0x55606e); cu.rotation.y = Math.PI / 4; cu.position.set(0, 35, -18); fuera.add(cu);
  for (let x = -66; x <= 66; x += 6) for (const y of [5, 14]) { if (Math.abs(x) < 16) continue; const v = new THREE.Mesh(new THREE.BoxGeometry(2.6, 4.8, .2), toon(0x4a5a7a)); v.position.set(x, y, -12.9); fuera.add(v); }
  for (const y of [8, 20]) for (const x of [-9, 0, 9]) { const v = new THREE.Mesh(new THREE.BoxGeometry(4, 6, .2), toon(0x4a5a7a)); v.position.set(x, y, -8.9); fuera.add(v); }
  for (let i = 0; i < 10; i++) { const fa = malla(new THREE.CylinderGeometry(.25, .3, 9, 8), 0x2b2b2b); fa.position.set(-60 + i * 13, 4.5, 20); fuera.add(fa); const b = new THREE.Mesh(new THREE.SphereGeometry(.8, 10, 8), new THREE.MeshBasicMaterial({ color: 0xfff0c0 })); b.position.set(-60 + i * 13, 9.3, 20); fuera.add(b); } }
const puertaL = malla(new THREE.BoxGeometry(6, 9, .6), 0x5a3a1c); puertaL.position.set(0, 4.5, -8.8); fuera.add(puertaL);
const cerrado = plano(8, 2.4, cartel('CERRADO', { w: 800, h: 240, size: 150, fondo: '#fff7e0', color: '#c0262d' })); cerrado.position.set(0, 10.6, -8.4); fuera.add(cerrado);

// ---------- ÁTICO (600,0,0) ----------
const atico = sala(S, 600, 0, { ancho: 34, fondo: 30, alto: 18, pared: 0x6b5a7a, suelo: 0x7a5232, intens: 160, luz: 0xffcf8a });
const baul = new THREE.Group(); { const c = malla(new THREE.BoxGeometry(8, 4, 5), 0x6b4423); c.position.y = 2; baul.add(c); for (const x of [-3, 3]) { const f = malla(new THREE.BoxGeometry(.4, 4.1, 5.1), 0xc9a24a); f.position.set(x, 2, 0); baul.add(f); } baul.position.set(4, 0, -4); atico.add(baul); }
const tapa = new THREE.Group(); { const tp = malla(new THREE.BoxGeometry(8, 1, 5), 0x7a4a24); tp.position.set(0, .5, 2.5); tapa.add(tp); tapa.position.set(0, 4, -2.5); baul.add(tapa); }
const brilloB = new THREE.PointLight(0xffd27a, 0, 20); brilloB.position.set(0, 5, 0); baul.add(brilloB);
const monaB = marco(3.4, 5, texMona); monaB.rotation.x = -Math.PI / 2; monaB.position.set(0, 3.2, 0); baul.add(monaB);
const camaA = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(10, 2.4, 6), 0x5a3a1c); b.position.y = 1.2; camaA.add(b); const s = malla(new THREE.BoxGeometry(9.6, .8, 5.6), 0xe9e2d0); s.position.y = 2.8; camaA.add(s); camaA.position.set(-9, 0, -8); atico.add(camaA); }
const ventana = new THREE.Mesh(new THREE.PlaneGeometry(6, 7), new THREE.MeshBasicMaterial({ color: 0xbfe0ff })); ventana.position.set(-6, 11, -14.9); atico.add(ventana);
const hojas = []; for (let i = 0; i < 24; i++) { const h = plano(2.4, 3, cartel('', { w: 240, h: 300, lineas: [[['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'][(i + 7) % 12], 70, '#c0262d'], [String(1911 + Math.floor((i + 7) / 12)), 50, '#221e34']] })); S.add(h); hojas.push(h); }

// ---------- INTERROGATORIO (900,0,0) ----------
const inter = sala(S, 900, 0, { ancho: 30, fondo: 30, alto: 16, pared: 0x3a3a46, suelo: 0x2a2a30, intens: 30, luz: 0x8899ff });
{ const m = malla(new THREE.BoxGeometry(10, .6, 6), 0x5a3a1c); m.position.set(0, 4.5, 0); inter.add(m); for (const [x, z] of [[-4.5, -2.5], [4.5, -2.5], [-4.5, 2.5], [4.5, 2.5]]) { const p = malla(new THREE.BoxGeometry(.4, 4.5, .4), 0x3a2410); p.position.set(x, 2.25, z); inter.add(p); } }
const lampara = new THREE.SpotLight(0xfff2c0, 45, 40, .55, .4, 1.5); lampara.position.set(0, 13, 0); lampara.castShadow = true; inter.add(lampara); lampara.target.position.set(0, 0, 3); inter.add(lampara.target);
const pantalla = malla(new THREE.ConeGeometry(2, 1.6, 16, 1, true), 0x2f5a3a); pantalla.position.set(0, 13, 0); inter.add(pantalla);

// ---------- FLORENCIA + tren (1200,0,0) ----------
const flo = new THREE.Group(); flo.position.set(1200, 0, 0); S.add(flo);
{ const s = malla(new THREE.BoxGeometry(400, 1, 300), 0x9bc46a, false, 0); s.position.y = -.5; flo.add(s); const r = rnd(4);
  for (let i = 0; i < 70; i++) { const x = -60 + r() * 120, z = -90 + r() * 70; if (Math.hypot(x, z + 50) < 16) continue; const h = 4 + r() * 6; const c = malla(new THREE.BoxGeometry(5 + r() * 3, h, 5 + r() * 3), [0xf2d8b0, 0xe9c79a, 0xf6e6c8][i % 3], true, 1.03); c.position.set(x, h / 2, z); flo.add(c); const t = malla(new THREE.ConeGeometry(4.2, 2.2, 4), 0xc0582f, true, 1.03); t.rotation.y = Math.PI / 4; t.position.set(x, h + 1.1, z); flo.add(t); }
  const dr = malla(new THREE.CylinderGeometry(11, 11, 12, 8), 0xf4efe6); dr.position.set(0, 10, -50); flo.add(dr); const dm = malla(new THREE.SphereGeometry(11, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), 0xc0582f); dm.position.set(0, 16, -50); dm.scale.y = 1.25; flo.add(dm);
  const ln = malla(new THREE.CylinderGeometry(1.6, 2, 5, 8), 0xffffff); ln.position.set(0, 31, -50); flo.add(ln); const cp = malla(new THREE.CylinderGeometry(9, 12, 4, 8), 0xe8dcc8); cp.position.set(0, 2, -50); flo.add(cp);
  const cam_ = malla(new THREE.BoxGeometry(5, 34, 5), 0xf4efe6); cam_.position.set(18, 17, -40); flo.add(cam_);
  for (let x = -200; x < 200; x += 3) { const tv = malla(new THREE.BoxGeometry(.6, .3, 5), 0x5a3a1c, false, 0); tv.position.set(x, .15, 20); flo.add(tv); } for (const z of [18.5, 21.5]) { const rl = malla(new THREE.BoxGeometry(400, .3, .3), 0x777777, false, 0); rl.position.set(0, .45, z); flo.add(rl); } }
const tren = new THREE.Group(); { const loco = malla(new THREE.CylinderGeometry(2, 2, 9, 16), 0x2b2b2b); loco.rotation.z = Math.PI / 2; loco.position.set(0, 3.6, 0); tren.add(loco); const cab_ = malla(new THREE.BoxGeometry(4, 6, 4.4), 0x8a1f1f); cab_.position.set(-5.5, 4.4, 0); tren.add(cab_); const ch = malla(new THREE.CylinderGeometry(.7, 1, 2.6, 10), 0x2b2b2b); ch.position.set(3, 6.6, 0); tren.add(ch);
  for (let w = 0; w < 3; w++) { const v = malla(new THREE.BoxGeometry(10, 5, 4.2), [0x2f6e3a, 0x8a1f1f, 0x2f6e3a][w]); v.position.set(-13.5 - w * 11, 3.9, 0); tren.add(v); }
  for (let x = -40; x < 6; x += 3.4) for (const z of [-2, 2]) { const r_ = malla(new THREE.CylinderGeometry(1, 1, .4, 14), 0x111111); r_.rotation.x = Math.PI / 2; r_.position.set(x, 1, z); tren.add(r_); } tren.position.set(1200, 0, 20); S.add(tren); }

// ---------- TIENDA (1500,0,0) ----------
const tienda = sala(S, 1500, 0, { ancho: 34, fondo: 30, alto: 16, pared: 0x2f5a4a, suelo: 0x6b4a2a, intens: 220 });
{ const m = malla(new THREE.BoxGeometry(16, 2.6, 3), 0x7a4a24); m.position.set(0, 1.3, 0); tienda.add(m); for (const y of [4, 8, 12]) { const e = malla(new THREE.BoxGeometry(30, .4, 2), 0x6b4423); e.position.set(0, y, -14); tienda.add(e); for (let i = 0; i < 8; i++) { const o = malla(i % 2 ? new THREE.SphereGeometry(.8, 12, 8) : new THREE.CylinderGeometry(.6, .8, 1.8, 10), [0xd9a83a, 0x3d6fd8, 0xc0262d, 0x2f9e44][i % 4]); o.position.set(-13 + i * 3.6, y + 1, -14); tienda.add(o); } } }
const tel = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(1.6, 2.4, 1), 0x2b2b2b); b.position.y = 1.2; tel.add(b); const a = malla(new THREE.CylinderGeometry(.3, .3, 2, 8), 0xd9a83a); a.rotation.z = Math.PI / 2; a.position.set(0, 2.8, .2); tel.add(a); tel.position.set(1506, 2.6, 0); S.add(tel); }

// ---------- GLOBO + periódicos (1800,0,0) ----------
const globo = new THREE.Mesh(new THREE.SphereGeometry(14, 48, 32), new THREE.MeshToonMaterial({ map: textura((g, w, h) => { g.fillStyle = '#2a7fd4'; g.fillRect(0, 0, w, h); const r = rnd(8); g.fillStyle = '#5cb85c'; for (let i = 0; i < 40; i++) { g.beginPath(); g.ellipse(r() * w, h * .15 + r() * h * .7, 20 + r() * 60, 15 + r() * 40, r() * 3, 0, 7); g.fill(); } }, 1024, 512) }));
globo.position.set(1800, 20, 0); globo.castShadow = true; S.add(globo);
const texPer = cartel('', { w: 600, h: 800, fondo: '#f4efe0', lineas: [['LE PETIT', 60, '#221e34'], ['JOURNAL', 80, '#221e34'], ['', 30, '#000'], ['¡ROBADA', 90, '#c0262d'], ['LA', 70, '#c0262d'], ['JOCONDE!', 90, '#c0262d'], ['', 30, '#000'], ['22 AOÛT 1911', 44, '#221e34']] });
const periodicos = []; for (let i = 0; i < 16; i++) { const p = plano(4.5, 6, texPer); S.add(p); periodicos.push(p); }

// ---------- personajes ----------
const peru = tipo({ ropa: 0x4a4a5a, sombrero: 'boina', bigote: true, expr: 'chulo' }); S.add(peru);
const MAT_OSC = peru.userData.cuerpo.material, MAT_BATA = toon(0xffffff);
const guardia = tipo({ ropa: 0x1e2a5a, sombrero: 'gorra', bigote: true, expr: 'normal' }); S.add(guardia);
const pintor = tipo({ ropa: 0xc96a2a, expr: 'sorpresa' }); S.add(pintor); { const b = malla(new THREE.SphereGeometry(1.1, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), 0x222222); b.scale.y = .4; b.position.y = 5.5; pintor.add(b); }
const caballete = new THREE.Group(); { for (const s of [-1, 1]) { const p = malla(new THREE.BoxGeometry(.3, 9, .3), 0x8a5a2b); p.position.set(s * 1.4, 4.5, 0); p.rotation.z = -s * .12; caballete.add(p); } const lz = plano(4, 5, textura((g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); }, 64, 64)); lz.position.set(0, 6.5, .3); caballete.add(lz); S.add(caballete); }
const poli1 = tipo({ ropa: 0x1e2a5a, sombrero: 'gorra', bigote: true, expr: 'enfadado' }); S.add(poli1);
const poli2 = tipo({ ropa: 0x1e2a5a, sombrero: 'gorra', expr: 'enfadado' }); S.add(poli2);
const poeta = tipo({ ropa: 0x2b2b2b, expr: 'sorpresa' }); S.add(poeta); { const c = malla(new THREE.CylinderGeometry(.9, .9, 2.2, 16), 0x111111); c.position.y = 6.5; poeta.add(c); const a = malla(new THREE.CylinderGeometry(1.5, 1.5, .15, 16), 0x111111); a.position.y = 5.45; poeta.add(a); }
const picasso = tipo({ ropa: 0xffffff, expr: 'sorpresa' }); S.add(picasso);
picasso.userData.cuerpo.material = new THREE.MeshToonMaterial({ map: textura((g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f3a93'; for (let y = 0; y < h; y += 32) g.fillRect(0, y, w, 14); }, 128, 256) });
const gotas = []; for (let i = 0; i < 3; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(.22, 8, 6), new THREE.MeshBasicMaterial({ color: 0x8fd0ff })); S.add(d); gotas.push(d); }
const marchante = tipo({ ropa: 0x7a4a24, bigote: true, expr: 'sorpresa' }); S.add(marchante);
const gente = multitud(S, 150);
const confeti = []; { const r = rnd(77); for (let i = 0; i < 120; i++) { const c = new THREE.Mesh(new THREE.PlaneGeometry(.5, .8), new THREE.MeshBasicMaterial({ color: [0x009246, 0xffffff, 0xce2b37][i % 3], side: THREE.DoubleSide })); S.add(c); confeti.push({ m: c, x: (r() - .5) * 40, z: (r() - .5) * 30, d: r() * 2, w: r() * 9 }); } }
const banderaIt = new THREE.Group(); [0x009246, 0xffffff, 0xce2b37].forEach((c, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 4), new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide })); f.position.x = (i - 1) * 2; banderaIt.add(f); }); S.add(banderaIt);

function ocultar() { [peru, guardia, pintor, caballete, poli1, poli2, poeta, picasso, marchante, bulto, banderaIt].forEach(o => o.visible = false); gotas.forEach(g => g.visible = false); hojas.forEach(h => h.visible = false); periodicos.forEach(p => p.visible = false); confeti.forEach(c => c.m.visible = false); gente.visible(false);
  alarma.forEach(a => a.intensity = 0); mona.visible = true; mona.position.set(0, 10, -21.5); mona.rotation.set(0, 0, 0); peru.userData.cuerpo.material = MAT_OSC; tapa.rotation.x = 0; brilloB.intensity = 0; puertaL.position.x = 0; cerrado.visible = false; }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
const MONA = V(0, 10, -21.5);
// ---------- PLANOS ----------
const P = {};
function poseGancho(t) { return { p: V(Math.sin(t * .4) * 1.5, 10.2 + t * .05, 8 - t * 1.6), l: V(0, 10, -21.5) }; }
P.s_hook = (t, lt, u, final) => { E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); const tt = final ? t - DUR : t; const q = poseGancho(tt); camara(q.p, q.l, 46); };
P.s_nadie = (t, lt) => { pose(guardia, -12, 0, -8, .6 + Math.PI); guardia.position.set(-12, 1.6, -8.4); setCara(guardia, 'feliz'); animar(guardia, t, {}); guardia.userData.cab.rotation.z = .35; mona.visible = false; camara(V(-4 + lt * .8, 6.5, 6 - lt * .6), V(-11, 4, -8), 44); };
P.s_nombre = (t, lt) => { pose(peru, 0, 0, 0, 0); setCara(peru, 'chulo'); animar(peru, t, {}); camara(V(Math.sin(lt * .6) * 2, 4.8, 11 - lt * 1.2), V(0, 4, 0), 40); };
P.s_trabajo = (t, lt) => { pose(peru, -6, 0, -12, .4); setCara(peru, 'feliz'); animar(peru, t, { brazo: 1.4 }); camara(V(-12 + lt, 8, 8), V(-3, 7, -16), 44); };
P.s_lunes = (t, lt) => { E.cielo(0x8fb8e8, 0xffd9b8, 0xdde8f0); cerrado.visible = true; camara(V(300 + lt * 2, 14 - lt, 70 - lt * 3), V(300, 10, -10), 44); };
P.s_bata = (t, lt) => { pose(peru, 0, 0, 0, 0); const k = lt > .6; peru.userData.cuerpo.material = k ? MAT_BATA : MAT_OSC; setCara(peru, k ? 'chulo' : 'normal'); animar(peru, t, {}); camara(V(0, 5, 12 - lt * .8), V(0, 4, 0), 42); };
P.s_descuelga = (t, lt) => { pose(peru, 0, 0, -18, Math.PI); peru.userData.cuerpo.material = MAT_BATA; animar(peru, t, { brazo: 2.6 }); peru.userData.brazos[0].rotation.z = -2.6; const d = eo(lt / .9); mona.position.set(0, 10 - d * 2, -21.5 + d * 2.4); camara(V(6 - lt, 9, -4), V(0, 9, -20), 44); };
P.s_sale = (t, lt) => { E.cielo(0x8fb8e8, 0xffd9b8, 0xdde8f0); const d = cl(lt / 2.6); pose(peru, 300 + d * 10, 0, -6 + d * 22, .4); peru.userData.cuerpo.material = toon(0x4a4a5a); setCara(peru, 'feliz'); animar(peru, t, { andar: 1 }); bulto.visible = true; bulto.position.copy(peru.position).add(V(-1.6, 3, .2)); bulto.rotation.y = .4 + Math.PI / 2; bulto.scale.set(.45, .45, .45);
  puertaL.position.x = 0; camara(peru.position.clone().add(V(9, 6, 14)), peru.position.clone().add(V(0, 4, 0)), 42); };
P.s_pintor = (t, lt) => { mona.visible = false; const d = eo(lt / 1.6); pose(pintor, -10 + d * 8, 0, -8, -.3); animar(pintor, t, { andar: lt < 1.6 ? 1 : 0 }); setCara(pintor, 'feliz'); pose(caballete, -6 + d * 8, 0, -10, 0); caballete.visible = true; camara(V(-14 + lt, 8, 14), V(-2, 6, -10), 44); };
P.s_ganchos = (t, lt) => { mona.visible = false; pose(pintor, 3, 0, -12, -.2); setCara(pintor, 'sorpresa'); animar(pintor, t, {}); camara(V(-3, 8, 2 - lt * 1.5), V(1, 8, -21.5), 44); };
P.s_caos = (t, lt) => { mona.visible = false; alarma.forEach((a, i) => { a.intensity = 2500 * (.5 + .5 * Math.sin(t * 14 + i * 3)); a.target.position.set(Math.sin(t * 6 + i) * 20, 0, Math.cos(t * 6 + i) * 10); }); pose(poli1, -10 + lt * 8, 0, 2, Math.PI / 2); animar(poli1, t, { andar: 1.6 }); pose(poli2, 12 - lt * 8, 0, -4, -Math.PI / 2); animar(poli2, t, { andar: 1.6 }); camara(V(0, 12, 22), V(0, 5, -6), 48); temblor(.15, t); };
P.s_cierran = (t, lt) => { E.cielo(0x8fb8e8, 0xffd9b8, 0xdde8f0); cerrado.visible = true; puertaL.position.x = 0; pose(poli1, 296, 0, -4, 0); animar(poli1, t, { brazo: 1.5 }); camara(V(300, 8, 26 - lt * 2), V(300, 8, -9), 44); };
P.s_poeta = (t, lt) => { pose(poeta, 900, 0, 4, 0); setCara(poeta, 'sorpresa'); animar(poeta, t, {}); pose(poli1, 897, 0, 4.5, .6); animar(poli1, t, { brazo: 1.2 }); camara(V(900, 6, 18 - lt * 2), V(899, 4.5, 4), 44); };
P.s_picasso = (t, lt) => { pose(picasso, 900, 0, 4, 0); setCara(picasso, 'sorpresa'); animar(picasso, t, {}); gotas.forEach((g, i) => { const d = ((lt + i * .4) % 1.2); g.visible = true; g.position.set(900 + (i - 1) * .9, 5.4 - d * 3, 5.2); }); pose(poli2, 905, 0, 2, -.8); animar(poli2, t, { brazo: 1.4 }); camara(V(901, 6.5, 15 - eo(lt / 2) * 4), V(900.5, 4.5, 4), 42); };
P.s_sigueme = (t, lt) => { camara(V(0, 12, 20), V(0, 10, -21), 44); };
P.s_loco = (t, lt) => { camara(V(0, 10, -14 + lt), MONA, 44); };
P.s_famosa = (t, lt) => { gente.visible(true); gente.poner(i => i < 14 ? { x: -30 + ((i * 7 + lt * 6) % 60), y: 0, z: 2 + (i % 3) * 4, ry: Math.PI / 2, salto: Math.abs(Math.sin(t * 8 + i)) * .2 } : null); camara(V(0, 12, 24), V(0, 8, -14), 48); };
P.s_periodicos = (t, lt) => { E.cielo(0x0b1030, 0x2a3a7a, 0x0b1030, 1.5); globo.rotation.y = t * .3; camara(V(1800, 26, 62 - lt * 4), V(1800, 20, 0), 46); periodicos.forEach((p, i) => { p.visible = true; const a = i / 16 * Math.PI * 2 + lt * 1.2, rr = 22 + (i % 3) * 3; p.position.set(1800 + Math.cos(a) * rr, 20 + Math.sin(a * 2) * 8, Math.sin(a) * rr); p.lookAt(cam.position); }); };
P.s_cola = (t, lt) => { gente.visible(true); gente.poner(i => ({ x: -30 + (i % 30) * 2.1 + lt * 2.2 - 6, y: 0, z: 14 - Math.floor(i / 30) * 3.4 - ((i % 30) > 20 ? ((i % 30) - 20) * 1.8 : 0), ry: Math.PI / 2, salto: Math.abs(Math.sin(t * 7 + i)) * .2 })); mona.visible = false; camara(V(26, 16, 26), V(0, 5, -6), 48); };
P.s_hueco = (t, lt) => { gente.visible(true); mona.visible = false; gente.poner(i => i < 60 ? { x: -14 + (i % 12) * 2.5, y: 0, z: -14 + Math.floor(i / 12) * 3, ry: Math.PI, s: 1 } : null); camara(V(0, 9.5, 8 + lt * 1.5), V(0, 9.5, -21.5), 46); };
P.s_cuarto = (t, lt) => { const d = eo((lt - .6) / 1.2); tapa.rotation.x = -d * 1.9; brilloB.intensity = d * 40; pose(peru, 598, 0, -1, -.6); setCara(peru, 'feliz'); animar(peru, t, {}); camara(V(606 - lt, 13, 12 - lt), V(604, 3, -4), 44); };
P.s_dosanos = (t, lt) => { hojas.forEach((h, i) => { const d = lt * 10 - i; h.visible = d > 0 && d < 6; h.position.set(596 + d * 2.5, 10 + d * 1.5 - d * d * .6, -14 + d * 3); h.rotation.set(d * .7, d, d * .3); }); camara(V(600, 10, 12), V(598, 10, -8), 44); };
P.s_italia = (t, lt) => { E.cielo(0x5aa6f0, 0xffe0b0, 0xe6eef5); tren.position.x = 1200 - 50 + lt * 22; camara(V(1200 - 40 + lt * 10, 12, 70), V(1200, 12, -20), 46); };
P.s_comprador = (t, lt) => { pose(marchante, 1500, 0, -4, 0); setCara(marchante, 'sorpresa'); animar(marchante, t, { brazo: 2.8 }); pose(peru, 1494, 0, 6, 2.6); setCara(peru, 'sorpresa'); camara(V(1504, 8, 18 - lt), V(1500, 5, -2), 46); };
P.s_heroe = (t, lt) => { E.cielo(0x5aa6f0, 0xffe0b0, 0xe6eef5); pose(peru, 1200, 0, 0, 0); setCara(peru, 'feliz'); animar(peru, t, { saludo: 1 }); peru.position.y = Math.abs(Math.sin(t * 5)) * .8;
  banderaIt.visible = true; banderaIt.position.set(1206, 9, -2); banderaIt.rotation.y = Math.sin(t * 3) * .2;
  gente.visible(true); gente.poner(i => { const a = i / 150 * Math.PI * 2 * 3, rr = 9 + (i % 5) * 3; return { x: 1200 + Math.cos(a) * rr, y: 0, z: Math.sin(a) * rr * .6 + 6, ry: Math.atan2(-Math.cos(a), -Math.sin(a)), salto: Math.abs(Math.sin(t * 9 + i)) * 1.2 }; });
  confeti.forEach(c => { const d = lt - c.d * .5; c.m.visible = d > 0; c.m.position.set(1200 + c.x, Math.max(.3, 26 - d * 7), c.z + 4); c.m.rotation.set(d * c.w, d * 2, 0); });
  camara(V(1200 + Math.sin(lt * .5) * 6, 12, 34 - lt * 2), V(1200, 5, 0), 46); };

window.frame = (t) => {
  ocultar(); E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff);
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  const [nom, t0] = PL[k], t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0), final = k == PL.length - 1;
  P[nom](t, lt, u, final);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
