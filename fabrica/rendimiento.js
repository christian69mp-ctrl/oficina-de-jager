// Rendimiento de toda la oficina (oficina + fábrica + almacén):
//  1) Reserva de luces: la escena tiene ~35 luces puntuales y cada material las calculaba TODAS en cada píxel.
//     Ahora solo hay N luces reales (número fijo, sin recompilar sombreadores) que copian a las N luces
//     más importantes cerca de donde mira la cámara; el resto se apaga con un fundido suave.
//  2) Fusión observada: durante unos segundos se mira qué piezas no se mueven ni cambian; las fijas que
//     comparten material se unen en una sola malla (por zona de 12 m para que el recorte por cámara siga
//     funcionando) y las piezas de cada parte del cuerpo de las personas se unen dentro de esa parte.
//     Las originales se quedan ocultas en su sitio: los clics y la selección siguen funcionando igual.
//  3) Calidad adaptativa: si los fotogramas van lentos baja la resolución interna (y el brillo/bloom);
//     cuando sobra potencia la sube otra vez.
import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';

const CAPA_ORIGINAL = 30;   // capa que la cámara no pinta: aquí viven las luces originales

// ---------------------------------------------------------------- 1) reserva de luces
export function reservaLuces(scene, camera, controls, { n = 10 } = {}) {
  const originales = [];
  scene.traverse(o => { if (o.isPointLight && !o.userData.reserva) originales.push(o); });
  const slots = [];
  for (let i = 0; i < n; i++) { const l = new THREE.PointLight(0xffffff, 0, 1, 2); l.userData.reserva = true; l.castShadow = false; scene.add(l); slots.push(l); }
  const est = new Map();   // original → { f: fundido 0..1, slot }
  const meter = o => { if (est.has(o)) return; o.layers.set(CAPA_ORIGINAL); est.set(o, { f: 0, slot: -1 }); };
  originales.forEach(meter);
  const foco = new THREE.Vector3(), wp = new THREE.Vector3();
  const visibleArriba = o => { for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  let buscaT = 0;
  function tick(dt) {
    // luces que aparecen más tarde (salas que cargan después, fábrica…)
    const ahora = performance.now(); if (ahora >= buscaT) { buscaT = ahora + 2000; scene.traverse(o => { if (o.isPointLight && !o.userData.reserva && !est.has(o)) meter(o); else if (o.isMesh) sinTransmision(o.material); }); }
    foco.copy(camera.position).lerp(controls.target, 0.7);
    const cand = [];
    for (const [o, s] of est) {
      if (!o.parent || o.intensity <= 0 || !visibleArriba(o)) { s.puntos = 0; continue; }
      o.getWorldPosition(wp); s.pos = s.pos || new THREE.Vector3(); s.pos.copy(wp);
      const d = wp.distanceTo(foco), alc = o.distance > 0 ? o.distance : 30;
      s.puntos = o.intensity * Math.max(0, 1 - d / (alc + 26)) / (1 + d * 0.08);
      if (s.puntos > 0) cand.push([o, s]);
    }
    cand.sort((a, b) => b[1].puntos - a[1].puntos);
    const elegidas = new Set(cand.slice(0, n - 2).map(c => c[0]));
    const k = Math.min(1, dt * 3);
    for (const [o, s] of est) s.f += ((elegidas.has(o) ? 1 : 0) - s.f) * k;
    // reparte los huecos de forma estable (una luz se queda en su hueco mientras siga encendida)
    const usados = new Set();
    for (const [, s] of est) { if (s.slot >= 0 && s.f > 0.01) usados.add(s.slot); else s.slot = -1; }
    const activas = [...est].filter(([, s]) => s.f > 0.01).sort((a, b) => b[1].f - a[1].f);
    for (const [, s] of activas) if (s.slot < 0) { for (let i = 0; i < n; i++) if (!usados.has(i)) { s.slot = i; usados.add(i); break; } }
    for (const l of slots) l.intensity = 0;
    for (const [o, s] of activas) {
      if (s.slot < 0) continue; const l = slots[s.slot];
      l.position.copy(s.pos); l.color.copy(o.color); l.distance = o.distance; l.decay = o.decay; l.intensity = o.intensity * s.f;
    }
  }
  return { tick, slots, originales: est, meter };
}

// Un solo material con «transmission» (cristal que refracta) obliga a pintar TODA la escena dos veces por fotograma.
// Se cambia por cristal transparente normal: a la vista es casi igual y cuesta la mitad.
export function sinTransmision(m) {
  if (Array.isArray(m)) { m.forEach(sinTransmision); return; }
  if (!m || !(m.transmission > 0)) return;
  m.transmission = 0; m.transparent = true; m.opacity = Math.min(m.opacity ?? 1, 0.35); m.depthWrite = false; m.needsUpdate = true;
}

// ---------------------------------------------------------------- 2) fusión observada
// Los rayos de clic también miran la capa de las originales (la cámara no la pinta)
{ const P = THREE.Raycaster.prototype;
  if (!P.__capaOriginal) { P.__capaOriginal = true;
    const io = P.intersectObject, ios = P.intersectObjects;
    P.intersectObject = function (...a) { this.layers.enable(CAPA_ORIGINAL); return io.apply(this, a); };
    P.intersectObjects = function (...a) { this.layers.enable(CAPA_ORIGINAL); return ios.apply(this, a); }; } }

const firmaGeo = g => Object.keys(g.attributes).sort().map(k => k + g.attributes[k].itemSize + (g.attributes[k].normalized ? 'n' : '')).join('|') + (g.index ? 'i' : 'n');
const ZONA = 12;
const igual = (a, b) => { for (let i = 0; i < 16; i++) if (Math.abs(a[i] - b[i]) > 1e-5) return false; return true; };
const visHasta = (o, tope) => { for (let p = o; p && p !== tope; p = p.parent) if (!p.visible) return false; return true; };

export function fusionObservada(scene, { ms = 7000, excluir = () => false, banda = null } = {}) {
  const caja = new THREE.Box3();
  const lista = [];
  const candidata = o => o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !o.userData.fusionada && o.name !== 'fusion' && !Array.isArray(o.material) && o.material && !o.morphTargetInfluences && o.geometry?.attributes?.position && !o.renderOrder && o.onBeforeRender === THREE.Object3D.prototype.onBeforeRender && o.layers.mask === 1;
  scene.traverse(o => { if (candidata(o)) lista.push(o); });
  scene.updateMatrixWorld(true);
  const foto = new Map(lista.map(m => [m, { w: m.matrixWorld.elements.slice(), l: m.matrix.elements.slice(), v: m.visible, va: visHasta(m, null), mat: m.material, geo: m.geometry }]));
  const cambian = new Set();
  const vigila = setInterval(() => { for (const m of lista) { if (cambian.has(m)) continue; const f = foto.get(m); if (f.v !== m.visible || f.va !== visHasta(m, null) || f.mat !== m.material || f.geo !== m.geometry || !igual(f.l, m.matrix.elements)) cambian.add(m); else if (!f.mueve && !igual(f.w, m.matrixWorld.elements)) f.mueve = true; } }, 250);
  return new Promise(res => setTimeout(async () => {
    clearInterval(vigila);
    scene.updateMatrixWorld(true);
    const arriba = m => { for (let p = m.parent; p; p = p.parent) { if (p.userData.prop) return 'no'; if (p.userData.personaje || p.userData.vivo) return 'pers'; } return ''; };
    const seccion = m => { let p = m.parent; while (p.parent && p.parent !== scene && !p.userData.seccion) p = p.parent; return p; };
    const grupos = new Map(); const c = new THREE.Vector3();
    for (const m of lista) {
      const f = foto.get(m);
      if (cambian.has(m) || !m.visible || !f.va || m.userData.prop || m.userData.vivo || m.userData.noFusionar || excluir(m)) continue;
      const a = arriba(m); if (a === 'no') continue;
      const mt = m.material; if (mt.transparent && !mt.depthWrite) continue;   // los transparentes se ordenan pieza a pieza
      let clave, dueno, tipo;
      if (a === 'pers' || f.mueve) { dueno = m.parent; tipo = 'p'; clave = `p|${dueno.uuid}`; }   // se mueve con su padre: se une con sus hermanas
      else {
        tipo = 's'; dueno = seccion(m);
        if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere();
        if (m.geometry.boundingSphere.radius * m.matrixWorld.getMaxScaleOnAxis() > ZONA * 1.5) continue;   // suelos y piezas enormes: solas
        c.copy(m.geometry.boundingSphere.center).applyMatrix4(m.matrixWorld);
        clave = `s|${dueno.uuid}|${Math.floor(c.x / ZONA)}|${Math.floor(c.z / ZONA)}|${banda ? banda(caja.setFromObject(m)) : Math.floor(c.y / 6)}`;   // nunca mezcla piezas de dos plantas
      }
      clave += `|${mt.uuid}|${m.castShadow}|${m.receiveShadow}|${firmaGeo(m.geometry)}|${m.frustumCulled}`;
      if (!grupos.has(clave)) grupos.set(clave, { dueno, tipo, ms: [] }); grupos.get(clave).ms.push(m);
    }
    const hechos = []; let unidas = 0;
    const inv = new THREE.Matrix4(), mx = new THREE.Matrix4();
    let lote = 0;
    for (const { dueno, tipo, ms } of grupos.values()) {
      if (ms.length < 2) continue;
      if (++lote % 40 === 0) await new Promise(r => setTimeout(r, 0));   // a trozos: sin tirón al unir
      if (ms.some(m => !m.parent || !igual(foto.get(m).w, m.matrixWorld.elements) && tipo === 's')) continue;
      inv.copy(dueno.matrixWorld).invert();
      const geos = ms.map(m => { const g = m.geometry.clone(); g.clearGroups(); g.applyMatrix4(mx.multiplyMatrices(inv, m.matrixWorld)); return g; });
      let mg = null; try { mg = mergeGeometries(geos, false); } catch (e) { mg = null; }
      geos.forEach(g => g.dispose()); if (!mg) continue;
      mg.computeBoundingSphere(); mg.computeBoundingBox();
      const nm = new THREE.Mesh(mg, ms[0].material); nm.name = 'fusion'; nm.castShadow = ms[0].castShadow; nm.receiveShadow = ms[0].receiveShadow; nm.frustumCulled = ms[0].frustumCulled;
      nm.matrixAutoUpdate = false; nm.updateMatrix();
      dueno.add(nm);
      // las originales se quedan en su sitio (clics y código que las toca), en una capa que la cámara no pinta
      const ref = ms.map(m => ({ m, l: m.matrix.elements.slice(), w: m.matrixWorld.elements.slice(), mat: m.material, geo: m.geometry }));
      for (const m of ms) { m.userData.fusionada = true; m.layers.set(CAPA_ORIGINAL); }
      hechos.push({ nm, dueno, tipo, ref }); unidas += ms.length;
    }
    // red de seguridad: si una original se mueve, se oculta o cambia de material, su grupo se deshace solo
    const deshacer = h => { h.dueno.remove(h.nm); h.nm.geometry.dispose(); for (const { m } of h.ref) { m.layers.set(0); m.userData.fusionada = false; } h.roto = true; };
    let deshechos = 0, idx = 0;
    const revisar = setInterval(() => {
      const n = Math.max(1, Math.ceil(hechos.length / 4));   // un cuarto cada vez: coste repartido
      for (let k = 0; k < n && hechos.length; k++) {
        const h = hechos[idx = (idx + 1) % hechos.length]; if (h.roto) continue;
        if (!h.nm.parent) { deshacer(h); deshechos++; continue; }
        for (const r of h.ref) {
          const m = r.m;
          if (!m.parent || m.material !== r.mat || m.geometry !== r.geo || !m.visible || !visHasta(m.parent, h.dueno) || !igual(r.l, m.matrix.elements) || (h.tipo === 's' && !igual(r.w, m.matrixWorld.elements))) { deshacer(h); deshechos++; break; }
        }
      }
    }, 500);
    res({ mallas: lista.length, unidas, nuevas: hechos.length, cambian: cambian.size, hechos, get deshechos() { return deshechos; }, parar: () => clearInterval(revisar) });
  }, ms));
}

// ---------------------------------------------------------------- 3) calidad adaptativa
export function calidadAdaptativa({ renderer, aplicar, min = 0.6, max = 2, inicio }) {
  let pr = inicio ?? Math.min(window.devicePixelRatio || 1, max, 1.5), acum = 0, n = 0, espera = 2;
  const cambiar = v => { v = Math.max(min, Math.min(max, Math.round(v * 20) / 20)); if (Math.abs(v - pr) < 0.01) return; pr = v; aplicar(pr); };
  return {
    get pr() { return pr; },
    tick(rdt) {
      if (document.hidden) return;
      espera -= rdt; acum += rdt; n++;
      if (acum < 1.5) return;
      const fps = n / acum; acum = 0; n = 0;
      if (espera > 0) return;
      if (fps < 38) { cambiar(pr * (fps < 24 ? 0.8 : 0.9)); espera = 1.5; }
      else if (fps > 57 && pr < Math.min(window.devicePixelRatio || 1, max)) { cambiar(pr + 0.1); espera = 4; }
    },
  };
}

// ---------------------------------------------------------------- 4) luces fijas por tipo
// Three recompila TODOS los sombreadores cuando cambia cuántas luces de cada tipo se pintan (aparece la fábrica con su
// luz de cielo, una sala trae un foco, se oculta una planta con sus focos…). Eso eran los parones de 4–10 s.
// Aquí cada tipo tiene un número fijo de huecos: luces «comodín» a intensidad 0 rellenan lo que falte, así la cuenta
// nunca cambia. Los focos reales no hacen sombra (otra cuenta que provoca recompilar).
let _cambio = true;
{ const P = THREE.Object3D.prototype; if (!P.__vigilaAdd) { P.__vigilaAdd = true; const add = P.add; P.add = function (...a) { _cambio = true; return add.apply(this, a); }; } }
export function lucesFijas(scene, camera, objetivo = { HemisphereLight: 2, SpotLight: 6, DirectionalLight: 1, RectAreaLight: 0 }, alPunto = null) {
  const comodin = {}, reales = new Set();
  const nueva = t => { const l = t === 'HemisphereLight' ? new THREE.HemisphereLight(0, 0, 0) : t === 'SpotLight' ? new THREE.SpotLight(0, 0) : t === 'DirectionalLight' ? new THREE.DirectionalLight(0, 0) : null;
    if (!l) return null; l.userData.comodin = true; l.userData.noOcultar = true; l.position.set(0, -500, 0); l.castShadow = false; scene.add(l); return l; };
  for (const [t, n] of Object.entries(objetivo)) comodin[t] = Array.from({ length: n }, () => nueva(t)).filter(Boolean);
  const buscar = () => { reales.clear(); scene.traverse(o => { if (!o.isLight || o.userData.comodin) return; if (o.isPointLight) { if (!o.userData.reserva && alPunto) alPunto(o); return; } if (objetivo[o.type] != null) { reales.add(o); if (o.isSpotLight && o.castShadow) o.castShadow = false; } }); };
  buscar(); let buscaT = 0;
  const pinta = o => { if (!o.layers.test(camera.layers)) return false; for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; };
  const previo = scene.onBeforeRender;
  scene.onBeforeRender = function (...a) {
    // en cuanto se añade algo a la escena se busca antes de pintar (una luz nueva no llega a pintarse sola ni un fotograma)
    const ahora = performance.now(); if (_cambio || ahora > buscaT) { _cambio = false; buscaT = ahora + 1000; buscar(); }
    const cuenta = {}; for (const l of reales) if (l.parent && pinta(l)) cuenta[l.type] = (cuenta[l.type] || 0) + 1;
    for (const [t, ls] of Object.entries(comodin)) { const falta = Math.max(0, ls.length - (cuenta[t] || 0)); ls.forEach((l, i) => { l.visible = i < falta; }); }
    if (previo) return previo.apply(this, a);
  };
  return { reales, comodin };
}

// ---------------------------------------------------------------- 5) materiales más baratos
// Físico sin nada físico → estándar (programa más ligero y menos variantes); transmisión → transparencia normal
// (la transmisión obliga a pintar la escena entera otra vez cada fotograma).
const _simple = new WeakMap();
export function simplificarMateriales(raiz) {
  let n = 0;
  const cambia = m => {
    if (!m) return m; sinTransmision(m);
    if (!m.isMeshPhysicalMaterial || m.isShaderMaterial) return m;
    if (m.clearcoat > 0 || m.sheen > 0 || m.iridescence > 0 || m.transmission > 0 || m.anisotropy > 0 || m.dispersion > 0) return m;
    if (_simple.has(m)) return _simple.get(m);
    const s = new THREE.MeshStandardMaterial(); THREE.MeshStandardMaterial.prototype.copy.call(s, m); s.defines = { STANDARD: '' }; s.userData = m.userData; s.name = m.name;
    _simple.set(m, s); n++; return s;
  };
  raiz.traverse(o => { if (!o.isMesh || o.isSkinnedMesh && false) return; o.material = Array.isArray(o.material) ? o.material.map(cambia) : cambia(o.material); });
  return n;
}

// ---------------------------------------------------------------- 6) compilar antes de enseñar
// Los sombreadores de lo que llega tarde (salas, personajes) se compilan en paralelo antes de añadirlo a la escena:
// sin el parón de «primer uso». Si el navegador no compila en paralelo, se espera como mucho `max` ms.
// Los sombreadores dependen de DÓNDE se pinta (pantalla o la textura intermedia del brillo): se compilan para el mismo
// sitio en el que luego se dibujan; si no, se compilan variantes que nunca se usan y al dibujar se vuelven a compilar.
let _rt = undefined;
export function objetivoCompilar(f) { _rt = f; }   // función que devuelve el render target real (o null = pantalla)
function conObjetivo(renderer, fn) {
  const prev = renderer.getRenderTarget(), rt = typeof _rt === 'function' ? _rt() : null;
  renderer.setRenderTarget(rt ?? null); try { return fn(); } finally { renderer.setRenderTarget(prev); }
}
export async function precompilar(renderer, obj, camera, scene, max = 6000) {
  if (!renderer.compileAsync) return;
  try { await Promise.race([conObjetivo(renderer, () => renderer.compileAsync(obj, camera, scene)), new Promise(r => setTimeout(r, max))]); } catch (e) { }
}

// Compila POCO A POCO (unos milisegundos por fotograma) los sombreadores de TODO lo que aún no se ha dibujado:
// otras plantas, la fábrica por dentro, el almacén… Así, al cambiar de zona ya está todo listo y no se traba.
// Se puede llamar varias veces (tras cargar salas o fundir piezas): solo hace lo nuevo.
const _hechos = new WeakMap();
let _cola = [], _activa = false;
export function precompilarPocoAPoco(renderer, scene, camera, presupuestoMs = 6) {
  scene.traverse(o => {
    if (!o.material || !(o.isMesh || o.isPoints || o.isLine || o.isSprite)) return;
    const mats = Array.isArray(o.material) ? o.material : [o.material];
    const clave = (o.isSkinnedMesh ? 's' : '') + (o.isInstancedMesh ? 'i' : '') + (o.morphTargetInfluences ? 'm' : '') + (o.geometry?.attributes?.color ? 'c' : '');
    for (const m of mats) { let set = _hechos.get(m); if (!set) _hechos.set(m, set = new Set()); if (set.has(clave)) continue; set.add(clave); _cola.push(o); break; }
  });
  if (_activa || !_cola.length) return;
  _activa = true; let n = 0;
  const lote = [], falso = { traverse: cb => lote.forEach(cb), traverseVisible: () => {} };
  const paso = () => {
    const t0 = performance.now(); lote.length = 0;
    while (_cola.length && lote.length < 4) lote.push(_cola.shift());
    try { conObjetivo(renderer, () => renderer.compile(falso, camera, scene)); } catch (e) { /* un objeto raro no para el resto */ }
    n += lote.length;
    if (_cola.length) (performance.now() - t0 > presupuestoMs ? setTimeout(() => requestAnimationFrame(paso), 30) : requestAnimationFrame(paso));
    else { _activa = false; console.info(`[rendimiento] sombreadores preparados de antemano: ${n} piezas (${renderer.info.programs.length} programas)`); }
  };
  requestAnimationFrame(paso);
}
