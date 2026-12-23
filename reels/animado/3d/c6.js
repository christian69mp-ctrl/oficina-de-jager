// C6 «El ladrón del zumo de limón» — 3D real
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, tipo, animar, setCara, cartel, entorno, sala, multitud, textura, plano } from './mundo.js';
const T = __TIEMPOS__; const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp } = crearMotor(document.getElementById('c'));
const E = entorno(S, { sombra: 70 });
function camara(p, l, fov = 44) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); }
function temblor(a, t) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.cos(t * 53) * a; }
const AMA = 0xffd83a;

// ---------- CALLE con dos bancos (0,0,0) ----------
{ const s = malla(new THREE.BoxGeometry(400, 1, 300), 0x8a8f96, false, 0); s.position.y = -.5; S.add(s); const ac = malla(new THREE.BoxGeometry(400, .4, 14), 0xcfc8bb, false, 0); ac.position.set(0, .2, -6); S.add(ac);
  const r = rnd(4); for (let i = 0; i < 16; i++) { const x = -150 + i * 20; if (Math.abs(x) < 40) continue; const h = 14 + r() * 18; const e = malla(new THREE.BoxGeometry(18, h, 14), [0xc9b8a0, 0xa8b8c8, 0xd8c0a0, 0xb0a090][i % 4]); e.position.set(x, h / 2, -20); S.add(e); for (let y = 4; y < h - 2; y += 5) for (let k = -1; k <= 1; k++) { const v = new THREE.Mesh(new THREE.PlaneGeometry(3, 2.6), toon(0x4a6a8a)); v.position.set(x + k * 5, y, -12.9); S.add(v); } }
  for (let i = 0; i < 12; i++) { const x = -110 + i * 20; const p = malla(new THREE.CylinderGeometry(1.6, 1.6, .3, 10), 0x777777, false, 0); p.position.set(x, .15, 2); S.add(p); const pl = malla(new THREE.SphereGeometry(2.2, 10, 8), 0x4f8a3c); pl.position.set(x, 3, 2); S.add(pl); } }
function banco(x, color, nombre) { const g = new THREE.Group(); g.position.set(x, 0, -20); S.add(g); const f = malla(new THREE.BoxGeometry(30, 20, 14), color); f.position.y = 10; g.add(f);
  const fr = malla(new THREE.BoxGeometry(32, 3, 16), 0xf4efe6); fr.position.y = 21.5; g.add(fr); for (const cx of [-10, -5, 5, 10]) { const c = malla(new THREE.CylinderGeometry(.9, 1, 16, 12), 0xf4efe6); c.position.set(cx, 8, 8); g.add(c); }
  const es = malla(new THREE.BoxGeometry(28, 1, 4), 0xe0dad0); es.position.set(0, .5, 9); g.add(es); const pu = malla(new THREE.BoxGeometry(6, 10, .5), 0x2b3a4a); pu.position.set(0, 5, 7.1); g.add(pu);
  const c = plano(20, 3.6, cartel(nombre, { w: 1000, h: 180, size: 130, fondo: '#f4efe6', color: '#221e34', borde: null })); c.position.set(0, 18, 8.2); g.add(c); return g; }
const b1 = banco(0, 0xc9a77a, 'BANCO'), b2 = banco(60, 0x8aa0b8, 'BANCO 2');
// ---------- INTERIOR banco (600,0,0) ----------
const bi = sala(S, 600, 0, { ancho: 44, fondo: 34, alto: 18, pared: 0xe6dcc6, suelo: 0xd8d0c0, suelo2: 0xb8b0a0, intens: 70 });
{ const m = malla(new THREE.BoxGeometry(30, 4, 3), 0x7a4a24); m.position.set(600, 2, -8); S.add(m); const vi = new THREE.Mesh(new THREE.PlaneGeometry(30, 5), new THREE.MeshStandardMaterial({ color: 0xbfe0ff, transparent: true, opacity: .25, roughness: .1 })); vi.position.set(600, 6.5, -8); S.add(vi);
  const l = plano(14, 2.4, cartel('CAJA', { w: 700, h: 120, size: 90, fondo: '#2b3a4a', color: '#ffd84a', borde: null })); l.position.set(600, 13, -16.8); S.add(l); }
