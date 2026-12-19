// Cap. 22 · TU IA TE DA LA RAZÓN EN TODO — pídele que te lleve la contraria (guardable)
window.__G = {
  cap: 22, hora: 20.0,
  gancho: { l1: 'TU IA TE DA', l2: 'LA RAZÓN EN TODO', promesa: 'y eso no te ayuda', rojoEn: [1, 'razón'], s1: 100, s2: 104 },
  rojas: ['todo', 'ayuda', 'contraria', 'fallos'], amarillas: ['decidir', 'tres', 'plan', 'otra', 'aguanta'],
  planos: [
    { a: 0, cam: { tipo: 'nyx', a0: .05, a1: .15, d0: 3.3, d1: 2.9, h0: 2.0, h1: 1.95, ty: 2.05, fov: 44, lx: .3 } },
    { a: [1, '#1'], cam: { tipo: 'nyx', a0: -0.4, a1: -0.3, d0: 2.0, d1: 1.8, ty: 1.75 } },
    { a: [2], cam: { tipo: 'agente', id: 'max' } },
    { a: [2, '#1'], cam: { tipo: 'agente', id: 'lia' } },
    { a: [3], cam: { tipo: 'nyx', a0: 0.4, a1: 0.3, d0: 2.2, d1: 2.0, ty: 1.75 } },
    { a: [3, '#1'], cam: { tipo: 'agente', id: 'iris', d0: 1.7, d1: 1.4, s0: -.3, s1: -.2, h0: 1.85, h1: 1.8 } },
    { a: [4], cam: { tipo: 'agente', id: 'sam' } },
    { a: [4, '#1'], cam: { tipo: 'nyx', a0: -0.5, a1: -0.4, d0: 2.4, d1: 2.1, ty: 1.75 } },
    { a: [5], cam: { tipo: 'libre', p0: [-3, 21, 13], p1: [1.5, 17.5, 11], g0: [0, 0, -.5], fov0: 56, fov1: 52 } },
    { a: [5, '#1'], cam: { tipo: 'nyx', a0: 0.1, a1: 0.15, d0: 2.3, d1: 2.0, ty: 1.75 } },
    { a: [6], cam: { tipo: 'nyx', a0: -0.2, a1: 0.1, d0: 4.0, d1: 3.6 } },
  ],
  tarjetas: [
    { a: [1, '#1'], txt: '👍👍👍 SIEMPRE SÍ', size: 66, y: 900 },
    { a: [2, '#1'], txt: '✍️ ESCRÍBELE ESTO', size: 66, y: 680, bg: '#ffd400', color: '#111' },
    { a: [3], txt: '🙃 «LLÉVAME LA CONTRARIA»', size: 52, y: 640, b: [4], bg: '#ff2d3f' },
    { a: [3, '#1'], txt: '🔎 «3 FALLOS DE MI PLAN»', size: 52, y: 760, b: [4], bg: '#5ce8ff', color: '#07080d' },
    { a: [4, '#1'], txt: '🔁 OTRA VEZ', size: 80, y: 680, bg: '#ffd400', color: '#111' },
    { a: [5, '#1'], txt: '🛡️ AGUANTA CASI TODO', size: 60, y: 680, bg: '#22d67e', color: '#07080d' },
  ],
  zooms: [[1, 'ayuda'], [3, 'contraria'], [5, 'todo', 0]],
  pregunta: { a: [6], lineas: ['¿Te atreves a', 'pedírselo?'] },
};
