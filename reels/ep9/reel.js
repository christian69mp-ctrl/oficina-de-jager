// Reel 9 · «El empleado del mes» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const IRIS = T(7) - .05;
  const SEGS = [
    { t0: 0, t1: T(2) - .05, nivel: 'p1', keys: [K(0, [-.6, NYXK, 0], NYX), K(T(2) - .05, [-.1, NYXK, 0], NYX)] },
    { t0: T(2) - .05, t1: T(3) - .05, nivel: 'p1', keys: [K(T(2) - .05, [-4, 26, 16], [0, 0, 0], 56), K(T(3) - .05, [2, 23, 14], [0, 0, 0], 54)] },
    { t0: T(3) - .05, t1: T(4) - .05, nivel: 'p1', keys: [K(T(3) - .05, [-1.8, 3.4, 0.2], [-3.6, 1.0, 3.7], 56), K(T(4) - .05, [-2.8, 2.8, 1.0], [-3.6, 1.1, 3.7], 50)] },
    { t0: T(4) - .05, t1: T(5) - .05, nivel: 'p1', keys: [K(T(4) - .05, [12.4, 3.3, 7.6], [14, 1.0, 4.2], 56), K(T(5) - .05, [13.4, 2.8, 7.2], [14, 1.1, 4.2], 50)] },
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', keys: [K(T(5) - .05, [10.4, 3.3, 7.6], [11.9, 1.0, 4.2], 56), K(T(6) - .05, [11.4, 2.8, 7.2], [11.9, 1.1, 4.2], 50)] },
    { t0: T(6) - .05, t1: IRIS, nivel: 'p1', keys: [K(T(6) - .05, [-4, 26, 16], [0, 0, 0], 56), K(IRIS, [3, 21, 13], [0, 0, 0], 52)] },
    { t0: IRIS, t1: T(9) - .05, nivel: 'p1', keys: [K(IRIS, [11.3, 2.6, 6.6], [11.9, 1.25, 4.2], 44), K(T(9) - .05, [12.4, 2.3, 6.2], [11.9, 1.3, 4.2], 38)] },
    { t0: T(9) - .05, t1: T(10) - .05, nivel: 'edificio', keys: [K(T(9) - .05, [-26, 13, 44], [0, 7, 2], 46), K(T(10) - .05, [-14, 10.5, 27], [0, 8, 0], 44)] },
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
  const STATUS = { nora: 'Escribiendo el guion', gema: 'Diseñando miniaturas', tito: 'Probando títulos', paco: 'Montando el vídeo', iris: 'Comprobando datos', lia: 'Buscando tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; const s = (id === 'iris' && t >= T(7) - .1) ? 'Empleada del mes' : STATUS[id]; if (s && a.status !== s && a.action) { a.action.status = s; a.setStatus(s, '#ffcc33'); } }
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
  const COLORES = { premio: '#ffcc33', nominados: '#ffcc33', lía: '#5b9dff', paco: '#f0a05a', iris: '#c77dff', verdad: '#2fe39a', terraza: '#2fe39a', comentarios: '#ffcc33' };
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
  const NOM = [
    { n: 'LÍA', rol: 'Tendencias', dato: '📈 Encontró el tema antes que nadie', col: '#5b9dff', f: 3 },
    { n: 'PACO', rol: 'Productor', dato: '🎬 Nunca duerme (literal)', col: '#f0a05a', f: 4 },
    { n: 'IRIS', rol: 'Verificación de datos', dato: '🔍 La que nadie ve', col: '#c77dff', f: 5 },
  ];
  function nominado(x, q, X, Y, o = {}) {
    const w = o.w || 880, h = o.h || 230, sc = o.sc == null ? 1 : o.sc, a = o.a == null ? 1 : o.a; if (sc <= 0 || a <= 0) return;
    x.save(); x.translate(X, Y); x.scale(sc, sc); x.globalAlpha = a; if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = 50; }
    rrect(x, -w / 2, -h / 2, w, h, 30); x.fillStyle = o.gris ? 'rgba(20,22,30,.9)' : 'rgba(8,10,18,.9)'; x.fill(); x.shadowBlur = 0; x.lineWidth = o.glow ? 8 : 4; x.strokeStyle = o.gris ? 'rgba(255,255,255,.2)' : q.col; x.stroke();
    const c = o.gris ? '#6b7280' : q.col;
    x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillStyle = c; x.font = F(30, 900); x.fillText(o.etq || '⭐ NOMINADO', -w / 2 + 44, -h / 2 + 42);
    x.fillStyle = o.gris ? '#9ca3af' : '#fff'; x.font = F(76, 900); x.fillText(q.n, -w / 2 + 44, -h / 2 + 108); const wn = x.measureText(q.n).width;
    x.fillStyle = o.gris ? '#6b7280' : '#cbd5e1'; x.font = F(32, 700); x.fillText(q.rol, -w / 2 + 64 + wn, -h / 2 + 114);
    x.fillStyle = c; x.font = F(36, 800); x.fillText(q.dato, -w / 2 + 44, -h / 2 + 180); x.restore();
  }
  function confeti(x, t, t0) {
    const k = t - t0; if (k < 0 || k > 3.4) return; const cols = ['#ffcc33', '#c77dff', '#ff2e63', '#5ce8ff', '#fff'];
    x.save(); for (let i = 0; i < 110; i++) { const r1 = hash(i), r2 = hash(i + 50), r3 = hash(i + 99); const an = -Math.PI / 2 + (r1 - .5) * 2.6, v = 900 + 1000 * r2;
      const X = W / 2 + Math.cos(an) * v * k, Y = 1000 + Math.sin(an) * v * k + 900 * k * k; x.globalAlpha = 1 - lin(k, 2.4, 3.4);
      x.save(); x.translate(X, Y); x.rotate(k * 8 * (r3 - .5) + i); x.fillStyle = cols[i % 5]; x.fillRect(-9, -5, 18, 10); x.restore(); }
    x.restore();
  }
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
      // ---- 1. gancho ----
      if (t < T(2) - .05) { const p = pw(1, 'premio'), o = 1 - lin(t, T(2) - .3, T(2) - .05);
        if (p && t >= p.t0 - .1) { txt(x, '🏆', W / 2, 560, { font: '200px "Noto Color Emoji"', sc: back(lin(t, p.t0 - .1, p.t0 + .25)), a: o }); pill(x, 'EMPLEADO DEL MES', W / 2, 740, { size: 62, bg: '#ffcc33', color: '#06080f', glow: '#ffcc33', sc: back(lin(t, p.t0, p.t0 + .3)), a: o }); } }
      // ---- 2. los nominados ----
      if (t >= T(2) - .05 && t < T(3) - .05) { const o = 1 - lin(t, T(3) - .3, T(3) - .05);
        x.fillStyle = `rgba(4,6,14,${.45 * o})`; x.fillRect(0, 0, W, H);
        txt(x, 'LOS NOMINADOS', W / 2, 520, { size: 100, color: '#ffcc33', stroke: '#000', sw: 14, glow: '#ff9a3c', sc: back(lin(t, T(2), T(2) + .3)), a: o });
        for (let i = 0; i < 3; i++) { const k = lin(t, T(2) + .3 + i * .18, T(2) + .6 + i * .18); if (k <= 0) continue; x.save(); x.globalAlpha = o; x.translate(250 + i * 290, 760); x.scale(back(k), back(k)); rrect(x, -115, -140, 230, 280, 30); x.fillStyle = 'rgba(8,10,18,.9)'; x.fill(); x.lineWidth = 5; x.strokeStyle = NOM[i].col; x.stroke(); x.fillStyle = NOM[i].col; x.font = F(150, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', 0, 10); x.restore(); } }
      // ---- 3. cada nominado ----
      NOM.forEach(q => { const f = q.f; if (t < T(f) - .05 || t >= T(f + 1) - .05) return; const o = 1 - lin(t, T(f + 1) - .3, T(f + 1) - .05);
        nominado(x, q, W / 2, 1180, { sc: back(lin(t, T(f) - .05, T(f) + .3)), a: o, etq: f === 5 ? '⭐ NOMINADA' : f === 3 ? '⭐ NOMINADA' : '⭐ NOMINADO' }); });
      { const b = pw(4, 'bueno'); if (b && t >= b.t0 && t < T(5) - .05) txt(x, '😴❌', W / 2, 560, { font: '130px "Noto Color Emoji"', sc: back(lin(t, b.t0, b.t0 + .3)), a: 1 - lin(t, T(5) - .3, T(5) - .05) }); }
      // ---- 4. redoble con los tres ----
      if (t >= T(6) - .05 && t < IRIS) { x.fillStyle = 'rgba(4,6,14,.5)'; x.fillRect(0, 0, W, H);
        const foco = Math.floor((t - T(6)) * 6) % 3;
        NOM.forEach((q, i) => nominado(x, q, W / 2 + Math.sin(t * 40 + i) * (t > E(6) ? 3 : 0), 600 + i * 290, { w: 880, h: 230, sc: back(lin(t, T(6) + i * .15, T(6) + .3 + i * .15)) * .92, glow: foco === i ? q.col : null, etq: '⭐ NOMINADO' }));
        txt(x, '🥁', W / 2, 1420, { font: '110px "Noto Color Emoji"', sc: 1 + .1 * Math.sin(t * 30), a: lin(t, E(6), E(6) + .2) }); }
      // ---- 5. ¡Iris! ----
      if (t >= IRIS && t < T(9) - .05) { const o = 1 - lin(t, T(9) - .3, T(9) - .05);
        pill(x, '🏆 EMPLEADA DEL MES', W / 2, 430, { size: 66, bg: '#ffcc33', color: '#06080f', glow: '#ffcc33', rot: -.04, sc: back(lin(t, T(7), T(7) + .3)), a: o });
        nominado(x, Object.assign({}, NOM[2], { dato: '🔍 Comprueba cada dato antes de publicar' }), W / 2, 1180, { sc: back(lin(t, T(7) + .2, T(7) + .5)), a: o, glow: '#ffcc33', etq: '👑 GANADORA' });
        confeti(x, t, T(7)); }
      // ---- 6. el premio ----
      if (t >= T(9) - .05 && t < T(10) - .05) { const o = 1 - lin(t, T(10) - .3, T(10) - .05), te = pw(9, 'terraza');
        pill(x, '🎁 SU PREMIO', W / 2, 430, { size: 56, bg: 'rgba(8,10,18,.86)', color: '#ffcc33', border: '#ffcc33', sc: back(lin(t, T(9), T(9) + .3)), a: o });
        if (te && t >= te.t0 - .2) pill(x, '🏖️ TARDE LIBRE EN LA TERRAZA', W / 2, 560, { size: 54, bg: '#2fe39a', color: '#06080f', glow: '#2fe39a', rot: -.03, sc: back(lin(t, te.t0 - .2, te.t0 + .1)), a: o }); }
      // ---- cierre ----
      if (t >= T(10) - .05) { const e0 = T(10), k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, '¿A quién se lo', W / 2, 600, { size: 88, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'habrías dado tú? 🏆', W / 2, 710, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        const co = pw(10, 'leo'); const t2 = co ? co.t0 - .3 : e0 + 1.8;
        txt(x, 'Te leo en comentarios 👇', W / 2, 850, { size: 58, color: '#ffcc33', a: lin(t, t2, t2 + .3) });
        const pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA EL PRÓXIMO', W / 2, 1000, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, t2 + .4, t2 + .7), sc: back(lin(t, t2 + .4, t2 + .75)) * pu }); }
      if (t < T(10)) pill(x, 'LA OFICINA DE IA · EP. 9', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < T(10) - .05) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  { const p = pw(1, 'premio'); if (p) { EV.push({ k: 'ding', t: p.t0 }); EV.push({ k: 'impact', t: p.t0 - .1, suave: true }); } }
  for (let i = 0; i < 3; i++) EV.push({ k: 'pop', t: T(2) + .3 + i * .18, f: 600 + i * 120 });
  [3, 4, 5].forEach(f => EV.push({ k: 'pop', t: T(f), f: 800 }));
  { const b = pw(4, 'bueno'); if (b) EV.push({ k: 'pop', t: b.t0, f: 400 }); }
  EV.push({ k: 'redoble', t: T(6), d: T(7) - T(6) - .05 });
  EV.push({ k: 'impact', t: T(7) }); EV.push({ k: 'aplauso', t: T(7) + .05, d: 2.6 }); EV.push({ k: 'ding', t: T(7) + .1 });
  { const te = pw(9, 'terraza'); if (te) EV.push({ k: 'ding', t: te.t0 - .2 }); }
  EV.push({ k: 'whoosh', t: T(10) + .05, d: .5 });
  window.__REEL.EV = EV;
})();