function camaraCCTV() { const g = new THREE.Group(); const b = malla(new THREE.BoxGeometry(1.6, 1.4, 3.4), 0xf0f0f0); g.add(b); const o = new THREE.Mesh(new THREE.CylinderGeometry(.5, .5, .4, 16), new THREE.MeshStandardMaterial({ color: 0x111111, roughness: .1, metalness: .5 })); o.rotation.x = Math.PI / 2; o.position.z = 1.85; g.add(o); const led = new THREE.Mesh(new THREE.SphereGeometry(.14, 8, 6), new THREE.MeshBasicMaterial({ color: new THREE.Color(4, .3, .3) })); led.position.set(.5, .5, 1.6); g.add(led); g.userData.led = led; const s = malla(new THREE.BoxGeometry(.3, 2, .3), 0xd0d0d0); s.position.set(0, 1.5, -1); g.add(s); return g; }
const cctv = camaraCCTV(); cctv.position.set(612, 15, -14); cctv.lookAt(600, 4, 4); S.add(cctv);
const cajero = tipo({ ropa: 0x2b3a5a, expr: 'sorpresa' }); S.add(cajero);
// ---------- COCINA (900,0,0) ----------
const coc = sala(S, 900, 0, { ancho: 30, fondo: 26, alto: 14, pared: 0x9fd0c0, suelo: 0xe8e0d0, suelo2: 0xc8c0b0, intens: 60 });
{ const m = malla(new THREE.BoxGeometry(14, 4, 5), 0xf4efe6); m.position.set(900, 2, -6); S.add(m); const n = malla(new THREE.BoxGeometry(6, 10, 5), 0xf0f0f0); n.position.set(910, 5, -9); S.add(n); }
const limon = new THREE.Group(); { const l = malla(new THREE.SphereGeometry(1, 24, 16), AMA); l.scale.set(1.35, 1, 1); limon.add(l); for (const s_ of [-1, 1]) { const p = malla(new THREE.ConeGeometry(.25, .5, 10), AMA); p.rotation.z = -s_ * Math.PI / 2; p.position.x = s_ * 1.45; limon.add(p); } const h = malla(new THREE.BoxGeometry(.6, .05, .3), 0x4f8a3c); h.position.set(.2, .95, 0); h.rotation.z = .3; limon.add(h); S.add(limon); }
const gotas = []; for (let i = 0; i < 8; i++) { const g = new THREE.Mesh(new THREE.SphereGeometry(.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xfff27a, roughness: .1, transparent: true, opacity: .85 })); g.scale.y = 1.4; S.add(g); gotas.push(g); }
const polaroid = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(2.6, 2, 1.8), 0xf4efe6); polaroid.add(b); const f = malla(new THREE.BoxGeometry(2.6, .6, 1.8), 0x2b2b2b); f.position.y = -.8; polaroid.add(f); const o = new THREE.Mesh(new THREE.CylinderGeometry(.55, .55, .3, 16), new THREE.MeshStandardMaterial({ color: 0x111111, metalness: .4, roughness: .15 })); o.rotation.x = Math.PI / 2; o.position.set(0, .1, .95); polaroid.add(o);
  const fl = new THREE.Mesh(new THREE.BoxGeometry(.8, .4, .1), new THREE.MeshBasicMaterial({ color: new THREE.Color(6, 6, 6) })); fl.position.set(.8, .7, .92); polaroid.add(fl); polaroid.userData.fl = fl; S.add(polaroid); }
