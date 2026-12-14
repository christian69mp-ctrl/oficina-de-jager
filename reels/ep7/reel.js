// Reel 7 · «Le di 24 horas a mi IA» — cámara, sucesos y animaciones dibujadas encima (1080×1920)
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
  const IRIS = (pw(3, 'e') || { t0: T(3) + 2.5 }).t0 - .1, TITO = (pw(4, 'tito') || { t0: T(4) + 3 }).t0 - .1;
  const SEGS = [
    { t0: 0, t1: T(2) - .05, nivel: 'edificio', keys: [K(0, [-70, 26, 100], [0, 4, 0], 48), K(T(2) - .05, [-24, 12, 40], [0, 6, 2], 46)] },
    { t0: T(2) - .05, t1: T(3) - .05, nivel: 'p1', keys: [K(T(2) - .05, [-1.8, 3.4, 0.2], [-3.6, 1.0, 3.7], 56), K(T(3) - .05, [-2.8, 2.8, 1.0], [-3.6, 1.1, 3.7], 50)] },
    { t0: T(3) - .05, t1: IRIS, nivel: 'p1', keys: [K(T(3) - .05, [7.2, 3.6, -0.4], [9.6, 1.0, -4.6], 56), K(IRIS, [8.6, 3.0, -1.4], [9.6, 1.1, -4.6], 50)] },
    { t0: IRIS, t1: T(4) - .05, nivel: 'p1', keys: [K(IRIS, [10.4, 3.3, 7.6], [11.9, 1.0, 4.2], 56), K(T(4) - .05, [11.4, 2.8, 7.2], [11.9, 1.1, 4.2], 50)] },
    { t0: T(4) - .05, t1: TITO, nivel: 'p1', keys: [K(T(4) - .05, [12.2, 3.6, -0.4], [14.6, 1.0, -4.6], 56), K(TITO, [13.6, 3.0, -1.4], [14.6, 1.1, -4.6], 50)] },
    { t0: TITO, t1: T(5) - .05, nivel: 'p1', keys: [K(TITO, [8.0, 3.3, 7.6], [9.8, 1.0, 4.2], 56), K(T(5) - .05, [9.2, 2.8, 7.2], [9.8, 1.1, 4.2], 50)] },
    { t0: T(5) - .05, t1: T(6) - .05, nivel: 'p1', keys: [K(T(5) - .05, [1.6, 3.4, 0.2], [0, 1.0, 3.7], 56), K(T(6) - .05, [0.6, 2.8, 1.0], [0, 1.1, 3.7], 50)] },
    { t0: T(6) - .05, t1: T(7) - .05, nivel: 'p1', keys: [K(T(6) - .05, [12.4, 3.3, 7.6], [14, 1.0, 4.2], 56), K(T(7) - .05, [13.4, 2.8, 7.2], [14, 1.1, 4.2], 50)] },
    { t0: T(7) - .05, t1: T(8) - .05, nivel: 'edificio', keys: [K(T(7) - .05, [-16, 11, 30], [0, 6, 2], 48), K(T(8) - .05, [-36, 18, 62], [0, 5, 0], 50)] },
    { t0: T(8) - .05, t1: T(9) - .05, nivel: 'p1', keys: [K(T(8) - .05, [-.3, NYXK, 0], NYX), K(T(9) - .05, [0, NYXK, 0], NYX)] },
    { t0: T(9) - .05, t1: T(10) - .05, nivel: 'p1', keys: [K(T(9) - .05, [-12.6, 4.3, -1.0], [-14.2, 1.2, -4.6], 54), K(T(10) - .05, [-13.5, 3.9, -1.8], [-14.2, 1.25, -4.6], 48)] },
    { t0: T(10) - .05, t1: T(11) - .05, nivel: 'edificio', keys: [K(T(10) - .05, [-60, 22, 90], [0, 4, 0], 48), K(T(11) - .05, [-20, 11, 36], [0, 6, 2], 46)] },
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
  // ---------- LA HORA: avanza a saltos en cada corte (timelapse) ----------
  const H0 = 7.6; // HORA con la que se graba
  const HK = [[0, 6.6], [T(2) - .6, 6.9], [T(2), 7.0], [T(3) - .6, 7.4], [T(3), 10], [T(4) - .6, 10.5], [T(4), 13], [T(5) - .6, 13.5], [T(5), 16], [T(6) - .6, 16.4], [T(6), 20], [T(7) - .6, 20.3], [T(7), 24], [T(9) - .6, 24.4], [T(9), 27], [T(10) - .6, 27.4], [T(10), 30.6], [T(11) - .3, 31.1], [FIN + 1, 31.4]];
  const hora = t => { let i = 0; while (i < HK.length - 2 && t >= HK[i + 1][0]) i++; const [a, ha] = HK[i], [b, hb] = HK[i + 1]; return ha + (hb - ha) * cl((t - a) / Math.max(1e-3, b - a)); };
  // ---------- EMPLEADOS Y NYX ----------
  const STATUS = { nora: 'Escribiendo el guion', gema: 'Diseñando miniaturas', tito: 'Probando títulos', paco: 'Montando el vídeo', iris: 'Comprobando datos', lia: 'Buscando tendencias', rui: 'Comparando combinaciones', sam: 'Midiendo retención', max: 'Tomando notas', leo: 'Arreglando un fallo', vera: 'Revisando código', ciro: 'Vigilando el mercado' };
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
  const COLORES = { veinticuatro: '#ffcc33', siete: '#ffcc33', diez: '#ffcc33', una: '#ffcc33', cuatro: '#ffcc33', ocho: '#ffcc33', medianoche: '#c77dff', tres: '#c77dff', no: '#ff3355', sí: '#2fe39a', terminado: '#2fe39a', comentarios: '#ffcc33' };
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
  const reloj = h => { h = ((h % 24) + 24) % 24; const hh = Math.floor(h), mm = Math.floor((h - hh) * 60); return String(hh).padStart(2, '0') + ':' + String(mm).padStart(2, '0'); };
  // etiqueta de quién trabaja en cada plano
  const QUIEN = [[T(2) - .05, T(3) - .05, '📈 Lía · tendencias', '#5b9dff'], [T(3) - .05, IRIS, '✍️ Nora · guion', '#f0a05a'], [IRIS, T(4) - .05, '🔍 Iris · datos', '#f0a05a'], [T(4) - .05, TITO, '🎨 Gema · miniaturas', '#5b9dff'], [TITO, T(5) - .05, '🏷️ Tito · títulos', '#2fe39a'],
    [T(5) - .05, T(6) - .05, '📊 Rui · combinaciones', '#2fe39a'], [T(6) - .05, T(7) - .05, '🎬 Paco · montaje', '#f0a05a'], [T(9) - .05, T(10) - .05, '💻 Leo · código', '#f0a05a']];
  // ---------- FOTOGRAMA ----------
  window.__REEL = {
    FIN, CUTS, SEGS,
    render(t, dt) {
      const c = camara(t), s = c.s, pos = c.pos, h = hora(t);
      window.__desfase = (h - H0) * 3600000; if (__r.luzDia) __r.luzDia();
      __P.nivel(s.nivel); window.__sinTags = true;
      __P.cam(pos, c.tg, c.fov, 0);
      agentes(t);
      window.__tReel = t; const x = __P.frame(dt * 1000);
      const g = document.querySelector('#viewport canvas');
      x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.drawImage(g, 0, 0, W, H);
      const vig = x.createRadialGradient(W / 2, H / 2, H * .3, W / 2, H / 2, H * .72); vig.addColorStop(0, 'rgba(0,0,0,0)'); vig.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = vig; x.fillRect(0, 0, W, H);
      const gt = x.createLinearGradient(0, 0, 0, 600); gt.addColorStop(0, 'rgba(0,0,0,.35)'); gt.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gt; x.fillRect(0, 0, W, 600);
      const gb = x.createLinearGradient(0, 1100, 0, H); gb.addColorStop(0, 'rgba(0,0,0,0)'); gb.addColorStop(1, 'rgba(0,0,0,.6)'); x.fillStyle = gb; x.fillRect(0, 1100, W, H - 1100);
      // destello en cada salto de hora
      for (const tc of CUTS) if (t >= tc && t < tc + .25) { x.fillStyle = `rgba(255,255,255,${.35 * (1 - (t - tc) / .25)})`; x.fillRect(0, 0, W, H); }
      // ---- 1. gancho ----
      if (t < T(2) - .05) { const o = 1 - lin(t, T(2) - .3, T(2) - .05), v = pw(1, 'veinticuatro');
        if (v && t >= v.t0) { txt(x, '24 HORAS', W / 2, 560, { size: 170, color: '#ffcc33', stroke: '#000', sw: 16, glow: '#ff9a3c', blur: 30, sc: back(lin(t, v.t0, v.t0 + .35)), a: o });
          txt(x, 'SIN PARAR', W / 2, 700, { size: 80, color: '#fff', stroke: '#000', sw: 12, sc: back(lin(t, v.t0 + .3, v.t0 + .6)), a: o }); } }
      // ---- el reloj (desde las 7:00) ----
      if (t >= T(2) - .05 && t < T(11) - .05) { const k = back(lin(t, T(2) - .05, T(2) + .25)), o = 1 - lin(t, T(11) - .35, T(11) - .05), p = cl((h - 7) / 24);
        const noche = h % 24 >= 21 || h % 24 < 6.5;
        x.save(); x.globalAlpha = o; x.translate(W / 2, 340); x.scale(k, k); rrect(x, -250, -82, 500, 164, 36); x.fillStyle = 'rgba(8,10,18,.86)'; x.fill(); x.lineWidth = 4; x.strokeStyle = noche ? '#c77dff' : '#ffcc33'; x.stroke();
        x.font = '62px "Noto Color Emoji"'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(noche ? '🌙' : '☀️', -180, -14);
        x.fillStyle = '#fff'; x.font = `800 96px ${MONO}`; x.fillText(reloj(h), 40, -14);
        rrect(x, -210, 46, 420, 14, 7); x.fillStyle = 'rgba(255,255,255,.15)'; x.fill(); rrect(x, -210, 46, Math.max(14, 420 * p), 14, 7); x.fillStyle = noche ? '#c77dff' : '#ffcc33'; x.fill();
        x.restore(); }
      for (const [a, b, s2, col] of QUIEN) if (t >= a && t < b) pill(x, s2, W / 2, 500, { size: 46, bg: 'rgba(8,10,18,.86)', color: '#fff', border: col, sc: back(lin(t, a + .15, a + .45)), a: 1 - lin(t, b - .25, b) });
      // ---- medianoche ----
      if (t >= T(7) - .05 && t < T(8) - .05) { const j = pw(7, 'jefe'); if (j && t >= j.t0) pill(x, '😴 JEFE · DESCONECTADO', W / 2, 520, { size: 52, bg: 'rgba(8,10,18,.88)', color: '#c77dff', border: '#c77dff', sc: back(lin(t, j.t0, j.t0 + .3)), a: 1 - lin(t, T(8) - .3, T(8) - .05) }); }
      if (t >= T(8) - .05 && t < T(9) - .05) pill(x, '⚡ LA OFICINA SIGUE', W / 2, 520, { size: 56, bg: '#ff3355', color: '#fff', glow: '#ff3355', rot: -.04, sc: back(lin(t, T(8), T(8) + .3)), a: 1 - lin(t, T(9) - .3, T(9) - .05) });
      // ---- 3:00 el fallo ----
      if (t >= T(9) - .05 && t < T(10) - .05) { const fa = pw(9, 'fallo'), vi = pw(9, 'visto'), o = 1 - lin(t, T(10) - .3, T(10) - .05);
        if (fa && t >= fa.t0 - .1) { const ok = vi && t >= vi.t1 + .05; pill(x, ok ? '✅ ARREGLADO' : '🐞 FALLO ENCONTRADO', W / 2, 1200, { size: 60, bg: ok ? '#2fe39a' : '#ff3355', color: ok ? '#06080f' : '#fff', glow: ok ? '#2fe39a' : '#ff3355', sc: back(lin(t, ok ? vi.t1 + .05 : fa.t0 - .1, (ok ? vi.t1 + .05 : fa.t0 - .1) + .3)), a: o }); } }
      // ---- 7:00 otra vez ----
      if (t >= T(10) - .05 && t < T(11) - .05) { const te = pw(10, 'terminado'), si = pw(10, 'sí'), o = 1 - lin(t, T(11) - .3, T(11) - .05);
        if (te && t >= te.t0 - .1) pill(x, '🎬 VÍDEO TERMINADO', W / 2, 560, { size: 62, bg: '#2fe39a', color: '#06080f', glow: '#2fe39a', sc: back(lin(t, te.t0 - .1, te.t0 + .2)), a: o });
        if (si && t >= si.t0 - .05) { txt(x, '👍', W / 2 - 170, 760, { font: '150px "Noto Color Emoji"', sc: back(lin(t, si.t0 - .05, si.t0 + .25)), a: o }); txt(x, '«SÍ»', W / 2 + 80, 760, { size: 130, color: '#ffcc33', stroke: '#000', sw: 14, sc: back(lin(t, si.t0, si.t0 + .3)), a: o }); } }
      // ---- cierre ----
      if (t >= T(11) - .05) { const e0 = T(11), k = lin(t, e0, e0 + .45);
        x.fillStyle = `rgba(4,6,14,${.6 * k})`; x.fillRect(0, 0, W, H);
        txt(x, '¿Qué hacemos', W / 2, 600, { size: 88, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .1, e0 + .45), sc: back(lin(t, e0 + .1, e0 + .5)) });
        txt(x, 'mañana? 🤔', W / 2, 710, { size: 88, color: '#fff', stroke: '#000', sw: 12, a: lin(t, e0 + .2, e0 + .55), sc: back(lin(t, e0 + .2, e0 + .6)) });
        const co = pw(11, 'leo') || pw(11, 'comentarios'); const t2 = co ? co.t0 - .3 : e0 + 2.5;
        txt(x, 'Te leo en comentarios 👇', W / 2, 850, { size: 58, color: '#ffcc33', a: lin(t, t2, t2 + .3) });
        const pu = 1 + .06 * Math.sin((t - t2) * 7); pill(x, 'SÍGUEME PARA EL PRÓXIMO', W / 2, 1000, { size: 46, bg: '#ff2e63', color: '#fff', glow: '#ff2e63', a: lin(t, t2 + .4, t2 + .7), sc: back(lin(t, t2 + .4, t2 + .75)) * pu }); }
      if (t < T(11)) pill(x, 'LA OFICINA DE IA · EP. 7', W / 2, 190, { size: 34, bg: 'rgba(0,0,0,.55)', color: '#fff', border: 'rgba(255,255,255,.35)', a: lin(t, .2, .6) });
      if (t < T(11) - .05) subs(x, t);
      if (t < .4) { x.fillStyle = `rgba(0,0,0,${1 - lin(t, 0, .4)})`; x.fillRect(0, 0, W, H); }
      return true;
    },
  };
  const EV = [];
  CUTS.forEach(c => { EV.push({ k: 'whoosh', t: c, d: .45 }); EV.push({ k: 'tictac', t: c - .6, d: .6 }); });
  { const v = pw(1, 'veinticuatro'); if (v) { EV.push({ k: 'impact', t: v.t0, suave: true }); EV.push({ k: 'pop', t: v.t0 + .3, f: 800 }); } }
  EV.push({ k: 'ding', t: T(2) });
  [[2, 'buscando'], [3, 'escribe'], [4, 'diseña'], [5, 'compara'], [6, 'monta'], [9, 'arregla']].forEach(([f, w]) => { const p = pw(f, w); if (p) EV.push({ k: 'teclas', t: p.t0, d: 1.6 }); });
  { const j = pw(7, 'jefe'); if (j) EV.push({ k: 'pop', t: j.t0, f: 500 }); EV.push({ k: 'impact', t: T(8), suave: true }); }
  { const fa = pw(9, 'fallo'), vi = pw(9, 'visto'); if (fa) EV.push({ k: 'glitch', t: fa.t0 - .1 }); if (vi) EV.push({ k: 'ding', t: vi.t1 + .05 }); }
  { const te = pw(10, 'terminado'), si = pw(10, 'sí'); if (te) EV.push({ k: 'pop', t: te.t0 - .1, f: 900 }); if (si) { EV.push({ k: 'impact', t: si.t0 }); EV.push({ k: 'ding', t: si.t0 + .05 }); } }
  EV.push({ k: 'whoosh', t: T(11) + .05, d: .5 });
  window.__REEL.EV = EV;
})();
