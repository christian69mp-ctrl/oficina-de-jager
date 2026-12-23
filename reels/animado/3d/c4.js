// C4 «La guerra más corta: 38 minutos» — 3D real
import { THREE, crearMotor, V, sm, cl, eo, rnd, toon, malla, contorno, tipo, animar, setCara, cartel, sistemaHumo, sistemaFuego } from './mundo.js';
const T = __TIEMPOS__;
const DUR = T.dur, PL = T.planos;
const { R, S, cam, comp, bokeh, bloom } = crearMotor(document.getElementById('c'));
const PER = (t, f) => Math.sin(2 * Math.PI * Math.max(1, Math.round(f * DUR)) / DUR * t); // periódico en DUR (bucle)

// ---------- cielo, luz, niebla ----------
const skyU = { top: { value: new THREE.Color(0x4d9cf0) }, bot: { value: new THREE.Color(0xffd9a8) } };
S.add(new THREE.Mesh(new THREE.SphereGeometry(900, 32, 16), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: skyU,
  vertexShader: 'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: 'uniform vec3 top;uniform vec3 bot;varying vec3 p;void main(){float h=normalize(p).y;gl_FragColor=vec4(mix(bot,top,smoothstep(-.02,.35,h)),1.);}' })));
S.fog = new THREE.Fog(0xcfe4ff, 220, 900);
const sol = new THREE.DirectionalLight(0xfff0d8, 3.0); sol.position.set(60, 90, 50); sol.castShadow = true; sol.shadow.mapSize.set(2048, 2048);
Object.assign(sol.shadow.camera, { left: -70, right: 70, top: 70, bottom: -70, far: 300 }); sol.shadow.bias = -.0005; S.add(sol); S.add(sol.target);
const hemi = new THREE.HemisphereLight(0xcfe8ff, 0x7a5a3a, 1.2); S.add(hemi);
function cielo(a, b, niebla) { skyU.top.value.set(a); skyU.bot.value.set(b); S.fog.color.set(niebla); }

// ---------- nubes ----------
const nubes = []; { const r = rnd(11); for (let i = 0; i < 16; i++) { const g = new THREE.Group(); for (let j = 0; j < 5; j++) { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(6 + r() * 6, 1), toon(0xffffff)); m.position.set((j - 2) * 7, r() * 4, r() * 4); g.add(m); } g.position.set(-300 + r() * 600, 70 + r() * 50, -350 + r() * 300); S.add(g); nubes.push({ g, x0: g.position.x }); } }

// ---------- mar ----------
const marG = new THREE.PlaneGeometry(1400, 1400, 200, 200); marG.rotateX(-Math.PI / 2);
const mar = new THREE.Mesh(marG, new THREE.MeshStandardMaterial({ color: 0x1b74c9, roughness: .25, metalness: .15, flatShading: true })); mar.receiveShadow = true; S.add(mar);
const mp = marG.attributes.position, m0 = mp.array.slice();
function olas(t) { for (let i = 0; i < mp.count; i++) { const x = m0[i * 3], z = m0[i * 3 + 2]; if (Math.abs(x) > 260 || Math.abs(z) > 260) continue; mp.array[i * 3 + 1] = Math.sin(x * .13 + 2 * Math.PI * 14 / DUR * t * 6) * .45 + Math.cos(z * .16 + 2 * Math.PI * 11 / DUR * t * 6) * .4; } mp.needsUpdate = true; marG.computeVertexNormals(); }

// ---------- África y la isla ----------
const africa = new THREE.Group(); { const a = malla(new THREE.CylinderGeometry(210, 230, 6, 60), 0xe8c47a, false, 0); a.position.y = 0; africa.add(a); const v = malla(new THREE.CylinderGeometry(195, 205, 4, 60), 0x4f9d4a, false, 0); v.position.y = 4; africa.add(v); africa.position.set(-330, 0, -120); S.add(africa); }
const isla = new THREE.Group(); S.add(isla);
{ const a = malla(new THREE.CylinderGeometry(36, 42, 4, 60), 0xf1d48d, false, 0); a.position.y = .3; isla.add(a); const c = malla(new THREE.CylinderGeometry(30, 34, 1.4, 60), 0x5cb85c, false, 0); c.position.y = 2.6; isla.add(c); }
function palmera(x, z, s = 1) { const g = new THREE.Group(); const tr = malla(new THREE.CylinderGeometry(.35, .55, 9, 8), 0x8a5a2b); tr.position.y = 4.5; tr.rotation.z = .08; g.add(tr);
  for (let i = 0; i < 7; i++) { const h = new THREE.Mesh(new THREE.ConeGeometry(1, 6.5, 4), toon(0x2f9e44)); h.castShadow = true; const a = i / 7 * Math.PI * 2; h.position.set(Math.cos(a) * 2.4, 9, Math.sin(a) * 2.4); h.rotation.set(Math.sin(a) * 1.25, 0, -Math.cos(a) * 1.25); g.add(h); }
  g.position.set(x, 3, z); g.scale.setScalar(s); isla.add(g); return g; }
const palmeras = [[-24, 4], [-20, -14], [24, -4], [18, -18], [-8, -24], [27, 12], [-28, 14]].map(([x, z], i) => palmera(x, z, .9 + (i % 3) * .1));
// ciudad: casitas alrededor
{ const r = rnd(5); const cols = [0xf6efe0, 0xf2dcb3, 0xe8c9a0, 0xffffff, 0xf3e3c8];
  for (let i = 0; i < 46; i++) { const a = r() * Math.PI * 2, d = 12 + r() * 16; const x = Math.cos(a) * d, z = Math.sin(a) * d - 4; if (z > -2) continue; if (Math.hypot(x, z + 4) < 11) continue;
    const h = 2 + r() * 3; const c = malla(new THREE.BoxGeometry(3 + r() * 2, h, 3 + r() * 2), cols[i % 5], true, 1.03); c.position.set(x, 3.2 + h / 2, z); c.rotation.y = r() * 3; isla.add(c); } }

// ---------- palacio (bloques que se derrumban) ----------
const pal = new THREE.Group(); pal.position.set(0, 3.2, -4); isla.add(pal);
const bloques = []; { const r = rnd(9);
  for (let y = 0; y < 4; y++) for (let x = -4; x <= 4; x++) { const b = malla(new THREE.BoxGeometry(2.6, 2.6, 7), y == 3 ? 0xece3cc : 0xf7efdc, true, 1.02); b.position.set(x * 2.6, 1.3 + y * 2.6, 0);
    if (y < 3 && (x + y) % 2 == 0) { const v = new THREE.Mesh(new THREE.BoxGeometry(1, 1.5, .1), toon(0x6b4423)); v.position.z = 3.53; b.add(v); }
    pal.add(b); bloques.push({ m: b, p0: b.position.clone(), v: V((r() - .5) * 18, 8 + r() * 10, 6 + r() * 10), w: V(r() * 7, r() * 7, r() * 7), d: r() * .8 + (3 - y) * .12 + Math.abs(x) * .03 }); }
  for (const sx of [-1, 1]) for (let y = 0; y < 6; y++) { const b = malla(new THREE.CylinderGeometry(1.8, 1.9, 2.6, 12), 0xf2e6cc, true, 1.03); b.position.set(sx * 13.2, 1.3 + y * 2.6, 0); pal.add(b); bloques.push({ m: b, p0: b.position.clone(), v: V(sx * (6 + r() * 8), 6 + r() * 8, 4 + r() * 8), w: V(r() * 5, r() * 5, r() * 5), d: .3 + r() * .8 }); }
  for (const sx of [-1, 1]) { const tj = malla(new THREE.ConeGeometry(2.3, 3.6, 12), 0xc0392b); tj.position.set(sx * 13.2, 17.4, 0); pal.add(tj); bloques.push({ m: tj, p0: tj.position.clone(), v: V(sx * 10, 12, 6), w: V(3, 2, 4), d: .2 }); }
}
const puerta = malla(new THREE.BoxGeometry(3, 4, .4), 0x6b4423); puerta.position.set(0, 2, 3.6); pal.add(puerta);
const canones = []; for (const x of [-7.8, 0, 7.8]) { const g = new THREE.Group(); const tubo = malla(new THREE.CylinderGeometry(.45, .6, 4.5, 12), 0x2b2b2b); tubo.rotation.x = Math.PI / 2; tubo.position.z = 2; g.add(tubo); for (const s of [-1, 1]) { const rd = malla(new THREE.CylinderGeometry(.9, .9, .3, 14), 0x6b4423); rd.rotation.z = Math.PI / 2; rd.position.set(s * .7, -.4, .8); g.add(rd); } g.position.set(x, 11, 3.2); pal.add(g); canones.push(g); }
const mastil = malla(new THREE.CylinderGeometry(.2, .2, 10, 8), 0x3a3a3a); mastil.geometry.translate(0, 5, 0); mastil.position.set(0, 10.4, -1); pal.add(mastil);
const bandG = new THREE.PlaneGeometry(4.6, 3, 24, 8); bandG.translate(2.3, 0, 0); const band = new THREE.Mesh(bandG, new THREE.MeshToonMaterial({ color: 0xd42a2a, side: THREE.DoubleSide })); band.castShadow = true; band.position.set(0, 8.3, 0); mastil.add(band); const b0 = bandG.attributes.position.array.slice();

// consulado alemán
const consul = new THREE.Group(); { const c = malla(new THREE.BoxGeometry(8, 7, 7), 0xf4efe6); c.position.y = 3.5; consul.add(c); const p = malla(new THREE.BoxGeometry(2, 3.4, .3), 0x5a3a1c); p.position.set(0, 1.7, 3.6); consul.add(p);
  const m = malla(new THREE.CylinderGeometry(.12, .12, 6, 6), 0x333333); m.position.set(0, 10, 0); consul.add(m);
  [0x111111, 0xffffff, 0xd42a2a].forEach((c, i) => { const f = new THREE.Mesh(new THREE.PlaneGeometry(3, .8), new THREE.MeshToonMaterial({ color: c, side: THREE.DoubleSide })); f.position.set(1.5, 12.4 - i * .8, 0); consul.add(f); });
  const cart = new THREE.Mesh(new THREE.PlaneGeometry(6, 1.4), new THREE.MeshBasicMaterial({ map: cartel('CONSULADO', { w: 1024, h: 240, size: 150 }) })); cart.position.set(0, 5.7, 3.56); consul.add(cart);
  consul.position.set(22, 3.2, 10); consul.rotation.y = -.5; isla.add(consul); }

// ---------- barcos ----------
function casco(largo, ancho, alto, color) { const s = new THREE.Shape(); s.moveTo(-largo / 2, -ancho / 2); s.lineTo(largo / 2 - ancho, -ancho / 2); s.quadraticCurveTo(largo / 2, 0, largo / 2 - ancho, ancho / 2); s.lineTo(-largo / 2, ancho / 2); s.lineTo(-largo / 2, -ancho / 2);
  const g = new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: false }); g.rotateX(-Math.PI / 2); return malla(g, color, true, 1.03); }
