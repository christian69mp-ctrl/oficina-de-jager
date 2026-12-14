// Reel 8 · «Nyx despide a un empleado» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const SEGS = [
    { t0: 0, t1: T(2) - .05, nivel: 'p1', keys: [K(0, [-.6, NYXK, 0], NYX), K(T(2) - .05, [-.1, NYXK, 0], NYX)] },
    { t0: T(2) - .05, t1: T(3) - .05, nivel: 'p1', keys: [K(T(2) - .05, [-4, 26, 16], [0, 0, 0], 56), K(T(3) - .05, [3, 22, 14], [0, 0, 0], 54)] },
    { t0: T(3) - .05, t1: T(4) - .05, nivel: 'p1', keys: [K(T(3) - .05, [7.2, 3.6, -0.4], [9.6, 1.0, -4.6], 56), K(T(4) - .05, [8.6, 3.0, -1.4], [9.6, 1.1, -4.6], 50)] },
    { t0: T(4) - .05, t1: T(5) - .05, nivel: 'p1', keys: [K(T(4) - .05, [12.2, 3.6, -0.4], [14.6, 1.0, -4.6], 56), K(T(5) - .05, [13.6, 3.0, -1.4], [14.6, 1.1, -4.6], 50)] },
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', keys: [K(T(5) - .05, [8.0, 3.3, 7.6], [9.8, 1.0, 4.2], 56), K(T(6) - .05, [9.2, 2.8, 7.2], [9.8, 1.1, 4.2], 50)] },
    { t0: T(6) - .05, t1: T(7) - .05, nivel: 'p1', keys: [K(T(6) - .05, [-13.8, 3.4, 7.6], [-12, 1.0, 4.2], 56), K(T(7) - .05, [-12.8, 2.9, 7.0], [-12, 1.1, 4.2], 48)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'p1', keys: [K(T(7) - .05, [-12.6, 2.5, 6.4], [-12, 1.2, 4.2], 42), K(T(8) - .05, [-12.4, 2.3, 5.9], [-12, 1.25, 4.2], 36)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'p1', keys: [K(T(8) - .05, [.4, NYXK, 0], NYX), K(T(9) - .05, [.1, NYXK, 0], NYX)] },
    { t0: T(9) - .05, t1: T(10) - .05, nivel: 'p1', keys: [K(T(9) - .05, [-12.8, 2.9, 7.0], [-12, 1.1, 4.2], 48), K(T(10) - .05, [-13.6, 3.3, 7.4], [-12, 1.0, 4.2], 54)] },
    { t0: T(10) - .05, t1: FIN + 1, nivel: 'p1', keys: [K(T(10) - .05, [-.35, NYXK, 0], NYX), K(FIN + 1, [.2, NYXK, 0], NYX)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0);
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
    const k = s.keys; let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
    const u = cl((t - k[i].t) / Math.max(1e-3, k[i + 1].t - k[i].t));
    const g = j => k[Math.max(0, Math.min(k.length - 1, j))];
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
    for (const id in A) { const a = A[id]; const s = (id === 'max' && t >= T(9) - .1) ? 'Reprogramando…' : STATUS[id]; if (s && a.status !== s && a.action) { a.action.status = s; a.setStatus(s, '#5ce8ff'); } }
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
  const COLORES = { despedir: '#ff3355', sobra: '#ff3355', queda: '#2fe39a', poco: '#f7b955', recoge: '#ff3355', broma: '#ffcc33', reprograma: '#5ce8ff', comentarios: '#ffcc33' };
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
  // expediente de un empleado
  function expediente(x, q, X, Y, k, a = 1) {
    if (k <= 0 || a <= 0) return; const w = 880, h = 250; x.save(); x.globalAlpha = a; x.translate(X, Y); x.scale(back(k), back(k));
    rrect(x, -w / 2, -h / 2, w, h, 30); x.fillStyle = '#fdf6e3'; x.fill(); x.fillStyle = q.col; rrect(x, -w / 2, -h / 2, 22, h, 11); x.fill();
    x.fillStyle = '#8a7f6a'; x.font = F(28, 800); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('📁 EXPEDIENTE', -w / 2 + 50, -h / 2 + 40);
    x.fillStyle = '#111'; x.font = F(72, 900); x.fillText(q.n.toUpperCase(), -w / 2 + 50, -h / 2 + 108);
    x.fillStyle = '#555'; x.font = F(34, 700); x.fillText(q.rol, -w / 2 + 50, -h / 2 + 168);
    x.fillStyle = q.col; x.font = F(32, 900); x.fillText(q.dato, -w / 2 + 50, -h / 2 + 214); x.restore();
  }
  // sello que cae sobre el expediente
  function sello(x, s, col, X, Y, t, t0, a = 1) {
    if (t < t0 || a <= 0) return; const k = lin(t, t0, t0 + .18), sc = 2.4 - 1.4 * eout(k);
    x.save(); x.globalAlpha = a * Math.min(1, k * 3); x.translate(X, Y); x.rotate(-.16); x.scale(sc, sc); x.font = F(70, 900);
    const w = x.measureText(s).width + 70; x.lineWidth = 10; x.strokeStyle = col; rrect(x, -w / 2, -58, w, 116, 18); x.stroke();
    x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 4); x.restore();
  }
  const EXP = {
    3: { n: 'Nora', rol: 'Guionista', dato: '⏱ 0 guiones entregados tarde', col: '#f0a05a' },
    4: { n: 'Gema', rol: 'Miniaturas', dato: '🎯 Miniaturas que enganchan', col: '#5b9dff' },
    5: { n: 'Tito', rol: 'Títulos y SEO', dato: '🏷️ 30 títulos · vídeo de 10 s', col: '#2fe39a' },
    6: { n: 'Max', rol: 'Ideas y documentación', dato: '📝 Lo apunta todo. TODO.', col: '#2fe39a' },
  };
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      const c = camara(t), s = c.s, pos = c.pos;
      __P.nivel(s.nivel); window.__sinTags = true;
      __P.cam(pos, c.tg, c.fov, 0);
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(g, 0, 0, W, H);
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.35)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // tensión: tinte rojo en el despido
      const rojo = Math.max(lin(t, T(7) - .1, T(7) + .4) * (1 - lin(t, T(8) - .1, T(8) + .2)), t < T(2) ? .35 * lin(t, .8, 1.6) : 0);
      if (rojo > 0) { const gr = x.createRadialGradient(W / 2, H / 2, H * .2, W / 2, H / 2, H * .75); gr.addColorStop(0, 'rgba(255,0,40,0)'); gr.addColorStop(1, `rgba(255,0,40,${.45 * rojo})`); x.fillStyle = gr; x.fillRect(0, 0, W, H); }
      // ---- 1. gancho ----
      if (t < T(2) - .05) { const d = pw(1, 'despedir'); if (d && t >= d.t0) pill(x, '🚨 DESPIDO EN LA OFICINA', W / 2, 420, { size: 60, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.04, sc: back(lin(t, d.t0, d.t0 + .3)), a: 1 - lin(t, T(2) - .3, T(2) - .05) }); }
      // ---- 2. once empleados, uno sobra ----
      if (t >= T(2) - .05 && t < T(3) - .05) { const o = 1 - lin(t, T(3) - .3, T(3) - .05), on = pw(2, 'once'), so = pw(2, 'sobra');
        x.fillStyle = `rgba(4,6,14,${.35 * o})`; x.fillRect(0, 0, W, H);
        if (on && t >= on.t0) txt(x, '11 EMPLEADOS', W / 2, 640, { size: 110, color: '#fff', stroke: '#000', sw: 14, sc: back(lin(t, on.t0, on.t0 + .3)), a: o });
        if (so && t >= so.t0) txt(x, '1 SOBRA', W / 2, 790, { size: 130, color: '#ff3355', stroke: '#000', sw: 14, glow: '#ff3355', sc: back(lin(t, so.t0, so.t0 + .3)), a: o });
        const ys = 300 + ((t - T(2)) / (T(3) - T(2))) * 1300; x.save(); x.globalAlpha = .6 * o; x.fillStyle = '#ff3355'; x.shadowColor = '#ff3355'; x.shadowBlur = 30; x.fillRect(0, ys, W, 6); x.restore(); }
      // ---- 3. expedientes ----
      [3, 4, 5, 6].forEach(f => { if (t < T(f) - .05 || t >= T(f + 1) - .05) return; const q = EXP[f], o = 1 - lin(t, T(f + 1) - .3, T(f + 1) - .05);
        expediente(x, q, W / 2, 1180, lin(t, T(f) - .05, T(f) + .3), o);
        const sq = TL.palabras.find(p => p.f === f && p.w.toLowerCase().startsWith('queda'));
        if (f === 5) { const pp = pw(5, 'poco'); if (sq) sello(x, pp && t >= pp.t0 ? 'SE QUEDA… POR POCO' : 'SE QUEDA', pp && t >= pp.t0 ? '#f7b955' : '#16a34a', W / 2 + 60, 1105, t, sq.t0 - .1, o); if (pp && t >= pp.t0) txt(x, '😬', W - 150, 980, { font: '120px "Noto Color Emoji"', sc: back(lin(t, pp.t0, pp.t0 + .3)), a: o }); }
        else if (sq) sello(x, 'SE QUEDA ✓', '#16a34a', W / 2 + 200, 1105, t, sq.t0 - .1, o);
        if (f === 6) { const pi = pw(6, 'pienso'); if (pi && t >= pi.t0 - .1) { x.save(); x.globalAlpha = o; x.translate(W / 2, 620); x.rotate(.03); x.scale(back(lin(t, pi.t0 - .1, pi.t0 + .2)), back(lin(t, pi.t0 - .1, pi.t0 + .2)));
          rrect(x, -380, -110, 760, 220, 16); x.fillStyle = '#fff59d'; x.fill(); x.fillStyle = '#333'; x.font = F(34, 800); x.textAlign = 'left'; x.textBaseline = 'middle';
          x.fillText('📝 Notas de Max, 10:42', -340, -55); x.font = '700 40px "Caveat", "Comic Sans MS", cursive'; x.fillStyle = '#1e3a8a'; x.fillText('«Nyx está pensando en… 🤔', -340, 10); x.fillText('…despedir a alguien»', -340, 62); x.restore(); } } });
      // ---- 4. Max, recoge tus cosas ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const re = pw(7, 'recoge'), o = 1 - lin(t, T(8) - .25, T(8) - .05);
        if (re) { sello(x, 'DESPEDIDO ✗', '#ff3355', W / 2, 1150, t, re.t0, o); if (t >= re.t0 + .3) txt(x, '📦', W / 2, 820, { font: '170px "Noto Color Emoji"', sc: back(lin(t, re.t0 + .3, re.t0 + .6)), a: o }); } }
      // ---- 5. es broma ----
      if (t >= T(8) - .05 && t < T(9) - .05) { const b = pw(8, 'broma'); if (b && t >= b.t0 - .05) pill(x, '😂 ES BROMA', W / 2, 430, { size: 70, bg: '#ffcc33', color: '#06080f', glow: '#ffcc33', rot: -.05, sc: back(lin(t, b.t0 - .05, b.t0 + .25)) }); }
      // ---- 6. se le reprograma ----
      if (t >= T(9) - .05 && t < T(10) - .05) { const k = eout(lin(t, T(9), T(9) + 1.3)), o = 1 - lin(t, T(10) - .3, T(10) - .05), listo = k >= .999;
        const gl = (1 - lin(t, T(9) - .05, T(9) + .5)); if (gl > 0) for (let i = 0; i < 8; i++) { const yy = hash(i + Math.floor(t * 30)) * H; x.fillStyle = `rgba(${i % 2 ? '92,232,255' : '255,46,99'},${.35 * gl})`; x.fillRect(0, yy, W, 8 + 30 * hash(i * 7)); }
        x.save(); x.globalAlpha = o; x.translate(W / 2, 1180); rrect(x, -420, -110, 840, 220, 30); x.fillStyle = 'rgba(8,10,18,.9)'; x.fill(); x.lineWidth = 4; x.strokeStyle = listo ? '#2fe39a' : '#5ce8ff'; x.stroke();
        x.fillStyle = listo ? '#2fe39a' : '#5ce8ff'; x.font = F(44, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(listo ? '✅ MAX 2.0 · LISTO' : '⚙️ REPROGRAMANDO A MAX…', 0, -40);
        rrect(x, -360, 20, 720, 40, 20); x.fillStyle = 'rgba(255,255,255,.15)'; x.fill(); rrect(x, -360, 20, Math.max(40, 720 * k), 40, 20); x.fillStyle = listo ? '#2fe39a' : '#5ce8ff'; x.fill();
        x.fillStyle = '#fff'; x.font = `800 30px ${MONO}`; x.fillText(Math.round(k * 100) + '%', 0, 41); x.restore(); }
      // ---- cierre ----
      if (t >= T(10) - .05) { const e0 = T(10), k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, '¿A quién habrías', W / 2, 600, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'despedido tú? 🤔', W / 2, 710, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        const co = pw(10, 'leo'); const t2 = co ? co.t0 - .3 : e0 + 1.8;
        txt(x, 'Te leo en comentarios 👇', W / 2, 850, { size: 58, color: '#ffcc33', a: lin(t, t2, t2 + .3) });
        const pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA EL PRÓXIMO', W / 2, 1000, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, t2 + .4, t2 + .7), sc: back(lin(t, t2 + .4, t2 + .75)) * pu }); }
      if (t < T(10)) pill(x, 'LA OFICINA DE IA · EP. 8', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < T(10) - .05) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  { const d = pw(1, 'despedir'); if (d) EV.push({ k: 'impact', t: d.t0, suave: true }); EV.push({ k: 'alarma', t: .9, d: 1.4 }); }
  { const on = pw(2, 'once'), so = pw(2, 'sobra'); if (on) EV.push({ k: 'pop', t: on.t0, f: 600 }); if (so) EV.push({ k: 'impact', t: so.t0, suave: true }); }
  [3, 4, 5, 6].forEach(f => { EV.push({ k: 'papel', t: T(f) }); const sq = TL.palabras.find(p => p.f === f && p.w.toLowerCase().startsWith('queda')); if (sq) EV.push({ k: 'sello', t: sq.t0 - .1 + .15 }); });
  { const pp = pw(5, 'poco'); if (pp) EV.push({ k: 'pop', t: pp.t0, f: 400 }); const pi = pw(6, 'pienso'); if (pi) EV.push({ k: 'pop', t: pi.t0 - .1, f: 900 }); }
  { const re = pw(7, 'recoge'); if (re) { EV.push({ k: 'sello', t: re.t0 + .15 }); EV.push({ k: 'impact', t: re.t0 + .15 }); } }
  { const b = pw(8, 'broma'); if (b) { EV.push({ k: 'ding', t: b.t0 }); EV.push({ k: 'risas', t: b.t0 + .05, d: 1.2 }); } }
  EV.push({ k: 'glitch', t: T(9) - .05 }); EV.push({ k: 'contador', t: T(9), d: 1.3 }); EV.push({ k: 'ding', t: T(9) + 1.3 });
  EV.push({ k: 'whoosh', t: T(10) + .05, d: .5 });
  window.__REEL.EV = EV;
})();