const flashL = new THREE.PointLight(0xffffff, 0, 30); S.add(flashL);
const foto = new THREE.Group(); { const m = plano(2.2, 2.6, textura((g, w, h) => { g.fillStyle = '#fafafa'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8eef0'; g.fillRect(w * .08, h * .06, w * .84, h * .7); g.fillStyle = '#d6dde0'; g.fillRect(w * .08, h * .06, w * .84, h * .12); }, 220, 260)); foto.add(m); S.add(foto); }
const papel = new THREE.Mesh(new THREE.PlaneGeometry(5, 6.5), new THREE.MeshBasicMaterial({ color: 0xd9ccb0 })); S.add(papel);
const papelTx = new THREE.Mesh(new THREE.PlaneGeometry(5, 6.5), new THREE.MeshBasicMaterial({ map: textura((g, w, h) => { g.fillStyle = '#6a3a0a'; g.font = 'bold 120px sans-serif'; g.textAlign = 'center'; g.fillText('HOLA', w / 2, h * .45); g.font = 'bold 60px sans-serif'; g.fillText(':)', w / 2, h * .65); }, 500, 650), transparent: true, opacity: 0 })); S.add(papelTx);
// ---------- TELE (1200,0,0) ----------
const sal = sala(S, 1200, 0, { ancho: 30, fondo: 26, alto: 14, pared: 0x6a5a8a, suelo: 0x8a6a4a, intens: 40, luz: 0xa0b8ff });
const tele = new THREE.Group(); { const c = malla(new THREE.BoxGeometry(12, 9, 6), 0x5a3a1c); c.position.y = 7; tele.add(c); const p = malla(new THREE.BoxGeometry(10, 2.5, 5), 0x4a2d14); p.position.y = 1.25; tele.add(p); tele.position.set(1200, 0, -6); S.add(tele); }
const texNoticia = textura((g, w, h) => { g.fillStyle = '#1f3a93'; g.fillRect(0, 0, w, h); g.fillStyle = '#e8eef5'; g.beginPath(); g.arc(w * .5, h * .42, h * .22, 0, 7); g.fill(); g.fillStyle = '#221e34'; g.beginPath(); g.arc(w * .44, h * .38, 10, 0, 7); g.arc(w * .56, h * .38, 10, 0, 7); g.fill(); g.lineWidth = 8; g.strokeStyle = '#221e34'; g.beginPath(); g.arc(w * .5, h * .45, 30, .15 * Math.PI, .85 * Math.PI); g.stroke();
  g.fillStyle = '#c0262d'; g.fillRect(0, h * .78, w, h * .22); g.fillStyle = '#fff'; g.font = 'bold 54px sans-serif'; g.textAlign = 'center'; g.fillText('ÚLTIMA HORA', w / 2, h * .91); }, 512, 384);
const pantalla = new THREE.Mesh(new THREE.PlaneGeometry(9.6, 7.2), new THREE.MeshBasicMaterial({ map: texNoticia })); pantalla.position.set(1200, 7, -2.98); S.add(pantalla);
const sofa = new THREE.Group(); { const a = malla(new THREE.BoxGeometry(10, 2.4, 4), 0xa04a3a); a.position.y = 1.4; sofa.add(a); const r_ = malla(new THREE.BoxGeometry(10, 3, 1.2), 0xa04a3a); r_.position.set(0, 3.4, -1.6); sofa.add(r_); sofa.position.set(1200, 0, 8); sofa.rotation.y = Math.PI; S.add(sofa); }
// ---------- PUERTA (1500,0,0) ----------
{ const f = malla(new THREE.BoxGeometry(40, 18, 2), 0xd8c8a8); f.position.set(1500, 9, -4); S.add(f); const s = malla(new THREE.BoxGeometry(60, 1, 40), 0x8a8f96, false, 0); s.position.set(1500, -.5, 10); S.add(s); }
const puerta = new THREE.Group(); { const p = malla(new THREE.BoxGeometry(5, 9, .5), 0x7a3a2a); p.position.x = 2.5; puerta.add(p); const po = new THREE.Mesh(new THREE.SphereGeometry(.3, 8, 6), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .3 })); po.position.set(4.3, 0, .4); puerta.add(po); puerta.position.set(1497.5, 4.5, -2.7); S.add(puerta); }
const sirena = [new THREE.PointLight(0xff2020, 0, 60), new THREE.PointLight(0x2050ff, 0, 60)]; sirena.forEach(l => S.add(l));
// ---------- LABORATORIO (2100,0,0) ----------
const lab = sala(S, 2100, 0, { ancho: 40, fondo: 30, alto: 18, pared: 0xe9e2d0, suelo: 0x8a6a4a, suelo2: 0x7a5a3a, intens: 60 });
const pizarra = malla(new THREE.BoxGeometry(26, 13, .4), 0x2f4a3a); pizarra.position.set(2100, 9, -14.6); S.add(pizarra);
const ejes = new THREE.Group(); { const m = new THREE.MeshBasicMaterial({ color: 0xf4efe6 }); const x = new THREE.Mesh(new THREE.BoxGeometry(20, .15, .1), m); x.position.set(0, -4.5, 0); ejes.add(x); const y = new THREE.Mesh(new THREE.BoxGeometry(.15, 10, .1), m); y.position.set(-10, .3, 0); ejes.add(y);
  const lx = plano(8, 1.2, cartel('CONOCIMIENTO', { w: 800, h: 120, size: 80, fondo: '#2f4a3a', color: '#f4efe6', borde: null })); lx.position.set(4, -5.6, .1); ejes.add(lx); const ly = plano(7, 1.2, cartel('CONFIANZA', { w: 700, h: 120, size: 80, fondo: '#2f4a3a', color: '#f4efe6', borde: null })); ly.rotation.z = Math.PI / 2; ly.position.set(-11, 1, .1); ejes.add(ly);
  ejes.position.set(2100, 9, -14.3); S.add(ejes); }
const dkPts = []; for (let i = 0; i <= 80; i++) { const u = i / 80; const y = 8.5 * Math.exp(-Math.pow((u - .12) / .08, 2)) + (u > .3 ? 5.5 * (1 - Math.exp(-(u - .3) * 4)) : 0) + .6; dkPts.push(V(-9.5 + u * 19, -4.4 + Math.min(y, 9), .2)); }
const curvaGeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(dkPts), 200, .22, 8); const curva = new THREE.Mesh(curvaGeo, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 1.3, .2) })); curva.position.set(2100, 9, -14.3); curva.scale.setScalar(.72); S.add(curva); ejes.scale.setScalar(.72);
const bolaYo = new THREE.Mesh(new THREE.SphereGeometry(.6, 16, 10), new THREE.MeshBasicMaterial({ color: 0xff5a5a })); S.add(bolaYo);
const psi1 = tipo({ ropa: 0xf4f4f4, expr: 'normal' }), psi2 = tipo({ ropa: 0xf4f4f4, bigote: true, expr: 'sorpresa' }); S.add(psi1); S.add(psi2);
for (const p of [psi1, psi2]) { const g = new THREE.Group(); for (const s_ of [-1, 1]) { const a = new THREE.Mesh(new THREE.TorusGeometry(.3, .06, 6, 16), new THREE.MeshBasicMaterial({ color: 0x221e34 })); a.position.set(s_ * .42, 4.75, 1.08); g.add(a); } p.add(g); }

