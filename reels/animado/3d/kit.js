// Kit estilo PELÍCULA (D-ESTUDIO-049, sin logo): personajes sin cara, cámara de cine en franja 16:9, luz de noche cálida
import { THREE, crearMotor, V, toon, malla, tipo, cartel, entorno, plano, textura, sala } from './mundo.js';
export function cine(fondo = [0x141826, 0x4a3420, 0x2a2018, 1.1]) {
  const { R, S, cam, comp } = crearMotor(document.getElementById('c')); const E = entorno(S, { sombra: 40 }); E.cielo(...fondo);
  const camara = (p, l, fov = 44) => { const b = fov * .8 * Math.PI / 180; cam.position.copy(p); cam.lookAt(l); cam.fov = 2 * Math.atan(Math.tan(b / 2) / .3167) * 180 / Math.PI; cam.updateProjectionMatrix(); };
  const cart = (w, h, t) => { const m = plano(w, h, t); S.add(m); return m; };
  const persona = (o = {}) => { const p = tipo(o); p.userData.cab.material = toon(0xcdb59a); p.traverse(q => { if (q.isMesh && q.geometry.type === 'TorusGeometry' && q.parent === p) q.visible = false; }); S.add(p); return p; };
  const set = (x, z, o) => sala(S, x, z, Object.assign({ ancho: 40, fondo: 30, alto: 14, intens: 130 }, o));
  return { R, S, cam, comp, E, camara, cart, persona, set };
}
export const tx = (lineas, w = 1024, h = 512, fondo = '#fff7e0', rojo = null) => cartel('', { w, h, fondo, lineas, rojo });
export function caja(w, h, d, c, x, y, z, S) { const m = malla(new THREE.BoxGeometry(w, h, d), c); m.position.set(x, y, z); if (S) S.add(m); return m; }
export function movilG(pantalla = 0x8ad0ff) { const g = new THREE.Group(); g.add(malla(new THREE.BoxGeometry(1.1, 2, .15), 0x111111)); const p = new THREE.Mesh(new THREE.PlaneGeometry(.95, 1.8), new THREE.MeshBasicMaterial({ color: pantalla })); p.position.z = .09; g.add(p); g.userData.pant = p; return g; }
export function cocheG(c = 0xd4202a) { const g = new THREE.Group(); const b = malla(new THREE.BoxGeometry(8, 1.4, 3.6), c); b.position.y = 1.3; g.add(b); const t = malla(new THREE.BoxGeometry(4, 1.2, 3.2), c); t.position.set(-.6, 2.5, 0); g.add(t);
  const vid = new THREE.Mesh(new THREE.BoxGeometry(3.6, .9, 3.3), new THREE.MeshBasicMaterial({ color: 0x223044 })); vid.position.set(-.6, 2.55, 0); g.add(vid); g.userData.ruedas = [];
  for (const x of [-2.6, 2.6]) for (const z of [-1.8, 1.8]) { const r = malla(new THREE.CylinderGeometry(.85, .85, .6, 16), 0x161616); r.rotation.x = Math.PI / 2; r.position.set(x, .85, z); g.add(r); g.userData.ruedas.push(r); }
  for (const z of [-1.2, 1.2]) { const f = new THREE.Mesh(new THREE.SphereGeometry(.25, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff2c0 })); f.position.set(4, 1.4, z); g.add(f); } return g; }
export function sofaG(c = 0x3a5a8a) { const g = new THREE.Group(); const b = malla(new THREE.BoxGeometry(9, 1.8, 3.2), c); b.position.y = .9; g.add(b); const r = malla(new THREE.BoxGeometry(9, 2.6, .9), c); r.position.set(0, 2.2, -1.3); g.add(r);
  for (const s of [-1, 1]) { const a = malla(new THREE.BoxGeometry(.9, 2.4, 3.2), c); a.position.set(s * 4.5, 1.2, 0); g.add(a); } return g; }
export function lampara(S, x, y, z, c = 0xffc070, i = 60) { const l = new THREE.PointLight(c, i, 30); l.position.set(x, y, z); S.add(l); const b = new THREE.Mesh(new THREE.SphereGeometry(.35, 10, 8), new THREE.MeshBasicMaterial({ color: c })); b.position.set(x, y, z); S.add(b); return l; }
export function bucle(PL, P, DUR, cam, E, comp) {
  window.frame = (t) => { let k = 0; while (k < PL.length - 1 && t >= PL[k + 1][1]) k++; const [nom, t0] = PL[k];
    if (k == PL.length - 1) P[PL[0][0]](t, t - DUR); else P[nom](t, t - t0); E.enfocar(cam.position.x, 0, cam.position.z - 20); comp.render(); return nom; };
  window.ready = true;
}