const britanicos = [];
function acorazado(x, z, ry) { const g = new THREE.Group(); g.add(casco(22, 5, 2.6, 0x4a4f5c)); const cub = malla(new THREE.BoxGeometry(17, .3, 4.6), 0xb58a5a); cub.position.set(-1.5, 2.7, 0); g.add(cub);
  const p = malla(new THREE.BoxGeometry(6, 3, 3.4), 0xd9d9d9); p.position.set(-2, 4.3, 0); g.add(p); for (const cx of [-3.5, -.5]) { const ch = malla(new THREE.CylinderGeometry(.75, .75, 4, 12), 0xc9a26b); ch.position.set(cx, 7.5, 0); g.add(ch); const ne = malla(new THREE.CylinderGeometry(.78, .78, .7, 12), 0x222222); ne.position.set(cx, 9.3, 0); g.add(ne); }
  const flashes = [], bocas = []; for (const cx of [-7, -3, 1, 5]) { const ca = malla(new THREE.CylinderGeometry(.28, .28, 3.4, 8), 0x2b2b2b); ca.rotation.x = Math.PI / 2; ca.position.set(cx, 3.4, 2.6); g.add(ca); const f = new THREE.PointLight(0xffb040, 0, 40); f.position.set(cx, 3.4, 4.8); g.add(f); flashes.push(f); bocas.push(V(cx, 3.4, 4.6)); }
  const ban = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 1.6), new THREE.MeshBasicMaterial({ map: union(), side: THREE.DoubleSide })); ban.position.set(-10.5, 6, 0); g.add(ban); const mm = malla(new THREE.CylinderGeometry(.1, .1, 5, 6), 0x333333); mm.position.set(-11.8, 4.8, 0); g.add(mm);
  g.position.set(x, .2, z); g.rotation.y = ry; S.add(g); britanicos.push({ g, flashes, bocas, ph: britanicos.length * 1.7 }); return g; }
