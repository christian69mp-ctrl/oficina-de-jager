// Motor de los reels «estilo 2» (serie La oficina de IA): gancho de negación blanco/rojo + promesa amarilla,
// subtítulos palabra a palabra, listas 1-2-3, tarjetas, pregunta final sí/no y cierre en bucle.
// Cada episodio define window.__G en epN/guion.js; aquí se construye window.__REEL.
(() => {
  const G = window.__G, TL = window.__TL, W = 1080, H = 1920;
  const FR = {}; for (const f of TL.frases) FR[f.i] = f;
  const NF = TL.frases.length;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (t, a, b) => cl((t - a) / (b - a));
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eout = x => 1 - Math.pow(1 - x, 3);
  const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const T = i => FR[i].t0, E = i => FR[i].t1;
  const limpia = s => s.toLowerCase().replace(/[¡!¿?.,:;…«»"]/g, '');
  const pw = (f, w) => TL.palabras.find(p => p.f === f && limpia(p.w) === w);
  // referencia de tiempo: número, [frase], [frase, 'palabra'] o [frase, 'palabra', desfase]
  const at = r => { if (typeof r === 'number') return r; const [f, w, d = 0] = r; if (!w) return T(f) - .06 + d; if (w[0] === '#') { const z = FR[f].trozos[+w.slice(1)]; return (z ? z[1] - .06 : T(f)) + d; } const p = pw(f, w); if (!p) console.warn('palabra no encontrada', f, w); return (p ? p.t0 - .08 : T(f) + .5) + d; };
  const LOOP = .7;
  const FIN = E(NF) + (G.cola ?? 1.6) + LOOP;
  const ENV = TL.env || [], env = t => ENV[Math.max(0, Math.floor(t * 30))] || 0;
  const habla = t => { const f = TL.frases.find(f => t >= f.t0 - .03 && t <= f.t1 + .05); return f ? f.quien : null; };
  // ---------- CÁMARA ----------
  const PL = G.planos.map(p => ({ ...p, t0: at(p.a) })).sort((a, b) => a.t0 - b.t0);
  PL.forEach((p, i) => { p.t1 = i < PL.length - 1 ? PL[i + 1].t0 : FIN - LOOP; });
  const CUTS = PL.slice(1).map(p => p.t0);
  const V3 = (x, y, z) => new __r.THREE.Vector3(x, y, z);
  function agentePos(id) { const a = __r.agents[id]; return a.pos.clone(); }
  function camPlano(p, t) {
    const u = eio(lin(t, p.t0, p.t1)), m = (a, b) => a + (b - a) * u;
    const c = p.cam;
    if (c.tipo === 'nyx') { // Nyx en el estrado de Dirección
      const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0 }, cx = M.x, cz = -4.8 + M.z;
      const a = m(c.a0 ?? .35, c.a1 ?? .5), d = m(c.d0 ?? 3.4, c.d1 ?? 2.9), h = m(c.h0 ?? 1.85, c.h1 ?? 1.8);
      return { nivel: 'p1', pos: [cx + Math.sin(a) * d, h, cz + Math.cos(a) * d], tg: [cx + (c.lx ?? 0), c.ty ?? 1.62, cz], fov: c.fov ?? 40 };
    }
    if (c.tipo === 'agente') { const a = __r.agents[c.id], P = a.pos, r = a.def.rot, d = m(c.d0 ?? 2.6, c.d1 ?? 2.0), s = m(c.s0 ?? .5, c.s1 ?? .3);
      const fx = -Math.sin(r), fz = -Math.cos(r), sx = Math.cos(r), sz = -Math.sin(r);
      const base = a.def.y || 0, ty = base + (c.ty ?? 1.15);
      return { nivel: a.def.y ? 'p2' : 'p1', pos: [P.x + fx * d + sx * s, base + m(c.h0 ?? 2.3, c.h1 ?? 1.95), P.z + fz * d + sz * s], tg: [P.x, ty, P.z], fov: c.fov ?? 46 };
    }
    if (c.tipo === 'jager') { const J = window.__jager, v = V3(0, 0, 0); J.g.getWorldPosition(v);
      const a = m(c.a0 ?? -.6, c.a1 ?? -.45), d = m(c.d0 ?? 4.6, c.d1 ?? 3.8);
      return { nivel: 'edificio', pos: [v.x + Math.sin(a) * d, v.y + m(c.h0 ?? 1.7, c.h1 ?? 1.5), v.z + Math.cos(a) * d], tg: [v.x, v.y + (c.ty ?? 1.35), v.z], fov: c.fov ?? 44 };
    }
    // libre
    return { nivel: c.nivel || 'p1', pos: c.p0.map((v, i) => v + (c.p1[i] - v) * u), tg: c.g0.map((v, i) => v + ((c.g1 || c.g0)[i] - v) * u), fov: m(c.fov0 ?? 50, c.fov1 ?? c.fov0 ?? 50) };
  }
  function camara(t) {
    const tc = t > FIN - LOOP ? t - (FIN - LOOP) : t; // bucle: el final vuelve al primer plano
    const p = PL.find(p => tc >= p.t0 && tc < p.t1) || PL[PL.length - 1];
    const c = camPlano(p, tc); if (p.estudio === false) c.estudio = false;
    // golpe de zoom en las palabras marcadas
    for (const z of ZOOMS) { const k = lin(t, z, z + .5); if (k > 0 && k < 1) c.fov *= 1 - .08 * Math.sin(Math.PI * k) ; }
    return c;
  }
  const ZOOMS = (G.zooms || []).map(at);
  // ---------- EMPLEADOS ----------
  const STATUS = { nora: 'Escribiendo el guion', gema: 'Diseñando miniaturas', tito: 'Probando títulos', paco: 'Montando vídeo', iris: 'Comprobando datos', lia: 'Buscando tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando código', ciro: 'Trabajando', ...(G.status || {}) };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; const s = STATUS[id]; if (s && a.status !== s && a.action) { a.action.status = s; a.setStatus(s, '#5ce8ff'); } }
    const q = habla(t); __P.hablar(q === 'nyx'); window.__jagerHabla = q === 'jager' ? env(t) * 1.2 : 0;
  }
  window.__antiNyx = () => { const n = __r.nyx3d; if (n && n.mats) for (const m of n.mats) if (m.uniforms) { m.uniforms.uRuido.value = .02; m.uniforms.uOp.value = .95; } };
  // ---------- DIBUJO ----------
  const F = (sz, w = 900, fam = '"Inter Display", Inter, "Noto Color Emoji", sans-serif') => `${w} ${sz}px ${fam}`;
  function txt(x, s, X, Y, o = {}) {
    x.save(); x.translate(X, Y); if (o.rot) x.rotate(o.rot); if (o.sc != null) x.scale(o.sc, o.sc);
    x.globalAlpha = o.a == null ? 1 : o.a; x.font = o.font || F(o.size || 90, o.w || 900); x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
    if (o.maxW) { const mw = x.measureText(s).width; if (mw > o.maxW) x.scale(o.maxW / mw, o.maxW / mw); }
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = o.blur || 30; }
    if (o.stroke) { x.lineJoin = 'round'; x.lineWidth = o.sw || 14; x.strokeStyle = o.stroke; x.strokeText(s, 0, 0); }
    x.fillStyle = o.color || '#fff'; x.fillText(s, 0, 0);
    if (o.glow) { x.shadowBlur = 0; x.fillText(s, 0, 0); }
    x.restore();
  }
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function pill(x, s, X, Y, o = {}) {
    x.save(); x.font = o.font || F(o.size || 46, 800); let tw = x.measureText(s).width; const pad = o.pad ?? 40, sz = o.size || 46;
    const k = o.maxW && tw + pad * 2 > o.maxW ? o.maxW / (tw + pad * 2) : 1; const w = tw + pad * 2, h = sz * (o.alto || 1.7);
    x.translate(X, Y); if (o.rot) x.rotate(o.rot); x.scale((o.sc ?? 1) * k, (o.sc ?? 1) * k); x.globalAlpha = o.a == null ? 1 : o.a;
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = 28; }
    rrect(x, -w / 2, -h / 2, w, h, o.r ?? h / 2); x.fillStyle = o.bg || '#111'; x.fill(); x.shadowBlur = 0;
    if (o.border) { x.lineWidth = 5; x.strokeStyle = o.border; x.stroke(); }
    x.fillStyle = o.color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 3); x.restore(); return w * k;
  }
  const ROJO = '#ff2d3f', AMAR = '#ffd400', CIAN = '#5ce8ff', VERDE = '#22d67e', OSCURO = '#07080d';
  // ---- GANCHO (portada): línea blanca + palabra roja + recuadro amarillo ----
  const GA = G.gancho, GA_FIN = GA.hasta != null ? at(GA.hasta) : E(1) + .25;
  function gancho(x, t, a = 1, intro = true) {
    if (a <= 0) return;
    const gr = x.createLinearGradient(0, 0, 0, 980); gr.addColorStop(0, `rgba(0,0,0,${.72 * a})`); gr.addColorStop(.75, `rgba(0,0,0,${.3 * a})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.fillRect(0, 0, W, 980);
    const golpe = intro ? 1 + .05 * Math.sin(Math.PI * lin(t, 0, .22)) : 1;
    const Y = GA.y || 430;
    txt(x, GA.l1, W / 2, Y - 95, { size: GA.s1 || 112, color: '#fff', stroke: '#000', sw: 16, maxW: 980, a, sc: golpe });
    const rw = GA.rojo ? lin(t, at(GA.rojoEn || [1]), at(GA.rojoEn || [1]) + .2) : 0;
    txt(x, GA.l2, W / 2, Y + 45, { size: GA.s2 || 150, color: ROJO, stroke: '#000', sw: 18, glow: 'rgba(255,40,60,.65)', blur: 34, maxW: 1000, a, sc: golpe * (1 + .07 * Math.sin(Math.PI * rw)) });
    if (GA.promesa) { x.save(); x.font = F(54, 900); const tw = Math.min(900, x.measureText(GA.promesa).width + 60); x.restore();
      x.save(); x.globalAlpha = a; x.translate(W / 2, Y + 190); x.rotate(-.015); x.fillStyle = AMAR; x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 20; x.fillRect(-tw / 2, -46, tw, 92); x.restore();
      txt(x, GA.promesa, W / 2, Y + 192, { size: 54, color: '#111', maxW: 860, a, rot: -.015 }); }
  }
  // ---- etiqueta de serie ----
  function serie(x, a) { if (a <= 0) return; pill(x, `LA OFICINA DE IA · CAP. ${G.cap}`, W / 2, 132, { size: 30, bg: 'rgba(7,8,13,.78)', color: '#fff', border: 'rgba(255,255,255,.25)', a }); }
  // ---- subtítulos palabra a palabra ----
  const ROJAS = new Set((G.rojas || []).map(limpia)), AMARS = new Set((G.amarillas || []).map(limpia));
  const GR = []; { let g = []; TL.palabras.forEach((w, i) => { const nx = TL.palabras[i + 1]; g.push(w); const corte = /[.,:!?…»]$/.test(w.w) || g.length >= 3 || !nx || nx.f !== w.f || nx.t0 - w.t1 > .1; if (corte) { GR.push(g); g = []; } }); }
  function subs(x, t) {
    const gi = GR.findIndex((g, i) => t >= g[0].t0 - .04 && t < (GR[i + 1] && GR[i + 1][0].f === g[0].f ? GR[i + 1][0].t0 - .04 : g[g.length - 1].t1 + .25));
    if (gi < 0) return; const g = GR[gi], jag = g[0].quien === 'jager';
    const Y = G.subY || 1470, size = 84; x.save(); x.font = F(size);
    const pal = g.map(w => w.w.toUpperCase().replace(/[«»"]/g, '')); const ws = pal.map(p => x.measureText(p).width); const gap = 26;
    const total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); const esc = Math.min(1, 960 / total); x.restore();
    let X = W / 2 - total * esc / 2;
    pill(x, jag ? 'JAGER' : 'NYX', W / 2, Y - 100, { size: 28, bg: jag ? VERDE : CIAN, color: OSCURO, a: .95 });
    g.forEach((w, i) => {
      const k = limpia(w.w); const act = t >= w.t0 - .02 && t < w.t1 + .05; const dicha = t >= w.t0 - .02;
      const pop = act ? 1 + .16 * Math.sin(Math.PI * lin(t, w.t0 - .02, w.t0 + .16)) : 1;
      const col = ROJAS.has(k) ? ROJO : AMARS.has(k) ? AMAR : act ? (jag ? '#9dffc8' : '#ffffff') : '#ffffff';
      const caja = ROJAS.has(k) || AMARS.has(k);
      if (caja && dicha) { x.save(); x.globalAlpha = .92; x.fillStyle = 'rgba(0,0,0,.55)'; rrect(x, X - 10, Y - 56, ws[i] * esc + 20, 112, 18); x.fill(); x.restore(); }
      txt(x, pal[i], X + ws[i] * esc / 2, Y, { size, sc: esc * pop, stroke: 'rgba(0,0,0,.9)', sw: 14, color: col, a: dicha ? 1 : .5 });
      X += (ws[i] + gap) * esc;
    });
  }
  // ---- tarjetas (texto que entra con golpe) ----
  const TA = (G.tarjetas || []).map(c => ({ ...c, t0: at(c.a), t1: c.b != null ? at(c.b) : null }));
  TA.forEach(c => { if (c.t1 == null) { const sig = TA.filter(o => o.t0 > c.t0 + .05 && Math.abs((o.y ?? 760) - (c.y ?? 760)) < 150).map(o => o.t0); const fr = TL.frases.find(f => f.t0 > c.t0 + .1); c.t1 = Math.min(sig[0] ?? 1e9, fr ? fr.t0 + (c.extra ?? .1) : FIN - LOOP - .2); } });
  function tarjetas(x, t) {
    for (const c of TA) { if (t < c.t0 || t >= c.t1) continue; const o = 1 - lin(t, c.t1 - .18, c.t1), k = back(lin(t, c.t0, c.t0 + .28));
      const Y = c.y ?? 760;
      if (c.emo) txt(x, c.emo, W / 2, Y - (c.size || 64) * 1.9, { font: `${c.emoSize || 130}px "Noto Color Emoji"`, sc: back(lin(t, c.t0 + .05, c.t0 + .35)), a: o });
      pill(x, c.txt, W / 2 + (c.x || 0), Y, { size: c.size || 64, bg: c.bg || OSCURO, color: c.color || '#fff', border: c.border, glow: c.glow, rot: c.rot ?? (hash(c.t0) - .5) * .06, sc: k, a: o, maxW: 1000, r: c.r });
      if (c.tachar && t > at(c.tachar)) { const kk = eout(lin(t, at(c.tachar), at(c.tachar) + .25)); x.save(); x.globalAlpha = o; x.strokeStyle = ROJO; x.lineWidth = 14; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 - 380, Y + 30); x.lineTo(W / 2 - 380 + 760 * kk, Y - 30); x.stroke(); x.restore(); }
    }
  }
  // ---- lista 1-2-3 (los números se ven desde el principio) ----
  const LI = G.lista ? G.lista.items.map(i => ({ ...i, t0: at(i.a) })) : [];
  function lista(x, t, a) {
    if (G.lista && G.lista.desde) a *= lin(t, at(G.lista.desde), at(G.lista.desde) + .25);
    if (!LI.length || a <= 0) return; const X0 = 92, Y0 = G.lista.y || 1010, DY = 118;
    LI.forEach((it, k) => { const on = t >= it.t0, act = on && (k === LI.length - 1 || t < LI[k + 1].t0), kk = back(lin(t, it.t0, it.t0 + .3));
      const Y = Y0 + k * DY, col = it.caro ? ROJO : AMAR;
      x.save(); x.globalAlpha = a * (on ? 1 : .8); x.beginPath(); x.arc(X0, Y, 46 * (act ? 1 + .08 * Math.sin(t * 8) : 1), 0, 7); x.fillStyle = on ? col : 'rgba(7,8,13,.82)'; x.fill(); x.lineWidth = 5; x.strokeStyle = on ? '#000' : 'rgba(255,255,255,.7)'; x.stroke(); x.restore();
      txt(x, String(k + 1), X0, Y + 3, { size: 58, color: on ? '#000' : '#fff', a });
      if (on) { x.save(); x.font = F(44, 900); const tw = Math.min(800, x.measureText(it.txt).width + 50); x.restore();
        x.save(); x.globalAlpha = a; x.translate(X0 + 66, Y); x.scale(kk, 1); rrect(x, 0, -40, tw, 80, 16); x.fillStyle = act ? 'rgba(7,8,13,.92)' : 'rgba(7,8,13,.7)'; x.fill(); if (act) { x.lineWidth = 4; x.strokeStyle = col; x.stroke(); } x.restore();
        txt(x, it.txt, X0 + 66 + 25, Y + 2, { size: 44, color: act ? '#fff' : 'rgba(255,255,255,.75)', align: 'left', a: a * lin(t, it.t0 + .1, it.t0 + .3), maxW: tw - 50 }); }
    });
  }
  // ---- pregunta final sí/no ----
  const PR = G.pregunta, PR_T = at(PR.a), PR_FIN = PR.hasta != null ? at(PR.hasta) : 1e9;
  function pregunta(x, t) {
    if (t < PR_T || t > FIN - LOOP || t > PR_FIN) return; const k = lin(t, PR_T, PR_T + .35) * (1 - lin(t, PR_FIN - .2, PR_FIN));
    x.fillStyle = `rgba(4,6,12,${.55 * k})`; x.fillRect(0, 0, W, H);
    const Y = PR.y || 560;
    PR.lineas.forEach((l, i) => txt(x, l, W / 2, Y + i * 118, { size: PR.size || 92, color: i === PR.lineas.length - 1 ? AMAR : '#fff', stroke: '#000', sw: 14, maxW: 990, a: lin(t, PR_T + i * .1, PR_T + .3 + i * .1), sc: back(lin(t, PR_T + i * .1, PR_T + .4 + i * .1)) }));
    const yb = Y + PR.lineas.length * 118 + 90, ops = PR.ops || ['SÍ', 'NO'], cols = PR.cols || [VERDE, ROJO];
    ops.forEach((o, i) => { const t2 = PR_T + .45 + i * .12, pu = 1 + .05 * Math.sin((t - t2) * 7 + i * 2);
      pill(x, o, W / 2 + (i ? 1 : -1) * 220, yb, { size: 76, bg: cols[i], color: '#fff', glow: cols[i], pad: 70, sc: back(lin(t, t2, t2 + .3)) * pu, a: lin(t, t2, t2 + .2), r: 28 }); });
    txt(x, PR.pie || 'Responde en comentarios 👇', W / 2, yb + 150, { size: 50, color: '#fff', a: lin(t, PR_T + .8, PR_T + 1.1) });
  }
  // ---- helpers para dibujos propios del episodio ----
  function proy(v3) { const v = v3.clone(); v.project(__r.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; }
  const IMG = {}; window.__precarga = Promise.all((G.imagenes || []).map(src => new Promise(ok => { const im = new Image(); im.onload = () => ok(); im.onerror = () => { console.warn('sin imagen', src); ok(); }; im.src = src; IMG[src] = im; })));
  const h = { W, H, txt, pill, rrect, lin, eout, eio, back, hash, at, T, E, pw, env, proy, V3, ROJO, AMAR, CIAN, VERDE, OSCURO, F, agentePos, IMG, habla, FIN, LOOP, TL };
  // ---- estilo ESTUDIO: Nyx sola sobre fondo oscuro (cúpula alrededor del estrado) ----
  let EST = null;
  function estudio(c) {
    if (!G.estudio) return; const T3 = __r.THREE;
    if (!EST) {
      const o = G.estudio, cv = Object.assign(document.createElement('canvas'), { width: 64, height: 512 }), q = cv.getContext('2d');
      const gr = q.createLinearGradient(0, 0, 0, 512); gr.addColorStop(0, o.arriba || '#05060a'); gr.addColorStop(.5, o.medio || '#141a2e'); gr.addColorStop(1, o.abajo || '#020203'); q.fillStyle = gr; q.fillRect(0, 0, 64, 512);
      const tx = new T3.CanvasTexture(cv); tx.colorSpace = T3.SRGBColorSpace;
      EST = new T3.Group();
      const esf = new T3.Mesh(new T3.SphereGeometry(o.r || 4.6, 48, 32), new T3.MeshBasicMaterial({ map: tx, side: T3.BackSide, toneMapped: false, fog: false }));
      esf.position.y = 1.5; EST.add(esf);
      const suelo = new T3.Mesh(new T3.CircleGeometry(o.r || 4.6, 48), new T3.MeshStandardMaterial({ color: 0x050507, roughness: .35, metalness: .6 }));
      suelo.rotation.x = -Math.PI / 2; suelo.position.y = .02; EST.add(suelo);
      const l1 = new T3.PointLight(new T3.Color(o.luz || '#ff2d3f'), o.fuerza || 18, 7); l1.position.set(-1.6, 2.4, -1.2); EST.add(l1);
      const l2 = new T3.PointLight(new T3.Color(o.luz2 || '#5ce8ff'), (o.fuerza || 18) * .8, 7); l2.position.set(1.7, 2.1, -1.0); EST.add(l2);
      const l3 = new T3.PointLight(0xffffff, (o.fuerza || 18) * .5, 6); l3.position.set(0, 2.2, 2.2); EST.add(l3);
      __r.scene.add(EST);
    }
    const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0 }, on = c.estudio !== false;
    EST.position.set(M.x, 0, -4.8 + M.z); EST.visible = on;
    // esconder todo lo que no sea Nyx, luces o el estudio (y devolverlo al salir)
    if (!EST.ocultos) { EST.ocultos = []; let o = n && n.root;
      while (o && o.parent) { for (const h of o.parent.children) if (h !== o && h !== EST && !h.isLight && h.visible) EST.ocultos.push(h); o = o.parent; } }
    for (const h of EST.ocultos) h.visible = !on;
  }
  // ---------- FOTOGRAMA ----------
  window.__desfase = ((G.hora ?? 22.4) - 7.6) * 3600000; let luz = false;
  const HORAS = (G.horas || []).map(([r, v]) => [at(r), v]); let horaAct = G.hora ?? 22.4;
  window.__REEL = {
    FIN, CUTS,
    render(t, dt) {
      if (!luz) { luz = true; if (__r.luzDia) __r.luzDia(); if (window.__jager) window.__jager.g.visible = true; }
      if (HORAS.length) { let hh = G.hora ?? 22.4; for (const [tt, v] of HORAS) if (t >= tt) hh = v; if (hh !== horaAct) { horaAct = hh; window.__desfase = (hh - 7.6) * 3600000; if (__r.luzDia) __r.luzDia(); } }
      let x;
      if (G.solo2d) { // estilo sin 3D: todo dibujado en 2D (mucho más rápido)
        const cv = __P.out || (__P.out = Object.assign(document.createElement('canvas'), { width: W, height: H }));
        x = cv.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.filter = 'none';
        G.fondo(x, t, h);
      } else {
        const c = camara(t);
        __P.nivel(c.nivel); window.__sinTags = true;
        estudio(c);
        __P.cam(c.pos, c.tg, c.fov, 0);
        agentes(t); window.__antiNyx();
        x = __P.frame(dt * 1000);
      }
      // contraste para que salten personaje y texto
      const vig = x.createRadialGradient(W / 2, H * .55, H * .25, W / 2, H * .55, H * .75); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.42)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gb = x.createLinearGradient(0, 1150, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.66)'); x.fillStyle = gb; x.fillRect(0, 1150, W, H - 1150);
      const enBucle = t > FIN - LOOP;
      if (G.extra && !enBucle) G.extra(x, t, h);
      tarjetas(x, enBucle ? -1 : t);
      lista(x, t, enBucle ? 0 : 1 - lin(t, PR_T - .2, PR_T) * (t < PR_FIN ? 1 : 0));
      // gancho al principio y otra vez en el bucle final (para que al repetirse parezca continuación)
      if (t < GA_FIN) gancho(x, t, 1 - lin(t, GA_FIN - .2, GA_FIN), true);
      if (enBucle) gancho(x, t, lin(t, FIN - LOOP, FIN - LOOP + .15), false);
      serie(x, enBucle ? 0 : t < GA_FIN ? 0 : lin(t, GA_FIN, GA_FIN + .3) * (1 - lin(t, PR_T - .2, PR_T) * (t < PR_FIN ? 1 : 0)));
      pregunta(x, t);
      if (!enBucle) subs(x, t);
      if (TL.provisional) txt(x, 'VOZ PROVISIONAL', W - 20, H - 30, { size: 26, align: 'right', color: 'rgba(255,255,255,.5)' });
      return true;
    },
  };
  // ---------- SONIDOS ----------
  const EV = [{ k: 'impact', t: 0 }];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .4 }));
  TA.forEach(c => EV.push({ k: 'pop', t: c.t0, f: 500 + 400 * hash(c.t0) }));
  TA.filter(c => c.tachar).forEach(c => EV.push({ k: 'glitch', t: at(c.tachar) }));
  LI.forEach(i => EV.push({ k: 'ding', t: i.t0 }));
  ZOOMS.forEach(z => EV.push({ k: 'impact', t: z, suave: true }));
  EV.push({ k: 'tono', t: PR_T + .3 });
  EV.push({ k: 'whoosh', t: FIN - LOOP, d: .4 });
  for (const e of (G.sonidos || [])) EV.push({ ...e, t: at(e.a) });
  window.__REEL.EV = EV;
})();
