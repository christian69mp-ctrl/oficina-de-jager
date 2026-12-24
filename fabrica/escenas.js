// Mega Fábrica · catálogo de tipos de plano (escenas 3D toon) y sus constructores.
import {
  THREE, V, cl, sm, eo, eio, eback, lerp, rnd, col, hex, toon, basico, metal, brillo, malla, caja, esfera, cil, geo, contorno, textura, cartel, plano,
  cielo, luces, suelo, confeti, chispas, humo, rayos, texto3D, personaje, animar, SOMBREROS, PIELES, EXPRESIONES, fuente, rrect, INKC, lienzo, ajustar, texChispa, gradiente, INK
} from './kit3d.js';
import { fondo, FONDOS, objeto, OBJETOS, normalizarObjeto, texMundo, latlon } from './decorados.js';

// ---------------- catálogo (para Claude) ----------------
export const ESCENAS = [
  { id: 'personaje', desc: '1–3 personajes toon 3D actuando en un decorado. Ideal para contar lo que hace o siente alguien.', params: { n: '1|2|3', ropa: 'color o lista de colores (#hex)', sombrero: SOMBREROS.join('|') + ' (o lista)', expresion: 'normal|feliz|sorpresa|enfado|triste|miedo|chulo|pensativo (o lista)', accion: 'hablar|señalar|saltar|correr|celebrar|pensar|bailar|saludar|quieto (o lista)', fondo: FONDOS.join('|'), piel: 'color #hex opcional', pelo: 'color #hex opcional', gafas: 'true|false', bigote: 'true|false', objeto: 'opcional: objeto flotando a su lado (ver escena objeto)', camara: 'acercar|orbitar|grua|lateral|fijo' } },
  { id: 'cifra', desc: 'Número 3D gigante contando hacia arriba con partículas. Para datos impactantes.', params: { desde: 'número inicial', hasta: 'número final', prefijo: 'p.ej. "$" o "+"', sufijo: 'p.ej. "%", "€", " M"', color: '#hex', etiqueta: 'texto corto bajo el número (opcional)', fondo: 'estudio|rayos (por defecto rayos)' } },
  { id: 'objeto', desc: 'Objeto protagonista girando sobre un pedestal con barrido de luz.', params: { objeto: OBJETOS.join('|'), color: '#hex opcional', fondo: FONDOS.join('|') + ' (por defecto estudio)', lluvia: 'true para que lluevan copias pequeñas (dinero, corazones…)' } },
  { id: 'multitud', desc: 'Multitud instanciada saltando en ola. Para «millones de personas», público, fans.', params: { n: 'número de personas (20–600)', color: '#hex o lista', fondo: 'calle|ciudad|estudio|playa|noche' } },
  { id: 'mapa', desc: 'Globo terráqueo estilizado que gira hasta un lugar, con chincheta, pulso y arco de viaje.', params: { lat: 'latitud', lon: 'longitud', etiqueta: 'nombre del lugar', desde_lat: 'opcional, origen del arco', desde_lon: 'opcional' } },
  { id: 'calendario', desc: 'Calendario de sobremesa pasando hojas a toda velocidad (paso del tiempo).', params: { desde: 'año/número o texto inicial', hasta: 'año/número o texto final', etiqueta: 'cabecera, p.ej. "AÑO" o "DÍA"' } },
  { id: 'comparacion', desc: 'A contra B: dos barras 3D que crecen con sus valores y un VS.', params: { a: 'nombre A', b: 'nombre B', valorA: 'número o texto con número', valorB: 'número o texto con número', objetoA: 'opcional (objeto sobre la barra A)', objetoB: 'opcional' } },
  { id: 'grafico', desc: 'Gráfico 3D animado de barras o línea con flecha de tendencia.', params: { valores: 'lista de números (3–12)', etiqueta: 'título del gráfico', tipo: 'barras|linea' } },
  { id: 'texto', desc: 'Título cinético 3D palabra a palabra sobre fondo dinámico. Para frases clave, preguntas, giros.', params: { texto: 'frase de 1–6 palabras', color: '#hex opcional' } },
  { id: 'explosion', desc: 'Destello, bola de fuego, onda expansiva, humo y temblor. Para golpes y momentos «boom».', params: { color: '#hex de la bola de fuego', fondo: FONDOS.join('|') + ' (por defecto desierto)' } },
  { id: 'pantalla', desc: 'Móvil o portátil mostrando una interfaz animada. Ideal para IA/Claude, apps, mensajes, redes.', params: { app: 'chat|codigo|notificacion|redes|busqueda', texto: 'contenido; separa mensajes/notificaciones con |', dispositivo: 'movil|portatil', titulo: 'nombre de la app/contacto (opcional)', likes: 'número final de «me gusta» (redes)' } },
  { id: 'clip', desc: 'Clip de vídeo propio del creador DENTRO de un plató 3D (pantalla LED) filmado con cámara 3D en movimiento; la cara queda irreconocible (mosaico + duotono). Solo como recurso (B-roll).', params: { indice: 'índice del clip subido (0, 1, …)', desde: 'segundo de inicio dentro del clip', recorte: '{x,y,w,h} normalizado opcional' } },
];
export const IDS_ESCENA = ESCENAS.map(e => e.id);

// ---------------- utilidades de cámara ----------------
function camara(c, p, l, fov) { c.position.copy(p); if (fov && c.fov !== fov) { c.fov = fov; c.updateProjectionMatrix(); } c.lookAt(l); }
function mano(c, t, a = 1) { c.position.x += Math.sin(t * 1.3) * .035 * a + Math.sin(t * 3.1) * .01 * a; c.position.y += Math.sin(t * 1.7 + 1) * .03 * a; }
// distancia para que un rectángulo ancho×alto quepa en el encuadre
function distEncuadre(ancho, alto, fov, aspect) { const tv = Math.tan(fov * Math.PI / 360); return Math.max(alto / 2 / tv, ancho / 2 / (tv * aspect)); }
// distancia para que el contenido quepa en la banda central (entre rótulo y subtítulos)
function dEnc(ctx, C, ancho, alto, banda = null) { banda = banda ?? (ctx.aspect < 1 ? .52 : .7); return distEncuadre(ancho / .92, alto / banda, C.fov, ctx.aspect); }
const lista = (v, i, def) => Array.isArray(v) ? (v[i % v.length] ?? def) : (v ?? def);
const num = (v, def = 0) => { if (typeof v === 'number' && isFinite(v)) return v; const m = String(v ?? '').replace(/\s/g, '').match(/-?\d+(?:[.,]\d+)*/); if (!m) return def; let s = m[0]; if (/^\-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.replace(/[.,]/g, ''); else s = s.replace(',', '.'); const n = parseFloat(s); return isFinite(n) ? n : def; };
export function formatoNum(n, dec = 0) { const s = Math.abs(n).toFixed(dec); let [e, d] = s.split('.'); e = e.replace(/\B(?=(\d{3})+(?!\d))/g, '.'); return (n < 0 ? '-' : '') + e + (d ? ',' + d : ''); }
function nuevo(ctx, fov = 40) { const S = new THREE.Scene(); const C = new THREE.PerspectiveCamera(fov, ctx.aspect, .1, 2000); return { S, C }; }

// ---------------- constructores ----------------
const B = {};

B.personaje = (ctx, p) => {
  const { S, C } = nuevo(ctx, 38);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal, { seed: ctx.idx * 7 + 3 });
  const n = cl(Math.round(num(p.n, Array.isArray(p.ropa) ? p.ropa.length : 1)), 1, 3);
  const r = rnd(ctx.idx * 13 + 5);
  const ropas = [ctx.pal[1] || '#3d6fd8', ctx.pal[2] || '#ff4d6d', ctx.pal[0] || '#ffd83a'];
  const pjs = [];
  const X = n === 1 ? [0] : n === 2 ? [-2.3, 2.3] : [-2.9, 0, 2.9], Z = n === 3 ? [-1.6, .8, -1.6] : [0, 0, 0];
  const espacio = (p.fondo === 'espacio');
  for (let i = 0; i < n; i++) {
    const sombrero = lista(p.sombrero, i, espacio ? 'astronauta' : (i === 0 ? 'ninguno' : ['gorra', 'pelo', 'ninguno'][i % 3]));
    const pj = personaje({ ropa: lista(p.ropa, i, ropas[i % 3]), piel: lista(p.piel, i, PIELES[(ctx.idx + i * 2) % PIELES.length]), sombrero, expresion: lista(p.expresion, i, 'normal'), gafas: !!lista(p.gafas, i, false), bigote: !!lista(p.bigote, i, false), pelo: lista(p.pelo, i, sombrero === 'pelo' ? ['#3a2a20', '#8a5a2a', '#1d1a2e', '#d8a040'][i % 4] : null) });
    pj.position.set(X[i], 0, Z[i]); pj.rotation.y = n === 1 ? 0 : -X[i] * .06; S.add(pj); pjs.push(pj);
  }
  let obj = null; if (p.objeto) { obj = objeto(p.objeto); obj.scale.setScalar(.55); S.add(obj); }
  const acc = (i) => String(lista(p.accion, i, i === 0 ? 'hablar' : 'quieto')).toLowerCase();
  let conf = null; if (pjs.some((_, i) => acc(i) === 'celebrar')) conf = confeti(S, 140, [ctx.pal[0] || '#ffd83a', '#ff4d6d', '#35c3ff', '#7ad65a', '#fff'], { origen: V(0, 11, 0), fuerza: 7 });
  let burbuja = null; if (pjs.some((_, i) => acc(i) === 'pensar')) { burbuja = new THREE.Group(); const b = plano(2.6, 2, cartel('?', { w: 256, h: 200, fondo: '#ffffff', size: 150, radio: 90 })); burbuja.add(b); for (let k = 0; k < 2; k++) { const s = esfera(.18 + k * .12, '#ffffff'); s.position.set(-.9 + k * .4, -1.4 + k * .5, 0); burbuja.add(s); } S.add(burbuja); }
  const modo = p.camara || ['acercar', 'orbitar', 'grua', 'lateral'][ctx.idx % 4];
  const ancho = n === 1 ? 5.2 : n === 2 ? 9.5 : 10.5;
  const corre = pjs.some((_, i) => acc(i) === 'correr');
  if (corre) pjs.forEach(pj => pj.rotation.y = Math.PI / 2 - .5);
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      const u = lt / dur;
      pjs.forEach((pj, i) => { animar(pj, lt, acc(i), { fase: i * 1.7 }); if (corre) pj.position.x = X[i] * .5 - 7 + lt * 5.5 - i * 1.8; });
      const cx = corre ? -7 + lt * 5.5 - 1 : 0;
      if (obj) { obj.position.set(cx + (n === 1 ? 2.6 : 0), 7.2 + Math.sin(lt * 2) * .25, n === 1 ? .5 : -1); obj.rotation.y = lt * .9; obj.userData.anim?.(lt); const k = eback(lt / .5); obj.scale.setScalar(.55 * k); }
      if (conf) conf.dibujar(lt - .15);
      if (burbuja) { const pj = pjs[0]; burbuja.position.set(pj.position.x + 2.2, 8 + Math.sin(lt * 2) * .15, pj.position.z); burbuja.scale.setScalar(eback((lt - .2) / .4)); burbuja.lookAt(C.position); }
      const dT = dEnc(ctx, C, ancho, 8.4, ctx.aspect < 1 ? .56 : .7), dM = dEnc(ctx, C, ancho * .8, 5.6, ctx.aspect < 1 ? .6 : .76);
      const mira = V(cx, 3.7, 0);
      let pos;
      switch (modo) {
        case 'orbitar': { const a = lerp(-.4, .4, eio(u)); const d = lerp(dT, dM, .35); pos = V(cx + Math.sin(a) * d, 4.6, Math.cos(a) * d); mira.y = 3.9; break; }
        case 'grua': pos = V(cx, lerp(1.4, 7.5, eio(u)), dT * lerp(1.0, .92, u)); mira.y = lerp(4.2, 3.6, eio(u)); break;
        case 'lateral': pos = V(cx + lerp(-2.5, 2.5, u), 4.4, lerp(dT, dM, .25)); break;
        case 'fijo': pos = V(cx, 4.3, dT); break;
        default: { const e = eio(u); pos = V(cx, lerp(4.2, 4.9, e), lerp(dT, dM, e)); mira.y = lerp(3.7, 4.45, e); }
      }
      camara(C, pos, mira); mano(C, lt);
    }
  };
};