// ---------- personajes ----------
const wheeler = tipo({ ropa: 0x3d6fd8, expr: 'feliz', escala: 1.15 }); S.add(wheeler);
{ const g = malla(new THREE.CylinderGeometry(1.05, 1.1, .55, 24), 0xc0262d); g.position.y = 5.55; wheeler.add(g); const v = malla(new THREE.CylinderGeometry(1.2, 1.2, .1, 24, 1, false, -Math.PI / 2, Math.PI), 0xc0262d); v.position.set(0, 5.35, .35); wheeler.add(v); }
const CARA_NORMAL = new Map();
function cara(p, e, limonada = false) { setCara(p, e); const m = p.userData.cab.material; if (limonada) { if (!CARA_NORMAL.has(e)) { const c = m.clone(); c.color = new THREE.Color(1.15, 1.05, .45); CARA_NORMAL.set(e, c); } p.userData.cab.material = CARA_NORMAL.get(e); } }
const poli1 = tipo({ ropa: 0x1e2a5a, sombrero: 'gorra', bigote: true, expr: 'enfadado' }), poli2 = tipo({ ropa: 0x1e2a5a, sombrero: 'gorra', expr: 'normal' }); S.add(poli1); S.add(poli2);
const esposas = new THREE.Group(); for (const s_ of [-1, 1]) { const r_ = new THREE.Mesh(new THREE.TorusGeometry(.4, .1, 8, 20), new THREE.MeshStandardMaterial({ color: 0xc0c8d0, metalness: .9, roughness: .2 })); r_.position.x = s_ * .5; esposas.add(r_); } S.add(esposas);

