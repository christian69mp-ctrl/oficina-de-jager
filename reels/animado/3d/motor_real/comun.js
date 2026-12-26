// utilidades de cámara para los guiones del lote F (se ejecuta en la página)
window.CF = (() => {
  const O = window.OFI, THREE = O.THREE, V = (x, y, z) => new THREE.Vector3(x, y, z);
  const ease = k => k < 0 ? 0 : k > 1 ? 1 : k * k * (3 - 2 * k);
  const easeOut = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3);
  const lerp = (a, b, k) => a.clone().lerp(b, k);
  let ult = -1;
  function correr(planos, T, dur) {
    let i = 0; for (let j = 0; j < planos.length; j++) if (T >= planos[j].t) i = j;
    const P = planos[i], t1 = i + 1 < planos.length ? planos[i + 1].t : dur, k = (T - P.t) / Math.max(0.01, t1 - P.t);
    if (i !== ult) { ult = i; if (P.vista) O.setView(P.vista); P.al?.(); }
    const e = (P.ease || ease)(k);
    const pos = typeof P.p === 'function' ? P.p(k, T) : lerp(P.p[0], P.p[1], e);
    const look = typeof P.l === 'function' ? P.l(k, T) : lerp(P.l[0], P.l[1], e);
    const fov = P.fov ? (Array.isArray(P.fov) ? P.fov[0] + (P.fov[1] - P.fov[0]) * e : P.fov) : 58;
    // temblor de cámara en mano muy suave (no en el primer ni el último plano: el bucle empalma exacto)
    const sh = P.mano ? P.mano : 0; if (sh) { pos.x += Math.sin(T * 7.3) * sh; pos.y += Math.sin(T * 9.1 + 1) * sh * 0.7; }
    O.__cam = { pos, look, fov, roll: P.roll ? P.roll * Math.sin(k * Math.PI) : 0 };
  }
  O.camaraLibre = (cam) => { const c = O.__cam; if (!c) return; cam.position.copy(c.pos); cam.up.set(0, 1, 0); cam.lookAt(c.look); if (c.roll) cam.rotateZ(c.roll);
    if (Math.abs(cam.fov - c.fov) > 0.01) { cam.fov = c.fov; cam.updateProjectionMatrix(); } O.controls.target.copy(c.look); };
  // VUELO DE DRON en un solo plano: Hermite con tangentes Catmull-Rom en tiempo no uniforme. Las claves pueden ser
  // vectores o funciones (p. ej. seguir a un camión que se mueve). keys: [{ t, p, l, f }]
  const val = (k, c) => { const v = k[c]; return typeof v === 'function' ? v() : v; };
  function vuelo(keys, T) {
    let i = 0; while (i < keys.length - 2 && T > keys[i + 1].t) i++;
    const a = keys[i], b = keys[i + 1], h = b.t - a.t, s = Math.max(0, Math.min(1, (T - a.t) / h));
    const p0 = keys[Math.max(0, i - 1)], p3 = keys[Math.min(keys.length - 1, i + 2)];
    const out = {};
    for (const c of ['p', 'l', 'f']) {
      const A = val(a, c).clone(), B = val(b, c).clone(), P0 = val(p0, c), P3 = val(p3, c);
      const m0 = B.clone().sub(P0).multiplyScalar(h / ((b.t - p0.t) || 1)), m1 = P3.clone().sub(A).multiplyScalar(h / ((p3.t - a.t) || 1));
      const s2 = s * s, s3 = s2 * s;
      out[c] = A.multiplyScalar(2 * s3 - 3 * s2 + 1).add(m0.multiplyScalar(s3 - 2 * s2 + s)).add(B.multiplyScalar(-2 * s3 + 3 * s2)).add(m1.multiplyScalar(s3 - s2));
    }
    O.__cam = { pos: out.p, look: out.l, fov: out.f.x, roll: 0 };
  }
  const K = (t, p, l, fov = 56) => ({ t, p: Array.isArray(p) ? V(...p) : p, l: Array.isArray(l) ? V(...l) : l, f: V(fov, 0, 0) });
  // cierra el bucle: copia la primera clave al final (t = dur) y añade claves virtuales a ambos lados para la tangente
  const bucle = (keys, dur) => { const ini = keys[0], seg = keys[1], pen = keys[keys.length - 1];
    return [{ ...pen, t: pen.t - dur }, ...keys, { ...ini, t: dur }, { ...seg, t: seg.t + dur }]; };
  const eventos = (EV) => { const hechos = new Set(); return T => EV.forEach(([t, f], i) => { if (T >= t && !hechos.has(i)) { hechos.add(i); try { f(); } catch (e) { console.warn('ev', e); } } }); };
  const OFF = V(-56, -6.95, 0);
  const local = (x, y, z) => V(x, y, z).add(OFF);
  return { V, lerp, ease, easeOut, correr, local, OFF, vuelo, K, bucle, eventos };
})();