B.cifra = (ctx, p) => {
  const { S, C } = nuevo(ctx, 40);
  const c0 = p.color || ctx.pal[0] || '#ffd83a';
  let F = null, R = null;
  if (p.fondo && p.fondo !== 'rayos') F = fondo(S, p.fondo, ctx.pal);
  else { R = rayos(S, ctx.pal[1] || '#3d6fd8', col(ctx.pal[1] || '#3d6fd8').multiplyScalar(.6).getStyle(), { dist: 40 }); luces(S, { sol: 2.2, hemi: 1.3 }); }
  const desde = num(p.desde, 0), hasta = num(p.hasta, 100);
  const dec = (() => { const s = String(p.hasta ?? ''); const m = s.match(/[.,](\d{1,2})$/); return (typeof p.hasta === 'number' && !Number.isInteger(p.hasta)) ? 1 : (m && !/^\d{1,3}([.,]\d{3})+$/.test(s) ? m[1].length : 0); })();
  const pre = p.prefijo ?? '', suf = p.sufijo ?? '';
  const fin = pre + formatoNum(hasta, dec) + suf;
  const tmp = lienzo(8, 8).getContext('2d'); tmp.font = fuente(220); const anchoF = (tmp.measureText(fin).width + 110) / 220;
  const dC = dEnc(ctx, C, 9, 7.2); const vis = 2 * dC * Math.tan(C.fov * Math.PI / 360) * ctx.aspect;
  const T = texto3D(fin, { color: c0, alto: 3.2, prof: .9, capas: 12, anchoFijo: anchoF, maxAncho: vis * .86 });
  T.position.set(0, 6.3, 0); S.add(T);
  let E = null; if (p.etiqueta) { E = texto3D(String(p.etiqueta).toUpperCase(), { color: '#ffffff', alto: 1.1, prof: .35, capas: 6, maxAncho: vis * .8 }); E.position.set(0, 3.55, .4); S.add(E); }
  const ped = cil(5.5, 6, .8, col(ctx.pal[3] || '#1b1f3b').lerp(new THREE.Color(1, 1, 1), .2)); ped.position.set(0, -.6, -1); S.add(ped);
  const ch = chispas(S, 22, c0, { caja: [16, 12, 6], centro: V(0, 5, -3), tam: .6 });
  const conf = confeti(S, 120, [c0, '#ffffff', ctx.pal[2] || '#ff4d6d'], { origen: V(0, 6, 0), fuerza: 10, seed: ctx.idx + 1 });
  const luzC = new THREE.PointLight(col(c0), 0, 30, 1.5); luzC.position.set(0, 6, 5); S.add(luzC);
  return {
    S, C, update(lt, { dur, tg }) {
      F?.anim(tg); R?.dibujar(tg); ch.dibujar(tg);
      const tc = Math.max(.6, Math.min(dur * .68, 2.4)); const k = eo(lt / tc);
      T.poner(pre + formatoNum(desde + (hasta - desde) * k, dec) + suf);
      const pop = lt > tc ? 1 + Math.sin(Math.min(1, (lt - tc) / .35) * Math.PI) * .12 : eback(lt / .35);
      T.scale.setScalar(pop); T.rotation.y = Math.sin(lt * 1.2) * .18; T.rotation.x = Math.sin(lt * .9) * .05;
      if (E) { E.scale.setScalar(eback((lt - .25) / .4)); E.rotation.y = Math.sin(lt * 1.2 + .4) * .12; }
      conf.dibujar(lt - tc); luzC.intensity = lt > tc ? Math.max(0, 1 - (lt - tc)) * 60 : 0;
      const d = dC * lerp(1.04, .94, eio(lt / dur));
      camara(C, V(Math.sin(lt * .4) * 1.2, 5.8, d), V(0, 5.3, 0)); mano(C, lt);
    }
  };
};

