// PRUEBA DE ESTILO C · «CHAT DE LA OFICINA» · mismo guion y voz que ep14 (3 errores de tu IA)
// Todo en 2D: el chat interno donde las IAs se escriben al ritmo de la voz. Sin 3D (render en minutos).
window.__G = {
  cap: 3, solo2d: true, cola: 1.6,
  imagenes: ['/salas/personajes/nyx_referencia.jpg', '/salas/personajes/iris_referencia.jpg'],
  gancho: { l1: '3 ERRORES DE', l2: 'TU IA', promesa: 'el tercero es el caro', rojoEn: [1, 'equivoca'], s1: 120, s2: 210 },
  rojas: ['inventa', 'nadie', 'caro', 'fuente', 'deja'], amarillas: ['uno', 'dos', 'tres', 'iris', 'guárdalo', 'segura'],
  subY: 1640,
  planos: [{ a: 0, cam: { tipo: 'nyx' } }],
  zooms: [],
  pregunta: { a: [6, '#1'], lineas: ['¿Tú revisas', 'lo que te da', 'la IA?'] },
  fondo(x, t, h) {
    const { W, H, txt, pill, rrect, lin, eout, back, at, ROJO, AMAR, CIAN, VERDE, IMG, FIN, LOOP } = h;
    const tl = t > FIN - LOOP ? 0 : t; // en el bucle vuelve a la imagen del principio
    // fondo oscuro con rejilla suave
    const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#07080d'); g.addColorStop(.55, '#0f1426'); g.addColorStop(1, '#05060a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.save(); x.globalAlpha = .07; x.strokeStyle = '#5ce8ff'; x.lineWidth = 2; const off = (t * 40) % 90;
    for (let yy = -90 + off; yy < H; yy += 90) { x.beginPath(); x.moveTo(0, yy); x.lineTo(W, yy); x.stroke(); }
    for (let xx = 0; xx < W; xx += 90) { x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx, H); x.stroke(); } x.restore();
    const cara = (src, X, Y, R, fx = .36, fy = .05, fw = .28, borde = CIAN, a = 1) => { const im = IMG[src]; if (!im || !im.width) return;
      x.save(); x.globalAlpha = a; x.beginPath(); x.arc(X, Y, R, 0, 7); x.clip(); x.fillStyle = '#1a2036'; x.fillRect(X - R, Y - R, 2 * R, 2 * R);
      x.drawImage(im, im.width * fx, im.height * fy, im.width * fw, im.width * fw, X - R, Y - R, 2 * R, 2 * R); x.restore();
      x.save(); x.globalAlpha = a; x.lineWidth = Math.max(4, R * .07); x.strokeStyle = borde; x.beginPath(); x.arc(X, Y, R, 0, 7); x.stroke(); x.restore(); };
    const NYX = '/salas/personajes/nyx_referencia.jpg', IRIS = '/salas/personajes/iris_referencia.jpg';
    // GANCHO: Nyx grande en el primer fotograma
    const g1 = at([2]) - .2;
    if (tl < g1) { const k = 1 - lin(tl, g1 - .25, g1), zz = 1 + .06 * tl / g1;
      const im = IMG[NYX]; if (im && im.width) { x.save(); x.globalAlpha = k; const w = 1000 * zz, hh = w * im.height / im.width; x.drawImage(im, W / 2 - w / 2, 700 - (zz - 1) * 300, w, hh); x.restore();
        const fade = x.createLinearGradient(0, 1300, 0, H); fade.addColorStop(0, 'rgba(5,6,10,0)'); fade.addColorStop(1, 'rgba(5,6,10,1)'); x.fillStyle = fade; x.fillRect(0, 1300, W, H - 1300); }
      return; }
    // cabecera del chat
    const a = lin(tl, g1, g1 + .3);
    x.save(); x.globalAlpha = a; x.fillStyle = 'rgba(20,24,40,.95)'; x.fillRect(0, 300, W, 120); x.restore();
    cara(NYX, 110, 360, 42, .3, .02, .4, CIAN, a);
    txt(x, 'Oficina de IA', 175, 345, { size: 44, align: 'left', a, w: 800 });
    txt(x, '13 IAs · en línea', 175, 392, { size: 32, align: 'left', color: VERDE, a, w: 600 });
    // contador 1-2-3
    const act = tl >= at([4]) ? 3 : tl >= at([3]) ? 2 : 1;
    [1, 2, 3].forEach((n, i) => { const on = n === act; pill(x, n === 3 ? '3 💸' : String(n), 680 + i * 120, 360, { size: on ? 52 : 40, bg: on ? (n === 3 ? ROJO : AMAR) : n < act ? 'rgba(255,255,255,.25)' : 'rgba(7,8,13,.9)', color: on && n !== 3 ? '#111' : '#fff', border: 'rgba(255,255,255,.3)', pad: 26, a }); });
    // mensajes del chat (de abajo hacia arriba)
    const M = [
      { a: [2, '#1'], de: 'IA nueva', ico: '🤖', txt: 'El 92 % de la gente ya lo hace.' },
      { a: [2, '#2'], de: 'IA nueva', ico: '🤖', txt: 'Fiabilidad: 100 % 😎' },
      { a: [2, '#2', 1.0], sello: 'SIN FUENTE' },
      { a: [3, '#1'], de: 'IA de vídeos', ico: '🎬', txt: 'Repito el vídeo de ayer ✅' },
      { a: [3, '#1', .45], de: 'IA de vídeos', ico: '🎬', txt: 'Repito el vídeo de ayer ✅' },
      { a: [3, '#1', .9], de: 'IA de vídeos', ico: '🎬', txt: 'Repito el vídeo de ayer ✅' },
      { a: [3, '#2', .3], sis: '📉 Las visitas caen', col: ROJO },
      { a: [4, '#1'], sis: '🚀 Publicado · revisado por: nadie', col: ROJO, alarma: true },
      { a: [5], de: 'Iris', img: IRIS, txt: '¿De dónde sale ese dato?' },
      { a: [5, '#1'], de: 'Iris', img: IRIS, txt: 'Sin fuente, no sale. ❌' },
      { a: [6], de: 'Nyx', img: NYX, txt: 'Guárdalo 🔖', yo: true },
    ].map(m => ({ ...m, t0: at(m.a) }));
    const vis = M.filter(m => tl >= m.t0);
    let y = 1400; const BOT = 1400;
    x.save(); x.beginPath(); x.rect(0, 430, W, BOT - 430 + 20); x.clip();
    for (let i = vis.length - 1; i >= 0; i--) {
      const m = vis[i], k = lin(tl, m.t0, m.t0 + .25), hgt = m.sello ? 0 : m.sis ? 130 : 215;
      if (m.sello) continue;
      const yb = y - hgt * eout(k); // el nuevo empuja hacia arriba
      if (m.sis) { pill(x, m.sis, W / 2, yb + 55, { size: 48, bg: 'rgba(255,45,63,.18)', color: '#fff', border: m.col, pad: 40, a: k, sc: back(k) }); }
      else {
        const X0 = m.yo ? W - 100 : 100; x.save(); x.font = '700 58px "Inter Display", Inter, "Noto Color Emoji", sans-serif'; const tw = Math.min(760, x.measureText(m.txt).width); x.restore();
        const bw = tw + 70, bx = m.yo ? X0 - 80 - bw : X0 + 80;
        if (m.img) cara(m.img, X0, yb + 110, 58, m.img === NYX ? .3 : .36, m.img === NYX ? .02 : .03, m.img === NYX ? .4 : .28, m.de === 'Iris' ? CIAN : CIAN, k);
        else { x.save(); x.globalAlpha = k; x.fillStyle = '#2a3150'; x.beginPath(); x.arc(X0, yb + 110, 58, 0, 7); x.fill(); x.restore(); txt(x, m.ico, X0, yb + 113, { size: 62, a: k }); }
        txt(x, m.de, m.yo ? bx + bw : bx + 6, yb + 26, { size: 36, align: m.yo ? 'right' : 'left', color: m.de === 'Iris' ? CIAN : m.yo ? AMAR : '#9aa3c0', a: k, w: 700 });
        x.save(); x.globalAlpha = k; x.translate(bx + bw / 2, yb + 120); x.scale(.9 + .1 * back(k), .9 + .1 * back(k)); x.fillStyle = m.yo ? '#1f6f5a' : m.de === 'Iris' ? '#173a4a' : '#262c46'; rrect(x, -bw / 2, -56, bw, 112, 34); x.fill(); x.restore();
        txt(x, m.txt, bx + 35, yb + 122, { size: 58, w: 700, align: 'left', a: k, maxW: 760 });
        // sello encima del mensaje al que se refiere
        const s = vis.find(o => o.sello && vis.indexOf(o) === i + 1);
        if (s) { const ks = lin(tl, s.t0, s.t0 + .18), sc = 1.8 - .8 * eout(ks); if (ks > 0) { x.save(); x.translate(bx + bw - 60, yb + 60); x.rotate(-.14); x.scale(sc, sc); x.globalAlpha = ks;
          x.font = '900 76px "Inter Display", Inter, sans-serif'; const w = x.measureText(s.sello).width + 50; x.lineWidth = 10; x.strokeStyle = ROJO; rrect(x, -w / 2, -55, w, 110, 16); x.stroke(); x.fillStyle = ROJO; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s.sello, 0, 5); x.restore(); } }
      }
      y = yb;
    }
    x.restore();
    // alarma del error caro
    const al = M.find(m => m.alarma); if (tl > al.t0 && tl < at([5])) { x.save(); x.globalAlpha = .2 * (.5 + .5 * Math.sin(t * 18)); x.fillStyle = ROJO; x.fillRect(0, 0, W, H); x.restore(); }
    const PRt = at([6, '#1']); if (tl > PRt) { x.save(); x.globalAlpha = .6 * lin(tl, PRt, PRt + .3); x.fillStyle = '#05060a'; x.fillRect(0, 0, W, H); x.restore(); }
    // "escribiendo…" antes de cada mensaje
    const sig = M.find(m => m.de && m.t0 > tl && m.t0 - tl < .6);
    if (sig) txt(x, `${sig.de} está escribiendo…`, 120, 1455, { size: 32, align: 'left', color: '#9aa3c0', w: 600, a: .9 });
  },
};
