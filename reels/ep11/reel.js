// Reel 11 · «Amigo invisible entre 11 IAs» (especial Navidad) — cámara, sucesos y animaciones dibujadas encima (1080×1920)
// Necesita: window.__TL (timeline.json), __r (plató) y __P (ctl.js)
(() => {
  const TL = window.__TL, W = 1080, H = 1920;
  const FR = {}; for (const f of TL.frases) FR[f.i] = f;
  const FIN = TL.fin;
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (t, a, b) => cl((t - a) / (b - a));
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eout = x => 1 - Math.pow(1 - x, 3);
  const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  const T = i => FR[i].t0, E = i => FR[i].t1, Q = i => FR[i].quien;
  const pw = (f, w) => TL.palabras.find(p => p.f === f && p.w.toLowerCase().replace(/[¡!¿?.,:…]/g, '') === w);
  const ENV = TL.env || [], env = t => ENV[Math.max(0, Math.floor(t * 30))] || 0;
  const habla = t => { const f = TL.frases.find(f => t >= f.t0 - .03 && t <= f.t1 + .05); return f ? f.quien : null; };
  // ---------- CÁMARA ----------
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const NYX = [0, 2.5, -4.8], NYXK = 'nyx';
  const PW = (f, w, d) => (pw(f, w) || { t0: d, t1: d + .3 });
  const C1 = PW(1, 'entre', T(1) + 1.6).t0 - .1, DET = PW(2, 'detector', T(2) + 2.4).t0 - .15;
  const SEGS = [
    { t0: 0, t1: C1, nivel: 'p1', keys: [K(0, [-1.0, 0.75, -3.0], [-3, 0.8, -6.4], 52), K(C1, [-1.3, 2.9, -3.3], [-3, 3.0, -6.6], 52)] },
    { t0: C1, t1: T(2) - .05, nivel: 'p1', keys: [K(C1, [-3, 21, 13], [0, 0, -.5], 56), K(T(2) - .05, [1.5, 17.5, 11], [0, 0, -.5], 54)] },
    { t0: T(2) - .05, t1: DET, nivel: 'p1', keys: [K(T(2) - .05, [11.1, 2.7, 7.0], [11.9, 1.3, 4.2], 46), K(DET, [11.4, 2.45, 6.3], [11.9, 1.3, 4.2], 42)] },
    { t0: DET, t1: T(3) - .05, nivel: 'p1', keys: [K(DET, [8.0, 3.3, 7.6], [9.8, 1, 4.2], 50), K(T(3) - .05, [8.7, 2.6, 6.5], [9.8, 1.1, 4.2], 46)] },
    { t0: T(3) - .05, t1: T(4) - .05, nivel: 'p1', keys: [K(T(3) - .05, [12.2, 3.6, -0.4], [14.6, 1, -4.6], 52), K(T(4) - .05, [13.1, 2.8, -1.7], [14.6, 1.1, -4.6], 46)] },
    { t0: T(4) - .05, t1: T(5) - .05, nivel: 'p1', keys: [K(T(4) - .05, [1.6, 3.4, 0.2], [0, 1, 3.7], 52), K(T(5) - .05, [0.9, 2.7, 1.3], [0, 1.1, 3.7], 46)] },
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', keys: [K(T(5) - .05, [-13.8, 3.4, 7.6], [-12, 1, 4.2], 52), K(T(6) - .05, [-13.0, 2.7, 6.5], [-12, 1.1, 4.2], 46)] },
    { t0: T(6) - .05, t1: T(7) - .05, nivel: 'p1', keys: [K(T(6) - .05, [-12.6, 4.3, -1.0], [-14.2, 1.2, -4.6], 52), K(T(7) - .05, [-13.2, 3.4, -2.0], [-14.2, 1.3, -4.6], 46)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'p1', keys: [K(T(7) - .05, [0.75, 'nyxt', 4.6], NYX), K(T(8) - .05, [0.95, 'nyxt', 4.1], NYX)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'p1', keys: [K(T(8) - .05, [2.2, 2.5, -0.4], [-2.4, 1.7, -6.3], 50), K(T(9) - .05, [0.2, 2.1, -2.4], [-3, 1.9, -6.6], 50)] },
    { t0: T(9) - .05, t1: T(10) - .05, nivel: 'edificio', keys: [K(T(9) - .05, [-15, 10.5, 27], [0, 7.2, 2], 46), K(T(10) - .05, [-34, 17, 60], [0, 6.2, 0], 48)] },
    { t0: T(10) - .05, t1: FIN + 1, nivel: 'p1', keys: [K(T(10) - .05, [0.8, 'nyxt', 4.4], NYX), K(FIN + 1, [0.6, 'nyxt', 4.0], NYX)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0);
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
    const k = s.keys; let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
    const u = cl((t - k[i].t) / Math.max(1e-3, k[i + 1].t - k[i].t));
    const g = j => k[Math.max(0, Math.min(k.length - 1, j))];
    if (k[i].p[1] === 'nyxt') { const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0 }, f = window.__nyxF || (window.__nyxF = { x: M.x, z: M.z });
      f.x += (M.x - f.x) * .15; f.z += (M.z - f.z) * .15; const cx = f.x, cz = -4.8 + f.z, a = k[i].p[0] + (k[i + 1].p[0] - k[i].p[0]) * eio(u), d = k[i].p[2] + (k[i + 1].p[2] - k[i].p[2]) * eio(u);
      return { s, pos: [cx + Math.sin(a) * d, 1.9, cz + Math.cos(a) * d], tg: [cx - .55, 1.5, cz - .2], fov: 40 }; }
    if (k[i].p[1] === NYXK) { // plano de Nyx: órbita lenta alrededor de donde esté ella
      const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0 }, f = window.__nyxF || (window.__nyxF = { x: M.x, z: M.z });
      f.x += (M.x - f.x) * .15; f.z += (M.z - f.z) * .15; const cx = f.x, cz = -4.8 + f.z;
      // la cámara se queda delante de ella (sigue hacia dónde mira, con suavidad)
      let dy = (M.yaw || 0) - (f.yaw ?? (f.yaw = M.yaw || 0)); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.yaw += dy * .05;
      const a = f.yaw + k[i].p[0] + (k[i + 1].p[0] - k[i].p[0]) * eio(u);
      return { s, pos: [cx + Math.sin(a) * 4.6, 1.95, cz + Math.cos(a) * 4.6], tg: [cx, 1.42, cz], fov: 40 };
    }
    return { s, pos: cr(g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p, u), tg: cr(g(i - 1).g, g(i).g, g(i + 1).g, g(i + 2).g, u), fov: k[i].fov + (k[i + 1].fov - k[i].fov) * eio(u) };
  }
  // ---------- EMPLEADOS Y NYX ----------
  const STATUS = { nora: 'Escribiendo el guion', gema: 'Diseñando miniaturas', tito: 'Probando títulos', paco: 'Programando vídeos', iris: 'Comprobando datos', lia: 'Buscando tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; const s = STATUS[id]; if (s && a.status !== s && a.action) { a.action.status = s; a.setStatus(s, '#5ce8ff'); } }
    __P.hablar(habla(t) === 'nyx');
  }
  window.__antesRender = () => { const t = window.__tReel || 0; { const n = __r.nyx3d; if (n && n.mats) for (const m of n.mats) if (m.uniforms) { m.uniforms.uRuido.value = .02; m.uniforms.uOp.value = .95; } } if (habla(t) === 'nyx') { const e = env(t), r = __r; r.holoLight.intensity += 7 * e; } };
  // ---------- dibujo ----------
  const F = (sz, w = 900, fam = '"Inter Display", Inter, sans-serif') => `${w} ${sz}px ${fam}`;
  const MONO = '"JetBrains Mono", monospace';
  function txt(x, s, X, Y, o = {}) {
    x.save(); x.translate(X, Y); if (o.rot) x.rotate(o.rot); if (o.sc != null) x.scale(o.sc, o.sc);
    x.globalAlpha = o.a == null ? 1 : o.a; x.font = o.font || F(o.size || 90); x.textAlign = o.align || 'center'; x.textBaseline = 'middle';
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = o.blur || 30; }
    if (o.stroke) { x.lineJoin = 'round'; x.lineWidth = o.sw || 14; x.strokeStyle = o.stroke; x.strokeText(s, 0, 0); }
    x.fillStyle = o.color || '#fff'; x.fillText(s, 0, 0);
    if (o.glow) { x.shadowBlur = 0; x.fillText(s, 0, 0); }
    x.restore();
  }
  function rrect(x, X, Y, w, h, r) { x.beginPath(); x.moveTo(X + r, Y); x.arcTo(X + w, Y, X + w, Y + h, r); x.arcTo(X + w, Y + h, X, Y + h, r); x.arcTo(X, Y + h, X, Y, r); x.arcTo(X, Y, X + w, Y, r); x.closePath(); }
  function pill(x, s, X, Y, o = {}) {
    x.save(); x.font = o.font || F(o.size || 46, 800); const w = x.measureText(s).width + (o.pad || 44) * 2, h = (o.size || 46) * 1.75;
    x.translate(X, Y); if (o.rot) x.rotate(o.rot); if (o.sc != null) x.scale(o.sc, o.sc); x.globalAlpha = o.a == null ? 1 : o.a;
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = 28; }
    rrect(x, -w / 2, -h / 2, w, h, h / 2); x.fillStyle = o.bg || '#111'; x.fill(); x.shadowBlur = 0;
    if (o.border) { x.lineWidth = 5; x.strokeStyle = o.border; x.stroke(); }
    x.fillStyle = o.color || '#fff'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 3); x.restore(); return w;
  }
  const COLORES = { invisible: '#ff4d5e', once: '#ffd34d', mentiras: '#ff4d5e', rojas: '#ff4d5e', clic: '#5ce8ff', pausa: '#ffd34d', errores: '#2fe39a', libre: '#ffd34d', navidad: '#ff4d5e', decorar: '#2fe39a', comentarios: '#ffd34d', equipo: '#ffd34d' };
  const GR = [];
  { let g = [];
    TL.palabras.forEach((w, i) => { const nx = TL.palabras[i + 1]; g.push(w); const corte = /[.,:!?…]$/.test(w.w) || g.length >= 3 || !nx || nx.f !== w.f || nx.t0 - w.t1 > .1; if (corte) { GR.push(g); g = []; } }); }
  function subs(x, t) {
    const gi = GR.findIndex((g, i) => t >= g[0].t0 - .04 && t < (GR[i + 1] && GR[i + 1][0].f === g[0].f ? GR[i + 1][0].t0 - .04 : g[g.length - 1].t1 + .25));
    if (gi < 0) return; const g = GR[gi], jefe = g[0].quien === 'jefe';
    const Y = 1560, size = 70; x.save(); x.font = F(size);
    const pal = g.map(w => w.w.toUpperCase()); const ws = pal.map(p => x.measureText(p).width); const gap = 26;
    let total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let esc = Math.min(1, 940 / total);
    const ap = eout(lin(t, g[0].t0 - .04, g[0].t0 + .1)); let X = W / 2 - total * esc / 2;
    x.restore();
    pill(x, jefe ? 'JEFE' : 'NYX', W / 2, Y - 88, { size: 28, bg: jefe ? '#ffcc33' : '#5ce8ff', color: '#06080f', a: .95 });
    g.forEach((w, i) => {
      const k = w.w.toLowerCase().replace(/[¡!¿?.,:…]/g, ''); const act = t >= w.t0 - .02 && t < w.t1 + .05; const dicha = t >= w.t0 - .02;
      const pop = act ? 1 + .14 * Math.sin(Math.PI * lin(t, w.t0 - .02, w.t0 + .16)) : 1;
      const col = COLORES[k] || (act ? (jefe ? '#ffe14d' : '#8ff3ff') : '#ffffff');
      txt(x, pal[i], X + ws[i] * esc / 2, Y, { size, sc: esc * (1 + (pop - 1) * .4) * (.85 + .15 * eout(ap)), stroke: 'rgba(0,0,0,.85)', sw: 12, color: col, a: dicha ? 1 : .55 });
      X += (ws[i] + gap) * esc;
    });
  }
  function chispas(x, X, Y, k, col) {
    if (k <= 0 || k >= 1) return; x.save();
    x.globalAlpha = 1 - k; x.strokeStyle = col; x.lineWidth = 8 * (1 - k); x.beginPath(); x.arc(X, Y, 20 + 110 * eout(k), 0, 7); x.stroke();
    for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + hash(X + i) , d = 30 + 150 * eout(k); x.fillStyle = i % 2 ? '#fff' : col; x.beginPath(); x.arc(X + Math.cos(an) * d, Y + Math.sin(an) * d, 7 * (1 - k), 0, 7); x.fill(); }
    x.restore();
  }
  function proy(id, dy = 2.0) { const a = __r.agents[id]; const v = a.pos.clone(); v.y += dy; v.project(__r.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; }
  // ---------- NAVIDAD: caja de regalo, confeti y nieve en pantalla ----------
  const ROJO = '#e8213a', ORO = '#ffd34d', VERDE = '#1fbf6a';
  function confeti(x, X, Y, k, seed = 1) {
    if (k <= 0 || k >= 1) return; x.save();
    const cols = [ROJO, ORO, VERDE, '#fff', '#5ce8ff'];
    for (let i = 0; i < 34; i++) { const an = -Math.PI / 2 + (hash(seed * 31 + i) - .5) * 2.6, v = 380 + 520 * hash(seed + i * 7), g = 900;
      const px = X + Math.cos(an) * v * k * .9, py = Y + Math.sin(an) * v * k + g * k * k * .9;
      x.globalAlpha = 1 - lin(k, .6, 1); x.fillStyle = cols[i % 5]; x.translate(px, py); x.rotate(k * 12 * hash(i + seed)); x.fillRect(-9, -5, 18, 10); x.setTransform(1, 0, 0, 1, 0, 0); }
    x.restore();
  }
  // caja: k = 0 cerrada; 0..1 la tapa salta y sale el regalo
  function caja(x, X, Y, a, k, col = ROJO, esc = 1) {
    if (a <= 0) return; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(esc, esc);
    const sh = k <= 0 ? Math.sin(performance.now ? 0 : 0) : 0;
    x.shadowColor = 'rgba(0,0,0,.45)'; x.shadowBlur = 30; rrect(x, -120, -40, 240, 180, 16); x.fillStyle = col; x.fill(); x.shadowBlur = 0;
    x.fillStyle = ORO; x.fillRect(-18, -40, 36, 180);
    // tapa
    const ky = eout(lin(k, 0, .6)), kr = lin(k, 0, .7);
    x.save(); x.translate(-60 * kr, -40 - 260 * ky); x.rotate(-.9 * kr); x.globalAlpha = a * (1 - lin(k, .55, .8));
    rrect(x, -134, -44, 268, 50, 12); x.fillStyle = col; x.fill(); x.fillStyle = ORO; x.fillRect(-18, -44, 36, 50);
    x.beginPath(); x.ellipse(-36, -60, 38, 20, -.4, 0, 7); x.ellipse(36, -60, 38, 20, .4, 0, 7); x.lineWidth = 14; x.strokeStyle = ORO; x.stroke(); x.restore();
    x.restore();
  }
  function nieve2d(x, t, a = 1, n = 70) {
    if (a <= 0) return; x.save(); x.fillStyle = '#fff';
    for (let i = 0; i < n; i++) { const s = 3 + 7 * hash(i * 3.1), v = 60 + 120 * hash(i * 1.7), px = (hash(i) * W + Math.sin(t * .8 + i) * 30) % W, py = ((hash(i * 9.3) * H + t * v) % (H + 40)) - 20;
      x.globalAlpha = a * (.35 + .5 * hash(i * 5.7)); x.beginPath(); x.arc(px, py, s, 0, 7); x.fill(); }
    x.restore();
  }
  function destellos(x, X, Y, t, R = 300, n = 10) {
    x.save(); for (let i = 0; i < n; i++) { const an = hash(i * 4.3) * 6.283, r = R * (.4 + .6 * hash(i * 2.9)), k = .5 + .5 * Math.sin(t * 5 + i * 1.7); if (k < .3) continue;
      const px = X + Math.cos(an) * r, py = Y + Math.sin(an) * r * .5, s = 14 * k; x.globalAlpha = k; x.fillStyle = '#fff6d0'; x.shadowColor = ORO; x.shadowBlur = 20;
      x.beginPath(); x.moveTo(px, py - s * 2); x.lineTo(px + s * .4, py); x.lineTo(px, py + s * 2); x.lineTo(px - s * .4, py); x.closePath(); x.fill(); x.beginPath(); x.moveTo(px - s * 2, py); x.lineTo(px, py + s * .4); x.lineTo(px + s * 2, py); x.lineTo(px, py - s * .4); x.closePath(); x.fill(); }
    x.restore();
  }
  // tarjeta de regalo: etiqueta PARA / DE, la caja se abre en «abre» y sale el regalo
  const REG = [
    { f: 2, de: 'IRIS', para: 'TITO', w: 'detector', emo: '🕵️', txt: 'DETECTOR DE MENTIRAS', col: '#ff4d5e' },
    { f: 3, de: '???', para: 'GEMA', w: 'flechas', emo: '🔴', txt: 'MÁS FLECHAS ROJAS', col: '#ff4d5e' },
    { f: 4, de: '???', para: 'RUI', w: 'clic', emo: '🖱️', txt: '1 CLIC', col: '#5ce8ff' },
    { f: 5, de: '???', para: 'MAX', w: 'botón', emo: '⏸️', txt: 'BOTÓN DE PAUSA', col: '#ffd34d' },
    { f: 6, de: '???', para: 'LEO', w: 'código', emo: '💻', txt: 'CÓDIGO SIN ERRORES', col: '#2fe39a' },
  ];
  for (const r of REG) r.abre = PW(r.f, r.w, T(r.f) + 1.4).t0 - .12;
  function tarjeta(x, t, r) {
    const t0 = T(r.f) - .05, t1 = T(r.f + 1) - .1; if (t < t0 || t >= t1) return; const o = 1 - lin(t, t1 - .25, t1);
    // etiqueta
    const de = r.f === 2 && t < DET;
    pill(x, de ? '🎁 DE: ' + r.de : '🎁 PARA: ' + r.para, W / 2, 400, { size: 54, bg: ROJO, color: '#fff', border: ORO, glow: ROJO, rot: -.03, sc: back(lin(t, de ? t0 : r.f === 2 ? DET : t0, (de ? t0 : r.f === 2 ? DET : t0) + .3)), a: o });
    if (!de && r.de !== '???') pill(x, 'DE: ' + r.de, W / 2, 505, { size: 34, bg: 'rgba(8,10,18,.85)', color: '#fff', border: 'rgba(255,255,255,.4)', a: o * lin(t, DET + .15, DET + .4) });
    if (!de && r.de === '???') pill(x, 'DE: 🤫 SECRETO', W / 2, 505, { size: 34, bg: 'rgba(8,10,18,.85)', color: '#fff', border: 'rgba(255,255,255,.4)', a: o * lin(t, t0 + .2, t0 + .45) });
    const k = lin(t, r.abre, r.abre + .55), ap = r.f === 2 ? lin(t, DET, DET + .25) : lin(t, t0 + .15, t0 + .4);
    caja(x, W / 2, 1200, o * ap * (1 - lin(k, .5, .85)), k, r.f % 2 ? '#1a7a46' : ROJO, back(ap));
    confeti(x, W / 2, 1170, lin(t, r.abre + .05, r.abre + 1.3), r.f);
    if (t >= r.abre + .1) { const kk = lin(t, r.abre + .1, r.abre + .45);
      txt(x, r.emo, W / 2, 1160, { font: '190px "Noto Color Emoji"', sc: back(kk), a: o });
      pill(x, r.txt, W / 2, 1330, { size: 62, bg: r.col, color: '#06080f', glow: r.col, rot: .02, sc: back(lin(t, r.abre + .2, r.abre + .5)), a: o }); }
  }
  // ---------- FOTOGRAMA ----------
  window.__desfase = (22.2 - 7.6) * 3600000; let luzLista = false;
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      if (!luzLista) { luzLista = true; if (__r.luzDia) __r.luzDia(); }
      const c = camara(t), s = c.s, pos = c.pos;
      __P.nivel(s.nivel); window.__sinTags = true;
      __P.cam(pos, c.tg, c.fov, 0);
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(g, 0, 0, W, H);
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.25)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.35)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- 1. gancho ----
      if (t < T(2) - .05) { const o = 1 - lin(t, T(2) - .3, T(2) - .05), on = PW(1, 'once', T(1) + 2);
        nieve2d(x, t, .8 * o);
        pill(x, '🎁 AMIGO INVISIBLE', W / 2, 440, { size: 72, bg: ROJO, color: '#fff', border: ORO, glow: ROJO, rot: -.04, sc: back(lin(t, .45, .75)), a: o });
        if (t >= on.t0 - .1) pill(x, 'ENTRE 11 IAs 🤖', W / 2, 570, { size: 60, bg: 'rgba(8,10,18,.9)', color: ORO, border: ORO, rot: .03, sc: back(lin(t, on.t0 - .1, on.t0 + .2)), a: o }); }
      // ---- regalos ----
      for (const r of REG) tarjeta(x, t, r);
      { const ll = pw(3, 'lloró'); if (ll && t >= ll.t0 - .1 && t < T(4) - .1) txt(x, '😭💛', W / 2, 640, { font: '120px "Noto Color Emoji"', sc: back(lin(t, ll.t0 - .1, ll.t0 + .2)), a: 1 - lin(t, T(4) - .35, T(4) - .1) }); }
      { const en = pw(4, 'enmarcado'); if (en && t >= en.t0 - .1 && t < T(5) - .1) { const k = eout(lin(t, en.t0 - .1, en.t0 + .3)), o = 1 - lin(t, T(5) - .35, T(5) - .1);
        x.save(); x.globalAlpha = o; x.lineWidth = 18; x.strokeStyle = ORO; x.shadowColor = ORO; x.shadowBlur = 30; const w = 520 * k, h = 200 * k; x.strokeRect(W / 2 - w / 2, 1330 - h / 2, w, h); x.restore(); destellos(x, W / 2, 1330, t, 320, 8); } }
      { const to = pw(5, 'tocado'); if (to && t >= to.t0 - .1 && t < T(6) - .1) { const o = 1 - lin(t, T(6) - .35, T(6) - .1); for (let i = 0; i < 4; i++) txt(x, '💡', W / 2 - 240 + i * 160, 650 - 30 * Math.sin(t * 4 + i), { font: '90px "Noto Color Emoji"', sc: back(lin(t, to.t0 - .1 + i * .08, to.t0 + .2 + i * .08)), a: o }); } }
      { const tr = pw(6, 'truco'); if (tr && t >= tr.t0 - .3 && t < T(7) - .1) pill(x, '🔍 ¿DÓNDE ESTÁ EL BUG?', W / 2, 630, { size: 48, bg: 'rgba(8,10,18,.9)', color: '#fff', border: '#2fe39a', sc: back(lin(t, tr.t0 - .3, tr.t0)), a: 1 - lin(t, T(7) - .35, T(7) - .1) }); }
      // ---- 7. ¿y a mí? ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const o = 1 - lin(t, T(8) - .3, T(8) - .05), li = PW(7, 'libre', T(7) + 2.4);
        pill(x, '¿Y A MÍ? 🥺', W / 2, 420, { size: 64, bg: '#c77dff', color: '#fff', glow: '#c77dff', rot: -.03, sc: back(lin(t, T(7) - .05, T(7) + .25)), a: o * (1 - lin(t, li.t0 - .5, li.t0 - .2)) });
        const ab = li.t0 - .5; caja(x, W / 2, 700, o * lin(t, T(7) + .6, T(7) + .9) * (1 - lin(t, ab + .3, ab + .5)), lin(t, ab, ab + .55), ROJO, back(lin(t, T(7) + .6, T(7) + .9)));
        confeti(x, W / 2, 680, lin(t, ab + .05, ab + 1.3), 9);
        if (t >= li.t0 - .2) { txt(x, '📅', W / 2, 640, { font: '170px "Noto Color Emoji"', sc: back(lin(t, li.t0 - .2, li.t0 + .15)), a: o });
          pill(x, '1 DÍA LIBRE', W / 2, 820, { size: 70, bg: ORO, color: '#06080f', glow: ORO, rot: .03, sc: back(lin(t, li.t0 - .1, li.t0 + .2)), a: o }); } }
      // ---- 8. decorar ----
      if (t >= T(8) - .05 && t < T(9) - .05) { const o = 1 - lin(t, T(9) - .3, T(9) - .05), de = PW(8, 'decorar', T(8) + .6);
        if (t >= de.t0 - .15) pill(x, '🎄 DECORADO POR NYX', W / 2, 430, { size: 62, bg: VERDE, color: '#fff', border: ORO, glow: VERDE, rot: -.03, sc: back(lin(t, de.t0 - .15, de.t0 + .15)), a: o }); }
      // ---- 9. Feliz Navidad ----
      if (t >= T(9) - .05 && t < T(10) - .05) { const o = 1 - lin(t, T(10) - .35, T(10) - .05), fe = PW(9, 'feliz', T(9)), eq = PW(9, 'equipo', T(9) + 1.6);
        nieve2d(x, t, .9 * o, 90);
        const k = lin(t, fe.t0 - .1, fe.t0 + .35); destellos(x, W / 2, 560, t, 420, 14);
        txt(x, 'FELIZ', W / 2, 470, { size: 170, color: '#fff3c4', stroke: '#5a0a12', sw: 18, glow: ORO, blur: 40, sc: back(k), a: o * k });
        txt(x, 'NAVIDAD', W / 2, 640, { size: 170, color: ORO, stroke: '#5a0a12', sw: 18, glow: ROJO, blur: 40, sc: back(lin(t, fe.t0 + .15, fe.t0 + .55)), a: o * lin(t, fe.t0 + .15, fe.t0 + .4) });
        if (t >= eq.t0 - .5) pill(x, '🎄 NYX Y TODO EL EQUIPO', W / 2, 800, { size: 50, bg: ROJO, color: '#fff', border: ORO, sc: back(lin(t, eq.t0 - .5, eq.t0 - .2)), a: o }); }
      // ---- cierre ----
      if (t >= T(10) - .05) { const e0 = T(10) - .05, k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H); nieve2d(x, t, .7 * k, 60);
        txt(x, '🎁', W / 2, 430, { font: '150px "Noto Color Emoji"', sc: back(lin(t, e0 + .05, e0 + .4)), a: k });
        txt(x, '¿Qué le regalarías tú', W / 2, 620, { size: 80, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'a una IA?', W / 2, 730, { size: 96, color: ORO, stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        txt(x, 'Te leo en comentarios 👇', W / 2, 870, { size: 54, color: '#fff', a: lin(t, e0 + .5, e0 + .8) });
        const t2 = e0 + 1.4, pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA MÁS', W / 2, 1010, { size: 46, bg: ROJO, color: '#fff', glow: ROJO, a: lin(t, t2, t2 + .3), sc: back(lin(t, t2, t2 + .35)) * pu }); }
      if (t < T(10) - .05) pill(x, '🎄 LA OFICINA DE IA · ESPECIAL NAVIDAD', W / 2, 190, { size: 32, bg: 'rgba(120,10,24,.75)', color: '#fff', border: 'rgba(255,211,77,.6)', a: lin(t, .2, .6) });
      if (t < T(10) - .05) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  EV.push({ k: 'cascabel', t: .45 }); { const on = PW(1, 'once', 2); EV.push({ k: 'pop', t: on.t0 - .1, f: 700 }); }
  for (const r of REG) { EV.push({ k: 'pop', t: r.f === 2 ? DET : T(r.f) + .1, f: 600 }); EV.push({ k: 'papel', t: r.abre }); EV.push({ k: 'brillo', t: r.abre + .1 }); }
  { const ll = pw(3, 'lloró'); if (ll) EV.push({ k: 'pop', t: ll.t0 - .1, f: 900 }); const en = pw(4, 'enmarcado'); if (en) EV.push({ k: 'ding', t: en.t0 - .1 }); const to = pw(5, 'tocado'); if (to) EV.push({ k: 'pop', t: to.t0, f: 1000 }); const tr = pw(6, 'truco'); if (tr) EV.push({ k: 'pop', t: tr.t0 - .3, f: 500 }); }
  { const li = PW(7, 'libre', T(7) + 2.4); EV.push({ k: 'pop', t: T(7), f: 800 }); EV.push({ k: 'papel', t: li.t0 - .5 }); EV.push({ k: 'brillo', t: li.t0 - .4 }); }
  { const de = PW(8, 'decorar', T(8) + .6); EV.push({ k: 'ding', t: de.t0 - .15 }); }
  { const fe = PW(9, 'feliz', T(9)); EV.push({ k: 'cascabel', t: fe.t0 - .2 }); EV.push({ k: 'impact', t: fe.t0 - .1, suave: true }); EV.push({ k: 'brillo', t: fe.t0 + .2 }); }
  EV.push({ k: 'whoosh', t: T(10) - .05, d: .5 });
  window.__REEL.EV = EV;
})();