B.objeto = (ctx, p) => {
  const { S, C } = nuevo(ctx, 38);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal, { seed: ctx.idx });
  const nom = normalizarObjeto(p.objeto);
  const O = objeto(nom, { color: p.color });
  { const bx = new THREE.Box3().setFromObject(O), sz = bx.getSize(V(0, 0, 0)), c = bx.getCenter(V(0, 0, 0)); const k = Math.min(5.6 / sz.y, (ctx.aspect < 1 ? 4.6 : 6.5) / Math.max(sz.x, sz.z * .8)); O.scale.multiplyScalar(k); O.position.sub(c.multiplyScalar(k)); }
  const plano_ = ['telefono', 'libro', 'ordenador', 'camara', 'reloj', 'corazon', 'rayo', 'estrella', 'calavera', 'candado', 'robot', 'trofeo', 'coche', 'avion', 'llave', 'lupa'].includes(nom);
  const piv = new THREE.Group(); piv.add(O); piv.position.set(0, 4.6, 0); S.add(piv);
  const barr = new THREE.PointLight(0xffffff, 22, 22, 1.6); S.add(barr);
  const rim = new THREE.DirectionalLight(col(ctx.pal[0] || '#ffd83a'), 1.6); rim.position.set(-8, 10, -10); S.add(rim);
  const ch = chispas(S, 12, '#fff6d0', { caja: [10, 9, 6], centro: V(0, 5, -1), tam: .35 });
  let llu = null;
  if (p.lluvia || nom === 'dinero') {
    llu = []; const r = rnd(ctx.idx + 3);
    const bt = nom === 'dinero' ? textura((q, w, h) => { q.fillStyle = '#7fc97a'; q.fillRect(0, 0, w, h); q.strokeStyle = '#2f6a3a'; q.lineWidth = 8; q.strokeRect(6, 6, w - 12, h - 12); q.fillStyle = '#2f6a3a'; q.font = fuente(70); q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText('€', w / 2, h / 2 + 4); }, 200, 100) : null;
    for (let i = 0; i < 28; i++) {
      const m = bt ? new THREE.Mesh(geo('plano'), new THREE.MeshToonMaterial({ map: bt, side: THREE.DoubleSide, gradientMap: gradiente() })) : objeto(nom, { color: p.color });
      if (bt) m.scale.set(1.6, .8, 1); else m.scale.setScalar(.25);
      m.userData = { x: (r() - .5) * 14, z: -2 - r() * 6, v: 2 + r() * 2, f: r() * 10, w: r() * 6 }; S.add(m); llu.push(m);
    }
  }
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg); ch.dibujar(tg); O.userData.anim?.(lt);
      piv.rotation.y = plano_ ? Math.sin(lt * 1.1) * .55 + (nom === 'coche' || nom === 'avion' ? .6 : 0) : lt * .9 + Math.sin(ctx.idx) * 2; piv.position.y = 4.6 + Math.sin(lt * 1.8) * .2;
      const k = eback(lt / .45); piv.scale.setScalar(k);
      const a = lt * 2.2; barr.position.set(Math.cos(a) * 9, 7 + Math.sin(a * .7) * 2, Math.sin(a) * 4 + 8);
      if (llu) llu.forEach(m => { const d = m.userData; const y = 16 - ((lt * d.v + d.f) % 18); m.position.set(d.x + Math.sin(lt + d.w) * .6, y, d.z); m.rotation.set(lt * 2 + d.w, lt * 1.5, d.w); });
      const d = dEnc(ctx, C, 6.5, 6.8) * lerp(1.06, .9, eio(lt / dur));
      const an = lerp(-.25, .25, eio(lt / dur));
      camara(C, V(Math.sin(an) * d, 5.6, Math.cos(an) * d), V(0, 4.6, 0)); mano(C, lt);
    }
  };
};

B.multitud = (ctx, p) => {
  const { S, C } = nuevo(ctx, 42);
  const F = fondo(S, p.fondo || 'calle', ctx.pal, { seed: 2 });
  const n = cl(Math.round(num(p.n, 220)), 20, 600);
  const cols = Array.isArray(p.color) ? p.color : p.color ? [p.color, '#ffffff', ctx.pal[0] || '#ffd83a'] : [ctx.pal[1] || '#3d6fd8', ctx.pal[2] || '#ff4d6d', ctx.pal[0] || '#ffd83a', '#7ad65a', '#f2f2f2', '#7b3fa0'];
  const blanco = toon('#ffffff');
  const cuerpo = new THREE.InstancedMesh(geo('capsula', .9, 1.6), blanco, n), cuerpoI = new THREE.InstancedMesh(geo('capsula', .9, 1.6), INK, n);
  const cabeza = new THREE.InstancedMesh(geo('esfera', 20, 14), (fcara => fcara)(cabezaMat()), n), cabezaI = new THREE.InstancedMesh(geo('esfera', 20, 14), INK, n);
  [cuerpo, cabeza].forEach(m => { m.castShadow = true; m.receiveShadow = true; }); [cuerpo, cuerpoI, cabeza, cabezaI].forEach(m => { m.frustumCulled = false; S.add(m); });
  const r = rnd(ctx.idx + 31); const P = []; const c = new THREE.Color();
  const ancho = 11, prof = Math.max(20, n / 6);
  for (let i = 0; i < n; i++) { P.push({ x: (r() - .5) * 2 * ancho, z: 2 - r() * prof, s: .85 + r() * .3, ry: (r() - .5) * .6, f: r() * 6 }); c.set(cols[i % cols.length]); cuerpo.setColorAt(i, c); }
  P.sort((a, b) => a.z - b.z);
  const o = new THREE.Object3D(), oi = new THREE.Object3D();
  function cabezaMat() { return new THREE.MeshToonMaterial({ map: (() => { const t = textura((g, w, h) => { g.fillStyle = '#f3d9c0'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d1a2e'; g.beginPath(); g.ellipse(w * .25 - 14, h * .45, 5, 7, 0, 0, 7); g.ellipse(w * .25 + 14, h * .45, 5, 7, 0, 0, 7); g.fill(); g.fillStyle = '#5a1a26'; g.beginPath(); g.arc(w * .25, h * .55, 13, .1 * Math.PI, .9 * Math.PI); g.fill(); }, 256, 128); return t; })(), gradientMap: gradiente() }); }
  const pancartas = []; for (let i = 0; i < 6; i++) { const q = P[Math.floor(n * .55 + i * n * .07) % n]; const pc = plano(2.6, 1.4, cartel(['¡SÍ!', 'WOW', '★★★', '¡VAMOS!', 'TOP', '❤'][i], { w: 320, h: 170, size: 90, fondo: ['#ffffff', ctx.pal[0] || '#ffd83a'][i % 2], radio: 12 }), { luz: true }); pc.userData.q = q; S.add(pc); pancartas.push(pc); }
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      for (let i = 0; i < n; i++) {
        const q = P[i]; const salto = Math.max(0, Math.sin(lt * 6 - q.x * .35 + q.f * .3)) * .9 * cl(lt * 2);
        o.position.set(q.x, 2.25 * q.s + salto, q.z); o.rotation.set(0, q.ry, Math.sin(lt * 3 + q.f) * .06); o.scale.setScalar(q.s); o.updateMatrix(); cuerpo.setMatrixAt(i, o.matrix);
        oi.copy(o); oi.scale.setScalar(q.s * 1.05); oi.updateMatrix(); cuerpoI.setMatrixAt(i, oi.matrix);
        o.position.y = 4.6 * q.s + salto; o.scale.setScalar(q.s * 1.18); o.updateMatrix(); cabeza.setMatrixAt(i, o.matrix);
        oi.position.copy(o.position); oi.rotation.copy(o.rotation); oi.scale.setScalar(q.s * 1.18 * 1.05); oi.updateMatrix(); cabezaI.setMatrixAt(i, oi.matrix);
      }
      [cuerpo, cuerpoI, cabeza, cabezaI].forEach(m => m.instanceMatrix.needsUpdate = true);
      pancartas.forEach((pc, i) => { const q = pc.userData.q; const salto = Math.max(0, Math.sin(lt * 6 - q.x * .35 + q.f * .3)) * .9; pc.position.set(q.x, 8.8 * q.s + salto, q.z + .3); pc.rotation.z = Math.sin(lt * 4 + i) * .15; });
      const u = eio(lt / dur);
      camara(C, V(lerp(-4, 4, u), lerp(5, 22, u), lerp(16, 26, u)), V(0, lerp(4, 0, u), lerp(-4, -prof * .45, u))); mano(C, lt);
    }
  };
};

B.mapa = (ctx, p) => {
  const { S, C } = nuevo(ctx, 36);
  cielo(S, { arriba: '#050822', horizonte: '#162a6a', abajo: '#050822', estrellas: 900 });
  luces(S, { sol: 2.6, hemi: 1.1, hemiA: '#cfe4ff', hemiB: '#20305a', dir: V(-12, 10, 16), sombra: false });
  const R = 5;
  const globo = new THREE.Group(); S.add(globo);
  const tierra = new THREE.Mesh(geo('esfera', 64, 40), new THREE.MeshToonMaterial({ map: texMundo(), gradientMap: gradiente() })); tierra.scale.setScalar(R); contorno(tierra, 1.012); globo.add(tierra);
  const atm = new THREE.Mesh(geo('esfera', 48, 32), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending, uniforms: { c: { value: col('#6ab8ff') } }, vertexShader: 'varying vec3 n;varying vec3 v;void main(){n=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);v=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}', fragmentShader: 'uniform vec3 c;varying vec3 n;varying vec3 v;void main(){float f=pow(1.-abs(dot(n,v)),2.);gl_FragColor=vec4(c*f*1.6,f);}' }));
  atm.scale.setScalar(R * 1.16); S.add(atm);
  const lat = cl(num(p.lat, 40.4), -85, 85), lon = num(p.lon, -3.7);
  const P0 = latlon(lat, lon, R);
  const pin = new THREE.Group(); const cab = esfera(.38, ctx.pal[2] || '#ff3355'); cab.position.y = 1.25; pin.add(cab); const pa = cil(.06, .02, 1.1, '#e8e8f0', { borde: 0 }); pa.position.y = .55; pin.add(pa);
  pin.position.copy(P0); pin.quaternion.setFromUnitVectors(V(0, 1, 0), P0.clone().normalize()); globo.add(pin);
  const pulso = new THREE.Mesh(new THREE.RingGeometry(.8, 1, 48), new THREE.MeshBasicMaterial({ color: col(ctx.pal[0] || '#ffd83a').multiplyScalar(1.5), transparent: true, side: THREE.DoubleSide, depthWrite: false }));
  pulso.position.copy(P0.clone().multiplyScalar(1.004)); pulso.lookAt(P0.clone().multiplyScalar(2)); globo.add(pulso);
  let arco = null, nArco = 0;
  if (p.desde_lat !== undefined && p.desde_lon !== undefined) {
    const A = latlon(num(p.desde_lat), num(p.desde_lon), R); const pts = [];
    for (let i = 0; i <= 64; i++) { const u = i / 64; const q = A.clone().normalize().lerp(P0.clone().normalize(), u).normalize(); pts.push(q.multiplyScalar(R * (1.01 + Math.sin(u * Math.PI) * .35))); }
    const tg = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, .07, 8); nArco = tg.index.count;
    arco = new THREE.Mesh(tg, brillo(ctx.pal[0] || '#ffd83a', 2.2)); globo.add(arco);
    const pinA = esfera(.22, '#ffffff'); pinA.position.copy(A); globo.add(pinA);
  }
  let etq = null;
  if (p.etiqueta) { const t = cartel(String(p.etiqueta).toUpperCase(), { w: 768, h: 200, size: 110, fondo: '#ffffff', radio: 60 }); etq = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, depthTest: false, toneMapped: false })); etq.renderOrder = 5; S.add(etq); }
  const rotFin = (() => { const b = -Math.atan2(P0.x, P0.z); const q = P0.clone().applyAxisAngle(V(0, 1, 0), b); const a = Math.atan2(q.y, q.z); return { a, b }; })();
  return {
    S, C, update(lt, { dur, tg }) {
      const k = eio(lt / Math.min(1.6, dur * .55));
      globo.rotation.set(rotFin.a * k + .25 * (1 - k), rotFin.b - (1 - k) * 2.4, 0, 'XYZ');
      const caida = cl((lt - 1.0) / .35); pin.visible = lt > 1.0; const s = eback(caida); pin.scale.setScalar(Math.max(.001, s));
      const ph = ((lt - 1.1) % 1.1) / 1.1; pulso.visible = lt > 1.1; pulso.scale.setScalar(.4 + ph * 2.4); pulso.material.opacity = 1 - ph;
      if (arco) arco.geometry.setDrawRange(0, Math.floor(nArco * eo((lt - .4) / 1.4) / 3) * 3);
      if (etq) { const w = new THREE.Vector3(); cab.getWorldPosition(w); etq.position.copy(w).add(V(0, 1.9, .6)); const e = eback((lt - 1.25) / .35); const asp = 768 / 200; etq.scale.set(2.2 * asp * .5 * e, 2.2 * .5 * e, 1); etq.visible = lt > 1.2; }
      const d = lerp(dEnc(ctx, C, 11.5, 11.5, ctx.aspect < 1 ? .62 : .8), dEnc(ctx, C, 8, 8, ctx.aspect < 1 ? .62 : .8), eio((lt - .6) / Math.max(1, dur - .6)));
      camara(C, V(Math.sin(lt * .3) * .6, .6, d), V(0, 0, 0)); mano(C, lt, .5);
    }
  };
};

