// Reel 4 · «Señal entrante: Nyx toma el control» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const T = i => FR[i].t0, E = i => FR[i].t1;
  const pw = (f, w) => TL.palabras.find(p => p.f === f && p.w.toLowerCase().replace(/[¡!¿?.,:…]/g, '') === w);
  const ENV = TL.env || [], env = t => ENV[Math.max(0, Math.floor(t * 30))] || 0;
  // ---------- EL VENTILADOR: apagado → arranca → Nyx aparece ----------
  const CLIC = 0.8, GIRO = [0.8, 2.0], HOLO = [1.55, 2.25], LUZ = [1.7, 3.2];
  const giro = t => eio(lin(t, GIRO[0], GIRO[1]));
  const holo = t => t < HOLO[0] ? 0 : t >= HOLO[1] ? 1 : (hash(Math.floor(t * 24)) > .45 ? .35 + .65 * lin(t, HOLO[0], HOLO[1]) : 0);
  let ang = 0, tPrev = 0;
  window.__antesRender = () => {
    const t = window.__tReel || 0, r = __r, h = holo(t), e = env(t);
    ang += 34 * giro(t) * Math.max(0, t - tPrev); tPrev = t; r.blades.rotation.z = -ang;
    r.bladeMat.opacity = .015 + .12 * giro(t) + .05 * e;
    r.bust.visible = false; r.bustMat.opacity *= h; const s = 1 + .035 * e; r.bust.scale.set(r.bust.userData.base.x * s, r.bust.userData.base.y * s, 1);
    r.holoLight.intensity = (r.holoLight.intensity + 7 * e) * Math.max(h, .05);
    r.swirl.visible = t > LUZ[0];
  };
  // ---------- VUELO DEL DRON ----------
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const orb = (a, r, h, c = [0, 0]) => [c[0] + Math.sin(a) * r, h, c[1] + Math.cos(a) * r];
  const NYXK = 'nyx', NYX = [0, 1.45, -4.8], NORA = [9.42, 1.25, -5.4], GEMA = [14.6, 1.25, -4.4];
  const SCR = [-14.15, 1.15, -4.385], NRM = [-0.218, -0.976], ante = (d, y) => [SCR[0] + NRM[0] * d, y, SCR[2] + NRM[1] * d];
  const fuera = p => (p[1] > 10 || p[2] > 8.6 || Math.abs(p[0]) > 18.4) ? 'edificio' : 'p1';
  const M = ['tendencias', 'guiones', 'miniaturas', 'herramientas', 'mercado'].map(w => (TL.palabras.find(p => p.f === 5 && p.w.toLowerCase().startsWith(w)) || {}).t0);
  const C = M.map(m => m - .55);                          // un poco antes de cada palabra: clic de Nyx y corte
  const SEGS = [
    { t0: 0, t1: T(2) + 1.0, nivel: 'p1', tags: false, keys: [K(0, [0, 2.62, -1.3], NYX, 46), K(T(2), [0, 2.58, -2.15], NYX, 44), K(T(2) + 1.0, [0, 2.6, -2.0], NYX, 44)] },
    { t0: T(2) + 1.0, t1: T(3) - .05, nivel: fuera, tags: false, keys: [K(T(2) + 1.0, [0, 2.6, -2.0], NYX, 46), K(T(2) + 2.0, [0, 3.4, 5.5], [0, 2, -4], 60), K(T(2) + 3.1, [6, 9, 32], [0, 2, 0], 58), K(T(3) - .05, [-44, 26, 76], [0, -30, 0], 56)] },
    { t0: T(3) - .05, t1: T(4) - .05, nivel: fuera, tags: false, keys: [K(T(3) - .05, [52, 22, 52], [0, 3, 0], 56), K(T(3) + 1.9, [24, 4.2, 8], [8, 1.5, 0], 60), K(T(3) + 3.6, [9, 2.6, 4.5], [12, 1.0, -3], 60), K(T(4) - .05, [2.5, 2.8, -0.8], NYX, 52)] },
    { t0: T(4) - .05, t1: C[0], nivel: 'p1', tags: false, keys: [K(T(4) - .05, [-.5, NYXK, 0], NYX, 40), K(C[0], [.15, NYXK, 0], NYX, 40)] },
    { t0: C[0], t1: C[1], nivel: 'p1', tags: false, keys: [K(C[0], [-4.8, 2.8, 7.2], [-3.4, 1.0, 2.8], 56), K(C[1], [1.8, 2.7, 6.9], [0, 1.0, 2.8], 54)] },
    { t0: C[1], t1: C[2], nivel: 'p1', tags: false, keys: [K(C[1], [11.9, 2.2, -2.3], NORA, 48), K(C[2], [10.9, 1.9, -3.0], NORA, 44)] },
    { t0: C[2], t1: C[3], nivel: 'p1', tags: false, keys: [K(C[2], [15.6, 2.05, -7.7], GEMA, 54), K(C[3], [15.15, 1.8, -6.85], GEMA, 46)] },
    { t0: C[3], t1: C[4], nivel: 'p1', tags: false, keys: [K(C[3], ante(2.1, 2.05), SCR, 55), K(C[4], ante(0.85, 1.78), SCR, 48)] },
    { t0: C[4], t1: T(6) - .05, nivel: 'p2', tags: false, keys: [K(C[4], [-9.6, 6.7, 0.6], [-11.25, 6.0, -7.95], 60), K(T(6) - .05, [-11.0, 6.2, -3.2], [-11.25, 6.1, -7.95], 52)] },
    { t0: T(6) - .05, t1: T(7) - .05, nivel: 'edificio', tags: false, keys: [K(T(6) - .05, orb(.4, 60, 30), [0, 4, 0], 52), K((T(6) + T(7)) / 2, orb(-.9, 52, 18), [0, 4, 0], 52), K(T(7) - .05, orb(-2.0, 46, 12), [0, 4, 0], 52)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'p1', tags: false, keys: [K(T(7) - .05, [0, 34, 22], [0, 0, 0], 58), K(T(8) - .05, [0, 21, 14], [0, 0, .5], 58)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'edificio', tags: false, keys: [K(T(8) - .05, [-30, 14, 70], [0, 6, 0], 46), K(T(9) - .05, [-14, 11, 34], [0, 7, 4], 40)] },
    { t0: T(9) - .05, t1: FIN + 1, nivel: 'p1', tags: false, keys: [K(T(9) - .05, [-.4, NYXK, 0], NYX, 40), K(E(9), [.05, NYXK, 0], NYX, 40), K(FIN + 1, [.2, NYXK, 0], NYX, 40)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0).filter(c => Math.abs(c - (T(2) + 1.0)) > .01);
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1];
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
  const STATUS = { nora: 'Escribiendo guion', gema: 'Diseñando miniatura', tito: 'Probando títulos', paco: 'Montando el paquete', iris: 'Comprobando datos', lia: 'Buscando tendencias', rui: 'Midiendo el CTR', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Programando', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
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
  const COLORES = { nyx: '#c77dff', jager: '#ffcc33', ciento: '#22d3ee', cincuenta: '#22d3ee', metros: '#22d3ee', humano: '#ff3355', once: '#ffcc33', yo: '#c77dff', mira: '#22d3ee', tendencias: '#b38cff', guiones: '#ff9a4d', miniaturas: '#5b9dff', herramientas: '#6f8fff', mercado: '#f7b955', veinticuatro: '#ffcc33', trescientos: '#ffcc33', treinta: '#ff3355', mil: '#ff3355', cero: '#2fe39a', vale: '#ffcc33', duerme: '#9fb4ff', cinco: '#22d3ee' };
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
      const rapidez = Math.hypot(...vel); window.__rapidez = rapidez; window.__alt = pos[1] + 150;
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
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
      for (const tc of [T(2) + 1.75]) if (Math.abs(t - tc) < .3) { x.fillStyle = `rgba(255,240,215,${.45 * (1 - Math.abs(t - tc) / .3)})`; x.fillRect(0, 0, W, H); }
      // viñeta y degradados
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- 0. oscuridad hasta que se enciende el ventilador ----
      { const osc = 1 - eout(lin(t, LUZ[0], LUZ[1])); if (osc > 0) { x.fillStyle = `rgba(0,0,0,${.82 * osc})`; x.fillRect(0, 0, W, H); } }
      // brillo de Nyx al ritmo de su voz en los planos cercanos
      if ((t < T(2) + 1.0 || (t >= T(4) - .05 && t < C[0]) || t >= T(9) - .05) && t > HOLO[0]) { const e = env(t) * holo(t); const gr = x.createRadialGradient(W / 2, 760, 40, W / 2, 760, 620); gr.addColorStop(0, `rgba(92,232,255,${.22 * e})`); gr.addColorStop(1, 'rgba(0,0,0,0)'); x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = gr; x.fillRect(0, 0, W, H); x.restore(); }
      // señal entrante (interferencias mientras aparece)
      if (t >= HOLO[0] - .1 && t < HOLO[1] + .5) { const k = 1 - lin(t, HOLO[1], HOLO[1] + .5); x.save(); x.globalAlpha = .55 * k;
        for (let i = 0; i < 40; i++) { const y = hash(i + Math.floor(t * 30)) * H; x.fillStyle = i % 3 ? 'rgba(92,232,255,.35)' : 'rgba(255,255,255,.4)'; x.fillRect(0, y, W, 2 + hash(i * 7) * 8); } x.restore();
        pill(x, '⚠ SEÑAL ENTRANTE', W / 2, 430, { size: 50, bg: 'rgba(8,10,18,.85)', color: '#5ce8ff', border: '#5ce8ff', a: k * (Math.floor(t * 6) % 2 ? 1 : .6), font: `800 50px ${MONO}` }); }
      { const nc = pw(1, 'no'); if (nc && t >= nc.t0 && t < E(1) + .3) pill(x, '👀 NO CAMBIES DE VÍDEO', W / 2, 430, { size: 54, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', sc: back(lin(t, nc.t0, nc.t0 + .3)) * (1 + .04 * Math.sin(t * 12)), a: 1 - lin(t, E(1), E(1) + .3) }); }
      // ---- 1. bienvenida y 150 metros ----
      { const n0 = pw(2, 'nyx'); if (n0 && t >= n0.t0 - .05 && t < T(2) + 1.1) { txt(x, 'NYX', W / 2, 450, { size: 200, color: '#f3e8ff', glow: '#c77dff', blur: 50, sc: back(lin(t, n0.t0 - .05, n0.t0 + .3)), a: 1 - lin(t, T(2) + .8, T(2) + 1.1) }); } }
      { const b0 = pw(2, 'bienvenido'); if (b0 && t >= b0.t0 && t < T(3) - .1) { const o = 1 - lin(t, T(3) - .4, T(3) - .1);
        txt(x, 'BIENVENIDO A', W / 2, 400, { size: 54, color: '#fff', stroke: '#000', sw: 10, a: o * lin(t, b0.t0, b0.t0 + .3) });
        txt(x, 'OFICINAS JAGER', W / 2, 490, { size: 104, color: '#ffcc33', glow: '#ffaa00', blur: 30, sc: back(lin(t, b0.t0 + .1, b0.t0 + .5)), a: o }); } }
      { const m0 = pw(2, 'ciento'); if (m0 && t >= m0.t0 - .1 && t < T(3) - .1) { const k = lin(t, m0.t0 - .1, m0.t0 + 1.6), o = 1 - lin(t, T(3) - .4, T(3) - .1);
        txt(x, `${Math.round(150 * eout(k))} M`, W / 2, 700, { font: `800 170px ${MONO}`, color: '#fff', glow: '#22d3ee', blur: 40, a: o });
        txt(x, '⬇ SOBRE LA CIUDAD', W / 2, 840, { size: 50, color: '#22d3ee', a: o * lin(t, m0.t0 + .4, m0.t0 + .7) }); } }
      // ---- 2. cero humanos, once IAs, las dirijo yo ----
      { const h0 = pw(3, 'humano'); if (h0 && t >= h0.t0 && t < T(3) + 2.4) { const k = lin(t, h0.t0, h0.t0 + .22), o = 1 - lin(t, T(3) + 2.0, T(3) + 2.4), sc = 2.3 - 1.3 * eout(k);
        x.save(); x.globalAlpha = o; x.translate(W / 2, 700); x.rotate(-.1); x.scale(sc, sc); rrect(x, -330, -100, 660, 200, 24); x.lineWidth = 14; x.strokeStyle = '#ff3355'; x.stroke(); x.restore();
        txt(x, '0 HUMANOS', W / 2, 700, { size: 116, color: '#ff3355', rot: -.1, sc, a: o, glow: '#ff0033', blur: 20 }); } }
      { const o0 = pw(3, 'once'); if (o0 && t >= o0.t0 && t < T(4) - .1) { const o = 1 - lin(t, T(4) - .35, T(4) - .1); const cols = ['#ff9a4d', '#5b9dff', '#2fe39a'];
        for (let i = 0; i < 11; i++) { const k = lin(t, o0.t0 + i * .09, o0.t0 + i * .09 + .25); if (k <= 0) continue; const X = W / 2 + ((i % 6) - 2.5) * 150 + (i >= 6 ? 75 : 0), Y = 640 + Math.floor(i / 6) * 150;
          x.save(); x.globalAlpha = o; x.translate(X, Y); x.scale(back(k), back(k)); x.beginPath(); x.arc(0, 0, 58, 0, 7); x.fillStyle = 'rgba(8,10,18,.85)'; x.fill(); x.lineWidth = 6; x.strokeStyle = cols[i % 3]; x.stroke(); x.font = '64px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('🤖', 0, 4); x.restore(); }
        txt(x, '11 EMPLEADOS IA', W / 2, 960, { size: 72, color: '#ffcc33', stroke: '#000', sw: 12, a: o * lin(t, o0.t0 + 1.0, o0.t0 + 1.3) }); } }
      { const y0 = pw(3, 'dirijo'); if (y0 && t >= y0.t0 && t < T(4) + .3) { const k = lin(t, y0.t0, y0.t0 + .35); txt(x, '👑', W / 2, 360 - 160 * (1 - eout(k)), { font: '140px "Noto Color Emoji"', a: k * (1 - lin(t, T(4), T(4) + .3)) }); } }
      // ---- 3. NYX OS: toma el control ----
      if (t >= T(4) - .05 && t < T(6) - .05) { const a = lin(t, T(4) - .05, T(4) + .3) * (1 - lin(t, T(6) - .35, T(6) - .05));
        x.save(); x.globalAlpha = a; x.globalCompositeOperation = 'lighter'; x.fillStyle = 'rgba(34,211,238,.05)'; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
        for (let y = 0; y < H; y += 6) { x.fillStyle = 'rgba(0,0,0,.08)'; x.fillRect(0, y, W, 2); }
        x.strokeStyle = '#5ce8ff'; x.lineWidth = 5; const m = 30, L = 90; [[m, m + 220, 1, 1], [W - m, m + 220, -1, 1], [m, H - m - 240, 1, -1], [W - m, H - m - 240, -1, -1]].forEach(([X, Y, sx, sy]) => { x.beginPath(); x.moveTo(X, Y + sy * L); x.lineTo(X, Y); x.lineTo(X + sx * L, Y); x.stroke(); });
        x.font = `800 30px ${MONO}`; x.fillStyle = '#5ce8ff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText('NYX OS · CONTROL TOTAL', m + 20, m + 270);
        x.textAlign = 'right'; x.fillText(`CPU ${Math.round(62 + 30 * Math.abs(Math.sin(t * 3)))}%`, W - m - 20, m + 270); x.restore();
        // ventana de comandos
        const CMD = ["abrir('tendencias')", "escribir('guion')", "diseñar('miniatura')", "programar('herramienta')", "vigilar('mercado')"];
        if (t >= C[0] - .1) { const i = Math.max(0, C.filter(c => t >= c - .1).length - 1), c0 = C[i], cmd = '> nyx.' + CMD[i], n = Math.floor(cl((t - c0 + .1) * 30, 0, cmd.length));
          x.save(); x.globalAlpha = a; rrect(x, 70, 420, 940, 120, 24); x.fillStyle = 'rgba(4,10,18,.88)'; x.fill(); x.lineWidth = 4; x.strokeStyle = '#5ce8ff'; x.stroke();
          x.font = `800 44px ${MONO}`; x.fillStyle = '#e5f9ff'; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(cmd.slice(0, n), 104, 480);
          if (n >= cmd.length) { x.fillStyle = '#2fe39a'; x.font = '44px "Noto Color Emoji"'; x.textAlign = 'right'; x.fillText('✅', 980, 480); }
          for (let j = 0; j < 5; j++) { x.fillStyle = j <= i ? '#5ce8ff' : 'rgba(255,255,255,.2)'; rrect(x, 104 + j * 70, 560, 56, 10, 5); x.fill(); } x.restore(); }
        // el cursor de Nyx: se mueve solo y hace clic
        const P0 = [[W * .5, H * .62], [W * .3, H * .55], [W * .7, H * .5], [W * .62, H * .58], [W * .4, H * .52], [W * .55, H * .55]];
        const idx = C.filter(c => t >= c - .45).length; const from = P0[Math.max(0, idx - 1)], to = P0[Math.min(P0.length - 1, idx)], tc = idx < C.length ? C[idx] : T(6), kk = eio(lin(t, tc - .45, tc - .05));
        const cx = from[0] + (to[0] - from[0]) * kk, cy = from[1] + (to[1] - from[1]) * kk;
        for (const c0 of C) if (t >= c0 - .05 && t < c0 + .35) { const q = lin(t, c0 - .05, c0 + .35); x.save(); x.globalAlpha = a * (1 - q); x.strokeStyle = '#5ce8ff'; x.lineWidth = 6; x.beginPath(); x.arc(to[0], to[1], 20 + 90 * q, 0, 7); x.stroke(); x.restore(); }
        x.save(); x.globalAlpha = a; x.translate(cx, cy); x.scale(2.2, 2.2); x.beginPath(); x.moveTo(0, 0); x.lineTo(0, 34); x.lineTo(9, 26); x.lineTo(16, 40); x.lineTo(22, 37); x.lineTo(15, 23); x.lineTo(27, 23); x.closePath(); x.fillStyle = '#fff'; x.fill(); x.lineWidth = 2.5; x.strokeStyle = '#05080f'; x.stroke(); x.restore();
      }
      { const mi = pw(4, 'mira'); if (mi && t >= mi.t0 - .05 && t < C[0]) txt(x, '👁️ MIRA', W / 2, 760, { size: 130, color: '#5ce8ff', glow: '#22d3ee', blur: 40, sc: back(lin(t, mi.t0 - .05, mi.t0 + .25)) }); }
      [['🧠 TENDENCIAS', '#b38cff'], ['✍️ GUIONES', '#ff9a4d'], ['🎨 MINIATURAS', '#5b9dff'], ['💻 HERRAMIENTAS', '#6f8fff'], ['🪙 MERCADO', '#f7b955']].forEach(([s2, col], i) => { const t1 = i < 4 ? C[i + 1] : T(6) - .05; if (t < C[i] || t >= t1) return; pill(x, s2, W / 2, 680, { size: 64, bg: 'rgba(8,10,18,.86)', color: '#fff', border: col, glow: col, sc: back(lin(t, C[i], C[i] + .3)), a: 1 - lin(t, t1 - .15, t1) }); });
      // ---- 4. 24 h · 365 días ----
      if (t >= T(6) - .05 && t < T(7) - .05) { const o = 1 - lin(t, T(7) - .35, T(7) - .05);
        const v = pw(6, 'vez'); if (v && t >= v.t0 - .3) pill(x, '⚡ TODO A LA VEZ', W / 2, 420, { size: 56, bg: '#ffcc33', color: '#111', sc: back(lin(t, v.t0 - .3, v.t0)), a: o });
        const h24 = pw(6, 'veinticuatro'); if (h24 && t >= h24.t0) { const k = eout(lin(t, h24.t0, h24.t0 + 1.0)); txt(x, `${Math.round(24 * k)} H`, W * .3, 650, { font: `800 150px ${MONO}`, color: '#fff', glow: '#ffcc33', blur: 30, a: o }); txt(x, 'AL DÍA', W * .3, 760, { size: 44, color: '#ffcc33', a: o }); }
        const d365 = pw(6, 'trescientos'); if (d365 && t >= d365.t0) { const k = eout(lin(t, d365.t0, d365.t0 + 1.4)); txt(x, `${Math.round(365 * k)}`, W * .72, 650, { font: `800 150px ${MONO}`, color: '#fff', glow: '#ffcc33', blur: 30, a: o }); txt(x, 'DÍAS AL AÑO', W * .72, 760, { size: 44, color: '#ffcc33', a: o }); } }
      // ---- 5. once personas · 30.000 €/mes · cero ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const o = 1 - lin(t, T(8) - .35, T(8) - .05), z0 = pw(7, 'cero');
        for (let i = 0; i < 11; i++) { const k = lin(t, T(7) + i * .12, T(7) + i * .12 + .25); if (k <= 0) continue; const X = W / 2 + ((i % 6) - 2.5) * 150 + (i >= 6 ? 75 : 0), Y = 430 + Math.floor(i / 6) * 150;
          txt(x, '🧑‍💼', X, Y, { font: '96px "Noto Color Emoji"', sc: back(k), a: o * (z0 && t >= z0.t0 ? .35 : 1) }); }
        const tr = pw(7, 'treinta'); if (tr && t >= tr.t0 - .2) { const k = eout(lin(t, tr.t0 - .2, tr.t0 + 1.1)), val = Math.round(30000 * k).toLocaleString('es-ES');
          txt(x, `${val} €`, W / 2, 820, { font: `800 140px ${MONO}`, color: z0 && t >= z0.t0 ? 'rgba(255,255,255,.4)' : '#ff3355', glow: '#ff0033', blur: 24, a: o }); txt(x, 'AL MES EN SUELDOS', W / 2, 935, { size: 46, color: '#fff', a: o });
          if (z0 && t >= z0.t0) { const q = lin(t, z0.t0, z0.t0 + .2); x.save(); x.globalAlpha = o; x.strokeStyle = '#ff3355'; x.lineWidth = 16; x.lineCap = 'round'; x.beginPath(); x.moveTo(W / 2 - 420, 830); x.lineTo(W / 2 - 420 + 840 * q, 810); x.stroke(); x.restore();
            txt(x, '0 €', W / 2, 1060, { size: 190, color: '#2fe39a', glow: '#00ff99', blur: 40, sc: back(lin(t, z0.t0 + .1, z0.t0 + .45)), a: o }); } } }
      // ---- 6. ¿cuánto vale? (sin cifra: intriga) ----
      if (t >= T(8) - .05 && t < T(9) + .2) { const o = 1 - lin(t, T(9) - .1, T(9) + .2), k = lin(t, T(8), T(8) + 2.2), corte = t >= T(9) - .35;
        txt(x, '¿CUÁNTO VALE?', W / 2, 420, { size: 104, color: '#ffcc33', glow: '#ffaa00', blur: 30, stroke: '#000', sw: 10, sc: back(lin(t, T(8) - .05, T(8) + .3)), a: o });
        let s2 = ''; for (let i = 0; i < 9; i++) s2 += corte ? '█' : String(Math.floor(hash(i * 13 + Math.floor(t * (8 + 40 * k))) * 10)); const num = s2.slice(0, 1) + '.' + s2.slice(1, 4) + '.' + s2.slice(4, 7) + ' €';
        txt(x, num, W / 2, 760, { font: `800 118px ${MONO}`, color: corte ? '#ff3355' : '#fff', glow: corte ? '#ff0033' : '#ffcc33', blur: 30, a: o * lin(t, T(8) + .2, T(8) + .5) });
        if (corte) pill(x, '🔒 CONFIDENCIAL', W / 2, 900, { size: 54, bg: '#ff3355', color: '#fff', sc: back(lin(t, T(9) - .35, T(9) - .05)), a: o }); }
      if (t >= T(9) - .35 && t < T(9) + .05) { const im = x.getImageData(0, 0, W, H); x.save(); for (let i = 0; i < 16; i++) { const y = Math.floor(hash(i + t * 10) * H), h = 20 + hash(i * 3 + t) * 100, dx = (hash(i * 7 + t * 3) - .5) * 240; x.putImageData(im, dx, 0, 0, y, W, h); } x.restore(); }
      // cierre
      { const e0 = E(9); if (t >= e0) { const k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, 'PARTE 5', W / 2, 560, { size: 70, color: '#22d3ee', a: k, sc: back(k) });
        txt(x, '¿Cuánto vale', W / 2, 700, { size: 104, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .15, e0 + .5), sc: back(lin(t, e0 + .15, e0 + .55)) });
        txt(x, 'esta oficina? 💰', W / 2, 820, { size: 104, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .25, e0 + .6), sc: back(lin(t, e0 + .25, e0 + .65)) });
        const pu = 1 + .06 * Math.sin((t - e0) * 7); pill(x, 'SÍGUEME PARA NO PERDÉRTELA', W / 2, 1010, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, e0 + .5, e0 + .8), sc: back(lin(t, e0 + .5, e0 + .85)) * pu }); } }
      // HUD de dron
      if (false && t < E(9) && t > LUZ[0] && !(t >= T(4) - .05 && t < T(6) - .05)) { x.save(); x.globalAlpha = .62 * lin(t, LUZ[0], LUZ[1]); x.strokeStyle = '#fff'; x.lineWidth = 4; const m = 52, L = 64;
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
      if (t < E(9)) pill(x, 'LA OFICINA DE IA · EP. 4', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < E(9) + .1) subs(x, t);
      if (t < .5) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .5)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => EV.push({ k: 'whoosh', t: c, d: .45 }));
  EV.push({ k: 'click', t: CLIC }); EV.push({ k: 'arranque', t: GIRO[0], d: GIRO[1] - GIRO[0] + 1.2 }); EV.push({ k: 'glitch', t: HOLO[0] }); EV.push({ k: 'impact', t: HOLO[1], suave: true }); EV.push({ k: 'ding', t: HOLO[1] + .05 });
  EV.push({ k: 'dron', t: T(2) + 1.0, d: FIN - T(2) - 1.0 });
  { const nc = pw(1, 'no'); if (nc) EV.push({ k: 'pop', t: nc.t0, f: 380 }); }
  EV.push({ k: 'whoosh', t: T(2) + 1.0, d: 1.6 }); { const m0 = pw(2, 'ciento'); if (m0) EV.push({ k: 'teclas', t: m0.t0, d: 1.5 }); }
  { const h0 = pw(3, 'humano'); if (h0) EV.push({ k: 'impact', t: h0.t0, suave: true }); const o0 = pw(3, 'once'); if (o0) for (let i = 0; i < 11; i++) EV.push({ k: 'pop', t: o0.t0 + i * .09, f: 500 + i * 50 }); const y0 = pw(3, 'dirijo'); if (y0) EV.push({ k: 'ding', t: y0.t0 }); }
  { const mi = pw(4, 'mira'); if (mi) EV.push({ k: 'glitch', t: mi.t0 - .05 }); }
  C.forEach(c => { EV.push({ k: 'click', t: c - .05 }); EV.push({ k: 'teclas', t: c, d: .6 }); });
  { const v = pw(6, 'vez'); if (v) EV.push({ k: 'impact', t: v.t0 - .3, suave: true }); const h24 = pw(6, 'veinticuatro'); if (h24) EV.push({ k: 'contador', t: h24.t0, d: 1.0 }); const d365 = pw(6, 'trescientos'); if (d365) EV.push({ k: 'contador', t: d365.t0, d: 1.4 }); }
  for (let i = 0; i < 11; i++) EV.push({ k: 'pop', t: T(7) + i * .12, f: 420 + i * 40 });
  { const tr = pw(7, 'treinta'); if (tr) EV.push({ k: 'contador', t: tr.t0 - .2, d: 1.3 }); const z0 = pw(7, 'cero'); if (z0) { EV.push({ k: 'impact', t: z0.t0 }); EV.push({ k: 'ding', t: z0.t0 + .15 }); } }
  EV.push({ k: 'contador', t: T(8) + .2, d: T(9) - T(8) - .5 }); EV.push({ k: 'glitch', t: T(9) - .35 }); EV.push({ k: 'impact', t: T(9) - .35, suave: true });
  EV.push({ k: 'whoosh', t: E(9) + .05, d: .5 }); EV.push({ k: 'ding', t: E(9) + .55 });
  window.__REEL.EV = EV;
})();
