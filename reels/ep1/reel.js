// Reel 1 · «Cómo nació la oficina» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
// Necesita: window.__TL (timeline.json), __r (plató) y __P (ctl.js)
(() => {
  const TL = window.__TL, W = 1080, H = 1920;
  const WD = {}; for (const w of TL.palabras) { const k = w.w.toLowerCase().replace(/[¡!¿?.,:…]/g, ''); if (!(k in WD)) WD[k] = w; }
  const FR = {}; for (const f of TL.frases) FR[f.i] = f;
  const at = k => WD[k].t0;
  const IMP = at('basta'), FIN = TL.fin;
  // ---------- utilidades ----------
  const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
  const lin = (t, a, b) => cl((t - a) / (b - a));
  const eio = x => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  const eout = x => 1 - Math.pow(1 - x, 3);
  const back = x => { const c1 = 1.9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };
  const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
  const hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
  // ---------- VUELO DEL DRON ----------
  const C_GEMINI = WD['gemini'].t0 - .03, C_CHAT = TL.palabras.find(w => w.w === 'Y' && w.f === 5).t0 - .03;
  const C_CODIGO = TL.palabras.find(w => w.w === 'Con' && w.f === 4).t0 - .08;
  const C_PANT = FR[5].t0 - .45;            // el dron se mete en la pantalla
  const C_FUERA = FR[7].t0 + 1.55;          // sale por encima del edificio
  const orb = (a, r, h, c = [0, 0]) => [c[0] + Math.sin(a) * r, h, c[1] + Math.cos(a) * r];
  // pantalla de Leo: centro y dirección hacia la que mira
  const SCR = [-14.15, 1.15, -4.385], NRM = [-0.218, -0.976];
  const ante = (d, y) => [SCR[0] + NRM[0] * d, y, SCR[2] + NRM[1] * d];
  const K = (t, p, g, fov = 62) => ({ t, p, g, fov });
  const NYXK = 'nyx', NYX = [0, 1.45, -4.8], NORA = [9.42, 1.25, -5.4], TITO = [9.8, 1.3, 3.38], GEMA = [14.6, 1.25, -4.4];
  const t2 = FR[2].t0 - .02, t3 = FR[3].t0 - .05, t4 = FR[4].t0 - .06, t5 = FR[5].t0 - .02, t6 = FR[6].t0 - .1, t7 = FR[7].t0 - .1;
  const SEGS = [
    { t0: 0, t1: t2, nivel: 'edificio', tags: false, keys: [
      K(0, [0, 26, 52], [0, 5, 8], 66), K(1.3, [-3, 12, 30], [0, 3, 8], 64), K(2.6, [1.5, 3.4, 17], [0, 2.2, 6], 64), K(t2, [0, 1.85, 10.9], [0, 1.7, 3], 70)] },
    { t0: t2, t1: t3, nivel: 'p1', tags: false, keys: [
      K(t2, [0, 1.85, 10.0], [0, 1.7, 3], 70), K(t2 + 1.4, [0, 2.3, 6.8], [0, 2.0, -4.8], 64), K(t2 + 3.1, [3.2, 2.5, 1.6], [11, 1.4, -2.5], 62), K(t2 + 4.8, [7.2, 2.2, 0.2], [9.4, 1.1, -5.4], 60), K(t3, [9.5, 1.85, -0.3], [9.42, 1.0, -5.4], 58)] },
    { t0: t3, t1: t4, nivel: 'p1', tags: false, dolly: true, keys: [
      K(t3, [9.5, 1.75, -0.3], [9.42, 1.0, -5.4], 24), K(IMP, [9.45, 1.45, -3.55], [9.42, 1.0, -5.4], 66), K(t4, [9.45, 1.42, -3.75], [9.42, 1.0, -5.4], 69)] },
    { t0: t4, t1: t5, nivel: 'p1', tags: false, keys: [
      K(t4, [9.4, 1.6, -3.4], [9.42, 1.0, -5.4], 66), K(t4 + .7, [7.5, 9.5, 3], [4, 0, -1.5], 62), K(t4 + 1.9, orb(.95, 15, 24), [0, 0, 0], 58),
      K(t4 + 3.3, orb(-.25, 14, 21), [0, 0, .3], 58), K(C_CODIGO - .55, [-11, 7.5, 1], [-14.1, 1.2, -4.4], 58), K(C_CODIGO + .1, ante(2.1, 1.95), SCR, 55),
      K(C_PANT - .35, ante(0.85, 1.52), SCR, 52), K(C_PANT + .25, ante(0.1, 1.17), SCR, 50), K(t5, ante(0.04, 1.15), SCR, 46)] },
    { t0: t5, t1: C_GEMINI, nivel: 'p1', tags: false, keys: [
      K(t5, [12.3, 2.4, -1.6], NORA, 50), K((t5 + C_GEMINI) / 2, [10.6, 1.8, -2.75], NORA, 46), K(C_GEMINI, [8.4, 1.75, -3.1], NORA, 46)] },
    { t0: C_GEMINI, t1: C_CHAT, nivel: 'p1', tags: false, keys: [
      K(C_GEMINI, [13.0, 2.2, -8.1], GEMA, 58), K((C_GEMINI + C_CHAT) / 2, [14.7, 1.95, -7.4], GEMA, 52), K(C_CHAT, [15.15, 1.75, -6.75], GEMA, 46)] },
    { t0: C_CHAT, t1: t6, nivel: 'p1', tags: false, keys: [
      K(C_CHAT, [12.4, 1.9, 5.9], TITO, 48), K((C_CHAT + t6) / 2, [10.2, 2.35, 6.9], TITO, 46), K(t6, [8.0, 2.0, 6.0], TITO, 44)] },
    { t0: t6, t1: t7, nivel: 'p1', tags: false, keys: [
      K(t6, [-.85, NYXK, 0], NYX, 40), K((t6 + t7) / 2, [-.15, NYXK, 0], NYX, 40), K(t7, [.4, NYXK, 0], NYX, 40)] },
    { t0: t7, t1: FIN + 1, nivel: 'auto', tags: false, keys: [
      K(t7, [.45, NYXK, 0], NYX, 40), K(t7 + .8, [0, 4.5, 1.5], [0, 1.5, -4.8], 56), K(C_FUERA - .2, [2, 13, 10], [0, 1, -2], 58),
      K(C_FUERA + .9, [16, 15, 22], [10, 7.5, 2], 56), K(C_FUERA + 2.4, [23, 12.8, 12.5], [13, 8.6, 2.5], 55), K(FIN + 1, [16, 16, 30], [5, 6.5, 3], 55)] },
  ];
  const CUTS = SEGS.slice(1).map(s => s.t0);
  // Catmull-Rom entre claves (curva suave que pasa por todas)
  const cr = (p0, p1, p2, p3, u) => p1.map((_, i) => .5 * ((2 * p1[i]) + (-p0[i] + p2[i]) * u + (2 * p0[i] - 5 * p1[i] + 4 * p2[i] - p3[i]) * u * u + (-p0[i] + 3 * p1[i] - 3 * p2[i] + p3[i]) * u * u * u));
  function camara(t) {
    const s = SEGS.find(s => t >= s.t0 && t < s.t1) || SEGS[SEGS.length - 1]; const k = s.keys;
    let i = 0; while (i < k.length - 2 && t >= k[i + 1].t) i++;
    let u = cl((t - k[i].t) / Math.max(1e-3, k[i + 1].t - k[i].t));
    if (s.dolly) u = i === 0 ? u * u * u : eout(u); else if (i === 0 && s.t0 > 0) u = u; 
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
    const pos = cr(g(i - 1).p, g(i).p, g(i + 1).p, g(i + 2).p, u), tg = cr(g(i - 1).g, g(i).g, g(i + 1).g, g(i + 2).g, u);
    const fov = k[i].fov + (k[i + 1].fov - k[i].fov) * (s.dolly ? u : eio(u));
    return { s, pos, tg, fov };
  }
  // ---------- EMPLEADOS ----------
  const P1 = ['nora', 'gema', 'tito', 'paco', 'iris', 'lia', 'rui', 'sam', 'max', 'leo', 'vera'];
  const APAR = {}; P1.forEach((id, i) => { APAR[id] = FR[4].t0 + .35 + i * 0.3; });
  const FUMAN = ['paco', 'rui', 'max'];
  const STATUS = { nora: 'Escribiendo el guion', gema: 'Pintando miniaturas', tito: 'Afinando títulos', paco: 'Montando el paquete', iris: 'Verificando datos', lia: 'Buscando tendencias', rui: 'Calculando el CTR', sam: 'Midiendo retención', max: 'Requisitos', leo: 'Programando', vera: 'Revisando código' };
  let fumando = false;
  function agentes(t) {
    const A = __r.agents;
    for (const id in A) {
      const a = A[id];
      if (id === 'ciro') continue;
      const vis = t < FR[2].t0 - .02 || t >= APAR[id];
      a.hidden = !vis;
      if (STATUS[id] && a.status !== STATUS[id] && a.action) { a.action.status = STATUS[id]; a.setStatus(STATUS[id], '#5ce8ff'); }
    }
    if (!fumando && t >= C_FUERA - .05) {
      fumando = true;
      for (const id of FUMAN) { const a = A[id], s = __r.TERR_SPOTS.find(s => s.fuma && !s.who); if (!s) continue; s.who = id; a.pos.copy(s.p); a.sitting = false; a.agenda = []; a.action = null; a.hidden = false; a.agenda.push({ type: 'do', pose: 'smoke', face: s.face, dur: 9999, status: 'Fumando' }); }
    }
    __P.hablar(t >= FR[6].t0 - .05 && t <= FR[6].t1 + .1);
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
  // subtítulos: grupos de hasta 3 palabras
  const COLORES = { humano: '#ff4d6d', basta: '#ff3030', código: '#22d3ee', claude: '#ff9a4d', gemini: '#5b9dff', chatgpt: '#2fe39a', nyx: '#c77dff', jager: '#ffcc33', 'tres': '#ffcc33' };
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
  // lluvia de código
  const CODE = ['const oficina = new Oficina()', 'oficina.plantas = 2', 'oficina.terraza = true', 'contratar(["claude","gemini","chatgpt"])', 'nyx.cargo = "directora"', 'while (true) crearVideos()', 'scene.add(edificio)', 'empleados.forEach(e => e.trabajar())', 'render(oficina, camara)', 'luces.neon.encender()', 'if (ctr > 5) publicar()'];
  function lluvia(x, t, a) {
    x.save(); x.globalAlpha = a; x.font = `600 30px ${MONO}`; x.textBaseline = 'top';
    for (let c = 0; c < 16; c++) { const sp = 260 + hash(c) * 420, X = 20 + c * 68, off = hash(c + 9) * 2000;
      for (let k = 0; k < 9; k++) { const Y = ((t * sp + off + k * 230) % 2300) - 200; const s = CODE[(c + k) % CODE.length];
        x.fillStyle = k % 3 ? 'rgba(34,211,238,.42)' : 'rgba(167,139,250,.5)';
        x.save(); x.translate(X, Y); x.rotate(Math.PI / 2); x.fillText(s.slice(0, 18), 0, 0); x.restore(); } }
    x.restore();
  }
  const TERM = ['> construir oficina --plantas 2 --terraza', '> contratar --ia claude gemini chatgpt', '> nyx.ascender("directora")', '✓ 11 empleados listos para trabajar'];
  function terminal(x, t, t0, a) {
    const X = 70, Y = 345, w = 940, h = 330; x.save(); x.globalAlpha = a;
    rrect(x, X, Y, w, h, 26); x.fillStyle = 'rgba(6,10,20,.86)'; x.fill(); x.lineWidth = 3; x.strokeStyle = 'rgba(34,211,238,.6)'; x.stroke();
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { x.beginPath(); x.arc(X + 40 + i * 34, Y + 34, 10, 0, 7); x.fillStyle = c; x.fill(); });
    x.font = `700 31px ${MONO}`; x.textBaseline = 'top'; let cps = 34, tt = t - t0;
    TERM.forEach((s, i) => { const st = i * 0.95; const n = Math.floor(cl((tt - st) * cps, 0, s.length)); if (tt < st) return;
      x.fillStyle = s[0] === '✓' ? '#2fe39a' : '#e5f9ff'; const vis = s.slice(0, n); x.fillText(vis, X + 34, Y + 78 + i * 58);
      if (n < s.length && Math.floor(t * 4) % 2 === 0) { const cw = x.measureText(vis).width; x.fillRect(X + 36 + cw, Y + 80 + i * 58, 16, 32); } });
    x.restore();
  }
  function chispas(x, X, Y, k, col) {
    if (k <= 0 || k >= 1) return; x.save();
    x.globalAlpha = 1 - k; x.strokeStyle = col; x.lineWidth = 8 * (1 - k); x.beginPath(); x.arc(X, Y, 20 + 110 * eout(k), 0, 7); x.stroke();
    for (let i = 0; i < 10; i++) { const an = i / 10 * 6.283 + hash(X + i) , d = 30 + 150 * eout(k); x.fillStyle = i % 2 ? '#fff' : col; x.beginPath(); x.arc(X + Math.cos(an) * d, Y + Math.sin(an) * d, 7 * (1 - k), 0, 7); x.fill(); }
    x.restore();
  }
  function tarjetaIA(x, t, t0, t1, nombre, ia, col, accion, emoji) {
    const k = eout(lin(t, t0, t0 + .35)), o = 1 - lin(t, t1 - .2, t1); if (k <= 0 || o <= 0) return;
    const X = -700 + 760 * back(k), Y = 390; x.save(); x.globalAlpha = o; x.translate(X, Y);
    rrect(x, 0, 0, 900, 250, 34); x.fillStyle = 'rgba(8,10,18,.82)'; x.fill(); x.lineWidth = 6; x.strokeStyle = col; x.stroke();
    x.font = '120px "Noto Color Emoji"'; x.textBaseline = 'middle'; x.textAlign = 'center'; x.fillText(emoji, 120, 125);
    x.textAlign = 'left'; x.font = F(44, 900); x.fillStyle = col; x.fillText(ia, 220, 70);
    x.font = F(68, 900); x.fillStyle = '#fff'; x.fillText(accion, 220, 140);
    x.font = F(36, 700); x.fillStyle = 'rgba(255,255,255,.7)'; x.fillText('Empleada: ' + nombre, 220, 200);
    x.restore();
  }
  function proy(id, dy = 2.0) { const a = __r.agents[id]; const v = a.pos.clone(); v.y += dy; v.project(__r.camera); return [(v.x + 1) / 2 * W, (1 - v.y) / 2 * H, v.z < 1]; }
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      // cámara de dron: curva suave + vibración + alabeo en las curvas
      const c = camara(t), s = c.s;
      const vib = s.dolly ? 0 : 1; const wob = [0, 0, 0];
      const pos = c.pos.map((v, i) => v + wob[i] * vib);
      const prev = window.__prevCam || pos; const vel = pos.map((v, i) => (v - prev[i]) / dt); window.__prevCam = pos;
      const fw = c.tg.map((v, i) => v - pos[i]); const lat = (vel[0] * fw[2] - vel[2] * fw[0]) / Math.max(.5, Math.hypot(fw[0], fw[2]));
      window.__roll = 0;
      const nivel = s.nivel === 'auto' ? (pos[1] > 10.2 ? 'edificio' : 'p1') : s.nivel;
      __P.nivel(nivel); window.__sinTags = !s.tags;
      __P.cam(pos, c.tg, c.fov, window.__roll * vib);
      const rapidez = Math.hypot(...vel); window.__rapidez = rapidez; window.__alt = pos[1];
      agentes(t);
      const x = __P.frame(dt * 1000);
      // remezcla de la imagen 3D: temblor, zoom de corte, recuerdo en gris, desenfoque de movimiento
      const g = document.querySelector('#viewport canvas');
      const ci = CUTS.filter(c => c <= t).pop() || -9; const punch = 1;
      const sh = Math.max(0, 1 - (t - IMP) / .9) * (t >= IMP ? 1 : 0); const shx = sh * 34 * Math.sin(t * 91), shy = sh * 26 * Math.cos(t * 77);
      const flash = t >= FR[2].t0 - .02 && t < IMP;
      const beat = 0;
      const sc = punch * (1 + beat + (t >= IMP && t < IMP + .6 ? .05 * (1 - lin(t, IMP, IMP + .6)) : 0));
      const buf = window.__buf || (window.__buf = Object.assign(document.createElement('canvas'), { width: W, height: H })); const bx = buf.getContext('2d');
      bx.save(); bx.fillStyle = '#000'; bx.fillRect(0, 0, W, H);
      if (flash) bx.filter = `grayscale(.85) sepia(.25) brightness(${.82 - .12 * lin(t, FR[3].t0, IMP)}) contrast(1.1)`;
      bx.translate(W / 2 + shx, H / 2 + shy); bx.scale(sc, sc); bx.drawImage(g, -W / 2, -H / 2, W, H); bx.restore();
      // zoom radial en los cortes y en los vuelos rápidos
      const zb = 0;
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(buf, 0, 0);
      if (zb > .02) { x.save(); for (let j = 1; j <= 4; j++) { const z = 1 + j * .022 * zb; x.globalAlpha = .22 * zb; x.drawImage(buf, W / 2 - W * z / 2, H / 2 - H * z / 2, W * z, H * z); } x.restore(); }
      // estela del fotograma anterior cuando el dron va rápido
      const prevF = window.__prevF; const mb = 0;
      if (prevF && mb > .02 && !CUTS.some(c => Math.abs(t - c) < dt * 1.5)) { x.save(); x.globalAlpha = mb; x.drawImage(prevF, 0, 0); x.restore(); }
      const pf = window.__prevF || (window.__prevF = Object.assign(document.createElement('canvas'), { width: W, height: H })); pf.getContext('2d').drawImage(buf, 0, 0);
      // el dron entra en la pantalla: fallo digital y destello cian
      if (t >= C_PANT && t < FR[5].t0 + .05) { const k = lin(t, C_PANT, FR[5].t0); const im = x.getImageData(0, 0, W, H); x.save(); for (let i = 0; i < 18; i++) { const y = Math.floor(hash(i + t * 10) * H), h = 20 + hash(i * 3 + t) * 110, dx = (hash(i * 7 + t * 3) - .5) * 260 * k; x.putImageData(im, dx, 0, 0, y, W, h); } x.globalCompositeOperation = 'screen'; x.fillStyle = `rgba(34,211,238,${.15 + .7 * k * k})`; x.fillRect(0, 0, W, H); x.restore(); }
      // al salir del edificio, destello
      if (t >= C_FUERA - .4 && t < C_FUERA + .4) { const n = 1 - Math.abs(t - C_FUERA) / .4; x.fillStyle = `rgba(255,236,200,${.35 * n})`; x.fillRect(0, 0, W, H); }
      // viñeta
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); const va = flash ? .75 + .2 * lin(t, FR[3].t0, IMP) : .45;
      vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, `rgba(0,0,0,${va})`); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      if (flash) { x.save(); x.globalAlpha = .09; for (let i = 0; i < 260; i++) { x.fillStyle = hash(i + t * 30) > .5 ? '#fff' : '#000'; x.fillRect(hash(i * 1.3 + t * 17) * W, hash(i * 2.1 + t * 13) * H, 3, 3); } x.restore(); }
      if (t >= FR[3].t0 && t < IMP) { x.fillStyle = `rgba(255,0,40,${.12 * (.5 + .5 * Math.sin(t * 18)) * lin(t, FR[3].t0, IMP)})`; x.fillRect(0, 0, W, H); }
      // degradado arriba y abajo para que se lean los textos
      const gt = x.createLinearGradient(0, 0, 0, 520); gt.addColorStop(0, 'rgba(0,0,0,.55)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 520);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // ---- elementos por escena ----
      // 1. sello 0 HUMANOS
      { const a0 = at('humano'); if (t >= a0 && t < FR[2].t0 + .1) { const k = lin(t, a0, a0 + .22); const sc = 2.4 - 1.4 * eout(k);
        x.save(); x.translate(W / 2, 900); x.rotate(-.12); x.scale(sc, sc); x.globalAlpha = .4 + .6 * k; rrect(x, -330, -110, 660, 220, 26); x.lineWidth = 16; x.strokeStyle = '#ff3355'; x.stroke(); x.restore();
        txt(x, '0 HUMANOS', W / 2, 900, { size: 118, rot: -.12, sc, color: '#ff3355', a: .4 + .6 * k, glow: '#ff0033', blur: 24 }); } }
      // 2. recuerdo
      if (flash) {
        const n = Math.floor(lin(t, FR[2].t0 + .1, FR[2].t0 + 1.2) * 18); txt(x, 'HACE UNOS MESES…'.slice(0, n), 70, 300, { size: 46, align: 'left', font: `700 46px ${MONO}`, color: '#f5e6c8', a: 1 - lin(t, FR[3].t0, FR[3].t0 + .3) });
        [['📝 GUIONES', 'guiones', -.06, 260], ['🖼️ MINIATURAS', 'miniaturas', .05, 560], ['🏷️ TÍTULOS', 'títulos', -.04, 860]].forEach(([s, w, r, X], i) => {
          const w0 = TL.palabras.find(p => p.f === 2 && p.w.toLowerCase().startsWith(w)).t0; if (t < w0) return;
          const k = lin(t, w0, w0 + .3), o = 1 - lin(t, FR[3].t0 - .1, FR[3].t0 + .2);
          pill(x, s, X, 470 + i * 140, { size: 50, bg: '#fff', color: '#111', rot: r, sc: back(k), a: o, border: '#ffcc33' }); });
        const tr = TL.palabras.find(p => p.f === 2 && p.w === 'tres'); if (t >= tr.t0 && t < FR[3].t0 + .2) { const k = lin(t, tr.t0, tr.t0 + .3), o = 1 - lin(t, FR[3].t0 - .1, FR[3].t0 + .2), bl = Math.floor(t * 3) % 2;
          x.save(); x.globalAlpha = o; x.translate(W / 2, 960); x.scale(back(k), back(k)); rrect(x, -300, -105, 600, 210, 30); x.fillStyle = 'rgba(0,0,0,.8)'; x.fill(); x.lineWidth = 6; x.strokeStyle = '#ff3355'; x.stroke(); x.restore();
          txt(x, bl ? '03:00' : '03 00', W / 2 - 50, 960, { font: `800 120px ${MONO}`, color: '#ff3355', glow: '#ff0033', a: o, sc: back(k) });
          txt(x, '😵', W / 2 + 205, 960, { font: '100px "Noto Color Emoji"', a: o, sc: back(k) }); }
      }
      // 3. ¡BASTA!
      if (t >= IMP - .02 && t < FR[4].t0 + .3) { const k = lin(t, IMP - .02, IMP + .2), o = 1 - lin(t, FR[4].t0 - .1, FR[4].t0 + .3);
        txt(x, '¡BASTA!', W / 2, 820, { size: 230, sc: 3 - 2 * back(k) + .03 * Math.sin(t * 40), color: '#ff2a2a', stroke: '#fff', sw: 22, a: o, rot: -.05, glow: '#ff0000', blur: 40 }); }
      if (t >= IMP && t < IMP + .18) { x.fillStyle = `rgba(255,255,255,${.95 * (1 - lin(t, IMP, IMP + .18))})`; x.fillRect(0, 0, W, H); }
      // 4. código y aparición del equipo
      if (t >= FR[4].t0 - .06 && t < C_CODIGO + .35) {
        const a = lin(t, FR[4].t0 - .06, FR[4].t0 + .4) * (1 - lin(t, C_CODIGO - .2, C_CODIGO + .2));
        lluvia(x, t, a * .75); terminal(x, t, FR[4].t0 + .15, a);
        for (const id of P1) { const k = lin(t, APAR[id], APAR[id] + .55); if (k > 0 && k < 1) { const [X, Y, ok] = proy(id, 1.2); if (ok) chispas(x, X, Y, k, ['#22d3ee', '#c77dff', '#ffcc33', '#2fe39a'][P1.indexOf(id) % 4]); } }
        const n = P1.filter(id => t >= APAR[id]).length; pill(x, `👥 ${n} EMPLEADOS`, W / 2, 760, { size: 48, bg: 'rgba(8,10,18,.85)', border: '#22d3ee', a: a * lin(t, APAR.nora, APAR.nora + .2), sc: 1 + .06 * (1 - lin(t, APAR[P1[Math.max(0, n - 1)]], APAR[P1[Math.max(0, n - 1)]] + .2)) });
      }
      if (t >= C_CODIGO && t < FR[5].t0) { const k = lin(t, C_CODIGO + .05, C_CODIGO + .35), o = 1 - lin(t, FR[5].t0 - .15, FR[5].t0);
        txt(x, '</> CON CÓDIGO', W / 2, 520, { font: `800 104px ${MONO}`, color: '#22d3ee', glow: '#22d3ee', blur: 36, sc: back(k), a: o * k });
        txt(x, '100% programada · 0 € en sueldos', W / 2, 650, { size: 46, color: '#e5f9ff', a: o * lin(t, C_CODIGO + .4, C_CODIGO + .7), stroke: '#000', sw: 10 }); }
      // 5. tarjetas de IA
      tarjetaIA(x, t, FR[5].t0, C_GEMINI, 'Nora', 'CLAUDE', '#ff9a4d', 'Escribe guiones', '✍️');
      tarjetaIA(x, t, C_GEMINI, C_CHAT, 'Gema', 'GEMINI', '#5b9dff', 'Pinta miniaturas', '🎨');
      tarjetaIA(x, t, C_CHAT, FR[6].t0 - .1, 'Tito', 'CHATGPT', '#2fe39a', 'Afina títulos', '🔥');
      // 6. Nyx
      { const y0 = WD['yo'].t0, n0 = WD['nyx'].t0;
        if (t >= y0 - .1 && t < n0) txt(x, '¿Y YO?', W / 2, 450, { size: 110, sc: back(lin(t, y0 - .1, y0 + .15)), color: '#fff', stroke: '#000', sw: 14 });
        if (t >= n0 && t < FR[7].t0) { const k = lin(t, n0, n0 + .3), o = 1 - lin(t, FR[7].t0 - .2, FR[7].t0);
          txt(x, 'NYX', W / 2, 450, { size: 220, color: '#f3e8ff', glow: '#c77dff', blur: 50, sc: back(k), a: o });
          pill(x, '👑 LA DIRECTORA', W / 2, 610, { size: 50, bg: 'rgba(40,10,60,.85)', border: '#c77dff', glow: '#c77dff', a: o * lin(t, n0 + .25, n0 + .5), sc: back(lin(t, n0 + .25, n0 + .55)) }); } }
      // 7. bienvenida y cierre
      { const b0 = FR[7].t0, e0 = FR[7].t1;
        if (t >= b0 && t < e0 + .2) { const k = lin(t, b0, b0 + .4), o = 1 - lin(t, e0 - .1, e0 + .2);
          txt(x, 'BIENVENIDO A', W / 2, 390, { size: 56, color: '#fff', a: k * o, stroke: '#000', sw: 10 });
          txt(x, 'LA OFICINA DE JAGER', W / 2, 480, { size: 82, color: '#ffcc33', glow: '#ffaa00', blur: 30, sc: back(lin(t, b0 + .1, b0 + .5)), a: o }); }
        if (t >= e0) { const k = lin(t, e0, e0 + .45);
          x.fillStyle = `rgba(4,6,14,${.55 * k})`; x.fillRect(0, 0, W, H);
          txt(x, 'PARTE 1', W / 2, 560, { size: 70, color: '#22d3ee', a: k, sc: back(k) });
          txt(x, 'Cómo trabajan', W / 2, 700, { size: 104, color: '#fff', a: lin(t, e0 + .15, e0 + .5), sc: back(lin(t, e0 + .15, e0 + .55)), stroke: '#000', sw: 12 });
          txt(x, 'por dentro 👀', W / 2, 820, { size: 104, color: '#fff', a: lin(t, e0 + .25, e0 + .6), sc: back(lin(t, e0 + .25, e0 + .65)), stroke: '#000', sw: 12 });
          txt(x, 'en la PARTE 2', W / 2, 940, { size: 64, color: '#ffcc33', a: lin(t, e0 + .35, e0 + .7) });
          const pu = 1 + .06 * Math.sin((t - e0) * 7); pill(x, 'SÍGUEME PARA NO PERDÉRTELA', W / 2, 1110, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, e0 + .5, e0 + .8), sc: back(lin(t, e0 + .5, e0 + .85)) * pu }); }
      }
      // HUD de dron
      if (false && t < FR[7].t1) { x.save(); x.globalAlpha = .62 * lin(t, .3, .8); x.strokeStyle = '#fff'; x.lineWidth = 4; const m = 52, L = 64;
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
      if (t < FR[7].t1) pill(x, 'LA OFICINA DE IA · EP. 1', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < FR[7].t1 + .1) subs(x, t);
      // entrada desde negro
      if (t < .35) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .35)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  // sucesos de sonido para la mezcla (mismos tiempos que la imagen)
  const EV = [];
  CUTS.forEach(c => { if (Math.abs(c - IMP) > .05) EV.push({ k: 'whoosh', t: c, d: .45 }); });
  EV.push({ k: 'impact', t: IMP }); EV.push({ k: 'pop', t: at('humano'), f: 160 }); EV.push({ k: 'impact', t: at('humano'), suave: true });
  ['guiones', 'miniaturas', 'títulos'].forEach(w => EV.push({ k: 'pop', t: TL.palabras.find(p => p.f === 2 && p.w.toLowerCase().startsWith(w)).t0, f: 520 }));
  EV.push({ k: 'ding', t: TL.palabras.find(p => p.f === 2 && p.w === 'tres').t0 });
  EV.push({ k: 'teclas', t: FR[4].t0 + .15, d: 3.6 });
  P1.forEach((id, i) => EV.push({ k: 'pop', t: APAR[id], f: 500 + i * 60 }));
  EV.push({ k: 'glitch', t: C_PANT }); EV.push({ k: 'whoosh', t: C_CODIGO - .4, d: .7 }); EV.push({ k: 'whoosh', t: FR[4].t0 + .35, d: .9 }); EV.push({ k: 'whoosh', t: C_FUERA - .2, d: .8 });   [FR[5].t0, C_GEMINI, C_CHAT].forEach(t => EV.push({ k: 'ding', t: t + .25 }));
  EV.push({ k: 'pop', t: WD['nyx'].t0, f: 300 }); EV.push({ k: 'ding', t: WD['nyx'].t0 + .3 });
  EV.push({ k: 'whoosh', t: FR[7].t1 + .05, d: .5 }); EV.push({ k: 'ding', t: FR[7].t1 + .55 });
  window.__REEL.EV = EV;
})();