B.calendario = (ctx, p) => {
  const { S, C } = nuevo(ctx, 38);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal);
  const de = p.desde ?? 1, ha = p.hasta ?? 2025;
  let vals;
  const nd = num(de, NaN), nh = num(ha, NaN);
  if (isFinite(nd) && isFinite(nh) && Number.isInteger(nd) && Number.isInteger(nh) && String(de).match(/^\s*-?\d+\s*$/) && String(ha).match(/^\s*-?\d+\s*$/)) {
    const pasos = Math.min(14, Math.abs(nh - nd)); vals = []; for (let i = 0; i <= pasos; i++) vals.push(String(Math.round(nd + (nh - nd) * i / Math.max(1, pasos))));
  } else vals = [String(de), String(ha)];
  const etq = String(p.etiqueta || (vals[0].length === 4 ? 'AÑO' : '')).toUpperCase();
  const rojo = ctx.pal[2] || '#e8434f';
  const hojaTex = (v) => textura((g, w, h) => { g.fillStyle = '#fffdf6'; g.fillRect(0, 0, w, h); g.fillStyle = rojo; g.fillRect(0, 0, w, h * .24); g.fillStyle = '#ffffff'; g.textAlign = 'center'; g.textBaseline = 'middle'; ajustar(g, etq, 80, w * .8); g.fillText(etq, w / 2, h * .13); g.fillStyle = '#1d1a2e'; const px = ajustar(g, v, 300, w * .86); g.fillText(v, w / 2, h * .6 + px * .04); g.strokeStyle = 'rgba(0,0,0,.08)'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4); }, 512, 600);
  const W = 5.2, H = 6.1;
  const base = caja(W + .5, .6, 2.4, '#3a3446', { r: .1 }); base.position.set(0, .3, -.6); S.add(base);
  const soporte = caja(W + .3, H + .4, .3, '#4a4458', { r: .1 }); soporte.position.set(0, H / 2 + .5, -.75); soporte.rotation.x = -.12; S.add(soporte);
  const grupo = new THREE.Group(); grupo.position.set(0, H + .6, -.5); grupo.rotation.x = -.12; S.add(grupo);
  const dorso = toon('#efe8d8');
  const hojas = vals.map((v, i) => { const piv = new THREE.Group(); const m = plano(W, H, hojaTex(v), { luz: true, alpha: false, doble: false }); m.position.y = -H / 2; m.castShadow = true; m.receiveShadow = true; piv.add(m); const db = new THREE.Mesh(geo('plano'), dorso); db.scale.set(W, H, 1); db.rotation.y = Math.PI; db.position.set(0, -H / 2, -.002); piv.add(db); piv.position.z = .02 + (vals.length - i) * .012; grupo.add(piv); return piv; });
  for (let i = 0; i < 6; i++) { const an = new THREE.Mesh(geo('toro', .2, 8, 20), metal('#c8ccd4', .3)); an.scale.setScalar(.3); an.rotation.y = Math.PI / 2; an.position.set(-W / 2 + .5 + i * (W - 1) / 5, .05, .1); grupo.add(an); }
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      const nf = hojas.length - 1, T0 = .25, T1 = Math.max(T0 + .5, dur * .7);
      hojas.forEach((h, i) => {
        if (i === nf) { h.rotation.set(0, 0, 0); h.position.y = 0; h.visible = true; return; }
        const ti = T0 + (T1 - T0) * Math.pow(i / Math.max(1, nf), .7); const k = (lt - ti) / .32;
        h.visible = k < 1.4; h.rotation.x = -eo(k) * Math.PI * .95; h.position.y = Math.max(0, k - .6) * 3; h.position.x = Math.max(0, k - .5) * (i % 2 ? 2 : -2); h.rotation.z = Math.max(0, k - .4) * (i % 2 ? .6 : -.6);
      });
      const fin = lt > T1 + .2 ? 1 + Math.sin(cl((lt - T1 - .2) / .3) * Math.PI) * .06 : 1; grupo.scale.setScalar(fin);
      const d = dEnc(ctx, C, W + 1, H + 1.2) * lerp(1.04, .94, eio(lt / dur));
      camara(C, V(Math.sin(lt * .5) * 1.2, H * .5 + 1.8, d), V(0, H * .5 + .9, 0)); mano(C, lt);
    }
  };
};

B.comparacion = (ctx, p) => {
  const { S, C } = nuevo(ctx, ctx.aspect < 1 ? 46 : 38);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal);
  const vA = Math.abs(num(p.valorA, 1)), vB = Math.abs(num(p.valorB, 2)); const mx = Math.max(vA, vB, 1e-6);
  const hA = .6 + 4.6 * vA / mx, hB = .6 + 4.6 * vB / mx;
  const cA = ctx.pal[1] || '#3d6fd8', cB = ctx.pal[2] || '#ff4d6d';
  const mk = (x, c, h, nombre, valor, obj) => {
    const g = { x, h };
    g.barra = caja(3, 1, 2.4, c, { r: .15 }); g.barra.position.x = x; S.add(g.barra);
    g.base = caja(3.6, .4, 3, '#2a2638', { r: .1 }); g.base.position.set(x, .2, 0); S.add(g.base);
    g.lab = plano(3.6, 1.2, cartel(String(nombre ?? '').toUpperCase(), { w: 600, h: 200, size: 110, fondo: '#ffffff', radio: 40 })); g.lab.position.set(x, -1.05, 1.6); S.add(g.lab);
    const txt = typeof valor === 'number' ? formatoNum(valor, Number.isInteger(valor) ? 0 : 1) : String(valor ?? '');
    g.val = texto3D(txt, { color: '#ffffff', lado: c, alto: 1.05, prof: .35, capas: 7, maxAncho: 3.6 }); S.add(g.val);
    if (obj) { g.obj = objeto(obj); g.obj.scale.setScalar(.42); S.add(g.obj); }
    return g;
  };
  const A = mk(-2.4, cA, hA, p.a ?? 'A', p.valorA ?? vA, p.objetoA), Bb = mk(2.4, cB, hB, p.b ?? 'B', p.valorB ?? vB, p.objetoB);
  const vs = texto3D('VS', { color: ctx.pal[0] || '#ffd83a', alto: 1.5, prof: .5, capas: 8 }); S.add(vs);
  const ch = chispas(S, 18, '#fff6d0', { caja: [12, 10, 4], centro: V(0, 5, -2) });
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg); ch.dibujar(tg);
      for (const [g, k0] of [[A, .15], [Bb, .45]]) {
        const k = eback((lt - k0) / .9); const h = Math.max(.05, g.h * k);
        g.barra.scale.y = h; g.barra.position.y = .4 + h / 2;
        g.val.position.set(g.x, .4 + h + .75, .3); g.lab.position.set(g.x, .4 + h + 2.05, .3); g.lab.scale.set(3.3 * Math.max(.001, eback((lt - k0 - .3) / .35)), 1.1 * Math.max(.001, eback((lt - k0 - .3) / .35)), 1); g.val.scale.setScalar(eback((lt - k0 - .5) / .35)); g.val.rotation.y = Math.sin(lt * 1.4 + g.x) * .15;
        if (g.obj) { g.obj.position.set(g.x, .4 + h + 2.6, 0); g.obj.rotation.y = lt; g.obj.userData.anim?.(lt); }
      }
      vs.position.set(0, 3.0, 1.8); vs.scale.setScalar(eback((lt - .8) / .35)); vs.rotation.z = Math.sin(lt * 3) * .12;
      const d = dEnc(ctx, C, 11.5, 8.2) * lerp(1.0, .95, eio(lt / dur));
      camara(C, V(Math.sin(lt * .35) * .8, 5.6, d), V(0, 4.0, 0)); mano(C, lt);
    }
  };
};

