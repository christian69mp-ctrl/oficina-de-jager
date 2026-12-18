// PRUEBA DE ESTILO B · «ESTUDIO» · mismo guion y voz que ep14 (3 errores de tu IA)
// Nyx sola sobre fondo oscuro + gráficos grandes que demuestran el mecanismo. Sin oficina.
window.__G = {
  cap: 3, hora: 21.8,
  estudio: { luz: '#ff2d3f', luz2: '#5ce8ff', fuerza: 16, medio: '#10142a' },
  imagenes: ['/salas/personajes/iris_referencia.jpg'],
  gancho: { l1: '3 ERRORES DE', l2: 'TU IA', promesa: 'el tercero es el caro', rojoEn: [1, 'equivoca'], s1: 120, s2: 210 },
  rojas: ['inventa', 'nadie', 'caro', 'fuente', 'deja'], amarillas: ['uno', 'dos', 'tres', 'iris', 'guárdalo', 'segura'],
  subY: 1560,
  planos: [
    { a: 0, cam: { tipo: 'nyx', lx: .32, a0: .05, a1: .12, d0: 2.6, d1: 2.2, h0: 1.75, h1: 1.72, ty: 2.15, fov: 42 } },
    { a: [1, '#1'], cam: { tipo: 'nyx', lx: .32, a0: -.35, a1: -.25, d0: 1.5, d1: 1.3, h0: 1.7, h1: 1.68, ty: 1.95, fov: 40 } },
    { a: [2], cam: { tipo: 'nyx', lx: .32, a0: .5, a1: .42, d0: 2.0, d1: 1.8, h0: 1.7, h1: 1.7, ty: 2.05, fov: 40 } },
    { a: [2, '#2'], cam: { tipo: 'nyx', lx: .32, a0: .1, a1: .05, d0: 1.25, d1: 1.1, h0: 1.68, h1: 1.66, ty: 1.9, fov: 40 } },
    { a: [3], cam: { tipo: 'nyx', lx: .32, a0: -.5, a1: -.42, d0: 2.0, d1: 1.8, h0: 1.7, h1: 1.7, ty: 2.05, fov: 40 } },
    { a: [3, '#2'], cam: { tipo: 'nyx', lx: .32, a0: -.1, a1: -.05, d0: 1.3, d1: 1.15, h0: 1.65, h1: 1.62, ty: 1.9, fov: 40 } },
    { a: [4], cam: { tipo: 'nyx', lx: .32, a0: 0, a1: .05, d0: 3.0, d1: 2.4, h0: 1.4, h1: 1.5, ty: 2.1, fov: 44 } },
    { a: [4, '#1'], cam: { tipo: 'nyx', lx: .32, a0: .35, a1: .3, d0: 1.4, d1: 1.2, h0: 1.68, h1: 1.66, ty: 1.92, fov: 40 } },
    { a: [5], cam: { tipo: 'nyx', lx: .32, a0: -.3, a1: -.2, d0: 2.2, d1: 2.0, h0: 1.7, h1: 1.7, ty: 2.05, fov: 40 } },
    { a: [5, '#2'], cam: { tipo: 'nyx', lx: .32, a0: 0, a1: 0, d0: 1.2, d1: 1.05, h0: 1.66, h1: 1.64, ty: 1.88, fov: 40 } },
    { a: [6], cam: { tipo: 'nyx', lx: .32, a0: -.15, a1: .15, d0: 2.6, d1: 2.3, h0: 1.72, h1: 1.72, ty: 2.1, fov: 42 } },
  ],
  zooms: [[2, 'inventa'], [4, 'caro'], [5, 'no', 0]],
  pregunta: { a: [6, '#1'], lineas: ['¿Tú revisas', 'lo que te da', 'la IA?'] },
  extra(x, t, h) {
    const { W, txt, pill, rrect, lin, eout, back, at, ROJO, AMAR, CIAN, VERDE, IMG } = h;
    const PR = at([6, '#1']); if (t >= PR) return;
    // contador 1-2-3 siempre visible tras el gancho (compromiso de ver hasta el 3)
    const g0 = at([2]) - .25;
    if (t > g0) {
      const act = t >= at([4]) ? 3 : t >= at([3]) ? 2 : t >= at([2]) ? 1 : 0;
      [1, 2, 3].forEach((n, i) => { const on = n === act, hecho = n < act, X = W / 2 + (i - 1) * 150;
        pill(x, n === 3 ? '3 💸' : String(n), X, 250, { size: on ? 62 : 48, bg: on ? (n === 3 ? ROJO : AMAR) : hecho ? 'rgba(255,255,255,.25)' : 'rgba(7,8,13,.8)', color: on && n !== 3 ? '#111' : '#fff', border: 'rgba(255,255,255,.35)', pad: 34, a: lin(t, g0 + i * .1, g0 + .2 + i * .1), sc: on ? 1 + .04 * Math.sin(t * 6) : 1 }); });
    }
    const panel = (y0, hh, a, borde = 'rgba(255,255,255,.18)') => { x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(10,12,20,.86)'; rrect(x, 90, y0, W - 180, hh, 34); x.fill(); x.lineWidth = 4; x.strokeStyle = borde; x.stroke(); x.restore(); };
    const sello = (s, X, Y, t0, col = ROJO, size = 96) => { const k = lin(t, t0, t0 + .18); if (k <= 0) return; const sc = 1.8 - .8 * eout(k);
      x.save(); x.translate(X, Y); x.rotate(-.14); x.scale(sc, sc); x.globalAlpha = k; x.font = `900 ${size}px "Inter Display", Inter, sans-serif`; const w = x.measureText(s).width + 60;
      x.lineWidth = 12; x.strokeStyle = col; rrect(x, -w / 2, -size * .75, w, size * 1.5, 18); x.stroke(); x.fillStyle = col; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, 0, 6); x.restore(); };
    // 1 · se inventa un dato y lo dice muy segura
    { const a0 = at([2, '#1']), a1 = at([3]) - .05; if (t > a0 && t < a1) { const a = lin(t, a0, a0 + .25) * (1 - lin(t, a1 - .2, a1));
      panel(400, 430, a);
      txt(x, '🤖 IA', 170, 470, { size: 40, align: 'left', color: CIAN, a });
      x.save(); x.globalAlpha = a; x.fillStyle = '#2a3150'; rrect(x, 150, 510, 640, 140, 40); x.fill(); x.restore();
      const msg = '«El 92 % ya lo hace.»'; const nch = Math.floor(lin(t, a0 + .2, a0 + 1.1) * msg.length);
      txt(x, msg.slice(0, nch), 190, 580, { size: 56, align: 'left', color: '#fff', a, w: 800 });
      const s0 = at([2, '#2']); const k = lin(t, s0, s0 + .9);
      txt(x, 'SEGURIDAD', 170, 720, { size: 38, align: 'left', color: '#aab', a });
      x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(255,255,255,.12)'; rrect(x, 400, 700, 520, 40, 20); x.fill(); x.fillStyle = VERDE; rrect(x, 400, 700, Math.max(40, 520 * (.35 + .65 * k)), 40, 20); x.fill(); x.restore();
      txt(x, Math.round(35 + 65 * k) + ' %', 930, 790, { size: 44, align: 'right', color: VERDE, a });
      sello('SIN FUENTE', W / 2, 600, s0 + 1.0); } }
    // 2 · repite lo que funcionó hasta que deja de funcionar
    { const a0 = at([3, '#1']), a1 = at([4]) - .05; if (t > a0 && t < a1) { const a = lin(t, a0, a0 + .25) * (1 - lin(t, a1 - .2, a1));
      panel(380, 470, a);
      for (let i = 0; i < 4; i++) { const ti = a0 + .15 + i * .3, k = lin(t, ti, ti + .2); if (k <= 0) continue; const X = 150 + i * 200;
        x.save(); x.globalAlpha = a * k; x.translate(X + 85, 490); x.scale(back(k), back(k)); x.fillStyle = '#ff9a4d'; rrect(x, -85, -60, 170, 120, 16); x.fill(); x.restore();
        txt(x, 'COPIA', X + 85, 490, { size: 34, color: '#111', a: a * k }); }
      // gráfica: sube y luego cae
      const s0 = at([3, '#2']), k = lin(t, a0 + .6, s0 + 1.4); const pts = [[150, 800], [330, 700], [500, 640], [640, 650], [780, 740], [930, 820]];
      x.save(); x.globalAlpha = a; x.lineWidth = 12; x.lineCap = 'round'; x.lineJoin = 'round';
      const n = Math.max(1, Math.floor(k * (pts.length - 1) * 10) / 10);
      for (let i = 0; i < n && i < pts.length - 1; i++) { const f = Math.min(1, n - i), [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; x.strokeStyle = i >= 3 ? ROJO : VERDE; x.beginPath(); x.moveTo(x0, y0); x.lineTo(x0 + (x1 - x0) * f, y0 + (y1 - y0) * f); x.stroke(); }
      x.restore();
      if (t > s0 + .9) txt(x, '📉 YA NO FUNCIONA', W / 2, 690, { size: 64, color: '#fff', stroke: '#000', sw: 12, a: a * lin(t, s0 + .9, s0 + 1.1), sc: back(lin(t, s0 + .9, s0 + 1.2)) }); } }
    // 3 · nadie revisa lo que publica (el caro)
    { const a0 = at([4]), a1 = at([5]) - .05; if (t > a0 && t < a1) { const a = lin(t, a0, a0 + .25) * (1 - lin(t, a1 - .2, a1));
      const c0 = at([4, '#1']), pulsa = lin(t, c0 + .5, c0 + .7), alarma = t > c0 + .7;
      if (alarma) { x.save(); x.globalAlpha = .22 * (.5 + .5 * Math.sin(t * 18)) * a; x.fillStyle = ROJO; x.fillRect(0, 0, W, 1920); x.restore(); }
      panel(400, 430, a, alarma ? ROJO : 'rgba(255,255,255,.18)');
      txt(x, '👀 REVISIONES: 0', W / 2, 480, { size: 50, color: '#fff', a });
      pill(x, 'PUBLICAR', W / 2, 640, { size: 80, bg: ROJO, color: '#fff', glow: ROJO, pad: 80, r: 30, a, sc: 1 - .08 * Math.sin(Math.PI * pulsa) });
      // cursor que va al botón
      const k = eout(lin(t, c0, c0 + .5)); txt(x, '👆', 860 - 300 * k, 820 - 140 * k, { size: 90, a });
      if (alarma) txt(x, '💸 EL ERROR SALE CARO', W / 2, 780, { size: 54, color: AMAR, stroke: '#000', sw: 10, a: a * lin(t, c0 + .7, c0 + .9) }); } }
    // Iris lo para: sin fuente no sale
    { const a0 = at([5]), a1 = at([6]) - .05; if (t > a0 && t < a1) { const a = lin(t, a0, a0 + .25) * (1 - lin(t, a1 - .2, a1));
      panel(380, 480, a, CIAN);
      const im = IMG['/salas/personajes/iris_referencia.jpg'];
      if (im && im.width) { x.save(); x.globalAlpha = a; x.beginPath(); x.arc(250, 540, 110, 0, 7); x.clip(); x.drawImage(im, im.width * .36, im.height * .03, im.width * .28, im.width * .28, 140, 430, 220, 220); x.restore();
        x.save(); x.globalAlpha = a; x.lineWidth = 8; x.strokeStyle = CIAN; x.beginPath(); x.arc(250, 540, 110, 0, 7); x.stroke(); x.restore(); }
      txt(x, 'IRIS', 400, 500, { size: 64, align: 'left', color: CIAN, a });
      txt(x, 'comprueba cada dato', 400, 570, { size: 42, align: 'left', color: '#fff', a });
      const f0 = at([5, '#1']);
      txt(x, '¿FUENTE?', 230, 750, { size: 60, align: 'left', color: '#fff', a: a * lin(t, f0, f0 + .2) });
      txt(x, '❌', 560, 750, { size: 70, a: a * lin(t, f0 + .5, f0 + .6), sc: back(lin(t, f0 + .5, f0 + .8)) });
      sello('NO SALE', 790, 750, at([5, '#2']), ROJO, 70); } }
    // guárdalo
    { const g = at([6]); if (t > g && t < PR) pill(x, '🔖 GUÁRDALO', W / 2, 620, { size: 80, bg: AMAR, color: '#111', pad: 60, sc: back(lin(t, g, g + .3)), a: lin(t, g, g + .15) }); }
  },
};
