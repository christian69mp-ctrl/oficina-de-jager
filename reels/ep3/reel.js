// Reel 3 · «Cómo les doy órdenes» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  // ---------- LA BOLA DE LUZ (el encargo) ----------
  const T = i => FR[i].t0, E = i => FR[i].t1;
  const NYXK = 'nyx', NYX = [0, 1.45, -4.8], PN = [0, 3.62, -4.45], LAB = [0, 1.95, 4.0], HUB = [12, 2.5, 0];
  const PUESTOS = { nora: [9.42, 2.0, -5.4], gema: [14.78, 2.0, -5.4], tito: [9.8, 2.0, 3.38], paco: [14, 2.0, 3.38] };
  const ICONO = { nora: '📝', gema: '🖼️', tito: '🏷️', paco: '📦' };
  const ENC = WD['encargo'].t0, PENA = WD['pena'].t0, CADA = WD['cada'].t0, ATRAS = WD['atrás'].t0, JEFE = TL.palabras.find(w => w.f === 6 && w.w === 'jefe.').t0, SI = TL.palabras.find(w => w.f === 6 && w.w === 'sí.').t0;
  const qb = (a, m, b, u) => a.map((v, i) => (1 - u) * (1 - u) * v + 2 * (1 - u) * u * m[i] + u * u * b[i]);
  const A1 = T(3), A2 = T(3) + 1.35;           // Nyx → Análisis
  const B1 = T(4) + .9, B2 = T(4) + 2.3;       // Análisis → YouTube
  const C1 = CADA - .2, C2 = CADA + 1.0;       // se reparte
  const D1 = T(5), D2 = T(5) + 1.3;            // vuelve a Nyx
  const R1 = ATRAS - .35, R2 = ATRAS + .9;     // «vuelve atrás»
  const U1 = T(6) - .05, U2 = T(6) + 1.6;      // sube hasta el jefe
  function bolas(t) {
    const b = [];
    if (t >= ENC - .1 && t < A1) b.push({ p: PN.map((v, i) => v + (i === 1 ? .05 * Math.sin(t * 5) : 0)), c: '#22d3ee', r: .2 });
    else if (t >= A1 && t < A2) b.push({ p: qb(PN, [0, 4.4, 0], LAB, eio(lin(t, A1, A2))), c: '#22d3ee', r: .2 });
    else if (t >= A2 && t < B1) b.push({ p: LAB.map((v, i) => v + (i === 1 ? .06 * Math.sin(t * 4) : 0)), c: t >= PENA ? '#2fe39a' : '#22d3ee', r: .2 });
    else if (t >= B1 && t < B2) b.push({ p: qb(LAB, [6, 4.8, 3.2], HUB, eio(lin(t, B1, B2))), c: '#2fe39a', r: .2 });
    else if (t >= B2 && t < C1) b.push({ p: HUB, c: '#2fe39a', r: .22 });
    else if (t >= C1 && t < D1) for (const id in PUESTOS) { const k = eio(lin(t, C1, C2)), d = PUESTOS[id]; b.push({ p: qb(HUB, [(HUB[0] + d[0]) / 2, 3.6, (HUB[2] + d[2]) / 2], d, k), c: '#ffcc33', r: .13, id }); }
    else if (t >= D1 && t < D2) for (const id in PUESTOS) { const k = eio(lin(t, D1, D2)), d = PUESTOS[id]; b.push({ p: qb(d, [6, 4.6, -2], PN, k), c: '#ffcc33', r: .13 }); }
    else if (t >= D2 && t < U1) { b.push({ p: PN, c: '#ffcc33', r: .22 }); if (t >= R1 && t < R2) { const k = lin(t, R1, R2), ida = k < .5; b.push({ p: ida ? qb(PN, [5, 4, 0], PUESTOS.tito, eio(k * 2)) : qb(PUESTOS.tito, [5, 4, 0], PN, eio(k * 2 - 1)), c: '#ff3355', r: .12 }); } }
    else if (t >= U1 && t < U2) b.push({ p: qb(PN, [0, 6, -4.5], [0, 34, -3], eio(lin(t, U1, U2))), c: '#2fe39a', r: .26 });
    return b;
  }
  // ---------- VUELO DEL DRON ----------
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const orb = (a, r, h, c = [0, 0]) => [c[0] + Math.sin(a) * r, h, c[1] + Math.cos(a) * r];
  function persigue(t) { const p = bolas(t)[0].p, q = bolas(Math.min(t + .12, (t < B1 ? A2 : B2) - .01))[0].p; let d = q.map((v, i) => v - p[i]); const n = Math.hypot(...d) || 1; d = d.map(v => v / n);
    if (n < 1e-3) d = [0, 0, 1]; return { pos: [p[0] - d[0] * 2.3, p[1] - d[1] * 2.3 + .75, p[2] - d[2] * 2.3], tg: [p[0] + d[0] * 1.5, p[1] + d[1] * 1.5, p[2] + d[2] * 1.5] }; }
  const fin1 = persigue(A2 - .02), fin2 = persigue(B2 - .02);
  const SEGS = [
    { t0: 0, t1: A1, nivel: 'p1', tags: false, keys: [K(0, [-.75, NYXK, 0], NYX, 40), K(3, [-.2, NYXK, 0], NYX, 40), K(A1, [.3, NYXK, 0], NYX, 40)] },
    { t0: A1, t1: A2, nivel: 'p1', tags: false, chase: true },
    { t0: A2, t1: B1, nivel: 'p1', tags: false, keys: [K(A2, fin1.pos, fin1.tg, 60), K(A2 + .9, [-.6, 4.6, 1.0], [0, 1.1, 4.4], 58), K(B1, [1.4, 4.7, 0.6], [0, 1.1, 4.4], 56)] },
    { t0: B1, t1: B2, nivel: 'p1', tags: false, chase: true },
    { t0: B2, t1: D1, nivel: 'p1', tags: false, keys: [K(B2, fin2.pos, fin2.tg, 60), K(B2 + .9, [12.4, 5.8, 6.8], [12, 0.9, -1.2], 60), K(D1, [13.8, 5.3, 5.6], [12, 0.9, -1.6], 58)] },
    { t0: D1, t1: U1, nivel: 'p1', tags: false, keys: [K(D1, [4.2, 4.4, 1.8], [0, 2.4, -4.5], 58), K(D1 + 1.6, [.55, NYXK, 0], NYX, 40), K(U1, [-.15, NYXK, 0], NYX, 40)] },
    { t0: U1, t1: T(7) - .05, nivel: p => p[1] > 10.2 ? 'edificio' : 'p1', tags: false, keys: [K(U1, [0, 3.0, -1.2], [0, 3.6, -4.6], 56), K(U1 + .9, [0, 8.5, 5.5], [0, 12, -4], 62), K(U1 + 2.1, [6, 24, 22], [0, 9, -2], 58), K(T(7), [10, 25, 28], [0, 6, 0], 58)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'edificio', tags: false, keys: [K(T(7) - .05, [31, 10, 30], [0, 5, 2], 50), K((T(7) + T(8)) / 2, [14, 13, 41], [0, 5, 2], 50), K(T(8), [-7, 12, 38], [0, 5, 2], 50)] },
    { t0: T(8) - .05, t1: FIN + 1, nivel: 'p1', tags: false, keys: [K(T(8) - .05, [-.5, NYXK, 0], NYX, 40), K(E(8), [.1, NYXK, 0], NYX, 40), K(FIN + 1, [.3, NYXK, 0], NYX, 40)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0).filter(c => ![A1, A2, B1, B2].includes(c));
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
    if (s.chase) { const c = persigue(t); return { s, pos: c.pos, tg: c.tg, fov: 64 }; }
    const k = s.keys; let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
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
  const STATUS = { nora: 'Escribiendo', gema: 'Diseñando', tito: 'Probando títulos', paco: 'Preparando el paquete', iris: 'Comprobando datos', lia: 'Valorando la idea', rui: 'Valorando la idea', sam: 'Valorando la idea', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando', ciro: 'Vigilando el mercado' };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; if (STATUS[id] && a.status !== STATUS[id] && a.action) { a.action.status = STATUS[id]; a.setStatus(STATUS[id], '#5ce8ff'); } }
    __P.hablar(TL.frases.some(f => t >= f.t0 - .05 && t <= f.t1 + .1));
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
  const COLORES = { habla: '#22d3ee', encargo: '#22d3ee', análisis: '#b38cff', aprueban: '#2fe39a', vídeos: '#ff6b7a', parte: '#ffcc33', perfecto: '#ff3355', atrás: '#ff3355', jefe: '#ffcc33', 'sí': '#2fe39a', duerme: '#9fb4ff', trabajando: '#ffcc33', cuatro: '#22d3ee', real: '#ff3355' };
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
      const lapso = t >= T(7) - .05 && t < T(8) - .05 ? 8 : 1; const x = __P.frame(dt * 1000 * lapso);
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
      for (const tc of [U1 + 1.0]) if (Math.abs(t - tc) < .3) { x.fillStyle = `rgba(255,240,215,${.45 * (1 - Math.abs(t - tc) / .3)})`; x.fillRect(0, 0, W, H); }
      // viñeta y degradados
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- la bola de luz y su estela ----
      const cam = __r.camera, V3 = __r.THREE.Vector3;
      const pinta = (bs, a = 1) => { for (const b of bs) { const v = new V3(...b.p); const d = v.distanceTo(cam.position); v.project(cam); if (v.z > 1 || d < .3) continue;
        const X = (v.x + 1) / 2 * W, Y = (1 - v.y) / 2 * H, R = cl(b.r * H / (2 * Math.tan(cam.fov * Math.PI / 360) * d), 4, 260);
        x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; const gr = x.createRadialGradient(X, Y, 0, X, Y, R * 3.2); gr.addColorStop(0, '#ffffff'); gr.addColorStop(.18, b.c); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gr; x.beginPath(); x.arc(X, Y, R * 3.2, 0, 7); x.fill(); x.restore(); } };
      for (let j = 6; j >= 1; j--) pinta(bolas(t - j * .035), .12 * (7 - j) / 6);
      pinta(bolas(t));
      // ---- escenas ----
      // 1. no me manda correos, me habla
      { const h = WD['habla'].t0;
        if (t >= .2 && t < h) { const k = lin(t, .25, .55); pill(x, '📧 CORREOS', W / 2, 470, { size: 60, bg: '#fff', color: '#111', sc: back(k) }); if (t > WD['correos'].t0) { const q = lin(t, WD['correos'].t0, WD['correos'].t0 + .25); x.save(); x.strokeStyle = '#ff3355'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 - 220, 470); x.lineTo(W / 2 - 220 + 440 * q, 470); x.stroke(); x.restore(); txt(x, '❌', W / 2 + 250, 450, { font: '110px "Noto Color Emoji"', sc: back(q) }); } }
        if (t >= h - .05 && t < T(2) + .2) txt(x, '🎙️ ME HABLA', W / 2, 470, { size: 104, color: '#22d3ee', glow: '#22d3ee', blur: 30, stroke: '#000', sw: 10, sc: back(lin(t, h - .05, h + .25)), a: 1 - lin(t, T(2), T(2) + .2) }); }
      // ondas de voz mientras habla el jefe (frases 1 y 2)
      if (t >= .3 && t < ENC) { const a = lin(t, .3, .6) * (1 - lin(t, ENC - .3, ENC)); x.save(); x.globalAlpha = a;
        for (let i = 0; i < 26; i++) { const amp = (.25 + .75 * Math.abs(Math.sin(t * 9 + i * 1.7) * Math.sin(t * 3.3 + i * .6))) * 120; const X = W / 2 - 390 + i * 31; x.fillStyle = i % 2 ? '#22d3ee' : '#a78bfa'; rrect(x, X, 1080 - amp / 2, 18, amp, 9); x.fill(); } x.restore(); }
      // 2. el mensaje del jefe (tema tapado) que se convierte en encargo
      { const d0 = WD['dice'].t0; if (t >= d0 - .1 && t < ENC + .45) { const k = eout(lin(t, d0 - .1, d0 + .2)), sh = lin(t, ENC - .05, ENC + .4);
        const [bx2, by2] = (() => { const v = new V3(...PN); v.project(cam); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H]; })();
        const sc = (1 - .9 * eio(sh)) * k; const X = W / 2 + (bx2 - W / 2) * eio(sh), Y = 420 + (by2 - 420) * eio(sh);
        x.save(); x.globalAlpha = 1 - sh * .8; x.translate(X, Y); x.scale(sc, sc); rrect(x, -440, -120, 880, 240, 40); x.fillStyle = '#fff'; x.fill();
        x.fillStyle = '#6b7280'; x.font = F(32, 800); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('🎙️ JEFE', -400, -70);
        const msg = 'Nyx, prepárame un vídeo sobre'; const n = Math.floor(cl((t - d0) * 26, 0, msg.length)); x.fillStyle = '#111'; x.font = F(40, 800); x.fillText(msg.slice(0, n), -400, -5);
        if (n >= msg.length) { x.fillStyle = '#111'; rrect(x, -400, 34, 520 * lin(t, d0 + 1.2, d0 + 1.6), 52, 10); x.fill(); x.fillStyle = '#fff'; x.font = F(28, 800); if (t > d0 + 1.6) x.fillText('CONFIDENCIAL', -380, 61); }
        x.restore(); }
        if (t >= ENC + .2 && t < A1 + .4) pill(x, '📦 ENCARGO NUEVO', W / 2, 430, { size: 54, bg: '#22d3ee', color: '#04131a', glow: '#22d3ee', sc: back(lin(t, ENC + .2, ENC + .5)), a: 1 - lin(t, A1, A1 + .4) }); }
      // 3. análisis: tres votos y aprobada
      sala(x, t, A2 - .1, B1, 'SALA DE ANÁLISIS', '¿Merece la pena?', '#b38cff', '🧠');
      ['lia', 'rui', 'sam'].forEach((id, i) => { const t0 = A2 + .5 + i * .42; if (t < t0 || t >= B1) return; const [X, Y, ok] = proy(id, 1.95); if (ok) txt(x, '✅', X, Y - 40, { font: '96px "Noto Color Emoji"', sc: back(lin(t, t0, t0 + .3)), a: 1 - lin(t, B1 - .2, B1) }); });
      if (t >= PENA - .05 && t < B1 + .2) { const k = lin(t, PENA - .05, PENA + .2), o = 1 - lin(t, B1, B1 + .2);
        x.save(); x.globalAlpha = o; x.translate(W / 2, 760); x.rotate(-.08); x.scale(2.2 - 1.2 * eout(k), 2.2 - 1.2 * eout(k)); rrect(x, -330, -95, 660, 190, 22); x.lineWidth = 14; x.strokeStyle = '#2fe39a'; x.stroke(); x.restore();
        txt(x, 'APROBADA', W / 2, 760, { size: 112, color: '#2fe39a', rot: -.08, sc: 2.2 - 1.2 * eout(k), a: o, glow: '#00ff99', blur: 20 }); }
      // 4. reparto en la sala de vídeos
      sala(x, t, B2 - .2, D1, 'SALA YOUTUBE', 'Cada uno, su parte', '#ff6b7a', '🎬');
      for (const id in PUESTOS) { if (t < C2 || t >= D1) continue; const [X, Y, ok] = proy(id, 2.05); if (ok) { txt(x, ICONO[id], X, Y - 50, { font: '90px "Noto Color Emoji"', sc: back(lin(t, C2, C2 + .3)) * (1 + .06 * Math.sin(t * 8)), a: 1 - lin(t, D1 - .2, D1) }); } }
      // 5. revisión de Nyx
      if (t >= D1 + .3 && t < U1 + .2) { const k = eout(lin(t, D1 + .3, D1 + .6)), o = 1 - lin(t, U1 - .1, U1 + .2);
        x.save(); x.globalAlpha = o; x.translate(W / 2 - 400, 360 - 60 * (1 - k)); rrect(x, 0, 0, 800, 330, 34); x.fillStyle = 'rgba(8,10,18,.86)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#c77dff'; x.stroke();
        x.font = F(40, 900); x.fillStyle = '#c77dff'; x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillText('👑 REVISIÓN DE NYX', 40, 52);
        [['📝 Guion', D1 + .7], ['🖼️ Miniaturas', D1 + 1.0], ['🏷️ Títulos', D1 + 1.3]].forEach(([s2, tt0], i) => { if (t < tt0) return; x.font = F(46, 800); x.fillStyle = '#fff'; x.fillText(s2, 40, 128 + i * 72);
          const mal = i === 2 && t < R2 + .1; x.font = '52px "Noto Color Emoji"'; x.textAlign = 'right'; x.fillText(mal ? '❌' : '✅', 760, 128 + i * 72); x.textAlign = 'left'; });
        x.restore();
        if (t >= ATRAS - .1 && t < R2 + .1) pill(x, '↩️ OTRA VEZ', W / 2, 800, { size: 62, bg: '#ff3355', color: '#fff', glow: '#ff3355', sc: back(lin(t, ATRAS - .1, ATRAS + .2)) * (1 + .05 * Math.sin(t * 14)) }); }
      // 6. el móvil del jefe
      if (t >= JEFE - .3 && t < T(7) - .05) { const k = eout(lin(t, JEFE - .3, JEFE + .2)), o = 1 - lin(t, T(7) - .35, T(7) - .05);
        x.save(); x.globalAlpha = o; x.fillStyle = `rgba(0,0,0,${.45 * k})`; x.fillRect(0, 0, W, H);
        x.translate(W / 2, 780 + 900 * (1 - k)); x.rotate(-.04 * (1 - k));
        rrect(x, -280, -450, 560, 900, 70); x.fillStyle = '#0b0d12'; x.fill(); x.lineWidth = 10; x.strokeStyle = '#2a2f3a'; x.stroke();
        rrect(x, -255, -425, 510, 850, 52); const bg = x.createLinearGradient(0, -425, 0, 425); bg.addColorStop(0, '#1e1b4b'); bg.addColorStop(1, '#0f172a'); x.fillStyle = bg; x.fill();
        rrect(x, -70, -412, 140, 34, 17); x.fillStyle = '#000'; x.fill();
        x.fillStyle = '#fff'; x.font = F(92, 700); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('07:30', 0, -290);
        const nk = back(lin(t, JEFE, JEFE + .35)); x.save(); x.scale(nk, nk); rrect(x, -230, -200, 460, 200, 30); x.fillStyle = 'rgba(255,255,255,.93)'; x.fill();
        x.textAlign = 'left'; x.fillStyle = '#6b7280'; x.font = F(26, 800); x.fillText('🏢 LA OFICINA · ahora', -200, -160);
        x.fillStyle = '#111'; x.font = F(38, 900); x.fillText('📦 Encargo listo', -200, -108); x.font = F(30, 600); x.fillStyle = '#374151'; x.fillText('¿Lo apruebas?', -200, -58); x.restore();
        const pres = t >= SI ? 1 - .12 * Math.sin(Math.PI * lin(t, SI, SI + .25)) : 1;
        x.save(); x.translate(-115, 250); x.scale(pres, pres); rrect(x, -100, -60, 200, 120, 30); x.fillStyle = '#2fe39a'; x.fill(); x.fillStyle = '#04130b'; x.font = F(58, 900); x.textAlign = 'center'; x.fillText('SÍ', 0, 4); x.restore();
        rrect(x, 15, 190, 200, 120, 30); x.fillStyle = 'rgba(255,255,255,.12)'; x.fill(); x.fillStyle = '#9ca3af'; x.font = F(50, 900); x.textAlign = 'center'; x.fillText('NO', 115, 254);
        const fk = eio(lin(t, SI - .7, SI)); txt(x, '👆', -40 + 120 * (1 - fk), 380 + 220 * (1 - fk), { font: '130px "Noto Color Emoji"', a: lin(t, SI - .8, SI - .5) });
        x.restore();
        if (t >= SI) { const k2 = lin(t, SI, SI + 1.6); x.save(); for (let i = 0; i < 90; i++) { const an = hash(i) * 6.283, sp = 300 + hash(i + 7) * 900, X = W / 2 - 115 + Math.cos(an) * sp * k2, Y = 1030 + Math.sin(an) * sp * k2 + 900 * k2 * k2; x.globalAlpha = o * (1 - k2); x.fillStyle = ['#2fe39a', '#ffcc33', '#22d3ee', '#ff3355', '#c77dff'][i % 5]; x.save(); x.translate(X, Y); x.rotate(t * 8 + i); x.fillRect(-9, -5, 18, 10); x.restore(); } x.restore(); } }
      // 7. mientras duerme: reloj acelerado
      if (t >= T(7) - .05 && t < T(8) - .05) { const k = lin(t, T(7) - .05, T(8) - .4), o = 1 - lin(t, T(8) - .3, T(8) - .05), min = Math.floor(60 + k * 360), hh = String(Math.floor(min / 60)).padStart(2, '0'), mm = String(min % 60).padStart(2, '0');
        txt(x, `${hh}:${mm}`, W / 2, 470, { font: `800 150px ${MONO}`, color: '#fff', glow: '#9fb4ff', blur: 30, a: o * lin(t, T(7), T(7) + .3) });
        txt(x, '⏩ x480', W / 2, 590, { size: 44, color: '#9fb4ff', a: o * lin(t, T(7) + .2, T(7) + .5) });
        const dz = WD['duerme'].t0; if (t >= dz) { pill(x, '💤 JEFE: durmiendo', W / 2, 760, { size: 46, bg: 'rgba(20,24,40,.88)', border: '#9fb4ff', sc: back(lin(t, dz, dz + .3)), a: o });
          const tw = WD['trabajando'].t0 - .2; if (t >= tw) pill(x, '⚙️ OFICINA: trabajando', W / 2, 880, { size: 46, bg: '#ffcc33', color: '#111', sc: back(lin(t, tw, tw + .3)) * (1 + .04 * Math.sin(t * 12)), a: o }); } }
      // cierre
      { const e0 = E(8); if (t >= e0) { const k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, 'PARTE 4', W / 2, 560, { size: 70, color: '#22d3ee', a: k, sc: back(k) });
        txt(x, 'Un encargo real', W / 2, 700, { size: 100, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .15, e0 + .5), sc: back(lin(t, e0 + .15, e0 + .55)) });
        txt(x, 'de principio a fin 🔥', W / 2, 820, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .25, e0 + .6), sc: back(lin(t, e0 + .25, e0 + .65)) });
        const pu = 1 + .06 * Math.sin((t - e0) * 7); pill(x, 'SÍGUEME PARA NO PERDÉRTELA', W / 2, 1010, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, e0 + .5, e0 + .8), sc: back(lin(t, e0 + .5, e0 + .85)) * pu }); } }
      // HUD de dron
      if (false && t < E(8)) { x.save(); x.globalAlpha = .62 * lin(t, .3, .8); x.strokeStyle = '#fff'; x.lineWidth = 4; const m = 52, L = 64;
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
      if (t < E(8)) pill(x, 'LA OFICINA DE IA · EP. 3', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < E(8) + .1) subs(x, t);
      if (t < .35) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .35)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
    EV.push({ k: 'pop', t: .3, f: 400 }); EV.push({ k: 'glitch', t: WD['correos'].t0 }); EV.push({ k: 'ding', t: WD['habla'].t0 });
  EV.push({ k: 'teclas', t: WD['dice'].t0, d: 1.2 }); EV.push({ k: 'pop', t: ENC, f: 700 }); EV.push({ k: 'ding', t: ENC + .25 });
  EV.push({ k: 'whoosh', t: A1, d: 1.3 }); [0, 1, 2].forEach(i => EV.push({ k: 'pop', t: A2 + .5 + i * .42, f: 600 + i * 150 })); EV.push({ k: 'impact', t: PENA, suave: true }); EV.push({ k: 'ding', t: PENA + .1 });
  EV.push({ k: 'whoosh', t: B1, d: 1.4 }); EV.push({ k: 'whoosh', t: C1, d: .8 }); [0, 1, 2, 3].forEach(i => EV.push({ k: 'pop', t: C2 + i * .06, f: 500 + i * 90 }));
  EV.push({ k: 'whoosh', t: D1, d: 1.2 }); [0, 1, 2].forEach(i => EV.push({ k: 'pop', t: D1 + .7 + i * .3, f: 650 })); EV.push({ k: 'glitch', t: ATRAS - .1 }); EV.push({ k: 'pop', t: R2 + .05, f: 900 });
  EV.push({ k: 'whoosh', t: U1, d: 1.0 }); EV.push({ k: 'ding', t: JEFE }); EV.push({ k: 'pop', t: SI, f: 300 }); EV.push({ k: 'impact', t: SI, suave: true }); EV.push({ k: 'ding', t: SI + .1 });
  EV.push({ k: 'whoosh', t: E(8) + .05, d: .5 }); EV.push({ k: 'ding', t: E(8) + .55 });
  window.__REEL.EV = EV;
})();