function union() { const c = document.createElement('canvas'); c.width = 260; c.height = 160; const g = c.getContext('2d'); g.fillStyle = '#1f3a93'; g.fillRect(0, 0, 260, 160); g.strokeStyle = '#fff'; g.lineWidth = 34; g.beginPath(); g.moveTo(0, 0); g.lineTo(260, 160); g.moveTo(260, 0); g.lineTo(0, 160); g.stroke(); g.strokeStyle = '#c8102e'; g.lineWidth = 12; g.stroke(); g.fillStyle = '#fff'; g.fillRect(105, 0, 50, 160); g.fillRect(0, 55, 260, 50); g.fillStyle = '#c8102e'; g.fillRect(115, 0, 30, 160); g.fillRect(0, 65, 260, 30); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
acorazado(-32, 62, Math.PI); acorazado(0, 72, Math.PI); acorazado(32, 64, Math.PI);
const glasgow = new THREE.Group(); { glasgow.add(casco(16, 4, 2.2, 0xffffff)); const fr = malla(new THREE.BoxGeometry(14, .3, 3.6), 0xc49a6c); fr.position.set(-1, 2.3, 0); glasgow.add(fr); for (const mx of [-4, 2]) { const m = malla(new THREE.CylinderGeometry(.18, .22, 12, 8), 0x8a5a2b); m.position.set(mx, 8, 0); glasgow.add(m); const v = new THREE.Mesh(new THREE.PlaneGeometry(4, 6), new THREE.MeshToonMaterial({ color: 0xfaf3e3, side: THREE.DoubleSide })); v.position.set(mx + .3, 8.5, 0); v.rotation.y = Math.PI / 2; glasgow.add(v); }
  const f = new THREE.Mesh(new THREE.PlaneGeometry(2, 1.3), new THREE.MeshToonMaterial({ color: 0xd42a2a, side: THREE.DoubleSide })); f.position.set(-7, 5, 0); glasgow.add(f);
  glasgow.position.set(16, .3, 34); glasgow.rotation.y = .4; S.add(glasgow); }

// ---------- reloj gigante ----------
const reloj = new THREE.Group(); { const esf = malla(new THREE.CylinderGeometry(9, 9, 1.4, 64), 0xf3e6c8, false, 1.04); esf.rotation.x = Math.PI / 2; reloj.add(esf); const aro = new THREE.Mesh(new THREE.TorusGeometry(9.2, .55, 12, 64), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .2 })); reloj.add(aro);
  for (let i = 0; i < 12; i++) { const k = new THREE.Mesh(new THREE.BoxGeometry(i % 3 ? .35 : .6, i % 3 ? 1.3 : 2, .3), new THREE.MeshBasicMaterial({ color: 0x221e34 })); const a = i / 12 * Math.PI * 2; k.position.set(Math.sin(a) * 7.5, Math.cos(a) * 7.5, .8); k.rotation.z = -a; reloj.add(k); } }
const hor = new THREE.Mesh(new THREE.BoxGeometry(.7, 4.6, .3), new THREE.MeshBasicMaterial({ color: 0x221e34 })); hor.geometry.translate(0, 2, 0); hor.position.z = .9; reloj.add(hor);
const min = new THREE.Mesh(new THREE.BoxGeometry(.4, 7, .3), new THREE.MeshBasicMaterial({ color: 0xe02a2a })); min.geometry.translate(0, 3.1, 0); min.position.z = 1.05; reloj.add(min);
const eje = new THREE.Mesh(new THREE.CylinderGeometry(.6, .6, .6, 16), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .2 })); eje.rotation.x = Math.PI / 2; eje.position.z = 1.2; reloj.add(eje);
reloj.position.set(0, 44, -40); S.add(reloj);