B.grafico = (ctx, p) => {
  const { S, C } = nuevo(ctx, 40);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal);
  let vals = (Array.isArray(p.valores) ? p.valores : String(p.valores || '3,5,4,8,12').split(/[,;\s]+/)).map(v => num(v, 0)).slice(0, 12);
  if (vals.length < 2) vals = [2, 4, 3, 7, 11];
  const linea = String(p.tipo || '').startsWith('lin');
  const mx = Math.max(...vals.map(Math.abs), 1e-6); const Wd = ctx.aspect < 1 ? 8 : 13, Hd = 6.5;
  const n = vals.length, paso = Wd / n;
  const tablero = caja(Wd + 2.4, Hd + 3.6, .3, '#fffdf6', { r: .2 }); tablero.position.set(0, Hd / 2 + 1.5, -1.4); S.add(tablero);
  const rej = plano(Wd + 1.6, Hd + .4, textura((g, w, h) => { g.strokeStyle = 'rgba(29,26,46,.12)'; g.lineWidth = 3; for (let i = 0; i <= 8; i++) { g.beginPath(); g.moveTo(0, i * h / 8); g.lineTo(w, i * h / 8); g.stroke(); } g.strokeStyle = '#1d1a2e'; g.lineWidth = 8; g.beginPath(); g.moveTo(6, 0); g.lineTo(6, h - 4); g.lineTo(w, h - 4); g.stroke(); }, 512, 512)); rej.position.set(0, Hd / 2 + .9, -1.2); S.add(rej);
  const tit = plano(Wd + 1.6, 1.3, cartel(String(p.etiqueta || '').toUpperCase() || ' ', { w: 900, h: 150, size: 100, fondo: null, color: '#1d1a2e' })); tit.position.set(0, Hd + 2.3, -1.2); S.add(tit);
  const cs = [ctx.pal[1] || '#3d6fd8', ctx.pal[2] || '#ff4d6d', ctx.pal[0] || '#ffd83a'];
  const barras = [], pts = [];
  vals.forEach((v, i) => {
    const x = -Wd / 2 + paso * (i + .5), h = Math.max(.08, Hd * Math.abs(v) / mx);
    pts.push(V(x, .9 + h, 0));
    if (!linea) { const b = caja(paso * .66, 1, 1.2, i === n - 1 ? cs[2] : cs[i % 2], { r: .08 }); b.position.set(x, .9, 0); b.userData.h = h; S.add(b); barras.push(b); }
  });
  let tubo = null, nT = 0, bolas = [];
  if (linea) { const tgeo = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', .2), 160, .16, 10); nT = tgeo.index.count; tubo = malla(tgeo, cs[1], { borde: 1.0 }); contorno(tubo, 1.0); S.add(tubo); bolas = pts.map((q, i) => { const s = esfera(.32, i === n - 1 ? cs[2] : '#ffffff'); s.position.copy(q); S.add(s); return s; }); }
  const sube = vals[n - 1] >= vals[0];
  const flecha = new THREE.Group(); const fc = malla(geo('cono', 4), sube ? '#3ccf6e' : '#ff3355', { s: [.7, 1.2, .7] }); flecha.add(fc); S.add(flecha);
  const ultimo = texto3D(formatoNum(vals[n - 1], Number.isInteger(vals[n - 1]) ? 0 : 1), { color: cs[2], alto: .9, prof: .3, capas: 6 }); S.add(ultimo);
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      const T = Math.max(1, dur * .6);
      if (!linea) barras.forEach((b, i) => { const k = eback((lt - .1 - i * T / n * .8) / .5); const h = Math.max(.02, b.userData.h * k); b.scale.y = h; b.position.y = .9 + h / 2; });
      else { tubo.geometry.setDrawRange(0, Math.floor(nT * eo((lt - .1) / T) / 3) * 3); bolas.forEach((s, i) => s.scale.setScalar(.32 * eback((lt - .1 - T * i / (n - 1)) / .3))); }
      const fin = (lt - .1 - T) / .35; const q = pts[n - 1];
      flecha.position.set(q.x + .1, q.y + 1.3 + Math.sin(lt * 5) * .15, .4); flecha.rotation.z = sube ? 0 : Math.PI; flecha.scale.setScalar(Math.max(.001, eback(fin)));
      ultimo.position.set(Math.min(q.x, Wd / 2 - 1), q.y + 2.6, .4); ultimo.scale.setScalar(Math.max(.001, eback(fin - .2)));
      const d = dEnc(ctx, C, Wd + 2.4, Hd + 3.8) * lerp(1.04, .94, eio(lt / dur));
      camara(C, V(lerp(-1.5, 1.5, eio(lt / dur)), Hd / 2 + 2.2, d), V(0, Hd / 2 + 1.4, 0)); mano(C, lt);
    }
  };
};

B.texto = (ctx, p) => {
  const { S, C } = nuevo(ctx, 40);
  const c1 = ctx.pal[1] || '#3d6fd8', c0 = p.color || ctx.pal[0] || '#ffd83a';
  const R = rayos(S, c1, col(c1).multiplyScalar(.55).getStyle(), { dist: 30, n: 16 }); luces(S, { sol: 2, hemi: 1.4, sombra: false });
  const palabras = String(p.texto || '¡ATENCIÓN!').toUpperCase().split(/\s+/).filter(Boolean).slice(0, 8);
  const vis = 2 * 14 * Math.tan(C.fov * Math.PI / 360) * ctx.aspect, visH = 2 * 14 * Math.tan(C.fov * Math.PI / 360);
  // reparto en líneas que quepan
  const tmp = lienzo(8, 8).getContext('2d'); tmp.font = fuente(220);
  let alto = 1.9; const maxW = vis * .86, bandaH = visH * (ctx.aspect < 1 ? .5 : .62);
  const anchoPal = (w) => (tmp.measureText(w).width + 110) / 220 * alto;
  let lineas;
  for (let it = 0; it < 14; it++) {
    lineas = []; let cur = [], aw = 0;
    for (const w of palabras) { const a = anchoPal(w) + .5 * alto / 1.8; if (cur.length && aw + a > maxW) { lineas.push(cur); cur = []; aw = 0; } cur.push(w); aw += a; }
    if (cur.length) lineas.push(cur);
    if (lineas.length * 1.32 * alto <= bandaH && lineas.every(l => anchoPal(l[0]) <= maxW)) break; alto *= .9;
  }
  const salto = alto * 1.32; const bloques = []; let k = 0;
  lineas.forEach((ln, li) => {
    const ws = ln.map(w => anchoPal(w)); const gap = .5 * alto / 1.8; let total = ws.reduce((a, b) => a + b, 0) + gap * (ln.length - 1); const f = Math.min(1, maxW / total);
    let x = -total * f / 2;
    ln.forEach((w, wi) => { const t = texto3D(w, { color: (k % 3 === 1) ? '#ffffff' : c0, alto: alto * f, prof: .6, capas: 10 }); const ww = ws[wi] * f; t.userData.x = x + ww / 2; t.userData.y = 5 + ((lineas.length - 1) / 2 - li) * salto; t.userData.k = k++; x += ww + gap * f; S.add(t); bloques.push(t); });
  });
  const ch = chispas(S, 30, '#ffffff', { caja: [14, 14, 8], centro: V(0, 5, -4), tam: .5 });
  const gap = Math.min(.22, 1.2 / Math.max(1, bloques.length));
  return {
    S, C, update(lt, { dur, tg }) {
      R.dibujar(tg); ch.dibujar(tg);
      bloques.forEach(b => { const q = (lt - .05 - b.userData.k * gap) / .38; const e = eback(q); b.visible = q > 0; b.position.set(b.userData.x, b.userData.y + (1 - eo(q)) * 3, (1 - eo(q)) * 4); b.rotation.set((1 - eo(q)) * -1.2, Math.sin(lt * 1.3 + b.userData.k) * .1, (1 - eo(q)) * (b.userData.k % 2 ? .5 : -.5)); b.scale.setScalar(Math.max(.001, e)); });
      camara(C, V(Math.sin(lt * .6) * 1.2, 5 + Math.sin(lt * .4) * .4, 14 * lerp(1.04, .95, eio(lt / dur))), V(0, 5, 0)); mano(C, lt);
    }
  };
};

