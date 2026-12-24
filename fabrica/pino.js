// Árbol de Navidad ligero (abeto con bolas y estrella). Geometrías y materiales compartidos: cientos de árboles cuestan poco
// y las piezas fijas se funden luego en pocas mallas (rendimiento.js).
import * as THREE from 'three';
let K = null;
function kit() {
  if (K) return K;
  const tronco = new THREE.CylinderGeometry(0.12, 0.2, 1.2, 7); tronco.translate(0, 0.6, 0);
  const capas = [[1.35, 1.7, 1.55], [1.05, 1.45, 2.45], [0.72, 1.2, 3.25]].map(([r, h, y]) => { const g = new THREE.ConeGeometry(r, h, 9); g.translate(0, y, 0); return g; });
  const bola = new THREE.SphereGeometry(0.1, 8, 6), bolaLejos = new THREE.OctahedronGeometry(0.11, 0), estrella = new THREE.OctahedronGeometry(0.2, 0);
  const verde = new THREE.MeshStandardMaterial({ color: 0x245c34, roughness: 0.85, flatShading: true }), madera = new THREE.MeshStandardMaterial({ color: 0x5a4030, roughness: 0.9 });
  const bolas = [0xff2a3a, 0xffc94a, 0x3aa8ff, 0xffffff, 0xff5ad1].map(c => new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.9, roughness: 0.3, metalness: 0.4 }));
  const oro = new THREE.MeshStandardMaterial({ color: 0xffd76a, emissive: 0xffc23a, emissiveIntensity: 1.6, metalness: 0.6, roughness: 0.3 });
  // posiciones de las bolas sobre las tres capas del abeto
  const sitios = []; let s = 7; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
  for (const [rad, y0, n] of [[1.25, 1.0, 7], [0.95, 1.95, 5], [0.62, 2.85, 4]]) for (let i = 0; i < n; i++) { const a = i / n * 6.283 + r() * 0.5; sitios.push([Math.cos(a) * rad * 0.82, y0 + r() * 0.25, Math.sin(a) * rad * 0.82]); }
  return (K = { tronco, capas, bola, bolaLejos, estrella, verde, madera, bolas, oro, sitios });
}
export function pinoNavidad(padre, x, y, z, s = 1, sombra = true) {
  const k = kit(), g = new THREE.Group(); g.position.set(x, y, z); g.scale.setScalar(s); g.rotation.y = (x * 7.3 + z * 3.1) % 6.28; padre.add(g);
  const add = (geo, mat, px = 0, py = 0, pz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(px, py, pz); g.add(m); return m; };
  add(k.tronco, k.madera); for (const c of k.capas) { const m = add(c, k.verde); m.castShadow = sombra; }
  k.sitios.forEach(([bx, by, bz], i) => add(k.bola, k.bolas[i % k.bolas.length], bx, by, bz));
  add(k.estrella, k.oro, 0, 3.95, 0);
  return g;
}
// versión instanciada para el campo: 4 dibujados para todos los árboles
export function bosqueNavidad(padre, sitios) {
  const k = kit(), n = sitios.length, mx = new THREE.Matrix4(), q = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), v = new THREE.Vector3(), e = new THREE.Vector3(), c = new THREE.Color();
  const im = (geo, mat, cuenta) => { const m = new THREE.InstancedMesh(geo, mat, cuenta); m.castShadow = m.receiveShadow = false; m.frustumCulled = false; padre.add(m); return m; };
  const iT = im(k.tronco, k.madera, n), iC = k.capas.map(g => im(g, k.verde, n)), iS = im(k.estrella, k.oro, n);
  const bolaM = new THREE.MeshBasicMaterial({ color: 0xffffff }), iB = im(k.bolaLejos, bolaM, n * 6);
  const cols = [0xff2a3a, 0xffc94a, 0x3aa8ff, 0xffffff, 0xff5ad1]; let b = 0;
  sitios.forEach(([x, y, z, s], i) => {
    q.setFromAxisAngle(up, (x * 7.3 + z * 3.1) % 6.28); mx.compose(v.set(x, y, z), q, e.set(s, s, s));
    iT.setMatrixAt(i, mx); for (const m of iC) m.setMatrixAt(i, mx); iS.setMatrixAt(i, mx);
    for (let j = 0; j < 6; j++) { const [bx, by, bz] = k.sitios[(i * 5 + j * 3) % k.sitios.length]; v.set(bx * 0.8, by, bz * 0.8).applyQuaternion(q).multiplyScalar(s).add(new THREE.Vector3(x, y, z));
      mx.compose(v, q, e.set(s * 1.15, s * 1.15, s * 1.15)); iB.setMatrixAt(b, mx); iB.setColorAt(b++, c.set(cols[(i + j) % cols.length])); }
  });
  return { iT, iC, iS, iB };
}