// ---------- salón interior (lejos, en x=600) ----------
const salon = new THREE.Group(); salon.position.set(600, 0, 0); S.add(salon);
{ const caja = new THREE.Mesh(new THREE.BoxGeometry(64, 40, 70), new THREE.MeshToonMaterial({ color: 0x6a2433, side: THREE.BackSide })); caja.position.set(0, 19.9, 6); caja.receiveShadow = true; salon.add(caja); const lz = new THREE.PointLight(0xffd59a, 350, 80); lz.position.set(0, 24, 10); salon.add(lz); }
{ const c = document.createElement('canvas'); c.width = c.height = 512; const g = c.getContext('2d'); for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { g.fillStyle = (i + j) % 2 ? '#e9dcc0' : '#b98b5a'; g.fillRect(i * 64, j * 64, 64, 64); } const tx = new THREE.CanvasTexture(c); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.repeat.set(4, 4); tx.colorSpace = THREE.SRGBColorSpace;
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshToonMaterial({ map: tx })); suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; salon.add(suelo);
  const pared = malla(new THREE.BoxGeometry(60, 30, 1), 0x7a2b3a, false, 0); pared.position.set(0, 15, -14); salon.add(pared);
  for (const x of [-16, -6, 6, 16]) { const col = malla(new THREE.CylinderGeometry(1.2, 1.4, 22, 16), 0xf1d28a); col.position.set(x, 11, -11); salon.add(col); }
  for (const x of [-11, 0, 11]) { const v = new THREE.Mesh(new THREE.PlaneGeometry(5, 9), new THREE.MeshBasicMaterial({ color: 0xffe2a8 })); v.position.set(x, 14, -13.4); salon.add(v); } }
const trono = new THREE.Group(); { const a = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .85, roughness: .3 }); const r1 = new THREE.Mesh(new THREE.BoxGeometry(5, 9, 1.2), a); r1.position.set(0, 4.5, -1.6); trono.add(r1); const r2 = new THREE.Mesh(new THREE.BoxGeometry(5, 1, 4), a); r2.position.y = 2.2; trono.add(r2); const c = malla(new THREE.BoxGeometry(4.4, .8, 3.6), 0xc0262d); c.position.y = 3.1; trono.add(c); trono.traverse(o => { if (o.isMesh) o.castShadow = true; }); trono.position.set(0, 0, -7); salon.add(trono); }
const cama = new THREE.Group(); { const b = malla(new THREE.BoxGeometry(10, 2, 6), 0x6b4423); b.position.y = 1; cama.add(b); const s = malla(new THREE.BoxGeometry(9.6, .8, 5.6), 0xffffff); s.position.y = 2.4; cama.add(s); const m = malla(new THREE.BoxGeometry(6, .7, 5.8), 0x7b3fa0); m.position.set(1.6, 2.9, 0); cama.add(m); cama.position.set(-14, 0, 4); salon.add(cama); }
const mesa = new THREE.Group(); { const t = malla(new THREE.BoxGeometry(14, .8, 8), 0x7a4a24); t.position.y = 5; mesa.add(t); for (const [x, z] of [[-6, -3], [6, -3], [-6, 3], [6, 3]]) { const p = malla(new THREE.BoxGeometry(.7, 5, .7), 0x5a3418); p.position.set(x, 2.5, z); mesa.add(p); } mesa.position.set(14, 0, 4); salon.add(mesa); }
const carta = new THREE.Mesh(new THREE.PlaneGeometry(7, 9.5), new THREE.MeshToonMaterial({ map: cartel('', { w: 700, h: 950, lineas: [['ULTIMÁTUM', 96, '#c0262d'], ['', 40, '#000'], ['Sal del palacio', 62, '#221e34'], ['antes de las', 62, '#221e34'], ['9:00', 150, '#221e34']] }), side: THREE.DoubleSide })); carta.castShadow = true; S.add(carta);
const sello = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .3, 24), new THREE.MeshStandardMaterial({ color: 0xb01020, roughness: .4 })); S.add(sello);
const factura = new THREE.Mesh(new THREE.PlaneGeometry(9, 12.5), new THREE.MeshToonMaterial({ map: cartel('', { w: 720, h: 1000, lineas: [['FACTURA', 110, '#221e34'], ['', 30, '#000'], ['Para: ZANZÍBAR', 52, '#221e34'], ['Proyectiles', 58, '#221e34'], ['disparados', 58, '#221e34'], ['contra ti', 58, '#221e34'], ['', 30, '#000'], ['TOTAL: £££', 70, '#c0262d']], rojo: 'PAGAR' }), side: THREE.DoubleSide })); factura.castShadow = true; S.add(factura);
const monedas = []; { const r = rnd(21); const mat = new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .25 }); for (let i = 0; i < 60; i++) { const m = new THREE.Mesh(new THREE.CylinderGeometry(.9, .9, .22, 18), mat); m.castShadow = true; S.add(m); monedas.push({ m, x: (r() - .5) * 30, z: (r() - .5) * 20, d: r() * 2, w: r() * 8 }); } }

