// Reel 5 · «Buenos días, jefe» (videollamada con Nyx) — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const T = i => FR[i].t0, E = i => FR[i].t1, Q = i => FR[i].quien;
  const pw = (f, w) => TL.palabras.find(p => p.f === f && p.w.toLowerCase().replace(/[¡!¿?.,:…]/g, '') === w);
  const ENV = TL.env || [], env = t => ENV[Math.max(0, Math.floor(t * 30))] || 0;
  const habla = t => { const f = TL.frases.find(f => t >= f.t0 - .03 && t <= f.t1 + .05); return f ? f.quien : null; };
  // foto del jefe para la videollamada (reels/ep5/jefe.jpg, no se sube al repositorio)
  const foto = new Image(); let fotoOk = false; foto.onload = () => { fotoOk = true; }; foto.src = '/reels/ep5/jefe.jpg';
  // ---------- VUELO DEL DRON ----------
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const orb = (a, r, h, c = [0, 0]) => [c[0] + Math.sin(a) * r, h, c[1] + Math.cos(a) * r];
  const NYX = [0, 2.5, -4.8];
  const SEC = (pw(9, 'secreta') || { t0: T(9) + 3 }).t0 - .35;
  const SEGS = [
    { t0: 0, t1: T(2) - .05, nivel: 'edificio', tags: true, keys: [K(0, [-70, 26, 100], [0, 4, 0], 48), K(T(2) - .05, [-20, 11, 36], [0, 6, 2], 46)] },
    { t0: T(2) - .05, t1: T(3) - .05, nivel: 'p1', tags: false, keys: [K(T(2) - .05, orb(-.6, 3.2, 2.8, [0, -4.8]), NYX, 48), K(T(3) - .05, orb(-.1, 2.6, 2.7, [0, -4.8]), NYX, 44)] },
    { t0: T(3) - .05, t1: T(4) - .05, nivel: 'p1', tags: false, keys: [K(T(3) - .05, [6.5, 4.2, 7.5], [12, 0.9, -1.2], 62), K(T(4) - .05, [12.6, 5.4, 6.2], [12, 0.9, -2], 60)] },
    { t0: T(4) - .05, t1: T(5) - .05, nivel: 'p1', tags: false, keys: [K(T(4) - .05, orb(.6, 3.0, 2.8, [0, -4.8]), NYX, 48), K(T(5) - .05, orb(.3, 2.7, 2.75, [0, -4.8]), NYX, 46)] },
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', tags: false, keys: [K(T(5) - .05, [-4.6, 3.1, 7.4], [-3.2, 1.0, 3.0], 58), K(T(6) - .05, [4.6, 3.1, 7.3], [3.2, 1.0, 2.8], 56)] },
    { t0: T(6) - .05, t1: T(8) - .05, nivel: 'p1', tags: false, keys: [K(T(6) - .05, orb(-.4, 3.1, 2.8, [0, -4.8]), NYX, 48), K(T(8) - .05, orb(.2, 2.3, 2.65, [0, -4.8]), NYX, 42)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'p1', tags: true, keys: [K(T(8) - .05, [0, 30, 15], [0, 0, 0.5], 58), K(T(9) - .05, [3, 24, 13], [0, 0, 0], 58)] },
    { t0: T(9) - .05, t1: SEC, nivel: 'p2', tags: false, keys: [K(T(9) - .05, [-9.4, 6.7, 0.8], [-11.25, 6.0, -7.95], 60), K(SEC, [-10.9, 6.2, -3.0], [-11.25, 6.1, -7.95], 52)] },
    { t0: SEC, t1: T(10) - .05, nivel: 'p2', tags: false, pix: true, keys: [K(SEC, [6.2, 6.9, 2.4], [11.5, 5.4, -4], 62), K(T(10) - .05, [8.6, 6.6, 0.4], [11.5, 5.4, -4], 56)] },
    { t0: T(10) - .05, t1: T(11) - .05, nivel: 'edificio', tags: true, keys: [K(T(10) - .05, [-16, 11, 30], [0, 6, 2], 48), K(T(11) - .05, [-50, 22, 80], [0, 4, 0], 50)] },
    { t0: T(11) - .05, t1: FIN + 1, nivel: 'p1', tags: false, keys: [K(T(11) - .05, orb(-.3, 2.8, 2.7, [0, -4.8]), NYX, 46), K(FIN + 1, orb(.15, 2.1, 2.6, [0, -4.8]), NYX, 40)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0);
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
    const k = s.keys; let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
    const u = cl((t - k[i].t) / Math.max(1e-3, k[i + 1].t - k[i].t));
    const g = j => k[Math.max(0, Math.min(k.length - 1, j))];
    return { s, pos: cr(g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p, u), tg: cr(g(i - 1).g, g(i).g, g(i + 1).g, g(i + 2).g, u), fov: k[i].fov + (k[i + 1].fov - k[i].fov) * eio(u) };
  }
  // ---------- EMPLEADOS Y NYX ----------
  const STATUS = { nora: 'Escribiendo guion', gema: 'Diseñando miniatura', tito: 'Probando títulos', paco: 'Programando vídeos', iris: 'Comprobando datos', lia: 'Midiendo tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) { const a = A[id]; if (STATUS[id] && a.status !== STATUS[id] && a.action) { a.action.status = STATUS[id]; a.setStatus(STATUS[id], '#5ce8ff'); } }
    __P.hablar(habla(t) === 'nyx');
  }
  window.__antesRender = () => { const t = window.__tReel || 0; if (habla(t) === 'nyx') { const e = env(t), r = __r; r.holoLight.intensity += 7 * e; const s = 1 + .035 * e; r.bust.scale.set(r.bust.userData.base.x * s, r.bust.userData.base.y * s, 1); } };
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
  const COLORES = { nyx: '#c77dff', jefe: '#ffcc33', control: '#2fe39a', cuatro: '#ffcc33', doce: '#ffcc33', treinta: '#ffcc33', números: '#22d3ee', ctr: '#22d3ee', cinco: '#2fe39a', sesenta: '#2fe39a', dos: '#2fe39a', ganado: '#ffcc33', gente: '#ff3355', mercado: '#f7b955', secreta: '#ff3355', perfecto: '#2fe39a', siempre: '#c77dff' };
  const GR = [];
  { let g = [];
    TL.palabras.forEach((w, i) => { const nx = TL.palabras[i + 1]; g.push(w); const corte = /[.,:!?…]$/.test(w.w) || g.length >= 3 || !nx || nx.f !== w.f || nx.t0 - w.t1 > .1; if (corte) { GR.push(g); g = []; } }); }
  function subs(x, t) {
    const gi = GR.findIndex((g, i) => t >= g[0].t0 - .04 && t < (GR[i + 1] && GR[i + 1][0].f === g[0].f ? GR[i + 1][0].t0 - .04 : g[g.length - 1].t1 + .25));
    if (gi < 0) return; const g = GR[gi], jefe = g[0].quien === 'jefe';
    const Y = 1300, size = 92; x.save(); x.font = F(size);
    const pal = g.map(w => w.w.toUpperCase()); const ws = pal.map(p => x.measureText(p).width); const gap = 26;
    let total = ws.reduce((a, b) => a + b, 0) + gap * (ws.length - 1); let esc = Math.min(1, 940 / total);
    const ap = eout(lin(t, g[0].t0 - .04, g[0].t0 + .1)); let X = W / 2 - total * esc / 2;
    x.restore();
    pill(x, jefe ? '🧢 JEFE' : '👑 NYX', W / 2, Y - 105, { size: 36, bg: jefe ? '#ffcc33' : '#5ce8ff', color: '#06080f', a: .95 });
    g.forEach((w, i) => {
      const k = w.w.toLowerCase().replace(/[¡!¿?.,:…]/g, ''); const act = t >= w.t0 - .02 && t < w.t1 + .05; const dicha = t >= w.t0 - .02;
      const pop = act ? 1 + .14 * Math.sin(Math.PI * lin(t, w.t0 - .02, w.t0 + .16)) : 1;
      const col = COLORES[k] || (act ? (jefe ? '#ffe14d' : '#8ff3ff') : '#ffffff');
      txt(x, pal[i], X + ws[i] * esc / 2, Y, { size, sc: esc * pop * (.6 + .4 * back(ap)), stroke: '#000', sw: 16, color: col, a: dicha ? 1 : .55 });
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
      const wob = [Math.sin(t * 2.3) * .03 + Math.sin(t * 5.1) * .012, Math.sin(t * 1.7) * .025 + Math.sin(t * 4.3) * .01, Math.cos(t * 2.1) * .03];
      const pos = c.pos.map((v, i) => v + wob[i]);
      const prev = window.__prevCam || pos; const vel = pos.map((v, i) => (v - prev[i]) / dt); window.__prevCam = pos;
      const fw = c.tg.map((v, i) => v - pos[i]); const lat = (vel[0] * fw[2] - vel[2] * fw[0]) / Math.max(.5, Math.hypot(fw[0], fw[2]));
      window.__roll = (window.__roll || 0) * .85 + cl(-lat * .012, -.22, .22) * .15;
      __P.nivel(typeof s.nivel === 'function' ? s.nivel(pos) : s.nivel); window.__sinTags = !s.tags;
      __P.cam(pos, c.tg, c.fov, window.__roll);
      const rapidez = Math.hypot(...vel); window.__rapidez = rapidez; window.__alt = pos[1] + 150;
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      const ci = CUTS.filter(c => c <= t).pop() || -9; const punch = 1 + .09 * (1 - eout(lin(t, ci, ci + .3)));
      const beat = .016 * Math.pow(1 - (t % (60 / 124)) / (60 / 124), 4);
      const buf = window.__buf || (window.__buf = Object.assign(document.createElement('canvas'), { width: W, height: H })); const bx = buf.getContext('2d');
      bx.save(); bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H); bx.translate(W / 2, H / 2); bx.scale(punch * (1 + beat), punch * (1 + beat)); bx.drawImage(g, -W / 2, -H / 2, W, H); bx.restore();
      const zb = Math.max(1 - lin(t, ci, ci + .22), cl((rapidez - 9) / 25));
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H);
      // sala secreta: la imagen se pixela
      const pix = s.pix ? eout(lin(t, s.t0 + .1, s.t0 + .5)) : 0;
      if (pix > 0) { const q = Math.max(8, Math.round(60 * pix)); const sm = window.__sm || (window.__sm = document.createElement('canvas')); sm.width = Math.ceil(W / q); sm.height = Math.ceil(H / q); const sx = sm.getContext('2d'); sx.drawImage(buf, 0, 0, sm.width, sm.height); x.save(); x.imageSmoothingEnabled = false; x.drawImage(sm, 0, 0, W, H); x.restore(); }
      else x.drawImage(buf, 0, 0);
      if (zb > .02 && !pix) { x.save(); for (let j = 1; j <= 4; j++) { const z = 1 + j * .022 * zb; x.globalAlpha = .22 * zb; x.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } x.restore(); }
      const prevF = window.__prevF; const mb = cl((rapidez - 6) / 30) * .5;
      if (prevF && mb > .02 && !pix && !CUTS.some(c => Math.abs(t - c) < dt * 1.5)) { x.save(); x.globalAlpha = mb; x.drawImage(prevF, 0, 0); x.restore(); }
      const pf = window.__prevF || (window.__prevF = Object.assign(document.createElement('canvas'), { width: W, height: H })); pf.getContext('2d').drawImage(buf, 0, 0);
      // destellos al cambiar de planta
      for (const tc of []) if (Math.abs(t - tc) < .3) { x.fillStyle = `rgba(255,240,215,${.45 * (1 - Math.abs(t - tc) / .3)})`; x.fillRect(0, 0, W, H); }
      // viñeta y degradados
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.45)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- 1. llamada entrante ----
      if (t < 1.35) { const k = back(lin(t, .25, .55)), o = 1 - lin(t, 1.15, 1.35);
        x.save(); x.globalAlpha = o; x.translate(W / 2, 520); x.scale(k, k); rrect(x, -400, -110, 800, 220, 50); x.fillStyle = 'rgba(20,22,30,.9)'; x.fill();
        x.beginPath(); x.arc(-300, 0, 64, 0, 7); x.save(); x.clip(); if (fotoOk) { const q = Math.min(foto.width, foto.height); x.drawImage(foto, (foto.width - q) / 2, foto.height * .12, q, q, -364, -64, 128, 128); } else { x.fillStyle = '#ffcc33'; x.fillRect(-364, -64, 128, 128); x.fillStyle = '#111'; x.font = F(80, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('J', -300, 4); } x.restore();
        x.fillStyle = '#fff'; x.font = F(48, 900); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('JEFE', -205, -28); x.fillStyle = '#9ca3af'; x.font = F(32, 600); x.fillText('📹 Videollamada…', -205, 28);
        const pu = 1 + .08 * Math.sin(t * 16); x.beginPath(); x.arc(300, 0, 58 * pu, 0, 7); x.fillStyle = '#22c55e'; x.fill(); x.font = '56px "Noto Color Emoji"'; x.textAlign = 'center'; x.fillText('📞', 300, 6); x.restore(); }
      // ---- la ventanita de la videollamada (el jefe) ----
      if (t >= 1.1 && t < E(10) + .4) {
        const hj = habla(t) === 'jefe', e = hj ? env(t) : 0, grande = (t >= T(6) - .1 && t < T(7)) || (t >= T(8) - .1 && t < T(8) + .9);
        window.__vc = (window.__vc || 0) + ((grande ? 1 : 0) - (window.__vc || 0)) * .2; const g2 = window.__vc;
        const ap = back(lin(t, 1.1, 1.4)), o = 1 - lin(t, E(10), E(10) + .4);
        const w0 = 280, h0 = 380, X0 = W - 70 - w0 / 2, Y0 = 560, X1 = W / 2, Y1 = 760, sc = (1 + 1.3 * g2) * ap, X = X0 + (X1 - X0) * g2, Y = Y0 + (Y1 - Y0) * g2;
        const shake = t >= T(8) && t < T(8) + .9 ? Math.sin(t * 60) * 8 : 0;
        x.save(); x.globalAlpha = o; x.translate(X + shake, Y); x.scale(sc, sc);
        x.shadowColor = hj ? '#2fe39a' : 'rgba(0,0,0,.6)'; x.shadowBlur = hj ? 30 + 40 * e : 20; rrect(x, -w0 / 2, -h0 / 2, w0, h0, 30); x.fillStyle = '#0b0d12'; x.fill(); x.shadowBlur = 0;
        x.save(); rrect(x, -w0 / 2, -h0 / 2, w0, h0, 30); x.clip();
        if (fotoOk) { const r = Math.max(w0 / foto.width, h0 / foto.height); x.drawImage(foto, -foto.width * r / 2, -foto.height * r / 2 + 20, foto.width * r, foto.height * r); }
        else { const gr = x.createLinearGradient(0, -h0 / 2, 0, h0 / 2); gr.addColorStop(0, '#1e293b'); gr.addColorStop(1, '#0b0d12'); x.fillStyle = gr; x.fillRect(-w0 / 2, -h0 / 2, w0, h0); x.font = '150px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🧢', 0, -20); }
        const gb2 = x.createLinearGradient(0, h0 / 2 - 90, 0, h0 / 2); gb2.addColorStop(0, 'rgba(0,0,0,0)'); gb2.addColorStop(1, 'rgba(0,0,0,.75)'); x.fillStyle = gb2; x.fillRect(-w0 / 2, h0 / 2 - 90, w0, 90);
        x.restore();
        x.lineWidth = 5; x.strokeStyle = hj ? '#2fe39a' : 'rgba(255,255,255,.35)'; rrect(x, -w0 / 2, -h0 / 2, w0, h0, 30); x.stroke();
        x.fillStyle = '#fff'; x.font = F(30, 900); x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('JEFE', -w0 / 2 + 22, h0 / 2 - 34);
        if (hj) for (let i = 0; i < 7; i++) { const a2 = 6 + 26 * Math.abs(Math.sin(t * 14 + i * 1.3)) * (.3 + e); x.fillStyle = '#2fe39a'; rrect(x, w0 / 2 - 110 + i * 13, h0 / 2 - 34 - a2 / 2, 7, a2, 3); x.fill(); }
        x.fillStyle = '#ef4444'; x.beginPath(); x.arc(w0 / 2 - 26, -h0 / 2 + 26, 9, 0, 7); x.fill();
        x.restore();
        if (t >= 1.3 && t < 5.2) pill(x, '📍 desde el jacuzzi 🛁', Math.min(X, W - 240), Y + h0 / 2 * sc + 50, { size: 34, bg: 'rgba(8,10,18,.86)', color: '#fff', border: '#5ce8ff', sc: back(lin(t, 1.5, 1.8)), a: 1 - lin(t, 4.8, 5.2) });
        if (t >= T(8) - .05 && t < T(8) + 1.1) txt(x, '😂', X + 150, Y - 220, { font: '150px "Noto Color Emoji"', sc: back(lin(t, T(8) - .05, T(8) + .25)), a: 1 - lin(t, T(8) + .8, T(8) + 1.1) });
      }
      // brillo de Nyx cuando habla
      if (habla(t) === 'nyx' && [1, 3, 5, 10].includes(SEGS.indexOf(s))) { const e = env(t); const gr = x.createRadialGradient(W / 2, 760, 40, W / 2, 760, 620); gr.addColorStop(0, `rgba(92,232,255,${.2 * e})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = gr; x.fillRect(0, 0, W, H); x.restore(); }
      { const bd = pw(2, 'buenos'); if (bd && t >= bd.t0 && t < T(3) - .1) { txt(x, '☀️', W / 2 - 300, 430, { font: '110px "Noto Color Emoji"', sc: back(lin(t, bd.t0, bd.t0 + .3)), a: 1 - lin(t, T(3) - .4, T(3) - .1) }); txt(x, 'BUENOS DÍAS', W / 2 - 20, 430, { size: 84, color: '#ffcc33', stroke: '#000', sw: 10, glow: '#ff9a3c', blur: 24, sc: back(lin(t, bd.t0 + .05, bd.t0 + .35)), a: 1 - lin(t, T(3) - .4, T(3) - .1) }); } }
      // ---- 2. el parte de hoy ----
      if (t >= T(3) - .05 && t < T(4) + .2) { const o = 1 - lin(t, T(4), T(4) + .2);
        x.save(); x.globalAlpha = o; x.translate(70, 380); rrect(x, 0, 0, 640, 430, 34); x.fillStyle = 'rgba(8,10,18,.86)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#ffcc33'; x.stroke();
        x.font = F(40, 900); x.fillStyle = '#ffcc33'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('📅 PARTE DE HOY', 36, 56);
        [['cuatro', 4, '🎬', 'vídeos programados'], ['doce', 12, '🖼️', 'miniaturas'], ['treinta', 30, '🏷️', 'títulos probados']].forEach(([w, n, ic, lab], i) => { const p = pw(3, w); if (!p || t < p.t0) return; const k = eout(lin(t, p.t0, p.t0 + .6)), Y = 150 + i * 100;
          x.font = '60px "Noto Color Emoji"'; x.fillText(ic, 36, Y); x.font = `800 70px ${MONO}`; x.fillStyle = '#fff'; x.fillText(String(Math.round(n * k)), 120, Y); x.font = F(36, 700); x.fillStyle = '#cbd5e1'; x.fillText(lab, 250, Y + 4); x.fillStyle = '#ffcc33'; });
        x.restore();
        const p4 = pw(3, 'cuatro'); if (p4) for (let i = 0; i < 4; i++) { const k = lin(t, p4.t0 + .2 + i * .15, p4.t0 + .5 + i * .15); if (k <= 0) continue; const X = 150 + i * 200, Y = 900;
          x.save(); x.globalAlpha = o; x.translate(X + 60, Y); x.rotate((i - 1.5) * .06); x.scale(back(k), back(k)); rrect(x, -90, -55, 180, 110, 14); x.fillStyle = ['#ff6b7a', '#5b9dff', '#ffcc33', '#2fe39a'][i]; x.fill(); x.fillStyle = 'rgba(0,0,0,.35)'; x.beginPath(); x.moveTo(-18, -26); x.lineTo(-18, 26); x.lineTo(26, 0); x.closePath(); x.fill(); x.fillStyle = '#111'; x.font = F(24, 900); x.textAlign = 'center'; x.fillText(['LUN', 'MAR', 'MIÉ', 'JUE'][i], 0, 44); x.restore(); } }
      // ---- 3. los números ----
      if (t >= T(5) - .05 && t < T(6) + .1) { const o = 1 - lin(t, T(6) - .2, T(6) + .1);
        const c5 = pw(5, 'cinco'), r62 = pw(5, 'sesenta');
        const gauge = (X, Y, label, val, max, txt2, t0, col) => { const k = eout(lin(t, t0, t0 + 1.0)), v = val * k; x.save(); x.globalAlpha = o; x.translate(X, Y);
          x.beginPath(); x.arc(0, 0, 160, Math.PI, 2 * Math.PI); x.lineWidth = 34; x.strokeStyle = 'rgba(255,255,255,.15)'; x.stroke();
          x.beginPath(); x.arc(0, 0, 160, Math.PI, Math.PI + Math.PI * v / max); x.strokeStyle = col; x.shadowColor = col; x.shadowBlur = 25; x.stroke(); x.shadowBlur = 0;
          x.fillStyle = '#fff'; x.font = `800 74px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt2(v), 0, -40); x.font = F(38, 800); x.fillStyle = col; x.fillText(label, 0, 40); x.restore(); };
        if (c5 && t >= c5.t0 - .6) gauge(330, 600, 'CTR', 5.4, 10, v => v.toFixed(1).replace('.', ',') + '%', c5.t0 - .6, '#22d3ee');
        if (r62 && t >= r62.t0 - .3) gauge(330, 980, 'RETENCIÓN', 62, 100, v => Math.round(v) + '%', r62.t0 - .3, '#2fe39a'); }
      // ---- 4. los ingresos, mejor no ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const o = 1 - lin(t, T(8) - .35, T(8) - .05), mj = pw(7, 'mejor');
        x.save(); x.globalAlpha = o * lin(t, T(7), T(7) + .3); x.translate(W / 2, 1010); rrect(x, -400, -95, 800, 190, 30); x.fillStyle = 'rgba(8,10,18,.88)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#ffcc33'; x.stroke();
        x.fillStyle = '#ffcc33'; x.font = F(38, 900); x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('💰 INGRESOS DE HOY', 0, -45);
        x.fillStyle = '#fff'; x.font = `800 72px ${MONO}`; let s2 = ''; for (let i = 0; i < 6; i++) s2 += mj && t >= mj.t0 ? '█' : String(Math.floor(hash(i + Math.floor(t * 24)) * 10)); x.fillText(s2.slice(0, 1) + '.' + s2.slice(1, 4) + ',' + s2.slice(4) + ' €', 0, 32); x.restore();
        if (mj && t >= mj.t0) { pill(x, '🤫 CONFIDENCIAL', W / 2, 860, { size: 58, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.06, sc: back(lin(t, mj.t0, mj.t0 + .3)), a: o }); } }
      // ---- 5. mercado y sala secreta ----
      if (t >= T(9) - .05 && t < SEC) { const m = pw(9, 'mercado'); if (m && t >= m.t0) pill(x, '📈 EL MERCADO SE MOVIÓ', 400, 470, { size: 52, bg: 'rgba(8,10,18,.86)', color: '#f7b955', border: '#f7b955', sc: back(lin(t, m.t0, m.t0 + .3)) }); }
      if (t >= SEC && t < T(10) - .05) { const o = 1 - lin(t, T(10) - .3, T(10) - .05), k = eout(lin(t, SEC + .2, SEC + 1.6));
        pill(x, '🔒 SALA SECRETA', 410, 470, { size: 58, bg: '#ff3355', color: '#fff', glow: '#ff3355', sc: back(lin(t, SEC, SEC + .3)), a: o });
        x.save(); x.globalAlpha = o; rrect(x, 90, 600, 640, 44, 22); x.fillStyle = 'rgba(255,255,255,.15)'; x.fill(); rrect(x, 90, 600, 640 * .87 * k, 44, 22); x.fillStyle = '#ff3355'; x.fill();
        x.fillStyle = '#fff'; x.font = `800 60px ${MONO}`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Math.round(87 * k) + '% LISTA', 410, 720); x.restore(); }
      // cierre
      { const e0 = E(11); if (t >= e0) { const k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, '¿Qué crees que hay', W / 2, 640, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'en la sala secreta? 🔒', W / 2, 750, { size: 84, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        txt(x, 'Te leo en comentarios 👇', W / 2, 880, { size: 56, color: '#ffcc33', a: lin(t, e0 + .35, e0 + .7) });
        const pu = 1 + .06 * Math.sin((t - e0) * 7); pill(x, 'SÍGUEME PARA NO PERDÉRTELO', W / 2, 1030, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, e0 + .5, e0 + .8), sc: back(lin(t, e0 + .5, e0 + .85)) * pu }); } }
      // HUD de dron
      if (t < E(11)) { x.save(); x.globalAlpha = .62 * lin(t, .3, .8); x.strokeStyle = '#fff'; x.lineWidth = 4; const m = 52, L = 64;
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
      if (t < E(11)) pill(x, 'LA OFICINA DE IA · EP. 5', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < E(11) + .1) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  EV.push({ k: 'dron', t: 0, d: FIN });
  EV.push({ k: 'tono', t: .3, d: .85 }); EV.push({ k: 'pop', t: 1.15, f: 700 }); EV.push({ k: 'ding', t: 1.2 });
  ['cuatro', 'doce', 'treinta'].forEach(w => { const p = pw(3, w); if (p) EV.push({ k: 'contador', t: p.t0, d: .6 }); });
  { const p4 = pw(3, 'cuatro'); if (p4) for (let i = 0; i < 4; i++) EV.push({ k: 'pop', t: p4.t0 + .2 + i * .15, f: 600 + i * 80 }); }
  { const c5 = pw(5, 'cinco'), r62 = pw(5, 'sesenta'); if (c5) EV.push({ k: 'contador', t: c5.t0 - .6, d: 1.0 }); if (r62) EV.push({ k: 'contador', t: r62.t0 - .3, d: 1.0 }); }
  EV.push({ k: 'contador', t: T(7), d: .9 }); { const mj = pw(7, 'mejor'); if (mj) { EV.push({ k: 'glitch', t: mj.t0 }); EV.push({ k: 'impact', t: mj.t0, suave: true }); } }
  EV.push({ k: 'pop', t: T(8), f: 900 }); EV.push({ k: 'glitch', t: SEC }); EV.push({ k: 'impact', t: SEC + .05, suave: true });
  EV.push({ k: 'whoosh', t: E(11) + .05, d: .5 }); EV.push({ k: 'ding', t: E(11) + .55 });
  window.__REEL.EV = EV;
})();
