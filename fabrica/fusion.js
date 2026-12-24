// Optimización de la Mega Fábrica: une en una sola malla las piezas FIJAS que comparten material.
// Se agrupa por sección (cada hijo directo de la fábrica: exterior, almacén, línea, techo, fachada…), así lo que
// se muestra u oculta por secciones sigue funcionando. Antes de unir se simulan unos segundos de actividad y se deja
// fuera todo lo que se mueve, gira, escala o se enciende/apaga (en coordenadas de mundo), y todo lo marcado como vivo.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

export function marcarVivo(o) { if (o) o.userData.vivo = true; return o; }

export function optimizar(root, simular, { pasos = 320, dt = 0.05 } = {}) {
  const meshes = [];
  const vivoArriba = o => { for (let p = o; p && p !== root; p = p.parent) if (p.userData.vivo) return true; return false; };
  // visibilidad propia hasta la sección (la sección entera puede mostrarse/ocultarse sin problema)
  const visible = o => { for (let p = o; p && p !== root && p.parent !== root; p = p.parent) if (!p.visible) return false; return true; };
  root.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh) meshes.push(o); });
  const firmaMat = m => { const x = m.material; if (!x || Array.isArray(x)) return ''; return [x.color?.getHexString(), x.emissive?.getHexString(), x.emissiveIntensity, x.opacity, x.visible].join(','); };
  const snap = o => o.matrixWorld.elements.map(v => v.toFixed(4)).join(',') + visible(o) + firmaMat(o);
  root.updateMatrixWorld(true);
  const antes = new Map(meshes.map(m => [m, snap(m)]));
  const vivos = new Set();
  if (simular) for (let i = 0; i < pasos; i++) {
    try { simular(dt); } catch (e) { break; }
    if (i % 5 === 4) { root.updateMatrixWorld(true); for (const m of meshes) if (!vivos.has(m) && snap(m) !== antes.get(m)) vivos.add(m); }
    if (i === pasos - 1 && typeof window !== 'undefined' && window.__fusionDebug) { const c = {}; for (const m of vivos) { let p = m; while (p.parent && p.parent !== root) p = p.parent; c[p.name || p.uuid.slice(0, 6)] = (c[p.name || p.uuid.slice(0, 6)] || 0) + 1; } console.info('[fusión] vivos por sección', JSON.stringify(c)); }
  }
  root.updateMatrixWorld(true);
  const seccion = m => { let p = m; while (p.parent && p.parent !== root) p = p.parent; return p.parent === root && !p.isMesh ? p : root; };
  // materiales con la misma receta (y que no cambian) cuentan como el mismo
  const recetas = new Map();
  const receta = x => { if (x.userData?.unico) return x.uuid; const k = [x.type, x.color?.getHexString(), x.emissive?.getHexString(), x.emissiveIntensity, x.roughness, x.metalness, x.opacity, x.transparent, x.side, x.depthWrite, x.map?.uuid, x.normalMap?.uuid, x.roughnessMap?.uuid, x.emissiveMap?.uuid, x.alphaMap?.uuid, x.envMapIntensity, x.flatShading, x.vertexColors, x.toneMapped, x.fog,
    x.transmission, x.thickness, x.ior, x.clearcoat, x.sheen, x.wireframe, x.blending, x.alphaTest, x.polygonOffset, x.uniforms ? x.uuid : '', x.onBeforeCompile && x.onBeforeCompile.toString().length > 30 ? x.uuid : ''].join('|');
    let r = recetas.get(k); if (!r) recetas.set(k, r = x); return r; };
  const grupos = new Map();
  for (const m of meshes) {
    if (vivos.has(m) || !visible(m) || vivoArriba(m)) continue;
    if (Array.isArray(m.material) || m.renderOrder || m.morphTargetInfluences || m.onBeforeRender !== THREE.Object3D.prototype.onBeforeRender) continue;
    const g = m.geometry; if (!g?.attributes?.position) continue;   // los grupos de una caja (6 caras) no importan con un solo material
    const sig = Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize).join('|') + (g.index ? 'i' : 'n');
    const sec = seccion(m);
    const k = `${sec.uuid}|${receta(m.material).uuid}|${m.castShadow}|${m.receiveShadow}|${sig}`;
    if (!grupos.has(k)) grupos.set(k, { sec, lista: [] }); grupos.get(k).lista.push(m);
  }
  let unidas = 0, nuevas = 0; const inv = new THREE.Matrix4(), mat = new THREE.Matrix4();
  for (const { sec, lista } of grupos.values()) {
    if (lista.length < 2) continue;
    inv.copy(sec.matrixWorld).invert();
    const geos = lista.map(m => { const g = m.geometry.clone(); g.clearGroups(); g.applyMatrix4(mat.multiplyMatrices(inv, m.matrixWorld)); return g; });
    let mg = null; try { mg = mergeGeometries(geos, false); } catch (e) { mg = null; }
    geos.forEach(g => g.dispose()); if (!mg) continue;
    mg.computeBoundingSphere(); mg.computeBoundingBox();
    const nm = new THREE.Mesh(mg, receta(lista[0].material)); nm.castShadow = lista[0].castShadow; nm.receiveShadow = lista[0].receiveShadow; nm.name = 'fusion';
    nm.matrixAutoUpdate = false; nm.updateMatrix();
    sec.add(nm); for (const m of lista) m.parent.remove(m);
    unidas += lista.length; nuevas++;
  }
  // grupos que se han quedado vacíos
  const vacios = []; root.traverse(o => { if (o !== root && !o.isMesh && o.type === 'Group' && o.children.length === 0 && !o.userData.vivo) vacios.push(o); });
  for (const o of vacios) o.parent?.remove(o);
  return { mallas: meshes.length, unidas, nuevas, vivos: vivos.size };
}