// ---------- personajes ----------
const khalid = tipo({ ropa: 0x2f9e44, sombrero: 'turbante', bigote: true, expr: 'chulo' }); S.add(khalid);
const viejo = tipo({ ropa: 0x7b3fa0, sombrero: 'turbante', bigote: true, expr: 'triste' }); S.add(viejo);
const oficial = tipo({ ropa: 0xc0262d, sombrero: 'gorra', bigote: true, expr: 'enfadado' }); S.add(oficial);
const otro = tipo({ ropa: 0x3d6fd8, sombrero: 'fez', expr: 'feliz' }); S.add(otro);
const marinero = tipo({ ropa: 0xf4f4f4, sombrero: 'gorra', expr: 'triste' }); S.add(marinero);
const venda = malla(new THREE.CylinderGeometry(.3, .3, .7, 10), 0xffffff); marinero.userData.brazos[1].add(venda); venda.position.y = -1.4;
const corona = new THREE.Mesh(new THREE.CylinderGeometry(.85, .75, .7, 8, 1, true), new THREE.MeshStandardMaterial({ color: 0xffc83a, metalness: .9, roughness: .25, side: THREE.DoubleSide, emissive: 0x553300 })); corona.castShadow = true; S.add(corona);
// ejército: 3.000 hombres → 240 instancias
const NS = 240; const solG = new THREE.CapsuleGeometry(.9, 1.6, 4, 10); const cabG = new THREE.SphereGeometry(1.15, 16, 10);
const soldados = new THREE.InstancedMesh(solG, toon(0xd9d2c0), NS), cabezas = new THREE.InstancedMesh(cabG, toon(0xffffff), NS), gorros = new THREE.InstancedMesh(new THREE.CylinderGeometry(.6, .8, .9, 10), toon(0xc0262d), NS);
[soldados, cabezas, gorros].forEach(m => { m.castShadow = true; S.add(m); });
const solPos = []; { const r = rnd(33); for (let i = 0; i < NS; i++) solPos.push(V((i % 20 - 9.5) * 2.4 + (r() - .5), 0, Math.floor(i / 20) * 2.6 + (r() - .5))); }
const dm = new THREE.Object3D();
function ejercito(on, t, base, apar) { [soldados, cabezas, gorros].forEach(m => m.visible = on); if (!on) return;
  solPos.forEach((p, i) => { const k = cl((apar - i / NS * .8) / .2); const y = base.y + (1 - eo(k)) * -8 + Math.abs(Math.sin(t * 6 + i)) * .2;
    dm.position.set(base.x + p.x, y + 2.2, base.z + p.z); dm.scale.setScalar(.8 * (k > 0 ? 1 : 0.001)); dm.rotation.set(0, 0, 0); dm.updateMatrix(); soldados.setMatrixAt(i, dm.matrix);
    dm.position.y = y + 4.6 * .8 + .4; dm.updateMatrix(); cabezas.setMatrixAt(i, dm.matrix); dm.position.y = y + 5.8 * .8 + .5; dm.updateMatrix(); gorros.setMatrixAt(i, dm.matrix); });
  [soldados, cabezas, gorros].forEach(m => m.instanceMatrix.needsUpdate = true); }

// ---------- proyectiles y agua ----------
const balas = []; for (let i = 0; i < 24; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(.5, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd27a })); S.add(b); const tr = new THREE.Mesh(new THREE.CylinderGeometry(.05, .35, 6, 8), new THREE.MeshBasicMaterial({ color: 0xffc070, transparent: true, opacity: .7, blending: THREE.AdditiveBlending })); S.add(tr); balas.push({ b, tr }); }
const chorros = []; for (let i = 0; i < 10; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(1.6, 10, 12, 1, true), new THREE.MeshToonMaterial({ color: 0xffffff, transparent: true, opacity: .9 })); S.add(c); chorros.push(c); }
const humo = sistemaHumo(S, 140), fuego = sistemaFuego(S, 160);

// ---------- utilidades de plano ----------
function camara(p, l, fov = 40, foco = null) { cam.position.copy(p); cam.lookAt(l); cam.fov = fov; cam.updateProjectionMatrix(); bokeh.uniforms.focus.value = foco || p.distanceTo(l); }
function temblor(a, t) { cam.position.x += Math.sin(t * 61) * a; cam.position.y += Math.cos(t * 53) * a; }
function lerpV(a, b, u) { return a.clone().lerp(b, u); }
const IS = isla.position; const PAL = V(0, 3.2, -4);
function ocultarTodo() { [khalid, viejo, oficial, otro, marinero, corona, carta, sello, factura].forEach(o => o.visible = false); monedas.forEach(m => m.m.visible = false); ejercito(false); balas.forEach(b => { b.b.visible = b.tr.visible = false; }); chorros.forEach(c => c.visible = false); britanicos.forEach(b => b.flashes.forEach(f => f.intensity = 0)); }