function ocultar() { [cajero, limon, polaroid, foto, papel, papelTx, wheeler, poli1, poli2, esposas, psi1, psi2, bolaYo].forEach(o => o.visible = false); gotas.forEach(g => g.visible = false); flashL.intensity = 0; polaroid.userData.fl.visible = false; sirena.forEach(s => s.intensity = 0); curva.geometry.setDrawRange(0, Infinity); puerta.rotation.y = 0; pantalla.material.map = texNoticia; }
function pose(p, x, y, z, ry = 0) { p.visible = true; p.position.set(x, y, z); p.rotation.set(0, ry, 0); }
function goteo(t, base) { gotas.forEach((g, i) => { const d = ((t * .8 + i / 8) % 1); g.visible = true; g.position.copy(base).add(V((i % 3 - 1) * .5, -d * 3, .2)); g.material.opacity = 1 - d; }); }

// ---------- PLANOS ----------
const P = {};
function poseGancho(t) { return V(600 + Math.sin(t * .5) * 1.2, 6.4 + t * .04, 12 - t * 1.1); }
P.s_hook = (t, lt, u, final) => { const tt = final ? t - DUR : t; pose(wheeler, 600, 0, 2, .35); cara(wheeler, 'feliz', true); animar(wheeler, tt, { saludo: 1 }); cctv.userData.led.visible = Math.sin(tt * 2 * Math.PI * Math.round(DUR) / DUR) > 0; goteo(tt, V(600, 5.6, 3.2));
  camara(poseGancho(tt), V(600, 5.6, 2), 46); };
P.s_sonrie = (t, lt) => { pose(wheeler, 600, 0, 2, .6); cara(wheeler, 'feliz', true); animar(wheeler, t, { saludo: 1 }); camara(V(611, 14, -12.5), V(600, 4, 2), 38); };
P.s_nombre = (t, lt) => { pose(wheeler, 600, 0, 2, 0); cara(wheeler, 'chulo'); animar(wheeler, t, {}); camara(V(600 + Math.sin(lt) * 1.5, 5.8, 12 - lt * 1.2), V(600, 5.4, 2), 40); };
P.s_plan = (t, lt) => { pose(wheeler, 900, 0, 0, 0); cara(wheeler, 'feliz'); animar(wheeler, t, { brazo: 2.6 }); limon.visible = true; limon.position.set(900 + 1.8, 7.6 + Math.sin(t * 3) * .2, .8); limon.rotation.set(0, t * 2, .3); limon.scale.setScalar(1 + eo(lt / .5) * .4); camara(V(902, 6.5, 13 - lt), V(901, 6, 0), 42); };
P.s_tinta = (t, lt) => { papel.visible = papelTx.visible = true; papel.position.set(900, 4.3, -5); papel.rotation.set(-Math.PI / 2, 0, 0); papelTx.position.set(900, 4.32, -5); papelTx.rotation.copy(papel.rotation); papelTx.material.opacity = sm(1, 2.8, lt);
  limon.visible = true; limon.position.set(903, 4.9, -4); limon.scale.setScalar(.8); camara(V(900, 12, 2), V(900, 4.3, -4.8), 46); };
