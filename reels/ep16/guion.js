// Cap. 5 · LISTA «3 PROPÓSITOS QUE NO CUMPLIRÁN» — el tercero es mío (Nochevieja)
window.__G = {
  cap: 5, hora: 23.6,
  gancho: { l1: '3 PROPÓSITOS QUE', l2: 'NO CUMPLIRÁN', promesa: 'el tercero es mío', rojoEn: [1, 'cumplir'], s1: 104, s2: 150 },
  rojas: ['ni', 'flechas', 'rojas'], amarillas: ['uno', 'dos', 'tres', 'mío', 'duerma', 'feliz', 'tranquilas'],
  lista: { y: 1030, items: [ { a: [2], txt: 'TITO: TÍTULOS CORTOS' }, { a: [3], txt: 'GEMA: SIN FLECHAS ROJAS' }, { a: [4], txt: 'NYX: QUE EL JEFE DUERMA', caro: true } ] },
  planos: [
    { a: 0, cam: { tipo: 'nyx', a0: .05, a1: .15, d0: 3.3, d1: 2.9, h0: 2.0, h1: 1.95, ty: 2.05, fov: 44, lx: .3 } },
    { a: [1, '#1'], cam: { tipo: 'libre', p0: [-3, 21, 13], p1: [1.5, 17.5, 11], g0: [0, 0, -.5], fov0: 56, fov1: 52 } },
    { a: [2], cam: { tipo: 'agente', id: 'tito', d0: 3.0, d1: 2.5 } },
    { a: [2, '#2'], cam: { tipo: 'agente', id: 'tito', d0: 1.8, d1: 1.5, s0: -.3, s1: -.2, h0: 1.85, h1: 1.8 } },
    { a: [3], cam: { tipo: 'agente', id: 'gema', d0: 3.0, d1: 2.5 } },
    { a: [3, '#2'], cam: { tipo: 'agente', id: 'gema', d0: 1.8, d1: 1.5, s0: .3, s1: .2, h0: 1.85, h1: 1.8 } },
    { a: [4], cam: { tipo: 'nyx', a0: .5, a1: .4, d0: 2.6, d1: 2.3 } },
    { a: [4, '#1'], cam: { tipo: 'libre', nivel: 'edificio', p0: [-15, 10.5, 27], p1: [-11, 9.5, 21], g0: [0, 6.5, 1], g1: [0, 6, 1], fov0: 46, fov1: 44 } },
    { a: [5], cam: { tipo: 'nyx', a0: -.3, a1: -.2, d0: 2.2, d1: 2.0, ty: 1.75 } },
    { a: [6], cam: { tipo: 'libre', nivel: 'edificio', p0: [-30, 15, 52], p1: [-20, 13, 38], g0: [0, 7, 0], fov0: 46, fov1: 44 } },
    { a: [6, '#1'], cam: { tipo: 'nyx', a0: -.2, a1: .1, d0: 4.0, d1: 3.6 } },
  ],
  tarjetas: [
    { a: [1, '#1', .25], txt: '❌ NI UNO', bg: '#ff2d3f', size: 90, y: 900 },
    { a: [2, '#2'], txt: '✂️ MENOS DE 10 PALABRAS', size: 60, y: 660 },
    { a: [3, '#2'], txt: '🚫🔴 SIN FLECHAS ROJAS', size: 60, y: 660 },
    { a: [4], txt: '👑 EL MÍO', bg: '#ffd400', color: '#111', size: 80, y: 660 },
    { a: [4, '#1'], txt: '😴 QUE EL JEFE DUERMA MÁS', bg: '#ffd400', color: '#111', size: 58, y: 660 },
    { a: [5, 'tranquilas'], txt: '😌 MÁS TRANQUILAS', bg: '#22d67e', color: '#07080d', size: 70, y: 660 },
  ],
  zooms: [[1, 'ni'], [4, 'duerma']],
  pregunta: { a: [6, '#1'], lineas: ['¿Tú cumples', 'tus propósitos?'] },
  // «FELIZ 2027» con fuegos artificiales sobre el edificio
  extra(x, t, h) {
    const a0 = h.at([6]), a1 = h.at([6, '#1']); if (t < a0 || t > a1 + .3) return; const o = 1 - h.lin(t, a1 - .1, a1 + .3), k = h.lin(t, a0, a0 + .4);
    const cols = ['#ffd400', '#ff2d3f', '#5ce8ff', '#22d67e', '#fff'];
    for (let j = 0; j < 5; j++) { const tj = a0 + j * .35, kk = h.lin(t, tj, tj + 1.3); if (kk <= 0 || kk >= 1) continue; const cx = 180 + h.hash(j * 3.3) * 720, cy = 300 + h.hash(j * 7.1) * 500;
      x.save(); x.globalAlpha = o * (1 - kk); for (let i = 0; i < 22; i++) { const an = i / 22 * 6.283, d = 40 + 240 * h.eout(kk); x.fillStyle = cols[(i + j) % 5]; x.beginPath(); x.arc(cx + Math.cos(an) * d, cy + Math.sin(an) * d + 90 * kk * kk, 9 * (1 - kk * .6), 0, 7); x.fill(); } x.restore(); }
    h.txt(x, 'FELIZ', h.W / 2, 560, { size: 170, color: '#fff3c4', stroke: '#000', sw: 18, glow: '#ffd400', blur: 40, sc: h.back(k), a: o * k });
    h.txt(x, '2027', h.W / 2, 740, { size: 230, color: '#ffd400', stroke: '#000', sw: 20, glow: '#ff2d3f', blur: 40, sc: h.back(h.lin(t, a0 + .15, a0 + .55)), a: o * h.lin(t, a0 + .15, a0 + .4) });
  },
  sonidos: [{ k: 'impact', a: [6], suave: true }, { k: 'pop', a: [6, '#0', .35], f: 900 }, { k: 'pop', a: [6, '#0', .7], f: 1100 }, { k: 'pop', a: [6, '#0', 1.05], f: 800 }],
};