// estado del palacio según el tiempo global (derrumbe en «destroza»)
const T_DESTR = PL.find(p => p[0] == 's_destroza')[1], T_BAND = PL.find(p => p[0] == 's_bandera')[1], T_HUNDE = PL.find(p => p[0] == 's_hunde')[1], T_FUEGO = PL.find(p => p[0] == 's_fuego')[1];
function palacio(t, intacto) {
  bloques.forEach(b => { const d = intacto ? -1 : t - (T_DESTR + .4 + b.d); if (d > 0) { const y = b.p0.y + b.v.y * d - 14 * d * d; b.m.position.set(b.p0.x + b.v.x * d * .6, Math.max(-.2, y), b.p0.z + b.v.z * d * .6); if (y > -.2) b.m.rotation.set(b.w.x * d, b.w.y * d, b.w.z * d); } else { b.m.position.copy(b.p0); b.m.rotation.set(0, 0, 0); } });
  canones.forEach((c, i) => { const d = intacto ? -1 : t - (T_DESTR + .2 + i * .25); if (d > 0) { c.position.y = 11 + 6 * d - 14 * d * d; c.rotation.x = d * 4; c.position.z = 3.2 + d * 5; } else { c.position.set(c.position.x, 11, 3.2); c.rotation.set(0, 0, 0); } c.visible = intacto || t < T_DESTR + 3; });
  puerta.visible = intacto || t < T_DESTR + .5;
  const caida = intacto ? 0 : sm(T_BAND + 1.2, T_BAND + 3.6, t); mastil.rotation.z = -caida * 1.5; mastil.position.y = 10.4 - (intacto ? 0 : sm(T_DESTR, T_DESTR + 2, t) * 4);
  const ba = bandG.attributes.position; for (let i = 0; i < ba.count; i++) { const x = b0[i * 3]; ba.array[i * 3 + 2] = Math.sin(x * 1.4 - t * 8) * .4 * x / 4.6; } ba.needsUpdate = true;
}
function barcoHunde(t, intacto) { const d = intacto ? -1 : t - (T_HUNDE + 1.2); if (d > 0) { glasgow.rotation.z = Math.min(.9, d * .35); glasgow.position.y = .3 - d * d * .9; glasgow.rotation.x = d * .08; } else { glasgow.rotation.set(0, .4, 0); glasgow.position.y = .3 + PER(t, .4) * .2; } glasgow.visible = glasgow.position.y > -14; }
function disparos(t, desde, hasta, objetivo, seed = 1) { const r = rnd(seed); let k = 0;
  for (let n = 0; n < 24; n++) { const s = britanicos[n % 3], bi = n % 4; const t0 = desde + r() * (hasta - desde), d = t - t0; const boca = s.g.localToWorld(s.bocas[bi].clone());
    if (d > 0 && d < .12) s.flashes[bi].intensity = 900 * (1 - d / .12);
    const vuelo = 1.1; if (d > 0 && d < vuelo && k < balas.length) { const u = d / vuelo; const obj = objetivo.clone().add(V((r() - .5) * 16, r() * 10, (r() - .5) * 6)); const p = lerpV(boca, obj, u); p.y += Math.sin(u * Math.PI) * 14; const B = balas[k++]; B.b.visible = B.tr.visible = true; B.b.position.copy(p); const p2 = lerpV(boca, obj, Math.max(0, u - .05)); p2.y += Math.sin(Math.max(0, u - .05) * Math.PI) * 14; B.tr.position.copy(p).add(p2).multiplyScalar(.5); B.tr.lookAt(p); B.tr.rotateX(Math.PI / 2); } else r(); r(); r(); }
}

// ---------- PLANOS ----------
const P = {};
// gancho: reloj gigante sobre el mar al amanecer (pose continua para el bucle)
function poseGancho(t) { return { p: V(Math.sin(t * .35) * 6, 40 + t * .6, 34 - t * 2.2), l: V(0, 43, -40) }; }
P.s_hook = (t, lt, u, final) => { cielo(0x3f8fe8, 0xffc98a, 0xf2dcc0); reloj.visible = true; const tt = final ? t - DUR : t; const q = poseGancho(tt); camara(q.p, q.l, 42); min.rotation.z = -((tt + 60) * .05) % (Math.PI * 2); hor.rotation.z = -Math.PI * .5; palacio(t, true); barcoHunde(t, true); };
P.s_38 = (t, lt) => { cielo(0x3f8fe8, 0xffc98a, 0xf2dcc0); reloj.visible = true; const a = eo(lt / 1.2); min.rotation.z = -a * Math.PI * 2 * 38 / 60 - (lt > 1.2 ? (lt - 1.2) * .02 : 0); hor.rotation.z = -Math.PI * .5 - a * .33;
  camara(V(-14 + lt * 3, 46, -6 - lt * 2), V(0, 44, -40), 38); palacio(t, true); };
P.s_isla = (t, lt, u) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); const e = eo(u); camara(lerpV(V(-150, 120, 170), V(-40, 38, 90), e), lerpV(V(-120, 0, -60), V(0, 6, -4), e), 42); palacio(t, true); };
P.s_muere = (t, lt, u) => { cielo(0x2b3a6a, 0x8a6a8a, 0x2b2b3a); viejo.visible = true; viejo.position.set(600 - 14, 3.3, 4); viejo.rotation.set(-Math.PI / 2 * eo(lt / .8), 0, 0); viejo.position.y = 3.3 + 1.2 * eo(lt / .8); setCara(viejo, 'triste');
  corona.visible = true; const d = cl((lt - .3) / 1.4); corona.position.set(600 - 9 + d * 8, Math.max(.45, 6.8 - d * d * 7), 4 + d * 4); corona.rotation.set(d * 6, 0, d * 3);
  camara(V(600 - 2 - lt * 1.2, 12, 26), V(600 - 12, 3, 4), 46); };
P.s_khalid = (t, lt, u) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); khalid.visible = true; const x = 6 - 6 * eo(lt / 2.2); khalid.position.set(x, 3.2, 11 - eo(lt / 2.2) * 3); khalid.rotation.y = lt < 2.2 ? -Math.PI / 2 * .6 : 0; animar(khalid, t, { andar: lt < 2.2 ? 1 : 0 }); setCara(khalid, 'chulo');
  puerta.rotation.y = lt > 2.6 ? -Math.PI / 2 * (1 - eo((lt - 2.6) / .3)) : -Math.PI / 2; puerta.position.x = 0;
  camara(V(10 - lt, 7 + lt * .4, 30 - lt * 1.5), V(2, 6, 6), 48); palacio(t, true); };