P.s_piensa = (t, lt) => { pose(wheeler, 900, 0, 0, 0); const k = lt > 1.4; cara(wheeler, k ? 'chulo' : 'normal', k); animar(wheeler, t, { brazo: 1.5 }); wheeler.userData.cab.rotation.z = Math.sin(t * 2) * .12; limon.visible = true; limon.position.set(900 - 2.4, 8.5, 1); limon.scale.setScalar(.7); camara(V(901, 6.5, 11 - lt * .4), V(900, 6, 0), 42); };
P.s_echa = (t, lt) => { pose(wheeler, 900, 0, 0, 0); cara(wheeler, 'feliz', lt > .6); animar(wheeler, t, { brazo: 2.9 }); limon.visible = true; limon.position.set(900 + .2, 8.4, 1.4); limon.rotation.set(0, 0, 1.2); limon.scale.setScalar(.7 * (1 - lt * .1)); goteo(t, V(900, 8, 1.6)); camara(V(900.5, 7, 7.5), V(900, 6.8, 0), 40); };
P.s_foto = (t, lt) => { pose(wheeler, 900, 0, 0, 0); cara(wheeler, 'feliz', true); animar(wheeler, t, { brazo: 2.6 }); polaroid.visible = true; polaroid.position.set(900 + 1.6, 7.3, 1.8); polaroid.scale.setScalar(.6); polaroid.rotation.set(-.3, Math.PI + .4, 0);
  const f = Math.max(0, 1 - Math.abs(lt - 1.2) * 6); polaroid.userData.fl.visible = f > 0; flashL.position.set(900, 7, 4); flashL.intensity = f * 400;
  foto.visible = lt > 1.4; foto.position.set(900 + 1.4, 6.4 - sm(1.4, 2.6, lt) * 1.4, 2.4); foto.rotation.set(-.4, 0, 0); camara(V(905, 7, 13), V(900.5, 6.4, 1), 44); };
P.s_mal = (t, lt) => { foto.visible = true; foto.position.set(900, 6, 6); foto.rotation.set(0, 0, Math.sin(t) * .05); camara(V(900, 6.5, 12 - lt * .6), V(900, 6, 6), 40); };
P.s_funciona = (t, lt) => { pose(wheeler, 900, 0, 0, 0); cara(wheeler, 'chulo', true); animar(wheeler, t, { brazo: 2.8 }); wheeler.position.y = Math.abs(Math.sin(t * 5)) * .5; camara(V(900, 6, 12), V(900, 5.5, 0), 42); };
P.s_banco1 = (t, lt) => { E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); const d = cl(lt / 1.8); pose(wheeler, -8 + d * 8, 1, 2 - d * 6, Math.PI * .8 + .4); cara(wheeler, 'feliz', true); animar(wheeler, t, { andar: 1 }); camara(V(-14, 7, 28 - lt * 2), V(0, 8, -12), 46); };
P.s_banco2 = (t, lt) => { E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); const d = cl(lt / 1.8); pose(wheeler, 52 + d * 8, 1, 2 - d * 6, Math.PI * .8 + .4); cara(wheeler, 'feliz', true); animar(wheeler, t, { andar: 1 }); camara(V(74, 7, 28 - lt * 2), V(60, 8, -12), 46); };
P.s_noticias = (t, lt) => { camara(V(1200 + Math.sin(lt) * 1.5, 7, 9 - lt * 1.4), V(1200, 7, -3), 44); };
P.s_policia = (t, lt) => { E.cielo(0x1a2050, 0x5a4a8a, 0x2a2a50, 1); puerta.rotation.y = -eo((lt - 1) / .6) * 1.6; sirena[0].position.set(1490, 6, 14); sirena[1].position.set(1510, 6, 14); sirena[0].intensity = 400 * (Math.sin(t * 12) > 0); sirena[1].intensity = 400 * (Math.sin(t * 12) <= 0);
  pose(poli1, 1497, 0, 3, Math.PI); animar(poli1, t, { brazo: lt < 1 ? 2.2 + Math.sin(t * 20) * .4 : 1 }); pose(poli2, 1503, 0, 4, Math.PI); if (lt > 1.3) { pose(wheeler, 1500, 0, -2.4, 0); cara(wheeler, 'sorpresa', true); }
  camara(V(1504, 7, 16), V(1500, 5, -2), 44); };
