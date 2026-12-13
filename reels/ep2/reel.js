// Reel 2 · «Las salas por dentro» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
// Necesita: window.__TL (timeline.json), __r (plató) y __P (ctl.js)
(() => {
  const TL = window.__TL, W = 1080, H = 1920;
  const WD = {}; for (const w of TL.palabras) { const k = w.w.toLowerCase().replace(/[¡!¿?.,:…]/g, ''); if (!(k in WD)) WD[k] = w; }
  const FR = {}; for (const f of TL.frases) FR[f.i] = f;
  const at = k => WD[k].t0;
  const FIN = TL.fin;
  // ---------- utilidades ----------
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (t, a, b) => cl((t - a) / (b - a));
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eout = x => 1 - Math.pow(1 - x, 3);
  const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  // ---------- VUELO DEL DRON ----------
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const orb = (a, r, h, c = [0, 0]) => [c[0] + Math.sin(a) * r, h, c[1] + Math.cos(a) * r];
  const L2 = 4.6, NYXK = 'nyx', NYX = [0, 1.45, -4.8], LEO = [-14.38, 1.3, -5.4];
  const T = i => FR[i].t0, E = i => FR[i].t1;
  const t2 = T(2) - .03, t3 = T(3) - .05, t4 = T(4) - .05, t5 = T(5) - .25, t6 = T(6) - .05, t7 = T(7) - .05, t8 = T(8) - .05;
  const SEC = WD['secreto'].t0, TERRAZA = WD['terraza'].t0, SABES = WD['sabes'].t0, IDEA = WD['ganadora'].t0;
  const SEGS = [
    { t0: 0, t1: t2, nivel: p => p[2] > 8.7 ? 'edificio' : 'p1', tags: false, keys: [
      K(0, [-9, 1.6, 30], [0, 2.4, 8.4], 64), K(1.6, [-3.5, 1.7, 19], [0, 2.0, 8.4], 64), K(3.1, [0, 1.8, 12.5], [0, 1.7, 4], 68), K(t2, [0, 1.95, 8.0], [0, 1.6, 0], 72)] },
    { t0: t2, t1: t3, nivel: 'p1', tags: false, keys: [
      K(t2, [0, 2.2, 7.6], [0, 1.5, 0], 70), K(t2 + 1.3, [-4.6, 3.1, 7.4], [-3.2, 1.0, 3.0], 58), K(t2 + 3.4, [0.3, 3.3, 7.6], [0, 1.0, 2.8], 56), K(t3, [4.6, 3.1, 7.3], [3.2, 1.0, 2.8], 56)] },
    { t0: t3, t1: t4, nivel: 'p1', tags: false, keys: [
      K(t3, [5.8, 3.4, 6.2], [12, 1.0, 0], 64), K(t3 + 1.6, [9.5, 5.2, 7.2], [12, 0.8, -1.2], 62), K(t3 + 3.4, [12.6, 5.0, 4.6], [12, 0.9, -3.2], 60), K(t4, [13.2, 4.2, 2.4], [12, 0.9, -4.2], 58)] },
    { t0: t4, t1: t5, nivel: 'p1', tags: false, keys: [
      K(t4, [7.5, 2.8, -1.2], [0, 2.2, -4.8], 64), K(t4 + .9, [0, 3.1, -1.6], [-6, 1.8, -3], 64), K(t4 + 2.0, [-8.4, 2.7, 1.6], [-12.5, 1.0, -3.5], 60), K(t5 - .6, [-12.6, 2.1, -2.0], LEO, 52), K(t5, [-12.9, 2.6, -2.4], [-12.5, 3.5, -4.5], 56)] },
    { t0: t5, t1: t6, nivel: p => p[1] > 4.5 ? 'p2' : 'p1', tags: false, keys: [
      K(t5, [-12.9, 2.6, -2.4], [-12.5, 4.5, -4.5], 58), K(t5 + .9, [-9.4, 6.6, 0.8], [-11.3, 6.0, -5.5], 62), K(t5 + 2.6, [-10.4, 6.5, -1.6], [-11.25, 6.0, -7.95], 56), K(t6, [-11.1, 6.15, -3.4], [-11.25, 6.1, -7.95], 52)] },
    { t0: t6, t1: t7, nivel: 'p2', tags: false, keys: [
      K(t6, [6.2, 6.9, 2.4], [11.5, 5.4, -4], 62), K(t6 + 1.4, [8.0, 6.7, 1.2], [11.5, 5.4, -4], 58), K(t7, [9.2, 6.5, -0.2], [11.5, 5.4, -4], 54)] },
    { t0: t7, t1: t8, nivel: p => p[1] > 7.2 ? 'edificio' : 'p2', tags: false, keys: [
      K(t7, [9.6, 6.8, -0.4], [11, 9.5, 1], 60), K(t7 + .8, [11.6, 10.9, 7.6], [16.2, 9.3, 3.2], 58), K(t8, [13.4, 10.35, 6.5], [16.4, 9.25, 3.2], 52)] },
    { t0: t8, t1: FIN + 1, nivel: 'p1', tags: false, keys: [
      K(t8, [-.9, NYXK, 0], NYX, 40), K(SABES + .3, [-.2, NYXK, 0], NYX, 40), K(E(9), [.35, NYXK, 0], NYX, 40), K(FIN + 1, [.6, NYXK, 0], NYX, 40)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0);
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1]; const k = s.keys;
    let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
    const u = cl((t - k[i].t) / Math.max(1e-3, k[i + 1].t - k[i].t));
    const g = j => k[Math.max(0, Math.min(k.length - 1, j))];
    if (k[i].p[1] === NYXK || (k[i + 1] && k[i + 1].p[1] === NYXK)) { // plano de Nyx: delante de ella y siguiéndola
      const n = __r.nyx3d, M = (n && n.mov) || { x: 0, z: 0, yaw: 0 }, f = window.__nyxF || (window.__nyxF = { x: M.x, z: M.z });
      f.x += (M.x - f.x) * .15; f.z += (M.z - f.z) * .15; const cx = f.x, cz = -4.8 + f.z;
      let dy = (M.yaw || 0) - (f.yaw ?? (f.yaw = M.yaw || 0)); dy = Math.atan2(Math.sin(dy), Math.cos(dy)); f.yaw += dy * .05;
      const a0 = k[i].p[1] === NYXK ? k[i].p[0] : 0, a1 = k[i + 1] && k[i + 1].p[1] === NYXK ? k[i + 1].p[0] : a0;
      const nyxPos = [cx + Math.sin(f.yaw + a0 + (a1 - a0) * eio(u)) * 4.6, 1.95, cz + Math.cos(f.yaw + a0 + (a1 - a0) * eio(u)) * 4.6];
      if (k[i].p[1] === NYXK && (!k[i + 1] || k[i + 1].p[1] === NYXK)) return { s, pos: nyxPos, tg: [cx, 1.42, cz], fov: 40 };
      // transición entre un plano normal y uno de Nyx
      const P = j => (k[j] && k[j].p[1] === NYXK) ? nyxPos : (k[j] || k[i]).p;
      const G = j => (k[j] && k[j].p[1] === NYXK) ? [cx, 1.42, cz] : (k[j] || k[i]).g;
      const ee = eio(u); return { s, pos: P(i).map((v, q) => v + (P(i + 1)[q] - v) * ee), tg: G(i).map((v, q) => v + (G(i + 1)[q] - v) * ee), fov: k[i].fov + (k[i + 1].fov - k[i].fov) * ee };
    }
    return { s, pos: cr(g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p, u), tg: cr(g(i - 1).g, g(i).g, g(i + 1).g, g(i + 2).g, u), fov: k[i].fov + (k[i + 1].fov - k[i].fov) * eio(u) };
  }
  // ---------- EMPLEADOS ----------
  const FUMAN = ['tito', 'paco', 'max'];
  const STATUS = { nora: 'Escribiendo', gema: 'Diseñando', tito: 'Probando títulos', paco: 'Preparando el paquete', iris: 'Comprobando datos', lia: 'Buscando ideas', rui: 'Midiendo', sam: 'Analizando', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando', ciro: 'Vigilando el mercado' };
  let fumando = false;
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; if (STATUS[id] && a.status !== STATUS[id] && a.action && !(fumando && FUMAN.includes(id))) { a.action.status = STATUS[id]; a.setStatus(STATUS[id], '#5ce8ff'); } }
    if (!fumando && t >= t7 - .05) {
      fumando = true;
      for (const id of FUMAN) { const a = A[id], s = __r.TERR_SPOTS.find(s => s.fuma && !s.who); if (!s) continue; s.who = id; a.pos.copy(s.p); a.sitting = false; a.agenda = []; a.action = null; a.hidden = false; a.agenda.push({ type: 'do', pose: 'smoke', face: s.face, dur: 9999, status: 'Fumando' }); }
    }
    __P.hablar((t >= T(8) - .05 && t <= E(8) + .1) || (t >= T(9) - .05 && t <= E(9) + .1));
  }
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
  const COLORES = { humanos: '#ff4d6d', análisis: '#b38cff', ganadora: '#ffcc33', vídeos: '#ff6b7a', programa: '#6f8fff', herramienta: '#6f8fff', cripto: '#f7b955', secreto: '#ff3355', terraza: '#9be7c4', manda: '#c77dff', sabes: '#c77dff', tres: '#22d3ee', órdenes: '#22d3ee' };
  const GR = [];
  { let g = [];
    TL.palabras.forEach((w, i) => { const nx = TL.palabras[i + 1]; g.push(w); const corte = /[.,:!?…]$/.test(w.w) || g.length >= 3 || !nx || nx.f !== w.f || nx.t0 - w.t1 > .1; if (corte) { GR.push(g); g = []; } }); }
  function subs(x, t) {
    const gi = GR.findIndex((g, i) => t >= g[0].t0 - .04 && t < (GR[i + 1] && GR[i + 1][0].f === g[0].f ? GR[i + 1][0].t0 - .04 : g[g.length - 1].t1 + .25));
    if (gi < 0) return; const g = GR[gi];
    const Y = 1560, size = 70; x.save(); x.font = F(size);
    const pal = g.map(w => w.w.toUpperCase()); const ws = pal.map(p => x.measureText(p).width); const gap = 26;
    let total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let esc = Math.min(1, 940 / total);
    const ap = eout(lin(t, g[0].t0 - .04, g[0].t0 + .1)); let X = W / 2 - total * esc / 2;
    x.restore();
    g.forEach((w, i) => {
      const k = w.w.toLowerCase().replace(/[¡!¿?.,:…]/g, ''); const act = t >= w.t0 - .02 && t < w.t1 + .05; const dicha = t >= w.t0 - .02;
      const pop = act ? 1 + .14 * Math.sin(Math.PI * lin(t, w.t0 - .02, w.t0 + .16)) : 1;
      const col = COLORES[k] || (act ? '#ffe14d' : '#ffffff');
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
  // tarjeta de sala: entra deslizando desde la izquierda
  function sala(x, t, t0, t1, nombre, sub, col, emoji) {
    const k = eout(lin(t, t0, t0 + .35)), o = 1 - lin(t, t1 - .25, t1); if (k <= 0 || o <= 0) return;
    x.save(); x.globalAlpha = o; x.translate(-760 + 820 * back(k), 380);
    rrect(x, 0, 0, 880, 190, 30); x.fillStyle = 'rgba(8,10,18,.84)'; x.fill(); x.fillStyle = col; rrect(x, 0, 0, 18, 190, 9); x.fill();
    x.lineWidth = 4; x.strokeStyle = col + 'aa'; rrect(x, 0, 0, 880, 190, 30); x.stroke();
    x.font = '96px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(emoji, 112, 98);
    x.textAlign = 'left'; x.font = F(70, 900); x.fillStyle = '#fff'; x.fillText(nombre, 200, 78);
    x.font = F(38, 700); x.fillStyle = col; x.fillText(sub, 202, 142); x.restore();
  }
  function burbuja(x, s, X, Y, k, col = '#fff') {
    if (k <= 0) return; const sc = back(cl(k)); x.save(); x.translate(X, Y); x.scale(sc, sc); x.font = F(40, 800);
    const w = x.measureText(s).width + 50; rrect(x, -w / 2, -38, w, 76, 30); x.fillStyle = col; x.fill();
    x.beginPath(); x.moveTo(-14, 36); x.lineTo(0, 60); x.lineTo(14, 36); x.fill();
    x.fillStyle = '#111'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 2); x.restore();
  }
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      const c = camara(t), s = c.s;
      const wob = [0, 0, 0];
      const pos = c.pos.map((v, i) => v + wob[i]);
      const prev = window.__prevCam || pos; const vel = pos.map((v, i) => (v - prev[i]) / dt); window.__prevCam = pos;
      const fw = c.tg.map((v, i) => v - pos[i]); const lat = (vel[0] * fw[2] - vel[2] * fw[0]) / Math.max(.5, Math.hypot(fw[0], fw[2]));
      window.__roll = 0;
      __P.nivel(typeof s.nivel === 'function' ? s.nivel(pos) : s.nivel); window.__sinTags = !s.tags;
      __P.cam(pos, c.tg, c.fov, window.__roll);
      const rapidez = Math.hypot(...vel); window.__rapidez = rapidez; window.__alt = pos[1];
      agentes(t);
      const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      const ci = CUTS.filter(c => c <= t).pop() || -9; const punch = 1;
      const beat = 0;
      const buf = window.__buf || (window.__buf = Object.assign(document.createElement('canvas'), { width: W, height: H })); const bx = buf.getContext('2d');
      bx.save(); bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H); bx.translate(W / 2, H / 2); bx.scale(punch * (1 + beat), punch * (1 + beat)); bx.drawImage(g, -W / 2, -H / 2, W, H); bx.restore();
      const zb = 0;
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      // sala secreta: la imagen se pixela
      const pix = 0;
      if (pix > 0) { const q = Math.max(8, Math.round(60 * pix)); const sm = window.__sm || (window.__sm = document.createElement('canvas')); sm.width = Math.ceil(W / q); sm.height = Math.ceil(H / q); const sx = sm.getContext('2d'); sx.drawImage(buf, 0, 0, sm.width, sm.height); x.save(); x.imageSmoothingEnabled = false; x.drawImage(sm, 0, 0, W, H); x.restore(); }
      else x.drawImage(buf, 0, 0);
      if (zb > .02 && !pix) { x.save(); for (let j = 1; j <= 4; j++) { const z = 1 + j * .022 * zb; x.globalAlpha = .22 * zb; x.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } x.restore(); }
      const prevF = window.__prevF; const mb = 0;
      if (prevF && mb > .02 && !pix && !CUTS.some(c => Math.abs(t - c) < dt * 1.5)) { x.save(); x.globalAlpha = mb; x.drawImage(prevF, 0, 0); x.restore(); }
      const pf = window.__prevF || (window.__prevF = Object.assign(document.createElement('canvas'), { width: W, height: H })); pf.getContext('2d').drawImage(buf, 0, 0);
      // destellos al cambiar de planta
      for (const tc of [t5 + .55, t7 + .45]) if (Math.abs(t - tc) < .3) { x.fillStyle = `rgba(255,240,215,${.45 * (1 - Math.abs(t - tc) / .3)})`; x.fillRect(0, 0, W, H); }
      // viñeta y degradados
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- escenas ----
      // 1. gancho
      if (t < t2 + .1) { const o = 1 - lin(t, t2 - .2, t2 + .1);
        pill(x, '🏢 TOUR POR DENTRO', W / 2, 420, { size: 52, bg: '#ffcc33', color: '#111', sc: back(lin(t, .25, .6)), a: o, rot: -.03 });
        const sg = WD['sígueme'].t0; if (t >= sg - .05) { const k = lin(t, sg - .05, sg + .25); txt(x, 'SÍGUEME', W / 2 - 40, 640, { size: 130, color: '#fff', stroke: '#000', sw: 16, sc: back(k), a: o }); txt(x, '👉', W / 2 + 330, 640 + 10 * Math.sin(t * 14), { font: '120px "Noto Color Emoji"', sc: back(k), a: o }); } }
      // 2. sala de análisis
      sala(x, t, t2 + .1, t3, 'SALA DE ANÁLISIS', 'Aquí se decide qué funciona', '#b38cff', '🧠');
      if (t >= WD['cerebros'].t0 - .3 && t < t3) { const o = 1 - lin(t, t3 - .2, t3);
        [['lia', '¿Y si…? 🤔', 0], ['rui', '¡Mira esto! 📈', .45], ['sam', 'Mmm… 🧐', .9]].forEach(([id, s2, d]) => { const [X, Y, ok] = proy(id, 1.75); if (ok && X > 80 && X < W - 80) { x.save(); x.globalAlpha = o; burbuja(x, s2, X, Y - 60, lin(t, WD['cerebros'].t0 + d, WD['cerebros'].t0 + d + .3)); x.restore(); } }); }
      if (t >= IDEA - .05 && t < t3) { const k = lin(t, IDEA - .05, IDEA + .3), o = 1 - lin(t, t3 - .2, t3);
        txt(x, '🏆', W / 2, 760, { font: '170px "Noto Color Emoji"', sc: back(k), a: o }); pill(x, 'IDEA GANADORA', W / 2, 900, { size: 52, bg: '#ffcc33', color: '#111', sc: back(lin(t, IDEA + .1, IDEA + .4)), a: o }); }
      // 3. sala youtube
      sala(x, t, t3 + .05, t4, 'SALA YOUTUBE', 'Aquí nacen los vídeos', '#ff6b7a', '🎬');
      [['📝 GUIONES', 'guiones', -.05, 300], ['🖼️ MINIATURAS', 'miniaturas', .04, 560], ['🏷️ TÍTULOS', 'títulos', -.03, 820]].forEach(([s2, w, r, X], i) => {
        const p = TL.palabras.find(p => p.f === 3 && p.w.toLowerCase().startsWith(w)); if (!p || t < p.t0) return;
        pill(x, s2, X, 680 + i * 120, { size: 48, bg: '#fff', color: '#111', border: '#ff6b7a', rot: r, sc: back(lin(t, p.t0, p.t0 + .3)), a: 1 - lin(t, t4 - .25, t4) }); });
      { const p = TL.palabras.find(p => p.f === 3 && p.w === 'vez.'); if (p && t >= p.t0 - .25 && t < t4) txt(x, '⚡ ×3 A LA VEZ', W / 2, 1060, { size: 72, color: '#ffcc33', stroke: '#000', sw: 12, sc: back(lin(t, p.t0 - .25, p.t0 + .1)), a: 1 - lin(t, t4 - .25, t4) }); }
      // 4. sala proyectos
      sala(x, t, t4 + 1.0, t5 + .3, 'SALA PROYECTOS', 'Aquí se programa', '#6f8fff', '💻');
      { const h = WD['herramienta']; if (h && t >= h.t0 && t < t5 + .3) { const k = lin(t, h.t0, h.t0 + .3), o = 1 - lin(t, t5, t5 + .3);
        txt(x, '🛠️', W / 2, 800, { font: '170px "Noto Color Emoji"', sc: back(k), rot: Math.sin(t * 9) * .18, a: o });
        txt(x, 'HECHA EN CASA', W / 2, 960, { size: 66, color: '#9fb4ff', stroke: '#000', sw: 12, sc: back(lin(t, h.t0 + .15, h.t0 + .45)), a: o }); } }
      // 5. planta 2 · cripto
      { const p2 = T(5); if (t >= p2 - .05 && t < WD['cripto'].t0 + .2) { const k = lin(t, p2 - .05, p2 + .3), o = 1 - lin(t, WD['cripto'].t0 - .1, WD['cripto'].t0 + .2);
        txt(x, '2', W / 2, 760, { size: 380, color: '#fff', glow: '#f7b955', blur: 50, sc: back(k), a: o }); pill(x, '⬆ PLANTA', W / 2, 990, { size: 50, bg: '#f7b955', color: '#111', a: o * k }); } }
      sala(x, t, WD['cripto'].t0 - .05, t6, 'SALA CRIPTO', 'Las pantallas no duermen', '#f7b955', '🪙');
      { const n = WD['nunca']; if (n && t >= n.t0 - .3 && t < t6) pill(x, '👁️ 24/7', W / 2, 760, { size: 64, bg: 'rgba(8,10,18,.85)', color: '#f7b955', border: '#f7b955', sc: back(lin(t, n.t0 - .3, n.t0)) * (1 + .05 * Math.sin(t * 10)), a: 1 - lin(t, t6 - .2, t6) }); }
      // 6. la sala secreta
      sala(x, t, t6 + .05, t7, 'SALA ???', 'Acceso restringido', '#ff3355', '🔒');
      if (t >= SEC - .1 && t < t7) { const k = lin(t, SEC - .1, SEC + .15), o = 1 - lin(t, t7 - .15, t7);
        x.save(); x.globalAlpha = o; x.translate(W / 2, 860); x.rotate(-.1); x.scale(2.3 - 1.3 * eout(k), 2.3 - 1.3 * eout(k)); rrect(x, -360, -100, 720, 200, 24); x.lineWidth = 14; x.strokeStyle = '#ff3355'; x.stroke(); x.restore();
        txt(x, 'CLASIFICADO', W / 2, 860, { size: 104, color: '#ff3355', rot: -.1, sc: 2.3 - 1.3 * eout(k), a: o, glow: '#ff0033', blur: 20 });
        txt(x, 'Próximamente…', W / 2, 1010, { size: 50, color: '#fff', a: o * lin(t, SEC + .3, SEC + .6), stroke: '#000', sw: 10 }); }
      // 7. terraza
      if (t >= TERRAZA - .1 && t < t8) { const k = lin(t, TERRAZA - .1, TERRAZA + .2), o = 1 - lin(t, t8 - .2, t8);
        txt(x, 'TERRAZA', W / 2, 700, { size: 150, color: '#9be7c4', glow: '#2fe39a', blur: 30, stroke: '#000', sw: 10, sc: back(k), a: o }); txt(x, '🌙', W / 2, 520, { font: '130px "Noto Color Emoji"', sc: back(lin(t, TERRAZA, TERRAZA + .3)), a: o }); }
      { const ag = WD['agobian']; if (ag && t >= ag.t0 && t < TERRAZA) txt(x, '😮‍💨', W / 2, 640, { font: '150px "Noto Color Emoji"', sc: back(lin(t, ag.t0, ag.t0 + .3)) }); }
      // 8. Nyx
      { const m = WD['manda']; if (m && t >= m.t0 - .1 && t < SABES) txt(x, '¿QUIÉN MANDA?', W / 2, 470, { size: 104, color: '#fff', stroke: '#000', sw: 14, sc: back(lin(t, m.t0 - .1, m.t0 + .2)) }); }
      if (t >= SABES - .1 && t < E(9) + .1) { const k = lin(t, SABES - .1, SABES + .35), o = 1 - lin(t, E(9) - .1, E(9) + .1);
        txt(x, '👑', W / 2, 330 + (1 - eout(k)) * -300, { font: '150px "Noto Color Emoji"', a: o * k });
        txt(x, 'NYX', W / 2, 500, { size: 200, color: '#f3e8ff', glow: '#c77dff', blur: 50, sc: back(lin(t, SABES, SABES + .3)), a: o }); }
      // cierre
      { const e0 = E(9); if (t >= e0) { const k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, 'PARTE 3', W / 2, 560, { size: 70, color: '#22d3ee', a: k, sc: back(k) });
        txt(x, 'Cómo les doy', W / 2, 700, { size: 104, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .15, e0 + .5), sc: back(lin(t, e0 + .15, e0 + .55)) });
        txt(x, 'órdenes 🎙️', W / 2, 820, { size: 104, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .25, e0 + .6), sc: back(lin(t, e0 + .25, e0 + .65)) });
        const pu = 1 + .06 * Math.sin((t - e0) * 7); pill(x, 'SÍGUEME PARA NO PERDÉRTELA', W / 2, 1010, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, e0 + .5, e0 + .8), sc: back(lin(t, e0 + .5, e0 + .85)) * pu }); } }
      // HUD de dron
      if (false && t < E(9)) { x.save(); x.globalAlpha = .62 * lin(t, .3, .8); x.strokeStyle = '#fff'; x.lineWidth = 4; const m = 52, L = 64;
        [[m, m + 200, 1, 1], [W - m, m + 200, -1, 1], [m, H - m - 260, 1, -1], [W - m, H - m - 260, -1, -1]].forEach(([X, Y, sx, sy]) => { x.beginPath(); x.moveTo(X, Y + sy * L); x.lineTo(X, Y); x.lineTo(X + sx * L, Y); x.stroke(); });
        x.font = `700 30px ${MONO}`; x.textBaseline = 'middle'; x.textAlign = 'left';
        if (Math.floor(t * 2) % 2 === 0) { x.fillStyle = '#ff2e4d'; x.beginPath(); x.arc(m + 34, m + 250, 11, 0, 7); x.fill(); }
        x.fillStyle = '#fff'; x.fillText('REC', m + 56, m + 251);
        const fr = Math.floor(t * 30) % 30, ss = Math.floor(t) % 60; x.textAlign = 'right'; x.fillText(`00:00:${String(ss).padStart(2, '0')}:${String(fr).padStart(2, '0')}`, W - m - 20, m + 251);
        x.textAlign = 'left'; x.font = `700 28px ${MONO}`;
        x.fillText(`ALT ${(window.__alt || 0).toFixed(1).padStart(5, ' ')} m`, m + 20, H - m - 300);
        x.textAlign = 'right'; x.fillText(`${Math.round((window.__rapidez || 0) * 3.6)} km/h`, W - m - 20, H - m - 300);
        x.globalAlpha *= .55; x.beginPath(); x.arc(W / 2, H / 2, 34, 0, 7); x.stroke(); [[-1, 0], [1, 0], [0, -1], [0, 1]].forEach(([a, b]) => { x.beginPath(); x.moveTo(W / 2 + a * 46, H / 2 + b * 46); x.lineTo(W / 2 + a * 70, H / 2 + b * 70); x.stroke(); });
        x.restore(); }
      // etiqueta de la serie
      if (t < E(9)) pill(x, 'LA OFICINA DE IA · EP. 2', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < E(9) + .1) subs(x, t);
      if (t < .35) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .35)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
    EV.push({ k: 'pop', t: .3, f: 420 }); EV.push({ k: 'ding', t: WD['sígueme'].t0 });
  ['lia', 'rui', 'sam'].forEach((_, i) => EV.push({ k: 'pop', t: WD['cerebros'].t0 + i * .45, f: 600 + i * 120 }));
  EV.push({ k: 'ding', t: IDEA }); EV.push({ k: 'impact', t: IDEA, suave: true });
  ['guiones', 'miniaturas', 'títulos'].forEach(w => EV.push({ k: 'pop', t: TL.palabras.find(p => p.f === 3 && p.w.toLowerCase().startsWith(w)).t0, f: 520 }));
  EV.push({ k: 'ding', t: WD['herramienta'].t0 }); EV.push({ k: 'teclas', t: t4 + 1.6, d: 2.4 });
  EV.push({ k: 'whoosh', t: t5 + .5, d: .9 }); EV.push({ k: 'impact', t: T(5), suave: true }); EV.push({ k: 'ding', t: WD['nunca'].t0 });
  EV.push({ k: 'glitch', t: SEC - .1 }); EV.push({ k: 'impact', t: SEC });
  EV.push({ k: 'whoosh', t: t7 + .4, d: .8 }); EV.push({ k: 'pop', t: TERRAZA, f: 300 });
  EV.push({ k: 'pop', t: SABES, f: 260 }); EV.push({ k: 'ding', t: SABES + .25 });
  EV.push({ k: 'whoosh', t: E(9) + .05, d: .5 }); EV.push({ k: 'ding', t: E(9) + .55 });
  window.__REEL.EV = EV;
})();