P.s_sultan = (t, lt) => { cielo(0x2b3a6a, 0x8a6a8a, 0x2b2b3a); khalid.visible = true; khalid.position.set(600, 3.6, -6); khalid.rotation.set(0, 0, 0); setCara(khalid, 'feliz'); animar(khalid, t, { saludo: 1 }); corona.visible = true; corona.position.set(600, 3.6 + 5.85 + (1 - eo(lt / .4)) * 5, -6); corona.rotation.set(0, lt * 2, 0);
  fuego.dibujar(lt, [{ pos: V(600, 12, -5), t0: 0, dur: .6, n: 60, abre: 14, sube: -2, vida: 1.4, size: .9, seed: 4 }]); camara(V(600, 9 - lt, 20 - lt * 3), V(600, 6.5, -6), 44); };
P.s_problema = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); camara(V(-2 + lt, 24 + lt, -14), V(0, 4, 66), 24, 75); };
P.s_otro = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); oficial.visible = otro.visible = true; oficial.position.set(-3, 3.2, 16); oficial.rotation.y = .5; animar(oficial, t, { brazo: 1.6 }); setCara(oficial, 'enfadado');
  otro.position.set(3.5, 3.2, 16); otro.rotation.y = -.4; animar(otro, t, { saludo: lt > .4 ? 1 : 0 }); camara(V(1 + lt, 7, 36 - lt * 2), V(0, 5, 16), 46); };
P.s_ultimatum = (t, lt) => { cielo(0x2b3a6a, 0x8a6a8a, 0x2b2b3a); carta.visible = sello.visible = true; const d = cl(lt / .7); carta.position.set(614, 5.45 + (1 - eo(d)) * 8, 4); carta.rotation.set(-Math.PI / 2 + (1 - eo(d)) * 1.2, 0, (1 - eo(d)) * .8);
  sello.position.set(614 + 2.4, 5.6 + (lt < 1.4 ? (1.4 - lt) * 9 : 0), 4 + 3.2); sello.visible = lt > .6;
  oficial.visible = true; oficial.position.set(614 - 9, 0, 2); oficial.rotation.y = .9; animar(oficial, t, { brazo: 1.3 });
  const z = eo(lt / 4); camara(V(614 + Math.sin(lt * .3) * 2, 26 - z * 6, 13 - z * 3), V(613, 5.5, 3), 46); };
P.s_nosale = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); puerta.rotation.y = 0; khalid.visible = true; khalid.position.set(-3.9, 13.7, 2); khalid.rotation.y = 0; setCara(khalid, 'chulo'); animar(khalid, t, {}); khalid.userData.brazos[0].rotation.z = -1.2; khalid.userData.brazos[1].rotation.z = 1.2;
  camara(V(-3, 7 + lt, 34 - lt * 3), V(-3.9, 15, 2), 40); };
P.s_hombres = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); ejercito(true, t, V(0, 3.2, 8), lt / 1.1); camara(V(-30 + lt * 6, 22, 52), V(0, 5, 14), 36); };
P.s_canones = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); canones.forEach((c, i) => { c.position.z = 3.2 + 1.5 * eo((lt - i * .3) / .5); }); camara(V(-14 + lt * 2, 18, 34), V(0, 12, 3), 44); };
P.s_nueve = (t, lt) => { cielo(0x4d9cf0, 0xffd9a8, 0xcfe4ff); palacio(t, true); reloj.visible = true; min.rotation.z = lt < .5 ? .4 * (1 - lt / .5) : 0; hor.rotation.z = -Math.PI * 1.5; if (lt > .5 && lt < .6) temblor(.6, t);
  camara(V(0, 44, 2 - lt * 3), V(0, 44, -40), 40); };
P.s_fuego = (t, lt) => { cielo(0x6a8fc0, 0xffb070, 0xd9b48c); palacio(t, true); disparos(t, T_FUEGO + .15, T_FUEGO + 1.5, V(0, 8, -2), 3);
  humo.dibujar(t, britanicos.map((b, i) => ({ pos: b.g.position.clone().add(V(0, 4, -4)), t0: T_FUEGO + .2, dur: 1.2, n: 10, abre: 6, sube: 2, vida: 3, size: 1.6, seed: 10 + i })));
  camara(V(-20 + lt * 4, 9, 96), V(0, 6, 40), 40); temblor(.12, t); };
P.s_destroza = (t, lt) => { cielo(0x6a7fa0, 0xff9a5a, 0xc99a70); palacio(t, false); disparos(t, T_DESTR - .8, T_DESTR + 1.5, V(0, 10, -2), 5);
  humo.dibujar(t, [{ pos: V(0, 10, -2), t0: T_DESTR + .3, dur: 2, n: 45, abre: 14, sube: 3.5, vida: 3.5, size: 1.4, seed: 2 }]);
  fuego.dibujar(t, [{ pos: V(0, 9, 0), t0: T_DESTR + .3, dur: 1.6, n: 90, abre: 16, sube: 5, vida: 1.1, size: 4, seed: 6 }]);
  camara(V(-16 + lt * 3, 12, 40 - lt * 2), V(0, 8, -2), 38); if (lt > .3 && lt < 1.2) temblor(.5, t); };
