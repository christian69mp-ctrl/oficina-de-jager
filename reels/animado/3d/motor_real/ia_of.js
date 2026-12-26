// «SACA MÁS A TU IA» en el MOTOR REAL de la oficina (luces, sombras, personajes con esqueleto) + DOF real (Bokeh),
// sacudidas, tarjetas holográficas, confeti, marcapáginas 3D y avión de papel. Se inyecta antes: window.IA = { D, T }.
window.GUION = (() => {
  const { D, T } = window.IA; const DUR = T.dur, PL = T.planos; let O, THREE, V, tito, iris, cv, g, tex, cards = [], confeti, marca, avion, polvo, bp, foco, haz;
  const t0 = n => { const p = PL.find(x => x[0] === n); return p ? p[1] : null; };
  const clamp = k => Math.max(0, Math.min(1, k)), ease = k => { k = clamp(k); return k * k * (3 - 2 * k); }, eo = k => 1 - Math.pow(1 - clamp(k), 3);
  const back = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
  const TX = 9.8, TZ = 3.38, SCR = [9.8, 1.15, 4.4];
  let modoTito = 'work', modoIris = 'work';
  // ---------- pantalla del ordenador (1280×720) ----------
  function envolver(txt, w, f) { g.font = f; const L = []; let l = ''; for (const p of txt.split(' ')) { const k = l ? l + ' ' + p : p; if (g.measureText(k).width > w && l) { L.push(l); l = p; } else l = k; } if (l) L.push(l); return L; }
  function burbuja(x, y, w, txt, n, fondo, col, f = '600 38px Arial', lh = 50, cursor = false) {
    const L = envolver(txt, w - 60, f), vis = txt.slice(0, n), LV = envolver(vis || ' ', w - 60, f); const h = L.length * lh + 44;
    g.fillStyle = fondo; g.beginPath(); g.roundRect(x, y, w, h, 26); g.fill(); g.fillStyle = col; g.font = f;
    LV.forEach((l, i) => g.fillText(l + (cursor && i === LV.length - 1 && n < txt.length ? '▌' : ''), x + 30, y + 52 + i * lh)); return y + h; }
  function sello(txt, col, k, x, y, rot) { if (k <= 0) return; const s = 1 + 2.2 * (1 - eo(k * 2.5)); g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s); g.globalAlpha = Math.min(1, k * 4);
    g.strokeStyle = col; g.lineWidth = 12; g.font = '900 92px Arial'; const w = g.measureText(txt).width + 60; g.strokeRect(-w / 2, -70, w, 130); g.fillStyle = col; g.textAlign = 'center'; g.fillText(txt, 0, 28); g.restore(); g.textAlign = 'left'; g.globalAlpha = 1; }
  function pantalla(T) {
    g.fillStyle = '#0d111b'; g.fillRect(0, 0, 1280, 720); g.fillStyle = '#161c2a'; g.fillRect(0, 0, 1280, 74);
    g.fillStyle = '#10a37f'; g.beginPath(); g.arc(46, 37, 17, 0, 7); g.fill(); g.fillStyle = '#c9d1e0'; g.font = '700 34px Arial'; g.fillText('Asistente IA', 78, 49);
    const a = t0('antes'), m = t0('mala'), ah = t0('ahora'), d = t0('despues'), pr = t0('preguntas'), b = t0('buena');
    const W = 1000, X = 1280 - W - 40;
    if (T < d) {   // ANTES
      const n = T < a ? 999 : Math.floor((T - a) * 26); const y = burbuja(X + 200, 100, W - 200, D.antes, n, '#2b3a5c', '#fff', '600 40px Arial', 52, true);
      if (T < a || T >= m) { const k = T < a ? 9 : T - m, nm = T < a ? 999 : Math.floor(k * 90); burbuja(40, y + 26, W, D.mala, nm, '#1a2133', '#8f9ab0', '500 36px Arial', 48);
        const ks = T < a ? 1 : (T - m - 1.0) / 1; sello(D.sello || 'GENÉRICO', '#ff3b3b', ks, 900, 560, -0.12); }
    } else {       // DESPUÉS
      const n = Math.floor((T - d) * 34); const fin = pr ? pr : b; const y = burbuja(X + 120, 96, W - 120, D.despues, T < fin ? n : 999, '#1f5a3e', '#fff', '600 34px Arial', 46, true);
      if (T >= (pr || b)) { const tb = T - (pr || b); const txt = pr && T < b ? D.preguntas_txt : D.buena; const y2 = burbuja(40, y + 22, W + 40, txt, Math.floor(tb * 80), '#1a2133', '#ffffff', '600 34px Arial', 46);
        if (T >= b) { const k = (T - b - 1.2) / 1; sello('¡ESTO SÍ!', '#2ee87a', k, 980, 600, -0.1); } }
    }
    tex.needsUpdate = true;
  }
  // ---------- piezas 3D propias ----------
  function lienzo(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
  function tarjeta(i, txt) { const t = lienzo(640, 300, (q, w, h) => { q.fillStyle = 'rgba(8,30,48,0.82)'; q.beginPath(); q.roundRect(8, 8, w - 16, h - 16, 30); q.fill(); q.strokeStyle = '#3ee6ff'; q.lineWidth = 8; q.stroke();
      q.fillStyle = '#ffd23a'; q.beginPath(); q.arc(80, h / 2, 46, 0, 7); q.fill(); q.fillStyle = '#081e30'; q.font = '900 60px Arial'; q.textAlign = 'center'; q.fillText(String(i + 1), 80, h / 2 + 21); q.textAlign = 'left';
      q.fillStyle = '#fff'; q.font = '900 54px Arial'; const L = txt.split('\n'); L.forEach((l, j) => q.fillText(l, 150, h / 2 + 18 - (L.length - 1) * 30 + j * 60)); });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.3), new THREE.MeshBasicMaterial({ map: t, transparent: true, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })); m.renderOrder = 5; O.scene.add(m); m.visible = false; return m; }
  function hacerConfeti() { const N = 160, geo = new THREE.PlaneGeometry(0.035, 0.022), cols = [0xffd23a, 0x3ee6ff, 0xff4f7a, 0x2ee87a, 0xffffff];
    const im = new THREE.InstancedMesh(geo, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide, toneMapped: false }), N); const c = new THREE.Color();
    const P = []; for (let i = 0; i < N; i++) { c.setHex(cols[i % 5]); im.setColorAt(i, c); const a = Math.random() * 6.28, s = 1.2 + Math.random() * 2.2; P.push({ vx: Math.cos(a) * s * 0.5, vz: Math.sin(a) * s * 0.5, vy: 2.2 + Math.random() * 2.2, r: Math.random() * 9, w: 4 + Math.random() * 8 }); }
    im.userData.P = P; im.visible = false; im.frustumCulled = false; O.scene.add(im); return im; }
  function hacerMarca() { const s = new THREE.Shape(); s.moveTo(-0.16, 0.24); s.lineTo(0.16, 0.24); s.lineTo(0.16, -0.24); s.lineTo(0, -0.12); s.lineTo(-0.16, -0.24); s.lineTo(-0.16, 0.24);
    const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 0.05, bevelEnabled: true, bevelSize: 0.012, bevelThickness: 0.012, bevelSegments: 3 }), new THREE.MeshStandardMaterial({ color: 0xffc21a, roughness: 0.3, metalness: 0.2, emissive: 0x3a2600 }));
    m.castShadow = true; m.visible = false; O.scene.add(m); return m; }
  function hacerAvion() { const geo = new THREE.BufferGeometry(); const v = [0, 0, 0.22, -0.13, 0, -0.1, 0, 0.012, -0.06, 0, 0, 0.22, 0, 0.012, -0.06, 0.13, 0, -0.1, 0, 0, 0.22, 0, -0.05, -0.08, 0, 0.012, -0.06];
    geo.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); geo.computeVertexNormals(); const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xffffff, side: THREE.DoubleSide, roughness: 0.6 }));
    m.castShadow = true; m.visible = false; m.scale.setScalar(1.4); O.scene.add(m); return m; }
  function hacerPolvo() { const N = 500, p = new Float32Array(N * 3); for (let i = 0; i < N; i++) { p[i * 3] = TX - 3 + Math.random() * 6; p[i * 3 + 1] = Math.random() * 3; p[i * 3 + 2] = TZ - 2 + Math.random() * 4.5; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(p, 3));
    const pts = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xffe6b0, size: 0.012, transparent: true, opacity: 0.55, depthWrite: false })); O.scene.add(pts); return pts; }
  function hacerHaz() { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 1.3, 4.2, 24, 1, true), new THREE.MeshBasicMaterial({ color: 0xffe2a8, transparent: true, opacity: 0.07, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false }));
    m.position.set(TX - 1.6, 1.9, TZ + 0.6); m.rotation.z = 0.5; m.rotation.x = -0.25; O.scene.add(m); return m; }
  // ---------- cámara ----------
  let sh = 0; const golpes = [];
  function cam(p, l, fov, f) { const s = golpes.reduce((a, t) => { const k = Tn - t; return a + (k >= 0 && k < 0.35 ? (1 - k / 0.35) * 0.035 : 0); }, 0);
    p.x += Math.sin(Tn * 61) * s; p.y += Math.sin(Tn * 47 + 1) * s; O.__cam = { pos: p, look: l, fov, roll: 0 }; foco = f || l; }
  let Tn = 0;
  const P = {
    hook: (k, lt, d) => { modoTito = 'work'; const e = ease(lt / d); cam(V(TX + 0.05 - e * 0.75, 1.18 + e * 0.3, 3.57 - e * 0.95), V(TX + 0.02 - e * 0.05, 1.15, 4.4), 33 + e * 6, V(...SCR)); },
    antes: (k, lt) => { modoTito = 'work'; cam(V(TX - 0.12 + lt * 0.05, 1.18, 3.57 - lt * 0.03), V(TX + 0.02, 1.15, 4.4), 33, V(...SCR)); },
    mala: (k, lt) => { modoTito = lt > 1.1 ? 'think' : 'work'; if (lt < 1.1) cam(V(TX + 0.12 - lt * 0.05, 1.18, 3.56), V(TX, 1.15, 4.4), 33, V(...SCR));
      else cam(V(TX - 1.05 - (lt - 1.1) * 0.1, 1.28, TZ + 0.75), V(TX, 1.22, TZ + 0.05), 36, V(TX, 1.25, TZ)); },
    ahora: (k, lt, d) => { modoTito = 'talk'; const h = d > 3.2 ? d / 2 : d; if (lt < h) { const e = ease(lt / h), a = -2.2 + e * 1.0, r = 2.7 - e * 0.6; cam(V(TX + Math.sin(a) * r, 2.7 - e * 1.0, TZ + Math.cos(a) * r), V(TX, 1.35, TZ + 0.2), 44, V(TX, 1.3, TZ)); }
      else { const e = ease((lt - h) / (d - h)), a = 0.9 - e * 0.5; cam(V(TX - 1.6 + e * 0.3, 1.55, TZ - 1.5 + e * 0.2), V(TX, 1.5, TZ + 0.35), 46, V(TX, 1.4, TZ)); } },
    despues: (k, lt) => { modoTito = 'work'; if (lt < 0.9) { const e = eo(lt / 0.9); cam(V(TX - 0.9 + e * 0.7, 1.45 - e * 0.2, TZ - 0.6 + e * 1.0), V(TX, 1.15, 4.4), 44 - e * 8, V(...SCR)); }
      else if (lt < 3.0) cam(V(TX + 0.1 - (lt - 0.9) * 0.04, 1.18, 3.57 - (lt - 0.9) * 0.02), V(TX, 1.15, 4.4), 33, V(...SCR));
      else { const e = ease((lt - 3) / 2); cam(V(TX - 0.55 + e * 0.2, 1.62 - e * 0.1, TZ - 0.5 + e * 0.15), V(TX + 0.05, 1.12, 4.4), 40, V(...SCR)); } },
    preguntas: (k, lt) => { modoTito = lt < 1.2 ? 'work' : 'talk'; if (lt < 1.6) cam(V(TX - 0.1, 1.18, 3.57), V(TX, 1.15, 4.4), 33, V(...SCR)); else cam(V(TX + 1.1, 1.3, TZ + 0.8), V(TX, 1.2, TZ), 38, V(TX, 1.25, TZ)); },
    buena: (k, lt, d) => { modoTito = lt > 1.4 ? 'celebrate' : 'work'; if (lt < 1.4) cam(V(TX - 0.1 + lt * 0.06, 1.18, 3.57), V(TX, 1.15, 4.4), 33, V(...SCR));
      else { const e = ease((lt - 1.4) / (d - 1.4)); cam(V(TX - 1.4 + e * 0.4, 0.75 + e * 0.1, TZ + 1.0 - e * 0.2), V(TX, 1.35, TZ), 46, V(TX, 1.3, TZ)); } },
    guarda: (k, lt, d) => { modoTito = 'celebrate'; const e = ease(lt / d); cam(V(TX + 0.9 - e * 0.3, 2.3 - e * 0.3, TZ + 0.2 + e * 0.1), V(TX + 0.55, 0.85, TZ + 0.85), 42, V(TX + 0.55, 0.85, TZ + 0.85)); },
    pasa: (k, lt, d) => { modoTito = 'talk'; modoIris = lt > 1.0 ? 'celebrate' : 'work'; const q = avionPos(lt / Math.min(1.25, d * 0.7)); const e = ease(lt / d); cam(V(10.6 + e * 0.5, 1.75, 1.55), V(10.5 + e * 0.9, 1.0, 3.9), 50, q); },
    loop: (k, lt, d) => P.hook(0, lt - d, PL[1][1]),
  };
  function avionPos(k) { k = clamp(k); const a = V(TX + 0.3, 0.98, TZ + 0.75), c = V(TX + 1.1, 1.75, TZ + 0.4), b = V(11.75, 0.86, TZ + 0.85); const u = 1 - k; return a.clone().multiplyScalar(u * u).add(c.clone().multiplyScalar(2 * u * k)).add(b.clone().multiplyScalar(k * k)); }
  function efectos(T, nombre, lt, d) {
    // tarjetas holográficas: aparecen en «ahora», giran alrededor de Tito y en «despues» entran en la pantalla
    cards.forEach((m, i) => { const c = D.cartas[i], ini = c.t; if (T < ini || T > c.v + 0.8) { m.visible = false; return; } m.visible = true;
      const s = back((T - ini) / 0.45), ang = T * 0.9 + (c.j ?? i) * 2.09; let p = V(TX + Math.sin(ang) * 0.75, 1.5 + (c.j ?? i) * 0.2 + Math.sin(T * 2 + i) * 0.03, TZ + 0.35 + Math.cos(ang) * 0.75);
      if (T > c.v) { const e = ease((T - c.v) / 0.7); p.lerp(V(...SCR), e); m.scale.setScalar(Math.max(0.01, s * (1 - e * 0.85))); } else m.scale.setScalar(Math.max(0.01, s));
      m.position.copy(p); m.lookAt(O.camera.position); });
    // confeti en el «¡esto sí!»
    const tc = t0('buena') + 1.4, im = confeti; if (T > tc && T < tc + 3.2) { im.visible = true; const M = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), k = T - tc;
      im.userData.P.forEach((p, i) => { const x = TX + p.vx * k, y = 1.4 + p.vy * k - 4.9 * k * k * 0.55, z = TZ + 0.3 + p.vz * k; e.set(p.r + k * p.w, p.r * 2 + k * p.w * 0.7, 0); q.setFromEuler(e); M.compose(V(x, Math.max(0.02, y), z), q, V(1, 1, 1)); im.setMatrixAt(i, M); });
      im.instanceMatrix.needsUpdate = true; } else im.visible = false;
    // marcapáginas que cae sobre la mesa
    const tg = t0('guarda'); if (T > tg && T < t0('pasa')) { marca.visible = true; const k = (T - tg) / 0.7; const y = 0.85 + 1.6 * (1 - Math.min(1, k)) ** 2 + (k > 1 ? Math.abs(Math.sin((k - 1) * 9)) * 0.08 * Math.exp(-(k - 1) * 4) : 0);
      marca.position.set(TX + 0.55, y + 0.01, TZ + 0.85); marca.rotation.set(-Math.PI / 2, 0, 0.4 + (1 - Math.min(1, k)) * 3); marca.scale.setScalar(0.6); } else marca.visible = false;
    // avión de papel a la compañera
    const tp = t0('pasa'); if (T > tp && T < t0('loop')) { avion.visible = true; const dd = Math.min(1.25, (t0('loop') - tp) * 0.7), k = (T - tp) / dd, q = avionPos(k), q2 = avionPos(k + 0.02); avion.position.copy(q); if (k < 1) avion.lookAt(q2); } else avion.visible = false;
    // polvo que flota
    if (polvo) { const pa = polvo.geometry.attributes.position; for (let i = 0; i < pa.count; i++) { pa.array[i * 3 + 1] = ((pa.array[i * 3 + 1] + 0.0016) % 3); } pa.needsUpdate = true; }
  }
  return { DUR,
    async preparar(o) { O = o; THREE = O.THREE; V = (x, y, z) => new THREE.Vector3(x, y, z); const A = window.__oficina.agents; tito = A.tito; iris = A.iris;
      for (const id in A) { A[id].tag.s.visible = false; A[id].bubble.s.visible = false; A[id].tag.s.scale.setScalar(0.0001); A[id].bubble.s.scale.setScalar(0.0001); }
      cv = document.createElement('canvas'); cv.width = 1280; cv.height = 720; g = cv.getContext('2d'); tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
      tito.desk.screenMat.map = tex; tito.desk.screenMat.color.set(0xffffff); tito.desk.screenMat.needsUpdate = true; tito.paintScreen = () => {};
      const fuerza = (ag, modo) => { const orig = ag.update.bind(ag); ag.update = (dt, t, rdt) => { ag.inbox.length = 0; ag.agenda.length = 0; orig(dt, t, rdt); ag.pos.copy(ag.seat); ag.yaw = ag.seatYaw; ag.c.g.position.copy(ag.seat); ag.c.g.rotation.y = ag.seatYaw; ag.sitting = true; ag.mode = modo(); }; };
      // el motor posa a cada agente según ag.mode y ag.sitting en su propio update; forzamos ambos cada fotograma
      fuerza(tito, () => modoTito); fuerza(iris, () => modoIris);
      cards = D.cartas.map((c, i) => tarjeta(c.n ?? i, c.txt)); confeti = hacerConfeti(); marca = hacerMarca(); avion = hacerAvion(); 
      const luz = new THREE.PointLight(0x9cc8ff, 2.2, 3.2, 2); luz.position.set(TX, 1.25, 4.0); O.scene.add(luz);
      try { const { BokehPass } = await import('three/addons/postprocessing/BokehPass.js'); const C = window.__oficina.composer;
        if (C) { bp = new BokehPass(O.scene, O.camera, { focus: 1.0, aperture: 0.004, maxblur: 0.008 }); C.insertPass(bp, C.passes.length - 1); C.setSize(1920, 1080); } } catch (e) { console.log('GUION sin bokeh ' + e.message); }
      golpes.push(t0('mala') + 1.0, t0('buena') + 1.2, t0('guarda') + 0.7);
      O.setView('general'); console.log('GUION IA listo ' + DUR + ' bokeh=' + !!bp);
    },
    tick(o, T) { Tn = T; const A = window.__oficina.agents; for (const id in A) { A[id].tag.s.visible = false; A[id].bubble.s.visible = false; } let i = 0; for (let j = 0; j < PL.length; j++) if (T >= PL[j][1]) i = j; const [n, ini] = PL[i], fin = i + 1 < PL.length ? PL[i + 1][1] : DUR;
      (P[n] || P.antes)((T - ini) / (fin - ini), T - ini, fin - ini); pantalla(T >= t0('loop') ? 0.01 : T); efectos(T, n);
      if (bp && foco) bp.uniforms.focus.value = O.__cam.pos.distanceTo(foco); },
  };
})();