B.explosion = (ctx, p) => {
  const { S, C } = nuevo(ctx, 42);
  const F = fondo(S, p.fondo || 'desierto', ctx.pal, { seed: 5 });
  const cf = p.color || '#ff8a1f';
  const bola = new THREE.Mesh(geo('ico', 3), new THREE.MeshBasicMaterial({ color: col(cf).multiplyScalar(1.5), transparent: true })); S.add(bola);
  const nucleo = new THREE.Mesh(geo('ico', 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.4, 2.1, 1.6), transparent: true })); S.add(nucleo);
  const onda = new THREE.Mesh(geo('toro', .08, 8, 64), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.5, 2.3, 2), transparent: true })); onda.rotation.x = Math.PI / 2; S.add(onda);
  const H = humo(S, 46, '#9a96a4', { seed: ctx.idx + 1 });
  const H2 = humo(S, 30, col(cf).lerp(new THREE.Color(0x333333), .4).getStyle(), { seed: ctx.idx + 9 });
  const luz = new THREE.PointLight(col(cf), 0, 80, 1.2); luz.position.set(0, 6, 4); S.add(luz);
  const r = rnd(ctx.idx + 77); const restos = [];
  for (let i = 0; i < 22; i++) { const m = caja(.4 + r() * .5, .3 + r() * .4, .4 + r() * .5, ['#5a4a3a', '#3a3446', cf][i % 3]); m.userData = { vx: (r() - .5) * 18, vy: 6 + r() * 12, vz: (r() - .5) * 10 + 3, w: r() * 10 }; S.add(m); restos.push(m); }
  const centro = V(0, 2, -8);
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      const t = lt - .12;
      const kb = cl(t / .5); bola.visible = t > 0 && t < 2.6; bola.position.copy(centro).add(V(0, 2 + t * 1.5, 0)); bola.scale.setScalar(Math.max(.01, 1 + eo(kb) * 6 - Math.max(0, t - 1.2) * 2.5)); bola.material.opacity = cl(2.2 - t); bola.rotation.y = t;
      nucleo.visible = t > 0 && t < .6; nucleo.position.copy(bola.position); nucleo.scale.setScalar(1 + eo(t / .25) * 5); nucleo.material.opacity = cl(1 - t / .6);
      onda.visible = t > 0 && t < 1.6; onda.position.set(centro.x, .4, centro.z); onda.scale.setScalar(1 + t * 24); onda.material.opacity = cl(1 - t / 1.6);
      H.dibujar(t - .15, { pos: V(centro.x, 1, centro.z), abre: 8, sube: 8, tam: 1.7, dur: .6, vida: 3.2 });
      H2.dibujar(t - .1, { pos: V(centro.x, 3, centro.z), abre: 3, sube: 11, tam: 1.5, dur: .3, vida: 2.6 });
      luz.intensity = t > 0 ? Math.max(0, 1 - t / 1.2) * 220 : 0;
      restos.forEach(m => { const d = m.userData; const tt = Math.max(0, t); const y = Math.max(.2, 2 + d.vy * tt - 9.8 * tt * tt * .5); m.visible = t > 0; m.position.set(centro.x + d.vx * tt, y, centro.z + d.vz * tt); m.rotation.set(tt * d.w, tt * d.w * .7, 0); });
      const u = eio(lt / dur);
      camara(C, V(lerp(-2, 2, u), lerp(4, 6, u), lerp(18, 26, u)), V(0, 6, -8)); mano(C, lt);
    }
  };
};