P.s_hunde = (t, lt) => { cielo(0x6a7fa0, 0xff9a5a, 0xc99a70); palacio(t, false); barcoHunde(t, false); disparos(t, T_HUNDE + .1, T_HUNDE + 1.1, glasgow.position.clone(), 8);
  fuego.dibujar(t, [{ pos: glasgow.position.clone().add(V(0, 3, 0)), t0: T_HUNDE + 1.2, dur: 2.5, n: 70, abre: 6, sube: 4, vida: 1, size: 3, seed: 9 }]);
  humo.dibujar(t, [{ pos: glasgow.position.clone().add(V(0, 4, 0)), t0: T_HUNDE + 1.3, dur: 3, n: 40, abre: 4, sube: 4, vida: 3.5, size: 1.6, seed: 12 }]);
  chorros.forEach((c, i) => { const d = lt - 1.0 - i * .18; c.visible = d > 0 && d < .9; c.position.copy(glasgow.position).add(V(Math.cos(i * 2.1) * 8, 5 * Math.sin(Math.min(1, d) * Math.PI), Math.sin(i * 2.1) * 5)); c.scale.set(1, Math.max(.01, Math.sin(cl(d / .9) * Math.PI)), 1); });
  camara(V(62 - lt * 2, 10 + lt * .5, 46), glasgow.position.clone().add(V(0, 2, 0)), 38); };
P.s_bandera = (t, lt) => { cielo(0x6a7fa0, 0xff9a5a, 0xc99a70); palacio(t, false); humo.dibujar(t, [{ pos: V(0, 6, -6), t0: T_BAND - 2, dur: 5, n: 24, abre: 10, sube: 3, vida: 3.5, size: 1.1, seed: 4 }]);
  const m = pal.localToWorld(V(0, 12, -1)); camara(V(-8 + lt * .6, 7, 26 - lt), m, 44); };
P.s_fin = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); humo.dibujar(t, [{ pos: V(0, 5, -6), t0: T_BAND, dur: 8, n: 26, abre: 10, sube: 2.5, vida: 4, size: 1.1, seed: 7 }]); camara(V(0, 60 - lt * 4, 80), V(0, 3, 0), 34); };
P.s_huye = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); khalid.visible = true; setCara(khalid, 'sorpresa'); const c = consul.position.clone(); const a = V(-6, 3.2, 6), e = cl(lt / 3); khalid.position.copy(lerpV(a, V(c.x - 1, 3.2, c.z + 4), e)); khalid.rotation.y = Math.atan2(c.x - a.x, c.z + 4 - a.z); animar(khalid, t, { andar: e < 1 ? 1.4 : 0 });
  camara(lerpV(V(-14, 9, 26), V(8, 8, 30), eo(lt / 3.5)), khalid.position.clone().add(V(0, 3, 0)), 36); };
P.s_herido = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); const b = britanicos[1].g; marinero.visible = true; marinero.position.copy(b.localToWorld(V(4, 2.85, 0))); marinero.rotation.y = 0; animar(marinero, t, { brazo: 1.9 }); setCara(marinero, 'triste');
  camara(marinero.position.clone().add(V(5 - lt * .5, 5, 13 - lt)), marinero.position.clone().add(V(0, 3.5, 0)), 44); };
P.s_sigueme = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); camara(V(30, 34, 80), V(0, 6, 0), 40); };
P.s_loco = (t, lt) => { cielo(0x2b3a6a, 0x8a6a8a, 0x2b2b3a); oficial.visible = true; oficial.position.set(600, 0, 0); oficial.rotation.y = 0; setCara(oficial, 'chulo'); animar(oficial, t, {}); camara(V(600, 4.8, 20 - eo(lt / 1.4) * 11), V(600, 4.6, 0), 40); };
P.s_factura = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); factura.visible = true; const d = eo(lt / 1.3); factura.position.set(0, 4 + (1 - d) * 12, 6); factura.rotation.set(-Math.PI / 2 + (1 - d) * 1.4, 0, (1 - d) * 2.5);
  camara(V(0, 28 - lt * 2, 20), V(0, 6, 5), 44); };
P.s_paga = (t, lt) => { cielo(0x7fb0e8, 0xffd9a8, 0xd8e4f0); palacio(t, false); factura.visible = true; factura.position.set(0, 4, 6); factura.rotation.set(-Math.PI / 2, 0, 0);
  monedas.forEach(o => { const d = lt - o.d * .6; o.m.visible = d > 0; o.m.position.set(o.x, Math.max(4.2, 30 - 20 * d * d), 6 + o.z); o.m.rotation.set(d * o.w, d, 0); });
  khalid.visible = true; khalid.position.set(-9, 3.2, 14); khalid.rotation.y = .4; setCara(khalid, 'sorpresa'); animar(khalid, t, {});
  camara(V(-4 + lt, 20 - lt * 2, 34), V(0, 4, 8), 40); };

// ---------- bucle de render ----------
window.frame = (t) => {
  ocultarTodo(); reloj.visible = false; puerta.rotation.y = 0; humo.dibujar(t, []); fuego.dibujar(t, []);
  olas(t); nubes.forEach((n, i) => n.g.position.x = n.x0 + PER(t, .02 + i * .001) * 20);
  britanicos.forEach(b => { b.g.position.y = .2 + PER(t + b.ph, .35) * .3; b.g.rotation.z = PER(t + b.ph, .25) * .03; });
  let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++;
  const [nom, t0] = PL[k], t1 = k + 1 < PL.length ? PL[k + 1][1] : DUR; const lt = t - t0, u = lt / (t1 - t0);
  const final = k == PL.length - 1;
  if (nom == 's_hook') P.s_hook(t, lt, u, final); else { P[nom](t, lt, u); }
  if (!['s_hunde'].includes(nom)) { barcoHunde(t, !(t > T_HUNDE && !final)); }
  comp.render(); return nom;
};
window.ready = true;
