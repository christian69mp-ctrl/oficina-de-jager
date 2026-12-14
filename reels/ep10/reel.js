// Reel 10 · «Nyx responde a tus preguntas» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const OFI = (pw(3, 'oficina') || { t0: T(3) + 2.4 }).t0 - .1, TRA = (pw(3, 'trabajo…') || pw(3, 'trabajo') || { t0: T(3) + 4 }).t0 - .1;
  const SEGS = [
    { t0: 0, t1: OFI, nivel: 'p1', keys: [K(0, [-.6, NYXK, 0], NYX), K(OFI, [.1, NYXK, 0], NYX)] },
    { t0: OFI, t1: TRA, nivel: 'edificio', keys: [K(OFI, [-30, 14, 50], [0, 6, 2], 46), K(TRA, [-18, 10.5, 32], [0, 6, 2], 46)] },
    { t0: TRA, t1: T(4) - .05, nivel: 'p1', keys: [K(TRA, [7.2, 3.6, -0.4], [9.6, 1.0, -4.6], 56), K(T(4) - .05, [8.6, 3.0, -1.4], [9.6, 1.1, -4.6], 50)] },
    { t0: T(4) - .05, t1: T(7) - .05, nivel: 'p1', keys: [K(T(4) - .05, [-.4, NYXK, 0], NYX), K(T(7) - .05, [.3, NYXK, 0], NYX)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'p1', keys: [K(T(7) - .05, [-4, 26, 16], [0, 0, 0], 56), K(T(8) - .05, [3, 22, 14], [0, 0, 0], 54)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'p1', keys: [K(T(8) - .05, [.2, NYXK, 0], NYX), K(T(9) - .05, [0, NYXK, 0], NYX)] },
    { t0: T(9) - .05, t1: T(10) - .05, nivel: 'edificio', noche: true, keys: [K(T(9) - .05, [-16, 11, 30], [0, 6, 2], 48), K(T(10) - .05, [-36, 18, 62], [0, 5, 0], 50)] },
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
  const COLORES = { preguntas: '#5ce8ff', real: '#5ce8ff', verdad: '#2fe39a', ganáis: '#ff3355', jefe: '#ffcc33', nunca: '#c77dff', comentarios: '#ffcc33', próximo: '#ffcc33' };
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
  const PREG = { 2: [1, '¿Esto es real?'], 4: [2, '¿Cuánto ganáis?'], 6: [3, '¿Quién manda aquí?'], 8: [4, '¿Y tú duermes?'] };
  function pregunta(x, n, s, t, t0, a) {
    const k = lin(t, t0, t0 + .3); if (k <= 0 || a <= 0) return; x.save(); x.globalAlpha = a; x.translate(W / 2, 700); x.scale(back(k), back(k));
    rrect(x, -440, -150, 880, 300, 44); x.fillStyle = '#fff'; x.fill(); x.beginPath(); x.moveTo(-300, 148); x.lineTo(-340, 220); x.lineTo(-230, 148); x.fill();
    x.beginPath(); x.arc(-360, -70, 44, 0, 7); x.fillStyle = '#5ce8ff'; x.fill(); x.fillStyle = '#06080f'; x.font = F(54, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('?', -360, -66);
    x.textAlign = 'left'; x.fillStyle = '#6b7280'; x.font = F(34, 900); x.fillText('PREGUNTA ' + n + ' / 4', -296, -70);
    x.fillStyle = '#111'; x.font = F(80, 900); x.textAlign = 'center'; x.fillText(s, 0, 50); x.restore();
  }
  let nocheAntes = false;
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      const c = camara(t), s = c.s, pos = c.pos;
      const noche = !!s.noche; if (noche !== nocheAntes) { nocheAntes = noche; window.__desfase = noche ? (26.2 - 7.6) * 3600000 : 0; if (__r.luzDia) __r.luzDia(); }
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
      if (t < T(2) - .05) { const p = pw(1, 'preguntas'), o = 1 - lin(t, T(2) - .3, T(2) - .05);
        if (p && t >= p.t0 - .1) { pill(x, '❓ TUS PREGUNTAS', W / 2, 440, { size: 66, bg: '#5ce8ff', color: '#06080f', glow: '#5ce8ff', rot: -.04, sc: back(lin(t, p.t0 - .1, p.t0 + .2)), a: o }); pill(x, 'MIS RESPUESTAS 🤖', W / 2, 560, { size: 56, bg: 'rgba(8,10,18,.88)', color: '#fff', border: '#c77dff', rot: .03, sc: back(lin(t, p.t0 + .3, p.t0 + .6)), a: o }); } }
      // ---- preguntas ----
      for (const f in PREG) { const fi = +f, [n, q] = PREG[f]; const fin = fi === 4 ? E(4) + .3 : T(fi + 1) - .05; if (t >= T(fi) - .1 && t < fin) { x.fillStyle = `rgba(4,6,14,${.5 * lin(t, T(fi) - .1, T(fi) + .2) * (1 - lin(t, fin - .25, fin))})`; x.fillRect(0, 0, W, H); pregunta(x, n, q, t, T(fi) - .1, 1 - lin(t, fin - .25, fin)); } }
      // ---- respuesta 1 ----
      if (t >= T(3) - .05 && t < T(4) - .05) { const o = 1 - lin(t, T(4) - .3, T(4) - .05), ia = pw(3, 'inteligencia');
        if (ia && t < OFI) pill(x, '🤖 IA', W / 2, 460, { size: 70, bg: '#c77dff', color: '#fff', glow: '#c77dff', sc: back(lin(t, ia.t0, ia.t0 + .3)), a: 1 - lin(t, OFI - .2, OFI) });
        if (t >= OFI && t < TRA) pill(x, '🧊 OFICINA 3D', W / 2, 460, { size: 66, bg: '#5ce8ff', color: '#06080f', glow: '#5ce8ff', sc: back(lin(t, OFI + .1, OFI + .4)), a: 1 - lin(t, TRA - .2, TRA) });
        const ve = pw(3, 'verdad'); if (t >= TRA && ve && t >= ve.t0 - .1) pill(x, '✅ TRABAJO DE VERDAD', W / 2, 460, { size: 64, bg: '#2fe39a', color: '#06080f', glow: '#2fe39a', rot: -.04, sc: back(lin(t, ve.t0 - .1, ve.t0 + .2)), a: o }); }
      // ---- respuesta 2: confidencial ----
      if (t >= E(4) && t < T(6) - .05) { const o = 1 - lin(t, T(6) - .3, T(6) - .05);
        txt(x, '🤐', W / 2, 560, { font: '170px "Noto Color Emoji"', sc: back(lin(t, E(4) + .1, E(4) + .4)), a: o });
        pill(x, '🔒 CONFIDENCIAL', W / 2, 1150, { size: 70, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.06, sc: back(lin(t, E(4) + .3, E(4) + .55)), a: o });
        const sg = pw(5, 'siguiente'); if (sg && t >= sg.t0) pill(x, 'SIGUIENTE ➡️', W / 2, 1290, { size: 46, bg: 'rgba(8,10,18,.88)', color: '#fff', border: '#fff', sc: back(lin(t, sg.t0, sg.t0 + .3)), a: o }); }
      // ---- respuesta 3 ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const o = 1 - lin(t, T(8) - .3, T(8) - .05), de = pw(7, 'decide'), ha = pw(7, 'hago');
        x.fillStyle = `rgba(4,6,14,${.35 * o})`; x.fillRect(0, 0, W, H);
        if (de && t >= de.t0 - .2) pill(x, '👔 EL JEFE · DECIDE', W / 2, 620, { size: 62, bg: '#ffcc33', color: '#06080f', glow: '#ffcc33', sc: back(lin(t, de.t0 - .2, de.t0 + .1)), a: o });
        if (ha && t >= ha.t0 - .1) pill(x, '🤖 NYX · LO HACE REALIDAD', W / 2, 780, { size: 56, bg: '#c77dff', color: '#fff', glow: '#c77dff', sc: back(lin(t, ha.t0 - .1, ha.t0 + .2)), a: o }); }
      // ---- respuesta 4 ----
      if (t >= T(9) - .05 && t < T(10) - .05) { const o = 1 - lin(t, T(10) - .3, T(10) - .05), nu = pw(9, 'nunca'), ma = pw(9, 'más');
        if (nu && t >= nu.t0 - .05) txt(x, 'NUNCA 🌙', W / 2, 520, { size: 120, color: '#c77dff', stroke: '#000', sw: 14, glow: '#c77dff', sc: back(lin(t, nu.t0 - .05, nu.t0 + .25)), a: o });
        if (ma && t >= ma.t0 - .1) pill(x, '⚡ MODO NOCHE: A TOPE', W / 2, 680, { size: 54, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.03, sc: back(lin(t, ma.t0 - .1, ma.t0 + .2)), a: o }); }
      // ---- cierre ----
      if (t >= T(10) - .05) { const e0 = T(10), k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, 'Déjame tu pregunta', W / 2, 600, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'en comentarios 👇', W / 2, 710, { size: 84, color: '#ffcc33', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        const re = pw(10, 'respondo'); const t2 = re ? re.t0 - .2 : e0 + 2;
        txt(x, 'Te respondo en el próximo vídeo', W / 2, 850, { size: 50, color: '#fff', a: lin(t, t2, t2 + .3) });
        const pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA VERLO', W / 2, 1000, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, t2 + .4, t2 + .7), sc: back(lin(t, t2 + .4, t2 + .75)) * pu }); }
      if (t < T(10)) pill(x, 'LA OFICINA DE IA · EP. 10', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      const fr = TL.frases.find(f => t >= f.t0 - .1 && t < f.t1 + .3); if (t < T(10) - .05 && !(fr && PREG[fr.i])) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  { const p = pw(1, 'preguntas'); if (p) { EV.push({ k: 'pop', t: p.t0 - .1, f: 800 }); EV.push({ k: 'pop', t: p.t0 + .3, f: 600 }); } }
  [2, 4, 6, 8].forEach(f => { EV.push({ k: 'tono', t: T(f) - .15, d: .4 }); });
  { const ia = pw(3, 'inteligencia'); if (ia) EV.push({ k: 'pop', t: ia.t0, f: 700 }); EV.push({ k: 'pop', t: OFI + .1, f: 800 }); const ve = pw(3, 'verdad'); if (ve) EV.push({ k: 'ding', t: ve.t0 - .1 }); }
  EV.push({ k: 'pop', t: E(4) + .1, f: 400 }); EV.push({ k: 'glitch', t: E(4) + .3 }); EV.push({ k: 'impact', t: E(4) + .3, suave: true });
  { const de = pw(7, 'decide'), ha = pw(7, 'hago'); if (de) EV.push({ k: 'pop', t: de.t0 - .2, f: 700 }); if (ha) EV.push({ k: 'pop', t: ha.t0 - .1, f: 900 }); }
  { const nu = pw(9, 'nunca'); if (nu) EV.push({ k: 'impact', t: nu.t0 - .05, suave: true }); const ma = pw(9, 'más'); if (ma) EV.push({ k: 'ding', t: ma.t0 - .1 }); }
  EV.push({ k: 'whoosh', t: T(10) + .05, d: .5 });
  window.__REEL.EV = EV;
})();
