// Reel 6 · «Pongo a competir a 3 IAs» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const GANA = (pw(9, 'chatgpt') || { t0: T(9) + 1.2 }).t0;
  const SEGS = [
    { t0: 0, t1: T(2) - .05, nivel: 'p1', keys: [K(0, [-.7, NYXK, 0], NYX), K(T(2) - .05, [-.15, NYXK, 0], NYX)] },
    { t0: T(2) - .05, t1: T(3) - .05, nivel: 'p1', keys: [K(T(2) - .05, [0, 30, 15], [0, 0, 0.5], 58), K(T(3) - .05, [3, 24, 13], [0, 0, 0], 58)] },
    // equipo Gemini: Gema (sala de vídeos)
    { t0: T(3) - .05, t1: T(4) - .05, nivel: 'p1', keys: [K(T(3) - .05, [12.2, 3.6, -0.4], [14.6, 1.0, -4.6], 56), K(T(4) - .05, [13.6, 3.0, -1.4], [14.6, 1.1, -4.6], 50)] },
    // equipo ChatGPT: Tito
    { t0: T(4) - .05, t1: T(5) - .05, nivel: 'p1', keys: [K(T(4) - .05, [8.0, 3.3, 7.6], [9.8, 1.0, 4.2], 56), K(T(5) - .05, [9.2, 2.8, 7.2], [9.8, 1.1, 4.2], 50)] },
    // equipo Claude: Nora
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', keys: [K(T(5) - .05, [7.2, 3.6, -0.4], [9.6, 1.0, -4.6], 56), K(T(6) - .05, [8.6, 3.0, -1.4], [9.6, 1.1, -4.6], 50)] },
    // el tablero: la oficina vista desde arriba
    { t0: T(6) - .05, t1: T(7) - .05, nivel: 'p1', keys: [K(T(6) - .05, [-4, 26, 16], [0, 0, 0], 56), K(T(7) - .05, [4, 24, 15], [0, 0, 0], 56)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'p1', keys: [K(T(7) - .05, [.5, NYXK, 0], NYX), K(T(8) - .05, [.1, NYXK, 0], NYX)] },
    { t0: T(8) - .05, t1: T(10) - .05, nivel: 'p1', keys: [K(T(8) - .05, [5, 24, 15], [0, 0, 0], 56), K(GANA, [1, 19, 12], [0, 0, 0], 52), K(T(10) - .05, [-1, 18, 11.5], [0, 0, 0], 52)] },
    // Nora, enfadada
    { t0: T(10) - .05, t1: T(11) - .05, nivel: 'p1', keys: [K(T(10) - .05, [8.4, 2.6, -1.8], [9.6, 1.2, -4.6], 46), K(T(11) - .05, [8.9, 2.3, -2.4], [9.6, 1.25, -4.6], 40)] },
    { t0: T(11) - .05, t1: FIN + 1, nivel: 'p1', keys: [K(T(11) - .05, [-.35, NYXK, 0], NYX), K(FIN + 1, [.2, NYXK, 0], NYX)] },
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
  const STATUS = { nora: 'Escribiendo títulos', gema: 'Buscando la tendencia', tito: 'Probando títulos', paco: 'Programando vídeos', iris: 'Revisando el título', lia: 'Midiendo tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Lluvia de títulos', leo: 'Programando', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; const s = (id === 'nora' && t >= T(10) - .1) ? 'Enfadada con Nyx' : STATUS[id]; if (s && a.status !== s && a.action) { a.action.status = s; a.setStatus(s, '#5ce8ff'); } }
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
  const COLORES = { gemini: '#5b9dff', chatgpt: '#2fe39a', claude: '#f0a05a', gana: '#ffcc33', ganador: '#ffcc33', uno: '#5b9dff', dos: '#2fe39a', tres: '#f0a05a', yo: '#c77dff', comentarios: '#ffcc33', treinta: '#2fe39a' };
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
  // ---------- LOS TRES EQUIPOS ----------
  const EQ = [
    { n: 1, ia: 'GEMINI', gente: 'Gema · Lía', col: '#5b9dff', em: '📈', tit: ['UNA OFICINA SIN', 'UN SOLO HUMANO'] },
    { n: 2, ia: 'CHATGPT', gente: 'Tito · Max · Rui', col: '#2fe39a', em: '⚡', tit: ['DESPEDÍ A TODOS Y', 'CONTRATÉ 11 IAs'] },
    { n: 3, ia: 'CLAUDE', gente: 'Nora · Iris', col: '#f0a05a', em: '✍️', tit: ['MI OFICINA', 'NUNCA DUERME'] },
  ];
  // tarjeta de un equipo: número, IA, quién y su título (k = cuánto del título se ha escrito, 0..1)
  function tarjeta(x, q, X, Y, o = {}) {
    const w = o.w || 900, h = o.h || 300, sc = o.sc == null ? 1 : o.sc, a = o.a == null ? 1 : o.a; if (sc <= 0 || a <= 0) return;
    x.save(); x.translate(X, Y); x.scale(sc, sc); x.globalAlpha = a; if (o.rot) x.rotate(o.rot);
    if (o.glow) { x.shadowColor = o.glow; x.shadowBlur = 50; }
    rrect(x, -w / 2, -h / 2, w, h, 34); x.fillStyle = o.gris ? 'rgba(20,22,30,.9)' : 'rgba(8,10,18,.9)'; x.fill(); x.shadowBlur = 0;
    x.lineWidth = o.glow ? 8 : 4; x.strokeStyle = o.gris ? 'rgba(255,255,255,.18)' : q.col; x.stroke();
    const c = o.gris ? '#6b7280' : q.col;
    x.beginPath(); x.arc(-w / 2 + 70, -h / 2 + 66, 40, 0, 7); x.fillStyle = c; x.fill();
    x.fillStyle = '#06080f'; x.font = F(50, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.n, -w / 2 + 70, -h / 2 + 69);
    x.textAlign = 'left'; x.fillStyle = c; x.font = F(44, 900); x.fillText('EQUIPO ' + q.ia, -w / 2 + 130, -h / 2 + 52);
    x.fillStyle = o.gris ? '#6b7280' : '#cbd5e1'; x.font = F(30, 700); x.fillText(q.gente, -w / 2 + 132, -h / 2 + 92);
    // el título, escrito letra a letra
    const L = o.tit || q.tit, total = L.join('').length; let quedan = Math.round(total * (o.k == null ? 1 : o.k));
    const ts = o.ts || 64; x.font = F(ts, 900); x.fillStyle = o.gris ? '#9ca3af' : '#fff';
    L.forEach((l, i) => { const s = l.slice(0, Math.max(0, quedan)); quedan -= l.length; const Yl = -h / 2 + 150 + i * ts * 1.12 + (h - 300) / 2;
      x.fillText(s, -w / 2 + 50, Yl);
      if (o.cursor && quedan < 0 && quedan > -l.length - 1 && Math.floor(window.__tReel * 3) % 2 === 0) { const ww = x.measureText(s).width; x.fillRect(-w / 2 + 54 + ww, Yl - ts * .42, 6, ts * .8); }
      if (o.tachar && s.length) { const ww = x.measureText(s).width * o.tachar; x.save(); x.strokeStyle = '#ff3355'; x.lineWidth = 9; x.beginPath(); x.moveTo(-w / 2 + 46, Yl); x.lineTo(-w / 2 + 46 + ww, Yl); x.stroke(); x.restore(); } });
    x.restore();
  }
  function confeti(x, t, t0) {
    const k = t - t0; if (k < 0 || k > 3.2) return; const cols = ['#ffcc33', '#2fe39a', '#ff2e63', '#5ce8ff', '#fff'];
    x.save(); for (let i = 0; i < 90; i++) { const r1 = hash(i), r2 = hash(i + 50), r3 = hash(i + 99); const an = -Math.PI / 2 + (r1 - .5) * 2.4, v = 900 + 900 * r2;
      const X = W / 2 + Math.cos(an) * v * k, Y = 900 + Math.sin(an) * v * k + 900 * k * k; x.globalAlpha = 1 - lin(k, 2.2, 3.2);
      x.save(); x.translate(X, Y); x.rotate(k * 8 * (r3 - .5) + i); x.fillStyle = cols[i % 5]; x.fillRect(-9, -5, 18, 10); x.restore(); }
    x.restore();
  }
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      const c = camara(t), s = c.s, pos = c.pos;
      window.__roll = 0;
      __P.nivel(s.nivel); window.__sinTags = true;
      __P.cam(pos, c.tg, c.fov, 0);
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(g, 0, 0, W, H);
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.35)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- 1. gancho: tres IAs, una gana ----
      if (t < T(2) - .05) { const o = 1 - lin(t, T(2) - .3, T(2) - .05), ti = pw(1, 'tres'), so = pw(1, 'solo');
        if (ti) EQ.forEach((q, i) => { const k = lin(t, ti.t0 + i * .22, ti.t0 + .3 + i * .22); if (k <= 0) return; const X = 210 + i * 330, Y = 470;
          const pierde = so && t >= so.t0 + .3 && i !== 1 && false;
          x.save(); x.globalAlpha = o; x.translate(X, Y); x.scale(back(k), back(k)); rrect(x, -150, -70, 300, 140, 34); x.fillStyle = 'rgba(8,10,18,.88)'; x.fill(); x.lineWidth = 5; x.strokeStyle = q.col; x.stroke();
          x.fillStyle = q.col; x.font = F(44, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.ia, 0, 4); x.restore(); });
        if (so && t >= so.t0) txt(x, 'SOLO UNA GANA 🏆', W / 2, 640, { size: 76, color: '#ffcc33', stroke: '#000', sw: 12, sc: back(lin(t, so.t0, so.t0 + .3)), a: o }); }
      // ---- 2. el encargo ----
      if (t >= T(2) - .05 && t < T(3) - .05) { const o = 1 - lin(t, T(3) - .3, T(3) - .05), k = lin(t, T(2), T(2) + .35);
        x.save(); x.globalAlpha = o; x.translate(W / 2, 760); x.rotate(-.03); x.scale(back(k), back(k)); rrect(x, -420, -170, 840, 340, 30); x.fillStyle = '#fdf6e3'; x.fill();
        x.fillStyle = '#ff3355'; rrect(x, -420, -170, 840, 70, 30); x.fill(); x.fillRect(-420, -130, 840, 30);
        x.fillStyle = '#fff'; x.font = F(40, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('📝 EL ENCARGO', 0, -132);
        x.fillStyle = '#111'; x.font = F(54, 900); x.fillText('El título de nuestro', 0, -10); x.fillText('próximo vídeo', 0, 60);
        x.fillStyle = '#555'; x.font = F(30, 700); x.fillText('Mismo vídeo · mismas reglas · 3 equipos', 0, 128); x.restore(); }
      // ---- 3. cada equipo, en su mesa ----
      [[3, 0], [4, 1], [5, 2]].forEach(([f, i]) => { if (t < T(f) - .05 || t >= T(f + 1) - .05) return; const q = EQ[i], o = 1 - lin(t, T(f + 1) - .3, T(f + 1) - .05);
        const eq = pw(f, 'equipo'); pill(x, `${q.n} · EQUIPO ${q.ia}`, W / 2, 380, { size: 54, bg: q.col, color: '#06080f', sc: back(lin(t, T(f), T(f) + .3)), a: o });
        const k0 = T(f) + .9, k1 = E(f) - .3; let k = lin(t, k0, k1), op = {};
        if (i === 2) { const rv = pw(5, 'revisan'), vu = pw(5, 'vuelven'); const a = rv ? rv.t0 : k0 + 1, b = vu ? vu.t0 : k1 - 1;
          if (t < b) op = { tit: ['UNA OFICINA QUE', 'NO DUERME NUNCA'], k: lin(t, k0, a), tachar: lin(t, a + .1, a + .6) };
          else op = { k: lin(t, b, k1 + .2) }; }
        else op = { k };
        tarjeta(x, q, W / 2, 1180, Object.assign({ sc: back(lin(t, k0 - .35, k0)), a: o, cursor: true }, op));
        if (i === 0 && t >= k0) { x.save(); x.globalAlpha = o; x.translate(W / 2 + 230, 520); const kk = eout(lin(t, k0, k0 + 1.2)); x.strokeStyle = '#5b9dff'; x.lineWidth = 10; x.lineJoin = 'round'; x.beginPath();
          const P = [[-160, 120], [-90, 80], [-30, 100], [40, 20], [100, 40], [170, -90]]; P.forEach(([a, b], j) => { const kj = cl(kk * 5 - j + 1); if (j === 0) x.moveTo(a, b); else if (kj > 0) { const [pa, pb] = P[j - 1]; x.lineTo(pa + (a - pa) * kj, pb + (b - pb) * kj); } }); x.stroke();
          x.font = '90px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; if (kk > .9) x.fillText('🔥', 190, -120); x.restore(); }
        if (i === 1) { const tr = pw(4, 'treinta'); if (tr && t >= tr.t0 - .2) { const kk = lin(t, tr.t0 - .2, tr.t0 + 1.2), n = Math.round(30 * kk);
          pill(x, `🏷️ ${n} títulos probados`, W / 2, 520, { size: 48, bg: 'rgba(8,10,18,.88)', color: '#2fe39a', border: '#2fe39a', sc: back(lin(t, tr.t0 - .2, tr.t0 + .1)), a: o });
          for (let j = 0; j < 6; j++) { const kj = lin(t, tr.t0 + j * .14, tr.t0 + .5 + j * .14); if (kj <= 0 || kj >= 1) continue; txt(x, ['TÍTULO 7 ✗', 'TÍTULO 12 ✗', 'TÍTULO 19 ✗', 'TÍTULO 23 ✗', 'TÍTULO 27 ✗', 'TÍTULO 30 ✓'][j], 200 + (j % 3) * 340, 800 + 60 * (j % 2) - 150 * eout(kj), { size: 36, color: j === 5 ? '#2fe39a' : '#ff6b7a', a: (1 - kj) * o }); } } } });
      // ---- 4. el tablero ----
      const tablero = (t >= T(6) - .05 && t < T(7) - .05) || (t >= T(8) - .05 && t < T(10) - .05);
      if (tablero) { x.fillStyle = 'rgba(4,6,14,.5)'; x.fillRect(0, 0, W, H);
        const ts = [pw(6, 'tres'), pw(6, 'un'), pw(6, 'y')];
        EQ.forEach((q, i) => { const t0 = t < T(7) ? (ts[0] ? ts[0].t0 + i * .35 : T(6) + i * .35) : T(8) - .05;
          let sc = back(lin(t, t0, t0 + .3)), Y = 560 + i * 330, X = W / 2, glow = null, gris = false, a = 1, rot = 0;
          if (t >= T(8) && t < GANA) { const foco = Math.floor((t - T(8)) * 5) % 3; if (foco === i) glow = q.col; X += Math.sin(t * 40 + i) * 3; }
          if (t >= GANA) { const k = eout(lin(t, GANA, GANA + .45)); if (i === 1) { Y = Y + (840 - Y) * k; sc = 1 + .12 * back(lin(t, GANA, GANA + .35)); glow = '#ffcc33'; } else { gris = true; a = 1 - .55 * k; Y += (i === 0 ? -1 : 1) * 60 * k; } }
          tarjeta(x, q, X, Y, { w: 900, h: 270, ts: 56, sc: sc * (i === 1 && t >= GANA ? 1 : .92), glow, gris, a, rot }); });
        if (t >= GANA) { pill(x, '🏆 GANADOR', W / 2, 600, { size: 66, bg: '#ffcc33', color: '#06080f', glow: '#ffcc33', rot: -.05, sc: back(lin(t, GANA + .1, GANA + .4)) }); confeti(x, t, GANA); } }
      // ---- 5. Nyx confiesa ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const cl2 = pw(7, 'claude'); if (cl2 && t >= cl2.t0 - .1) pill(x, '🤖 NYX FUNCIONA CON CLAUDE', W / 2, 400, { size: 50, bg: '#f0a05a', color: '#06080f', sc: back(lin(t, cl2.t0 - .1, cl2.t0 + .2)) });
        const ya = pw(7, 'sé'); if (ya && t >= ya.t0) txt(x, '😅', W - 170, 560, { font: '130px "Noto Color Emoji"', sc: back(lin(t, ya.t0, ya.t0 + .3)) }); }
      // ---- 6. Nora no le habla ----
      if (t >= T(10) - .05 && t < T(11) - .05) { const o = 1 - lin(t, T(11) - .3, T(11) - .05);
        pill(x, '😤 NORA · MODO ENFADO', W / 2, 400, { size: 54, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.04, sc: back(lin(t, T(10), T(10) + .3)), a: o });
        txt(x, '💢', 230, 640, { font: '120px "Noto Color Emoji"', sc: back(lin(t, T(10) + .4, T(10) + .7)) * (1 + .08 * Math.sin(t * 12)), a: o }); }
      // ---- 7. cierre: ¿cuál habrías elegido? ----
      if (t >= T(11) - .05) { const e0 = T(11), k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.62 * k})`; x.fillRect(0, 0, W, H);
        txt(x, '¿Cuál habrías', W / 2, 470, { size: 88, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'elegido tú?', W / 2, 580, { size: 88, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        const ws = [pw(11, 'uno'), pw(11, 'dos'), pw(11, 'tres')];
        EQ.forEach((q, i) => { const t0 = ws[i] ? ws[i].t0 - .05 : e0 + 1 + i * .3, kk = lin(t, t0, t0 + .3); if (kk <= 0) return;
          x.save(); x.translate(W / 2, 760 + i * 150); x.scale(back(kk), back(kk)); rrect(x, -420, -60, 840, 120, 60); x.fillStyle = 'rgba(8,10,18,.9)'; x.fill(); x.lineWidth = 5; x.strokeStyle = q.col; x.stroke();
          x.beginPath(); x.arc(-360, 0, 42, 0, 7); x.fillStyle = q.col; x.fill(); x.fillStyle = '#06080f'; x.font = F(50, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(q.n, -360, 3);
          x.fillStyle = '#fff'; x.textAlign = 'left'; x.font = F(40, 900); x.fillText(q.tit.join(' '), -295, 3); x.restore(); });
        const co = pw(11, 'comentarios') || pw(11, 'leo'); if (co) { const t2 = co.t0 - .4; txt(x, 'Te leo en comentarios 👇', W / 2, 1250, { size: 58, color: '#ffcc33', a: lin(t, t2, t2 + .3) });
          const pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA EL PRÓXIMO', W / 2, 1380, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, t2 + .4, t2 + .7), sc: back(lin(t, t2 + .4, t2 + .75)) * pu }); } }
      // etiqueta de la serie
      if (t < T(11)) pill(x, 'LA OFICINA DE IA · EP. 6', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < T(11) - .05) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  { const ti = pw(1, 'tres'); if (ti) for (let i = 0; i < 3; i++) EV.push({ k: 'pop', t: ti.t0 + i * .22, f: 600 + i * 120 }); const so = pw(1, 'solo'); if (so) EV.push({ k: 'impact', t: so.t0, suave: true }); }
  EV.push({ k: 'pop', t: T(2), f: 800 });
  [3, 4, 5].forEach(f => { EV.push({ k: 'pop', t: T(f) + .55, f: 700 }); EV.push({ k: 'teclas', t: T(f) + .9, d: Math.max(.5, E(f) - T(f) - 1.2) }); });
  { const tr = pw(4, 'treinta'); if (tr) EV.push({ k: 'contador', t: tr.t0 - .2, d: 1.4 }); const rv = pw(5, 'revisan'); if (rv) EV.push({ k: 'glitch', t: rv.t0 + .1 }); }
  { const ts = pw(6, 'tres'); if (ts) for (let i = 0; i < 3; i++) EV.push({ k: 'pop', t: ts.t0 + i * .35, f: 650 + i * 100 }); }
  { const c2 = pw(7, 'claude'); if (c2) EV.push({ k: 'ding', t: c2.t0 }); }
  EV.push({ k: 'redoble', t: T(8) - .05, d: GANA - T(8) + .05 });
  EV.push({ k: 'impact', t: GANA }); EV.push({ k: 'aplauso', t: GANA + .05, d: 2.2 }); EV.push({ k: 'ding', t: GANA + .1 });
  EV.push({ k: 'glitch', t: T(10) + .4 });
  EV.push({ k: 'whoosh', t: T(11) + .05, d: .5 });
  { const ws = [pw(11, 'uno'), pw(11, 'dos'), pw(11, 'tres')]; ws.forEach((w, i) => w && EV.push({ k: 'pop', t: w.t0 - .05, f: 600 + i * 120 })); }
  window.__REEL.EV = EV;
})();