P.s_video = (t, lt) => { pantalla.material.map = texNoticia; pose(wheeler, 1200, 0, 4, Math.PI); cara(wheeler, 'sorpresa'); pose(poli1, 1205, 0, 5, Math.PI * 1.2); animar(poli1, t, { brazo: 1.6 }); camara(V(1200 + 3, 7, 15 - lt), V(1200, 6, -3), 44); };
P.s_zumo = (t, lt) => { pose(wheeler, 1200, 0, 4, 0); cara(wheeler, 'sorpresa'); animar(wheeler, t, { brazo: 2.4 + Math.sin(t * 8) * .4 }); esposas.visible = true; esposas.position.set(1200, 2.6, 5.3); camara(V(1200 + Math.sin(lt) * 1, 6, 12.5 - lt), V(1200, 5.6, 4), 40); };
P.s_sigueme = (t, lt) => { pose(wheeler, 600, 0, 2, .35); cara(wheeler, 'feliz', true); camara(V(600, 6.4, 12), V(600, 5.6, 2), 46); };
P.s_loco = (t, lt) => { limon.visible = true; limon.position.set(900, 6, 2); limon.rotation.set(t * .7, t * 1.6, 0); limon.scale.setScalar(1.5); camara(V(900, 6.5, 8 - lt), V(900, 6, 2), 40); };
P.s_psico = (t, lt) => { pose(psi1, 2094, 0, -6, .4); animar(psi1, t, { brazo: 2.5 }); setCara(psi1, 'normal'); pose(psi2, 2106, 0, -6, -.4); animar(psi2, t, {}); setCara(psi2, 'sorpresa'); curva.geometry.setDrawRange(0, 0); camara(V(2100, 9, 26 - lt), V(2100, 7, -10), 48); };
P.s_curva = (t, lt) => { const k = cl(lt / 4); curva.geometry.setDrawRange(0, Math.floor(curvaGeo.index.count * k / 3) * 3); bolaYo.visible = true; const p = dkPts[Math.min(80, Math.floor(k * 80))]; bolaYo.position.set(2100 + p.x * .72, 9 + p.y * .72, -14.3 + .6);
  pose(psi1, 2088, 0, -7, .5); animar(psi1, t, { brazo: 2.6 }); camara(V(2100, 9.5, 22 - lt * .8), V(2100, 9, -14), 50); };
P.s_efecto = (t, lt) => { bolaYo.visible = true; const p = dkPts[10]; bolaYo.position.set(2100 + p.x * .72, 9 + p.y * .72, -14.3 + .6); bolaYo.scale.setScalar(1 + Math.sin(t * 6) * .2); camara(V(2100 - 4 + lt, 12, 4), V(2100 - 6, 12, -14), 44); };

window.frame = (t) => {
  ocultar(); E.cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); bolaYo.scale.setScalar(1);
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  const [nom, t0] = PL[k], t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0), final = k == PL.length - 1;
  P[nom](t, lt, u, final);
  E.enfocar(cam.position.x, 0, cam.position.z - 20);
  comp.render(); return nom;
};
window.ready = true;