// ---------- pantalla (móvil/portátil con interfaz) ----------
function dibujarApp(g, w, h, app, partes, prog, op) {
  const ink = '#1d1a2e'; const pad = w * .06; const acento = op.acento || '#d97757';
  const txtW = (s, x, y, mw, px, color = ink, peso = 700) => { g.font = fuente(px, peso); g.fillStyle = color; const pal = s.split(' '); let l = '', yy = y; const lines = []; for (const p_ of pal) { const tt = l ? l + ' ' + p_ : p_; if (g.measureText(tt).width > mw && l) { lines.push(l); l = p_; } else l = tt; } if (l) lines.push(l); lines.forEach((ln, i) => g.fillText(ln, x, yy + i * px * 1.25)); return lines.length * px * 1.25; };
  const medir = (s, mw, px) => { g.font = fuente(px, 700); const pal = s.split(' '); let l = '', n = 0; for (const p_ of pal) { const tt = l ? l + ' ' + p_ : p_; if (g.measureText(tt).width > mw && l) { n++; l = p_; } else l = tt; } return (n + 1) * px * 1.25; };
  g.textBaseline = 'top'; g.textAlign = 'left';
  const total = partes.reduce((a, s) => a + s.length, 0) || 1; let quedan = Math.floor(total * prog);
  if (app === 'codigo') {
    g.fillStyle = '#14172b'; g.fillRect(0, 0, w, h); g.fillStyle = '#1f2340'; g.fillRect(0, 0, w, h * .09);
    ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(pad + i * w * .045, h * .045, w * .013, 0, 7); g.fill(); });
    g.fillStyle = '#c9cbe0'; g.font = fuente(h * .04, 700); g.fillText(op.titulo || 'claude_code.py', pad + w * .16, h * .025);
    const lines = partes.join('\n').split('\n'); const px = Math.min(h * .055, h * .8 / Math.max(8, lines.length) / 1.35); g.font = `700 ${px}px Consolas, "Courier New", monospace`;
    const kw = /\b(def|return|import|from|const|let|function|if|else|for|while|class|async|await|print|true|false|None|new)\b/g;
    let y = h * .13;
    lines.forEach((ln, i) => { if (quedan <= 0) return; const vis = ln.slice(0, quedan); quedan -= ln.length + 1; g.fillStyle = '#5a5f80'; g.fillText(String(i + 1).padStart(2, ' '), pad * .6, y); let x = pad * .6 + px * 2; const toks = vis.split(/(\s+|[()[\]{}.,:=+\-*/"'#]+)/); let com = false; for (const tk of toks) { if (!tk) continue; if (tk.includes('#') || tk.startsWith('//')) com = true; g.fillStyle = com ? '#6a9955' : kw.test(tk) ? '#ff7ab6' : /^["'].*/.test(tk) ? '#ffd27a' : /^\d/.test(tk) ? '#b5cea8' : /^[()[\]{}.,:=+\-*/]+$/.test(tk) ? '#c9cbe0' : '#7ad6ff'; kw.lastIndex = 0; g.fillText(tk, x, y); x += g.measureText(tk).width; } if (quedan <= 0 && (prog * 40 % 2) < 1) { g.fillStyle = acento; g.fillRect(x + 2, y, px * .55, px); } y += px * 1.35; });
    return;
  }
  if (app === 'notificacion') {
    const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#3a2a7a'); gr.addColorStop(1, '#d9577a'); g.fillStyle = gr; g.fillRect(0, 0, w, h);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = fuente(w * .24, 300); g.fillText('9:41', w / 2, h * .08); g.font = fuente(w * .045, 700); g.fillText('lunes, 23 de diciembre', w / 2, h * .2); g.textAlign = 'left';
    let y = h * .3; partes.forEach((s, i) => { const k = cl(prog * partes.length * 1.3 - i); if (k <= 0) return; const ph = medir(s, w - pad * 2 - w * .2, w * .045) + w * .13; g.save(); g.globalAlpha = k; g.translate(0, (1 - eo(k)) * -40); g.fillStyle = 'rgba(255,255,255,.88)'; rrect(g, pad, y, w - pad * 2, ph, w * .05); g.fill(); g.fillStyle = [acento, '#35c3ff', '#7ad65a', '#ff4d6d'][i % 4]; rrect(g, pad * 1.5, y + w * .04, w * .1, w * .1, w * .025); g.fill(); g.fillStyle = '#555'; g.font = fuente(w * .035, 700); g.fillText((op.titulo || 'CLAUDE').toUpperCase() + ' · ahora', pad * 1.5 + w * .14, y + w * .04); txtW(s, pad * 1.5 + w * .14, y + w * .09, w - pad * 3 - w * .16, w * .045, ink); g.restore(); y += ph + w * .03; });
    return;
  }
  if (app === 'redes') {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.fillStyle = ink; g.font = fuente(w * .06); g.fillText(op.titulo || 'jager', pad + w * .14, h * .045);
    const gr0 = g.createLinearGradient(0, 0, w, 0); gr0.addColorStop(0, '#feda75'); gr0.addColorStop(.5, '#d62976'); gr0.addColorStop(1, '#4f5bd5'); g.fillStyle = gr0; g.beginPath(); g.arc(pad + w * .055, h * .06, w * .055, 0, 7); g.fill();
    const gr = g.createLinearGradient(0, h * .12, w, h * .62); gr.addColorStop(0, op.c1 || '#3d6fd8'); gr.addColorStop(1, op.c2 || '#ff4d6d'); g.fillStyle = gr; g.fillRect(0, h * .12, w, h * .5);
    g.fillStyle = '#fff'; g.textAlign = 'center'; g.lineJoin = 'round'; const s0 = (partes[0] || '').toUpperCase(); const px = Math.min(w * .14, w * .9 / Math.max(3, s0.length) * 1.6); g.font = fuente(px); g.lineWidth = px * .18; g.strokeStyle = ink; const lines = []; { let l = ''; for (const p_ of s0.split(' ')) { const tt = l ? l + ' ' + p_ : p_; if (g.measureText(tt).width > w * .85 && l) { lines.push(l); l = p_; } else l = tt; } if (l) lines.push(l); } lines.forEach((ln, i) => { const yy = h * .37 + (i - (lines.length - 1) / 2) * px * 1.1 - px / 2; g.strokeText(ln, w / 2, yy); g.fillText(ln, w / 2, yy); }); g.textAlign = 'left';
    const likes = Math.floor((op.likes || 12400) * eo(prog * 1.2)); const lat = (prog * 6) % 1 < .5 ? 1.12 : 1;
    g.save(); g.translate(pad + w * .06, h * .67); g.scale(lat, lat); g.fillStyle = '#ff3355'; g.beginPath(); g.moveTo(0, w * .03); g.bezierCurveTo(-w * .07, -w * .02, -w * .03, -w * .07, 0, -w * .03); g.bezierCurveTo(w * .03, -w * .07, w * .07, -w * .02, 0, w * .03); g.fill(); g.restore();
    g.fillStyle = ink; g.font = fuente(w * .055); g.fillText(formatoNum(likes) + ' Me gusta', pad + w * .16, h * .65);
    if (partes[1]) txtW(partes.slice(1).join(' '), pad, h * .72, w - pad * 2, w * .045, '#333', 700);
    return;
  }
  if (app === 'busqueda') {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h);
    g.textAlign = 'center'; g.font = fuente(w * .13); ['B', 'u', 's', 'c', 'a'].forEach((c, i) => { g.fillStyle = ['#4285f4', '#ea4335', '#fbbc05', '#4285f4', '#34a853'][i]; g.fillText(c, w / 2 + (i - 2) * w * .1, h * .14); }); g.textAlign = 'left';
    g.strokeStyle = '#ccc'; g.lineWidth = 4; rrect(g, pad, h * .3, w - pad * 2, h * .07, h * .035); g.stroke();
    const q = (partes[0] || '').slice(0, Math.floor((partes[0] || '').length * cl(prog * 1.6))); g.fillStyle = ink; g.font = fuente(w * .045, 700); g.fillText(q + ((prog * 30 % 2) < 1 ? '|' : ''), pad * 1.8, h * .322);
    if (prog > .65) partes.slice(1).forEach((s, i) => { g.fillStyle = '#1a0dab'; g.font = fuente(w * .045, 700); g.fillText(s.slice(0, 40), pad, h * .45 + i * h * .1); g.fillStyle = '#ccc'; g.fillRect(pad, h * .45 + i * h * .1 + w * .07, w * .7, 6); });
    return;
  }
  // chat (por defecto): estilo app de Claude
  g.fillStyle = '#f5f1e8'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, h * .13); g.fillStyle = 'rgba(0,0,0,.08)'; g.fillRect(0, h * .13, w, 3);
  g.save(); g.translate(pad + w * .05, h * .09); g.fillStyle = acento; for (let i = 0; i < 8; i++) { g.rotate(Math.PI / 4); g.fillRect(-w * .008, 0, w * .016, w * .05); } g.restore();
  g.fillStyle = ink; g.font = fuente(w * .062); g.fillText(op.titulo || 'Claude', pad + w * .14, h * .068);
  let y = h * .17; const px = w * .058;
  for (let i = 0; i < partes.length; i++) {
    const s = partes[i]; if (quedan <= 0 && i > 0) { if (i % 2 === 1) { g.fillStyle = '#ffffff'; rrect(g, pad, y, w * .25, px * 2, px); g.fill(); for (let k = 0; k < 3; k++) { g.fillStyle = `rgba(0,0,0,${.25 + .5 * ((Math.floor(prog * 30) + k) % 3 === 0)})`; g.beginPath(); g.arc(pad + w * .06 + k * w * .06, y + px, px * .3, 0, 7); g.fill(); } } break; }
    const vis = i % 2 === 0 ? s : s.slice(0, Math.max(0, quedan)); quedan -= s.length;
    const user = i % 2 === 0; const mw = w * .68; const bh = medir(vis || ' ', mw - px, px) + px; g.font = fuente(px, 700);
    const bw = Math.min(mw, Math.max(...(vis || ' ').split(' ').reduce((acc, p_) => { const l = acc.length ? acc[acc.length - 1] + ' ' + p_ : p_; if (g.measureText(l).width > mw - px && acc.length) acc.push(p_); else if (acc.length) acc[acc.length - 1] = l; else acc.push(l); return acc; }, []).map(l => g.measureText(l).width)) + px * 1.2);
    const x = user ? w - pad - bw : pad;
    g.fillStyle = user ? '#e8ddd0' : '#ffffff'; rrect(g, x, y, bw, bh, px * .8); g.fill();
    txtW(vis, x + px * .6, y + px * .5, mw - px, px, ink);
    y += bh + px * .8;
  }
  g.fillStyle = '#ffffff'; rrect(g, pad, h * .9, w - pad * 2, h * .07, h * .035); g.fill(); g.fillStyle = '#999'; g.font = fuente(w * .04, 700); g.fillText('Escribe a Claude…', pad * 2, h * .92);
}
B.pantalla = (ctx, p) => {
  const { S, C } = nuevo(ctx, 36);
  const F = fondo(S, p.fondo || 'estudio', ctx.pal, { seed: 4 });
  const app = String(p.app || 'chat').toLowerCase();
  const portatil = (p.dispositivo || (app === 'codigo' ? 'portatil' : 'movil')).startsWith('port');
  let partes = String(p.texto || (app === 'codigo' ? '# Claude escribe el código\ndef crear_video(idea):\n    plan = claude.planificar(idea)\n    return fabrica.render(plan)' : '¿Puedes ayudarme?|¡Claro! Vamos a ello.')).split(app === 'codigo' ? /\|/ : '|').map(s => s.trim()).filter(Boolean);
  if (app === 'codigo') partes = [partes.join('\n').replace(/;\s*/g, '\n')];
  const TW = portatil ? 1024 : 540, TH = portatil ? 640 : 1080;
  const cv = lienzo(TW, TH); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const op = { titulo: p.titulo, likes: num(p.likes, 12400), c1: ctx.pal[1], c2: ctx.pal[2], acento: '#d97757' };
  const disp = new THREE.Group(); S.add(disp);
  let Wp, Hp;
  const pant = new THREE.Mesh(geo('plano'), new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
  if (!portatil) { Wp = 3.3; Hp = 6.6; const cu = caja(Wp + .3, Hp + .3, .4, '#1d1a2e', { r: .35 }); disp.add(cu); pant.scale.set(Wp, Hp, 1); pant.position.z = .21; disp.add(pant); const isla = new THREE.Mesh(geo('cajar', .5), basico('#000')); isla.scale.set(.8, .2, .05); isla.position.set(0, Hp / 2 - .22, .23); disp.add(isla); }
  else { Wp = 6.4; Hp = 4.0; const tapa = caja(Wp + .4, Hp + .4, .2, '#c8ccd4', { r: .12 }); tapa.position.z = -.12; disp.add(tapa); pant.scale.set(Wp, Hp, 1); pant.position.z = .0; disp.add(pant); const base = caja(Wp + .5, .22, 4, '#c8ccd4', { r: .1 }); base.position.set(0, -Hp / 2 - .25, 1.9); disp.add(base); const tec = plano(Wp - .4, 2.4, textura((q, w, h) => { q.fillStyle = '#2a2a34'; q.fillRect(0, 0, w, h); q.fillStyle = '#4a4a58'; for (let i = 0; i < 14; i++) for (let j = 0; j < 5; j++) q.fillRect(4 + i * 18, 4 + j * 19, 15, 15); }, 256, 100)); tec.rotation.x = -Math.PI / 2; tec.position.set(0, -Hp / 2 - .13, 1.6); disp.add(tec); }
  const halo = new THREE.Mesh(geo('plano'), new THREE.MeshBasicMaterial({ map: texChispa(), color: col(ctx.pal[0] || '#ffd83a'), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, opacity: .5 })); halo.scale.set(Wp * 3, Hp * 2.2, 1); halo.position.z = -1.5; disp.add(halo);
  disp.position.set(0, 5, 0);
  let ultimo = -1;
  return {
    S, C, update(lt, { dur, tg }) {
      F.anim(tg);
      const prog = cl((lt - .25) / Math.max(.8, dur * .72));
      const q = Math.round(prog * 400 + lt * 8); if (q !== ultimo) { ultimo = q; const g = cv.getContext('2d'); g.clearRect(0, 0, TW, TH); dibujarApp(g, TW, TH, app, partes, prog, op); tex.needsUpdate = true; }
      const e = eback(lt / .5);
      disp.rotation.set(portatil ? -.05 : Math.sin(lt * .8) * .05, lerp(-.35, .12, eio(lt / dur)) + Math.sin(lt * .9) * .04, portatil ? 0 : Math.sin(lt * .6) * .04);
      disp.position.y = 5 + Math.sin(lt * 1.4) * .12 - (1 - e) * 3; disp.scale.setScalar(Math.max(.01, e));
      const d = dEnc(ctx, C, Wp + .6, Hp + .6, ctx.aspect < 1 ? .74 : .82) * lerp(1.08, .98, eio(lt / dur));
      camara(C, V(Math.sin(lt * .4) * .5, 5.2, d), V(0, 5, 0)); mano(C, lt, .6);
    }
  };
};

// ---------- clip del creador ----------
B.clip = (ctx, p) => {
  // D-ESTUDIO-047: el clip del creador va DENTRO de un plató 3D (pantalla LED con marco, suelo que refleja,
  // partículas) y lo filma una cámara 3D de verdad que se desplaza; nada de zoom 2D.
  // La imagen pasa por un filtro de anonimato (mosaico + duotono) para que la cara no se reconozca.
  const vid = ctx.clips?.[Math.round(num(p.indice, 0))];
  if (!vid) return B.texto(ctx, { texto: p.texto || ctx.plano?.rotulo || String(ctx.plano?.texto_voz || '').split(/\s+/).slice(0, 4).join(' ') || '…' });
  const { S, C } = nuevo(ctx, 34);
  const pal = ctx.pal || ['#FFD83A', '#3D6FD8', '#FF4D6D', '#1B1F3B', '#F5F1E8'];
  S.background = new THREE.Color(pal[3] || '#10131f').multiplyScalar(.55);
  S.fog = new THREE.Fog(S.background, 14, 40);
  const tex = new THREE.VideoTexture(vid); tex.colorSpace = THREE.SRGBColorSpace; tex.minFilter = THREE.LinearFilter;
  const rc = p.recorte || { x: 0, y: 0, w: 1, h: 1 };
  const desde = Math.max(0, num(p.desde, 0));
  const anon = /suave/i.test(String(p.anonimo ?? '')) ? 92 : 58;   // celdas de mosaico a lo ancho
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: tex }, rep: { value: new THREE.Vector2(1, 1) }, off: { value: new THREE.Vector2(0, 0) }, celdas: { value: new THREE.Vector2(anon, anon) },
      osc: { value: new THREE.Color(pal[3] || '#1b1f3b') }, cla: { value: new THREE.Color(pal[0] || '#ffd83a') }, t: { value: 0 } },
    vertexShader: 'varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: `uniform sampler2D map;uniform vec2 rep,off,celdas;uniform vec3 osc,cla;uniform float t;varying vec2 vUv;
      void main(){vec2 q=(floor(vUv*celdas)+.5)/celdas;vec3 c=texture2D(map,q*rep+off).rgb;
        float l=dot(c,vec3(.2126,.7152,.0722));l=floor(l*6.)/6.;vec3 duo=mix(osc,cla,smoothstep(.05,.95,l));
        vec3 col=mix(c,duo,.62);vec2 g=fract(vUv*celdas);float borde=step(.08,g.x)*step(.08,g.y);col*=mix(.78,1.,borde);
        float scan=.94+.06*sin(vUv.y*celdas.y*3.1416*2.+t*6.);gl_FragColor=vec4(col*scan*1.12,1.);}`,
    toneMapped: false,
  });
  // tamaño de la pantalla según el aspecto del recorte
  const va0 = () => ((vid.videoWidth || 16) * (rc.w || 1)) / ((vid.videoHeight || 9) * (rc.h || 1));
  const alto = 4.2; let ancho = alto * va0();
  const pant = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), mat); pant.scale.set(ancho, alto, 1); pant.position.set(0, alto / 2 + .55, 0); S.add(pant);
  const marcoM = new THREE.MeshStandardMaterial({ color: 0x15171d, metalness: .8, roughness: .3 });
  const marco = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .25), marcoM); marco.position.set(0, pant.position.y, -.14); S.add(marco);
  const tira = new THREE.MeshBasicMaterial({ color: new THREE.Color(pal[2] || '#ff4d6d').multiplyScalar(2.2) });
  const tiras = [0, 1, 2, 3].map(() => { const m = new THREE.Mesh(new THREE.BoxGeometry(1, 1, .05), tira); S.add(m); return m; });
  const ajustar = () => {
    const va = va0(); ancho = alto * va; pant.scale.set(ancho, alto, 1); marco.scale.set(ancho + .35, alto + .35, 1);
    const y = pant.position.y; tiras[0].scale.set(ancho + .5, .06, 1); tiras[0].position.set(0, y + alto / 2 + .2, -.02); tiras[1].scale.set(ancho + .5, .06, 1); tiras[1].position.set(0, y - alto / 2 - .2, -.02);
    tiras[2].scale.set(.06, alto + .4, 1); tiras[2].position.set(-ancho / 2 - .22, y, -.02); tiras[3].scale.set(.06, alto + .4, 1); tiras[3].position.set(ancho / 2 + .22, y, -.02);
    mat.uniforms.rep.value.set(rc.w || 1, rc.h || 1); mat.uniforms.off.value.set(rc.x || 0, 1 - (rc.y || 0) - (rc.h || 1));
    mat.uniforms.celdas.value.set(anon, Math.max(8, Math.round(anon / va)));
  };
  ajustar();
  // plató: suelo brillante, columnas de luz y partículas
  const suelo = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshStandardMaterial({ color: new THREE.Color(pal[3] || '#1b1f3b').multiplyScalar(.7), metalness: .6, roughness: .28 }));
  suelo.rotation.x = -Math.PI / 2; suelo.receiveShadow = true; S.add(suelo);
  for (const sx of [-1, 1]) for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.BoxGeometry(.18, 7, .18), new THREE.MeshBasicMaterial({ color: new THREE.Color(k % 2 ? pal[1] : pal[0]).multiplyScalar(1.6) })); c.position.set(sx * (ancho / 2 + 2 + k * 2.4), 3.5, -1.5 - k * 2.2); S.add(c); }
  S.add(new THREE.HemisphereLight(0xdfe8ff, 0x20242e, 1.1));
  const key = new THREE.SpotLight(0xffffff, 60, 30, .6, .5); key.position.set(4, 8, 8); key.target = pant; S.add(key);
  chispas(S, 40, pal[0], { caja: [22, 9, 6], centro: V(0, 4.5, -5), tam: .1, seed: ctx.idx + 3 });
  const objetivo = (lt) => { const D = vid.duration || 1e9; return (desde + Math.max(0, lt)) % Math.max(.1, D); };
  const mira = V(0, pant.position.y, 0);
  const encuadre = () => distEncuadre((ancho + 1.2) / .9, (alto + 1.2) / .9, C.fov, ctx.aspect);
  const lado = ctx.idx % 2 ? 1 : -1;
  return {
    S, C, esClip: true,
    async preparar(lt) { ajustar(); const t = objetivo(lt); if (Math.abs(vid.currentTime - t) > .03) { await new Promise(r => { const f = () => { vid.removeEventListener('seeked', f); r(); }; vid.addEventListener('seeked', f); vid.currentTime = t; setTimeout(f, 1500); }); } tex.needsUpdate = true; },
    update(lt, { dur, vivo }) {
      ajustar(); mat.uniforms.t.value = lt;
      if (vivo) { const t = objetivo(lt); if (Math.abs(vid.currentTime - t) > .3) vid.currentTime = t; if (vid.paused) vid.play().catch(() => { }); }
      // cámara 3D real: travelling en arco que se acerca y cambia de altura
      const u = eio(cl(lt / Math.max(.5, dur))), R = encuadre() * (1.22 - .26 * u), a = lado * (-.38 + .62 * u);
      camara(C, V(Math.sin(a) * R, mira.y + .9 - 1.3 * u, Math.cos(a) * R), mira); mano(C, lt, .6);
    },
    soltar() { try { vid.pause(); } catch (e) { } }
  };
};

export function construirEscena(id, ctx, params) {
  const f = B[id] || B.texto;
  return f(ctx, params || {});
}
