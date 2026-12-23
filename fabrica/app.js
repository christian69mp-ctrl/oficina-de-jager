// Mega Fábrica de contenido: estudio de creación, chats con el equipo, tareas, calendario y miniaturas.
// Todo piensa con Claude a través de la página (tu plan de claude.ai) y todo se fabrica en tu navegador.
import { crearFabrica, SECCIONES, PLANTILLA, huecoLibre as huecoEstante, huecoTexto, ZONAS } from './edificio.js';
import { DESTINOS, CANALES_LARGO, NORMAS_COMUNES, contexto } from './canales.js';

let OFI, fab, motorP = null, FICHAS = {};
const motor = () => motorP || (motorP = import('./motor.js'));
const $ = (s, r = document) => r.querySelector(s);
// Construye DOM sin innerHTML para que nada de lo que escribe Claude se interprete como código
function h(tag, at = {}, ...hijos) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(at || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') e.className = v; else if (k === 'style') e.style.cssText = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'value') e.value = v; else e.setAttribute(k, v === true ? '' : v);
  }
  for (const c of hijos.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c));
  return e;
}
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const hoyISO = () => new Date().toISOString().slice(0, 10);
const fmtFecha = f => { try { return new Date(f + 'T12:00').toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric', month: 'short' }); } catch (e) { return f; } };
const COLOR = { reels: '#ff4fa3', tiktok: '#25f4ee', shorts: '#ff3b3b', largo: '#f7b955' };
const ESTADOS = ['idea', 'guion', 'voz', 'vídeo', 'listo', 'programado', 'publicado'];

/* ---------------- Datos (base de datos de la página o, sin ella, este navegador) ---------------- */
const D = { piezas: [], tareas: [], notas: {}, chats: {} };
let db = null;
async function cargarDatos() {
  db = OFI.hasRuntime ? await window.claude.use('db').catch(() => null) : null;
  if (db) {
    try { D.piezas = (await db.collection('fab_piezas').get()).docs.map(d => ({ ...d.data(), id: d.id })); } catch (e) {}
    try { D.tareas = (await db.collection('fab_tareas').get()).docs.map(d => ({ ...d.data(), id: d.id })); } catch (e) {}
    try { const n = await db.doc('config/fab_notas').get(); if (n.exists) D.notas = n.data() || {}; } catch (e) {}
  } else { try { Object.assign(D, JSON.parse(localStorage.getItem('fabrica') || '{}')); } catch (e) {} }
  D.piezas.sort((a, b) => (b.creada || 0) - (a.creada || 0));
}
const local = () => { if (!db) try { localStorage.setItem('fabrica', JSON.stringify({ piezas: D.piezas, tareas: D.tareas, notas: D.notas, chats: D.chats })); } catch (e) {} };
const limpio = o => JSON.parse(JSON.stringify(o));
async function guardarPieza(p) {
  p.upd = Date.now(); const i = D.piezas.findIndex(x => x.id === p.id); if (i >= 0) D.piezas[i] = p; else D.piezas.unshift(p);
  if (db) { const { id, _video, _mini, _url, ...d } = p; try { await db.collection('fab_piezas').doc(id).set(limpio(d)); } catch (e) { aviso('No he podido guardar la pieza: abre la oficina como editor.'); } } else local();
  pintarKpis(); sincronizar3D();
}
async function borrarPieza(p) { D.piezas = D.piezas.filter(x => x.id !== p.id); if (db) { try { await db.collection('fab_piezas').doc(p.id).delete(); } catch (e) {} } else local(); pintarKpis(); }
async function guardarTarea(t) { const i = D.tareas.findIndex(x => x.id === t.id); if (i >= 0) D.tareas[i] = t; else D.tareas.push(t); if (db) { const { id, ...d } = t; try { await db.collection('fab_tareas').doc(id).set(limpio(d)); } catch (e) {} } else local(); pintarKpis(); }
async function borrarTarea(t) { D.tareas = D.tareas.filter(x => x.id !== t.id); if (db) { try { await db.collection('fab_tareas').doc(t.id).delete(); } catch (e) {} } else local(); }
async function guardarNotas() { if (db) { try { await db.doc('config/fab_notas').set(limpio(D.notas)); } catch (e) {} } else local(); }
async function cargarChat(id) {
  if (D.chats[id]) return D.chats[id];
  D.chats[id] = [];
  if (db) { try { const d = await db.doc('fab_chats/' + id).get(); if (d.exists) D.chats[id] = d.data().msgs || []; } catch (e) {} }
  return D.chats[id];
}
async function guardarChat(id) { const m = (D.chats[id] || []).slice(-80); D.chats[id] = m; if (db) { try { await db.doc('fab_chats/' + id).set({ msgs: limpio(m) }); } catch (e) {} } else local(); }

/* ---------------- Claude (con tu plan de claude.ai) ---------------- */
async function claude(prompt, { json = false, web = false, tier = 'default' } = {}) {
  const s = await OFI.samplePromise;
  if (!s) {
    if (OFI.askServer && OFI.serverReady?.()) { const t = await OFI.askServer('claude', prompt, tier, web); return json ? OFI.parseJsonText(t) : t; }
    throw new Error('Claude no está disponible en esta vista. Abre la oficina en claude.ai.');
  }
  let puedeWeb = false; if (web) { try { puedeWeb = !!(await s.limits?.())?.webSearch; } catch (e) {} }
  const opts = { modelTier: tier, ...(puedeWeb ? { webSearch: true } : {}) };
  try {
    if (json) { if (puedeWeb) { try { const r = await s(prompt + '\n\nResponde SOLO con el JSON, sin texto alrededor.', opts); return OFI.parseJsonText(r.text); } catch (e) { if (e?.code === 'rate_limited') throw e; } } return await s.json(prompt, { modelTier: tier }); }
    if (puedeWeb) { try { return (await s(prompt, opts)).text; } catch (e) { if (e?.code === 'rate_limited') throw e; } }
    return (await s(prompt, { modelTier: tier })).text;
  } catch (e) { throw new Error(e?.code === 'rate_limited' ? 'Has llegado al límite de uso de Claude por ahora. Espera un poco y vuelve a intentarlo.' : e?.code === 'not_granted' ? 'Falta tu permiso para que la oficina use Claude: acepta el aviso.' : (e?.message || 'Claude no ha respondido.')); }
}
function fichaRepo(repo) {
  const live = OFI.estudio?.data?.canales?.[repo]; const f = (live && Object.keys(live).length) ? live : FICHAS[repo];
  if (!f) return ''; const c = (t, n) => String(t || '').slice(0, n);
  return ['IDENTIDAD', 'ESTILO', 'APRENDIZAJES', 'ESTRATEGIA'].map(k => f[k] ? `### ${k}\n${c(f[k], 2600)}` : '').filter(Boolean).join('\n\n');
}
const ctxDestino = (dest, canal) => contexto(dest, canal, D.notas, fichaRepo);

/* ---------------- Interfaz ---------------- */
let raiz, cuerpo, pestana = 'crear';
const TABS = [
  ['crear', '⚡ Crear'], ['reels', 'Reels'], ['tiktok', 'TikTok'], ['shorts', 'Shorts'], ['largo', 'Largo'],
  ['almacen', 'Almacén'], ['miniaturas', 'Miniaturas'], ['calendario', 'Calendario'], ['tareas', 'Tareas'], ['chats', 'Chats'],
];
function montarUI() {
  if (!document.querySelector('link[data-fab]')) document.head.append(h('link', { rel: 'stylesheet', href: new URL('./fabrica.css', import.meta.url).href, 'data-fab': '1' }));
  const lanzar = h('button', { class: 'fab-launch', type: 'button', onclick: async () => { let visto = false; try { visto = !!localStorage.getItem('fab.recorrido'); } catch (e) {} if (!visto) { try { localStorage.setItem('fab.recorrido', '1'); } catch (e) {} await recorrido(); } abrir('crear'); } }, '⚡ Mega Fábrica', h('small', {}, 'Crear contenido'));
  (OFI.host?.parentElement || document.body).append(lanzar);
  raiz = h('div', { class: 'fab', role: 'dialog', 'aria-label': 'Mega Fábrica de contenido' });
  const nav = h('nav', { class: 'fab-nav' }, TABS.map(([id, txt]) => h('button', { type: 'button', 'data-t': id, onclick: () => abrir(id) }, COLOR[id] ? h('i', { class: 'dot', style: `background:${COLOR[id]}` }) : null, txt)));
  cuerpo = h('div', { class: 'fab-body' });
  raiz.append(h('div', { class: 'fab-win' },
    h('header', { class: 'fab-head' }, h('div', { class: 'fab-logo' }), h('div', { class: 'fab-title' }, 'Mega Fábrica', h('small', {}, 'Reels · TikTok · Shorts · Vídeo largo')), h('div', { class: 'fab-kpis', id: 'fabKpis' }), h('button', { class: 'fab-x', type: 'button', 'aria-label': 'Cerrar', onclick: cerrar }, '×')),
    nav, cuerpo));
  document.body.append(raiz);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && raiz.classList.contains('on') && !document.querySelector('.fab-tele')) cerrar(); });
}
const VISTA_TAB = { crear: 'fabrica', reels: 'reels', tiktok: 'tiktok', shorts: 'shorts', largo: 'largo', miniaturas: 'mini', calendario: 'control', tareas: 'control', chats: 'fabrica', almacen: 'almacen' };
function abrir(t) {
  const misma = pestana === t && raiz.classList.contains('on'), y = cuerpo.scrollTop;
  pestana = t; raiz.classList.add('on'); requestAnimationFrame(() => desplazarVista(true));
  raiz.querySelectorAll('.fab-nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  const v = fab?.vistas[VISTA_TAB[t]]; if (v && !misma) OFI.volar(v);
  cuerpo.replaceChildren(); cuerpo.scrollTop = 0;
  if (misma) requestAnimationFrame(() => { if (!S.irA) cuerpo.scrollTop = y; });
  ({ crear: vistaCrear, reels: vistaSeccion, tiktok: vistaSeccion, shorts: vistaSeccion, largo: vistaSeccion, miniaturas: vistaMiniaturas, almacen: vistaAlmacen, calendario: vistaCalendario, tareas: vistaTareas, chats: vistaChats })[t](t);
  pintarKpis();
}
// Primera visita: la cámara cruza la pasarela y entra en la fábrica
const espera = ms => new Promise(r => setTimeout(r, ms));
async function recorrido() {
  const V = (x, y, z) => new OFI.THREE.Vector3(x, y, z);
  const pasos = [[V(14, 2.4, 0.2), V(30, 1.8, 0.2), 1600], [V(27, 2.2, 0.2), V(40, 2, -2), 1700], [V(40, 5, 6), V(52, 2, -10), 1900], [V(66, 7, 9), V(58, 2, -8), 1900], fab.vistas.fabrica ? [fab.vistas.fabrica.pos, fab.vistas.fabrica.target, 1200] : null].filter(Boolean);
  for (const [pos, target, ms] of pasos) { OFI.volar({ pos, target }); await espera(ms); }
}
function cerrar() { raiz.classList.remove('on'); desplazarVista(false); }
// Con el estudio abierto, la cámara encuadra la parte de la escena que queda a la vista
function desplazarVista(on) {
  const cam = OFI.camera, host = OFI.host; if (!cam || !host) return;
  if (!on || innerWidth < 820) { if (cam.view) { cam.clearViewOffset(); } return; }
  const W = host.clientWidth, H = host.clientHeight, r = host.getBoundingClientRect(), win = raiz.querySelector('.fab-win').getBoundingClientRect();
  const tapa = Math.max(0, Math.min(r.right, win.right) - Math.max(r.left, win.left - 12));
  if (tapa < 40 || tapa > W * 0.85) { if (cam.view) cam.clearViewOffset(); return; }
  cam.setViewOffset(W, H, tapa / 2, 0, W, H);
}
addEventListener('resize', () => { if (raiz?.classList.contains('on')) setTimeout(() => desplazarVista(true), 200); });
function pintarKpis() {
  const k = $('#fabKpis'); if (!k) return;
  const n = e => D.piezas.filter(p => e.includes(p.estado)).length;
  const semana = D.piezas.filter(p => p.estado === 'publicado' && Date.now() - (p.upd || 0) < 7 * 864e5).length;
  k.replaceChildren(
    h('span', { class: 'fab-kpi' }, 'En marcha ', h('b', {}, n(['idea', 'guion', 'voz', 'vídeo']))),
    h('span', { class: 'fab-kpi' }, 'Listos ', h('b', {}, n(['listo']))),
    h('span', { class: 'fab-kpi' }, 'Programados ', h('b', {}, n(['programado']))),
    h('span', { class: 'fab-kpi' }, 'Publicados 7 d ', h('b', {}, semana)),
    h('span', { class: 'fab-kpi' }, 'Tareas ', h('b', {}, D.tareas.filter(t => t.col !== 'hecho').length)));
}
let avisoEl = null;
function aviso(t, err = false) { if (avisoEl) { avisoEl.textContent = t; avisoEl.classList.toggle('err', err); } else console.log('[fábrica]', t); }

/* ---------------- CREAR: el asistente de un clic ---------------- */
const nuevaSesion = () => ({ dest: null, canal: 'jaggerbomb', tema: '', temas: [], voz: 'ninguna', vozBuf: null, vozBlob: null, clips: [], plan: null, pieza: null });
let S = nuevaSesion();
function vistaCrear() {
  let bGuion;
  const pasos = ['Destino', 'Tema', 'Voz', 'Guion', 'Vídeo', 'Paquete'];
  const paso = !S.dest ? 0 : !S.tema ? 1 : !S.plan ? 2 : !S.pieza?.videoOk ? 4 : 5;
  cuerpo.append(h('div', { class: 'fab-steps' }, pasos.map((p, i) => h('button', { type: 'button', class: 'fab-step' + (i === paso ? ' on' : i < paso ? ' ok' : ''), onclick: () => irPaso(i + 1) }, `${i + 1}. ${p}`))));
  if (S.irA) { const n = S.irA; S.irA = 0; setTimeout(() => irPaso(n), 60); }
  avisoEl = h('div', { class: 'fab-msg', 'aria-live': 'polite' });
  // 1. Destino
  const destinos = h('div', { class: 'fab-grid' }, Object.values(DESTINOS).map(d => h('button', { type: 'button', class: 'fab-dest', style: `--c:${d.color}`, 'aria-pressed': S.dest === d.id, onclick: () => { S.dest = d.id; S.plan = null; S.pieza = null; abrir('crear'); OFI.volar(fab.vistas[d.id]); } },
    h('i', {}, d.cuenta), h('b', {}, d.nombre), h('span', {}, d.resumen), h('span', {}, d.formato === 'vertical' ? `Vertical 9:16 · ${d.dur[0]}–${d.dur[1]} s` : 'Horizontal 16:9 · 8–15 min'))));
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, '1 · ¿Para dónde es?'), destinos,
    S.dest === 'largo' ? h('div', { class: 'fab-row' }, h('label', {}, 'Canal: '), h('select', { onchange: e => { S.canal = e.target.value; S.temas = []; } }, CANALES_LARGO.map(c => h('option', { value: c.id, selected: S.canal === c.id }, c.nombre)))) : null));
  if (!S.dest) return cuerpo.append(avisoEl);
  const D0 = DESTINOS[S.dest];
  // 2. Tema
  const inp = h('input', { type: 'text', placeholder: 'Escribe el tema… o pulsa «Sorpréndeme»', value: S.tema });
  inp.addEventListener('input', () => { S.tema = inp.value.trim(); if (typeof bGuion !== 'undefined') bGuion.disabled = !(S.tema && (!D0.clips || S.clips.length)); });
  inp.addEventListener('keydown', e => { if (e.key === 'Enter' && S.tema && !bGuion.disabled) fabricarGuion(bGuion); });
  const lista = h('div', { class: 'fab-grid' }, S.temas.map(t => h('button', { type: 'button', class: 'fab-chip', onclick: () => { S.tema = t.titulo; S.gancho = t.gancho; inp.value = t.titulo; bGuion.disabled = !(!D0.clips || S.clips.length); } }, t.titulo, h('small', {}, t.gancho || ''), t.porque ? h('small', {}, '↳ ' + t.porque) : null)));
  const bSorpresa = h('button', { type: 'button', class: 'fab-btn', onclick: async () => {
    bSorpresa.disabled = true; aviso('Buscando temas muy virales para ' + D0.nombre + '…');
    try {
      const yaHechos = D.piezas.filter(p => p.dest === S.dest).slice(0, 30).map(p => '- ' + p.tema).join('\n') || '(ninguno)';
      const r = await claude(`${ctxDestino(S.dest, S.canal)}\n\nERES el equipo de tendencias. Propón 6 temas MUY virales para este destino (de los que consiguen millones de likes), con un ángulo propio. Mezcla temas de actualidad (busca en internet lo que está funcionando ahora) y temas eternos. Nada de temas ya hechos:\n${yaHechos}\n\nDevuelve JSON: {"temas":[{"titulo":"...","gancho":"frase del primer segundo y medio","porque":"por qué puede ser viral, en 1 línea"}]}`, { json: true, web: true });
      S.temas = (r?.temas || []).slice(0, 6); if (!S.temas.length) throw new Error('No han llegado temas.'); abrir('crear'); aviso('Elige uno o escribe el tuyo.');
    } catch (e) { aviso(e.message, true); } finally { bSorpresa.disabled = false; } } }, '✨ Sorpréndeme');
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, '2 · ¿De qué va?'), h('div', { class: 'fab-row' }, inp, bSorpresa), S.temas.length ? lista : null));
  // 3. Voz y clips
  const opcion = (id, t, sub) => h('button', { type: 'button', class: 'fab-dest', style: '--c:#b38cff;min-height:80px', 'aria-pressed': S.voz === id, onclick: () => { S.voz = id; abrir('crear'); } }, h('b', {}, t), h('span', {}, sub));
  const vozCard = h('section', { class: 'fab-card' }, h('h3', {}, '3 · Voz'), h('div', { class: 'fab-grid' },
    opcion('ninguna', 'Sin voz', 'Texto en pantalla + música. Lo más rápido.'),
    opcion('micro', 'La leo yo', 'Teleprompter en pantalla y grabas con el micro.'),
    opcion('archivo', 'Subir audio', 'Una locución ya hecha (ElevenLabs, móvil…).')));
  if (S.voz === 'archivo') { const f = h('input', { type: 'file', accept: 'audio/*' }); f.onchange = async () => { const a = f.files[0]; if (a) { S.vozBlob = a; S.vozBuf = await decodificar(a); aviso(`Audio cargado: ${S.vozBuf.duration.toFixed(1)} s. El vídeo se ajusta a su duración.`); } }; vozCard.append(h('div', { class: 'fab-row' }, f, S.vozBuf ? h('span', { class: 'fab-tag' }, `${S.vozBuf.duration.toFixed(1)} s`) : null)); }
  if (S.voz === 'micro') vozCard.append(h('p', { class: 'm' }, 'Cuando el guion esté listo te saldrá el botón «Grabar mi voz» con el texto en grande.'));
  cuerpo.append(vozCard);
  if (D0.clips) {
    const f = h('input', { type: 'file', accept: 'video/*', multiple: true });
    f.onchange = async () => { S.clips = await Promise.all([...f.files].map(cargarClip)); abrir('crear'); };
    cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Tus clips'), h('p', { class: 'm' }, 'Los reels de @elputochriis solo se hacen con clips en los que sales tú. Se quedan en tu navegador: no se suben a ningún sitio. Recuerda: que no se te reconozca la cara y nada de tabaco a la vista.'),
      h('div', { class: 'fab-row' }, f, S.clips.length ? h('span', { class: 'fab-tag' }, `${S.clips.length} clips · ${S.clips.reduce((a, c) => a + c.duration, 0).toFixed(0)} s`) : null)));
  }
  // 4. Fabricar guion
  const puede = S.tema && (!D0.clips || S.clips.length);
  bGuion = h('button', { type: 'button', class: 'fab-btn go big', disabled: !puede, onclick: () => fabricarGuion(bGuion) }, S.plan ? '↻ Rehacer guion' : '⚡ Fabricar guion');
  cuerpo.append(h('div', { class: 'fab-row' }, bGuion, avisoEl));
  if (S.plan) pintarGuion();
}
async function decodificar(blob) { const ac = new (window.AudioContext || window.webkitAudioContext)(); const buf = await ac.decodeAudioData(await blob.arrayBuffer()); ac.close?.(); return buf; }
function cargarClip(file) {
  return new Promise((ok, ko) => { const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(file); v.onloadeddata = () => ok(v); v.onerror = () => ko(new Error('No puedo abrir ' + file.name)); });
}
async function fabricarGuion(btn) {
  btn.disabled = true; const D0 = DESTINOS[S.dest];
  try {
    const M = await motor(); fab.monitor(S.dest, 0, 'Escribiendo: ' + S.tema);
    const aprobado = S.pieza?.guionOficina ? `\nGUION YA APROBADO POR EL JEFE (úsalo como locución, palabra por palabra, repartido en planos):\n${S.pieza.guionOficina.slice(0, 12000)}` : '';
    const base = `${ctxDestino(S.dest, S.canal)}\n\n${M.GUIA_PLAN}\n\nTEMA: ${S.tema}${S.gancho ? `\nGANCHO PROPUESTO: ${S.gancho}` : ''}\nFORMATO: ${D0.formato}.${aprobado}`;
    const clipsTxt = S.clips.length ? `\nCLIPS DEL CREADOR DISPONIBLES (escena "clip", params.indice): ${S.clips.map((c, i) => `#${i} (${c.duration.toFixed(1)} s)`).join(', ')}. Úsalos en la mayoría de planos.` : '';
    let plan;
    if (S.dest === 'largo') {
      aviso('Elsa prepara la escaleta del vídeo largo…');
      const esc = await claude(`${base}\n\nPrimero la ESCALETA del vídeo largo (8–15 min). Devuelve JSON {"titulo":"...","estilo_musica":"...","actos":[{"titulo":"...","resumen":"qué se cuenta y qué bucle abre/cierra","minutos":2}]} con super gancho como primer acto.`, { json: true, web: true });
      if (!esc?.actos?.length) throw new Error('No ha llegado la escaleta.');
      const planos = [];
      for (let i = 0; i < esc.actos.length; i++) {
        const a = esc.actos[i]; aviso(`Escribiendo acto ${i + 1} de ${esc.actos.length}: ${a.titulo}…`); fab.monitor('largo', 1, `Acto ${i + 1}: ${a.titulo}`);
        const p = await claude(`${base}\n\nESCALETA COMPLETA: ${JSON.stringify(esc.actos.map(x => x.titulo))}\nESCRIBE SOLO EL ACTO ${i + 1}: «${a.titulo}» — ${a.resumen}. Unos ${a.minutos || 2} minutos de locución (≈${Math.round((a.minutos || 2) * 150)} palabras repartidas en los planos). Formato horizontal. "loop": false. Devuelve el JSON del plan SOLO con los planos de este acto.`, { json: true });
        planos.push(...(p?.planos || []));
      }
      plan = { titulo: esc.titulo, formato: 'horizontal', estilo_musica: esc.estilo_musica, loop: false, planos };
    } else {
      aviso('Escribiendo un guion de alta retención con bucle perfecto…');
      plan = await claude(`${base}${clipsTxt}\nDuración objetivo: ${D0.dur[0]}–${D0.dur[1]} s. Bucle perfecto obligatorio.\nDevuelve SOLO el JSON del plan.`, { json: true });
    }
    S.plan = M.normalizarPlan({ ...plan, formato: D0.formato });
    const previa = S.pieza && !S.pieza.videoOk ? S.pieza : null;
    S.pieza = { ...(previa || {}), id: previa?.id || uid(), dest: S.dest, canal: S.dest === 'largo' ? S.canal : null, tema: S.tema, titulo: S.plan.titulo || S.tema, estado: 'guion', creada: Date.now(), plan: S.plan };
    await guardarPieza(S.pieza); aviso('Guion listo. Revísalo, cambia lo que quieras y dale a «Ver vídeo».');
    S.irA = 4; abrir('crear');
  } catch (e) { aviso(e.message, true); } finally { btn.disabled = false; }
}
function irPaso(n) {
  const el = [...cuerpo.querySelectorAll('.fab-card h3')].find(x => x.textContent.trim().startsWith(n + ' ·'));
  el?.closest('.fab-card')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
}
function pintarGuion() {
  const D0 = DESTINOS[S.dest]; const card = h('section', { class: 'fab-card' });
  card.append(h('h3', {}, '4 · Guion'), h('p', { class: 'm' }, `${S.plan.planos.length} planos · música ${S.plan.estilo_musica || 'auto'}. Toca cualquier texto para cambiarlo.`));
  const lista = h('div', { style: 'display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto' });
  S.plan.planos.forEach((pl, i) => {
    const ta = h('textarea', { rows: 2 }); ta.value = pl.texto_voz || ''; ta.oninput = () => { pl.texto_voz = ta.value; };
    const ro = h('input', { type: 'text', value: pl.rotulo || '', placeholder: 'Rótulo (≤4 palabras)' }); ro.oninput = () => { pl.rotulo = ro.value; };
    lista.append(h('div', { class: 'fab-plano' }, h('span', {}, i + 1), h('div', {}, h('div', { class: 'meta' }, `${pl.escena} · ${(+pl.dur || 0).toFixed(1)} s${pl.efecto ? ' · ' + pl.efecto : ''}`), ta, ro)));
  });
  card.append(lista);
  const fb = h('input', { type: 'text', placeholder: 'Pide un cambio: «más gancho al principio», «más corto»…' });
  const bFb = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { if (!fb.value.trim()) return; bFb.disabled = true; aviso('Reescribiendo…');
    try { const M = await motor(); const p = await claude(`${ctxDestino(S.dest, S.canal)}\n\n${M.GUIA_PLAN}\n\nPLAN ACTUAL:\n${JSON.stringify(S.plan)}\n\nCAMBIO QUE PIDE EL JEFE: ${fb.value}\nDevuelve el plan completo corregido, SOLO JSON.`, { json: true });
      S.plan = M.normalizarPlan({ ...p, formato: D0.formato }); S.pieza.plan = S.plan; await guardarPieza(S.pieza); abrir('crear'); } catch (e) { aviso(e.message, true); } finally { bFb.disabled = false; } } }, 'Aplicar');
  card.append(h('div', { class: 'fab-row' }, fb, bFb));
  cuerpo.append(card);
  // 5. Vídeo
  const v = h('section', { class: 'fab-card' }, h('h3', {}, '5 · Vídeo'));
  const vert = D0.formato === 'vertical';
  const lienzo = h('canvas', { class: vert ? 'v' : 'h', width: vert ? 720 : 1280, height: vert ? 1280 : 720 });
  const zona = h('div', { class: 'fab-player' }, lienzo);
  const barra = h('div', { class: 'fab-bar' }, h('i')); const est = h('div', { class: 'fab-msg' });
  let prev = null, espejo = 0;
  const bVer = h('button', { type: 'button', class: 'fab-btn', onclick: async () => {
    try { const M = await motor(); prev?.destroy?.(); prev = M.crearPreview(S.plan, lienzo, { voz: S.vozBuf, clips: S.clips }); prev.play();
      clearInterval(espejo); espejo = setInterval(() => { if (!document.body.contains(lienzo)) { clearInterval(espejo); prev?.destroy?.(); return; } fab.pantalla(S.dest, lienzo); }, 140);
    } catch (e) { est.textContent = e.message; } } }, '▶ Ver vídeo');
  const bPausa = h('button', { type: 'button', class: 'fab-btn', onclick: () => prev?.pause?.() }, '❚❚');
  const bMicro = S.voz === 'micro' ? h('button', { type: 'button', class: 'fab-btn', onclick: () => teleprompter() }, S.vozBuf ? '🎙 Repetir mi voz' : '🎙 Grabar mi voz') : null;
  const bGrabar = h('button', { type: 'button', class: 'fab-btn go', onclick: () => grabarFinal(bGrabar, barra, est, zona) }, '● Fabricar vídeo final');
  v.append(zona, h('div', { class: 'fab-row' }, bVer, bPausa, bMicro, bGrabar), barra, est);
  if (S.voz !== 'ninguna' && !S.vozBuf) v.append(h('p', { class: 'm' }, 'Falta la voz: sin ella, el vídeo sale con texto en pantalla.'));
  cuerpo.append(v);
  if (S.pieza?._video) pintarResultado(zona);
  if (S.pieza?.videoOk) pintarPaquete();
}
async function grabarFinal(btn, barra, est, zona) {
  btn.disabled = true; const M = await motor(); const ab = new AbortController();
  const dur = M.estimarDuracion ? M.estimarDuracion(S.plan, S.vozBuf?.duration) : 0;
  est.textContent = `Grabando en tiempo real${dur ? ` (≈${Math.ceil(dur)} s)` : ''}. Deja esta pestaña abierta y visible.`;
  S.pieza.estado = 'vídeo'; await guardarPieza(S.pieza);
  const cv = document.createElement('canvas');
  zona.replaceChildren(cv); cv.className = DESTINOS[S.dest].formato === 'vertical' ? 'v' : 'h';
  const bStop = h('button', { type: 'button', class: 'fab-btn warn', onclick: () => ab.abort() }, 'Cancelar'); btn.after(bStop);
  try {
    let ult = 0;
    const r = await M.renderVideo(S.plan, { canvas: cv, voz: S.vozBuf, clips: S.clips, signal: ab.signal, onProgress: (p, m) => { barra.firstChild.style.width = (p * 100).toFixed(1) + '%'; if (m) est.textContent = m; const n = performance.now(); if (n - ult > 200) { ult = n; fab.pantalla(S.dest, cv); } } });
    S.pieza._video = r; S.pieza.videoOk = true; S.pieza.estado = 'listo'; S.pieza.dur = r.dur; S.pieza.mime = r.mime;
    if (OFI.assets) { try { const a = await OFI.assets.upload(new Blob([r.blob], { type: r.mime.split(';')[0] })); S.pieza.videoId = a.id; } catch (e) { /* sin permiso de subir: queda en el navegador */ } }
    S.irA = 6; await guardarPieza(S.pieza); est.textContent = `Vídeo listo · ${r.dur.toFixed(1)} s · ${(r.blob.size / 1048576).toFixed(1)} MB`;
    abrir('crear');
  } catch (e) { est.textContent = e.name === 'AbortError' ? 'Grabación cancelada.' : (e.message || 'Error al grabar.'); est.classList.add('err'); }
  finally { btn.disabled = false; bStop.remove(); }
}
function urlVideo(p) { if (p._video?.blob) return p._url || (p._url = URL.createObjectURL(p._video.blob)); if (p.videoId) return '/_blob/' + p.videoId; return null; }
function pintarResultado(zona) {
  const p = S.pieza; const url = urlVideo(p); if (!url) return;
  const vid = h('video', { src: url, controls: true, loop: true, playsinline: true, class: DESTINOS[p.dest].formato === 'vertical' ? 'v' : 'h' });
  zona.replaceChildren(vid);
}
async function bajar(blob, nombre) {
  const dl = OFI.hasRuntime ? await window.claude.use('downloads').catch(() => null) : null;
  if (dl) { try { await dl.save({ filename: nombre, data: blob }); return 'Guardado.'; } catch (e) { return e?.code === 'declined' ? 'Descarga cancelada.' : 'No se pudo descargar en esta vista.'; } }
  const a = h('a', { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); return 'Descargado.';
}
const ext = mime => /mp4/.test(mime || '') ? 'mp4' : 'webm';
const nombreArchivo = (p, sufijo) => `${p.dest}_${String(p.titulo || p.tema).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '_').slice(0, 40)}${sufijo}`;
async function blobVideo(p) { if (p._video?.blob) return p._video.blob; if (p.videoId) { const r = await fetch('/_blob/' + p.videoId); return await r.blob(); } return null; }
async function aDrive(blob, titulo, mime) {
  if (blob.size > 7.5 * 1048576) return 'Pesa más de 7,5 MB: descárgalo y súbelo a Drive a mano.';
  const mcp = await OFI.mcpPromise; if (!mcp) return 'Drive no está disponible en esta vista.';
  const b64 = await new Promise(ok => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(',')[1]); r.readAsDataURL(blob); });
  try { const folder = OFI.store?.drive?.id ? { parentId: OFI.store.drive.id } : {};
    await mcp.callTool('Google Drive', 'create_file', { title: titulo, base64Content: b64, contentMimeType: mime, disableConversionToGoogleType: true, ...folder }); return 'Subido a Drive.'; }
  catch (e) { return OFI.mcpFix ? OFI.mcpFix('Google Drive', e) : 'No se pudo subir a Drive.'; }
}
function pintarPaquete() {
  const p = S.pieza; const card = h('section', { class: 'fab-card' }, h('h3', {}, '6 · Paquete para publicar'));
  const msg = h('div', { class: 'fab-msg' });
  const bV = h('button', { type: 'button', class: 'fab-btn ok', onclick: async () => { const b = await blobVideo(p); msg.textContent = b ? await bajar(b, nombreArchivo(p, '.' + ext(p.mime))) : 'El vídeo ya no está en este navegador.'; } }, '⬇ Descargar vídeo');
  const bD = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { msg.textContent = 'Subiendo a Drive…'; const b = await blobVideo(p); msg.textContent = b ? await aDrive(b, nombreArchivo(p, '.' + ext(p.mime)), (p.mime || 'video/mp4').split(';')[0]) : 'El vídeo ya no está en este navegador.'; } }, '☁ Subir a Drive');
  card.append(h('div', { class: 'fab-row' }, bV, bD, msg));
  if (!p.paquete) {
    const bP = h('button', { type: 'button', class: 'fab-btn go', onclick: async () => { bP.disabled = true; msg.textContent = 'Preparando título, texto del post y miniaturas…';
      try { await hacerPaquete(p); abrir('crear'); } catch (e) { msg.textContent = e.message; } finally { bP.disabled = false; } } }, '✨ Título, texto y miniaturas');
    card.append(bP);
  } else {
    const k = p.paquete; const copia = t => h('button', { type: 'button', class: 'fab-btn', onclick: () => navigator.clipboard?.writeText(t).then(() => { msg.textContent = 'Copiado.'; }) }, 'Copiar');
    card.append(h('div', {}, h('span', { class: 'fab-tag' }, 'Título'), h('div', { class: 'fab-row' }, h('b', {}, k.titulo), copia(k.titulo))));
    const post = `${k.texto_post || ''}\n${(k.hashtags || []).join(' ')}`.trim();
    card.append(h('div', {}, h('span', { class: 'fab-tag' }, 'Texto del post'), h('div', { class: 'fab-row' }, h('span', { style: 'white-space:pre-wrap;flex:1' }, post), copia(post))));
    const minis = h('div', { class: 'fab-mini' }); card.append(minis); pintarMinis(p, minis, msg);
  }
  // Calendario
  const f = h('input', { type: 'date', value: p.fecha || huecoLibre(p.dest) }), t = h('input', { type: 'time', value: p.hora || DESTINOS[p.dest].hora });
  const bC = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { p.fecha = f.value; p.hora = t.value; p.estado = 'programado'; await guardarPieza(p); msg.textContent = `En el calendario para el ${fmtFecha(p.fecha)} a las ${p.hora}. Recuerda: lo subes tú y luego lo marcas como publicado.`; } }, '📅 Poner en el calendario');
  card.append(h('div', { class: 'fab-row' }, h('span', {}, 'Publicar:'), f, t, bC));
  card.append(h('div', { class: 'fab-row' }, h('button', { type: 'button', class: 'fab-btn', onclick: () => { S = nuevaSesion(); abrir('crear'); } }, '＋ Otra pieza')));
  cuerpo.append(card);
}
async function hacerPaquete(p) {
  const M = await motor();
  const k = await claude(`${ctxDestino(p.dest, p.canal)}\n\nPIEZA: ${p.tema}\nGUION: ${(p.plan?.planos || []).map(x => x.texto_voz).join(' ').slice(0, 3000)}\n\nPrepara el empaquetado para ${DESTINOS[p.dest].nombre}: título antiscroll (clickbait agresivo pero verdadero), texto del post y hashtags, y 3 conceptos de miniatura MUY distintos entre sí.\nEscenas posibles para la miniatura: ${M.ESCENAS.map(e => e.id).join(', ')}.\nDevuelve JSON {"titulo":"...","texto_post":"...","hashtags":["#..."],"miniaturas":[{"texto":"0-4 palabras","escena":"...","params":{},"paleta":["#hex","#hex"],"flecha":false,"circulo":false}]}`, { json: true });
  if (!k?.titulo) throw new Error('No ha llegado el paquete.');
  p.paquete = k; p.titulo = k.titulo; await guardarPieza(p);
}
async function pintarMinis(p, cont, msg) {
  const M = await motor(); const vert = DESTINOS[p.dest].formato === 'vertical';
  for (const [i, spec] of (p.paquete.miniaturas || []).entries()) {
    const fig = h('figure', {}, h('div', { class: 'fab-bar' }, h('i', { style: 'width:40%' }))); cont.append(fig);
    try { const b = await M.miniatura(spec, { ancho: vert ? 720 : 1280, alto: vert ? 1280 : 720, clips: S.clips });
      const url = URL.createObjectURL(b); fig.replaceChildren(h('img', { src: url, alt: spec.texto || 'Miniatura' }), h('figcaption', {}, `Opción ${String.fromCharCode(65 + i)} · ${spec.texto || ''}`),
        h('button', { type: 'button', class: 'fab-btn', onclick: async () => { msg.textContent = await bajar(b, nombreArchivo(p, `_mini_${String.fromCharCode(65 + i)}.png`)); } }, '⬇ Descargar'));
      if (i === 0) { const im = new Image(); im.onload = () => fab.pantalla(p.dest, im); im.src = url; }
    } catch (e) { fig.replaceChildren(h('figcaption', {}, 'No se pudo dibujar: ' + e.message)); }
  }
}
function huecoLibre(dest) {
  const d = new Date(); d.setDate(d.getDate() + 1);
  for (let i = 0; i < 60; i++) { const f = d.toISOString().slice(0, 10); if (!D.piezas.some(p => p.dest === dest && p.fecha === f)) return f; d.setDate(d.getDate() + 1); }
  return hoyISO();
}
// Teleprompter: el texto en grande, grabas tu voz y el vídeo se ajusta a ella
async function teleprompter() {
  try { localStorage.setItem('fab.reanudar', JSON.stringify({ id: S.pieza?.id, tele: true, t: Date.now() })); } catch (e) {}
  const texto = S.plan.planos.map(p => p.texto_voz).filter(Boolean);
  const caja = h('div', { class: 'txt' }, texto.map((t, i) => h('p', { 'data-i': i, style: 'margin:0 0 .6em' }, t)));
  const estado = h('div', { class: 'fab-msg' }, 'Pulsa «Empezar» y lee a tu ritmo. Pasa de frase tocando la pantalla o con la barra espaciadora.');
  const bEmp = h('button', { type: 'button', class: 'fab-btn go big' }, '● Empezar');
  const bFin = h('button', { type: 'button', class: 'fab-btn ok big', disabled: true }, '■ Terminar');
  const bSal = h('button', { type: 'button', class: 'fab-btn' }, 'Cerrar');
  const capa = h('div', { class: 'fab-tele' }, caja, estado, h('div', { class: 'fab-row' }, bEmp, bFin, bSal));
  document.body.append(capa);
  let rec = null, stream = null, trozos = [], actual = 0;
  const marcar = () => caja.querySelectorAll('p').forEach((p, i) => { p.style.opacity = i === actual ? 1 : i < actual ? 0.3 : 0.55; if (i === actual) { p.style.color = '#ffd84d'; p.scrollIntoView({ block: 'center' }); } else p.style.color = ''; });
  const siguiente = () => { if (!rec) return; actual = Math.min(texto.length - 1, actual + 1); marcar(); };
  caja.onclick = siguiente; const tecla = e => { if (e.code === 'Space') { e.preventDefault(); siguiente(); } }; document.addEventListener('keydown', tecla);
  const salir = () => { try { localStorage.removeItem('fab.reanudar'); } catch (e) {} document.removeEventListener('keydown', tecla); stream?.getTracks().forEach(t => t.stop()); capa.remove(); };
  bSal.onclick = () => { try { rec?.stop(); } catch (e) {} salir(); };
  bEmp.onclick = async () => {
    try { stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } }); }
    catch (e) { estado.textContent = e?.name === 'NotFoundError' ? 'No encuentro ningún micrófono.' : 'Acepta el permiso del micrófono. Si la página se recarga, vuelve a abrirse aquí sola: pulsa «Empezar» otra vez. Si tu app no deja usar el micro, usa «Subir audio».'; return; }
    trozos = []; rec = new MediaRecorder(stream); rec.ondataavailable = e => e.data.size && trozos.push(e.data);
    rec.onstop = async () => { const b = new Blob(trozos, { type: rec.mimeType }); try { S.vozBlob = b; S.vozBuf = await decodificar(b); estado.textContent = `Voz grabada: ${S.vozBuf.duration.toFixed(1)} s.`; S.pieza.estado = 'voz'; await guardarPieza(S.pieza); setTimeout(() => { salir(); abrir('crear'); }, 700); } catch (e) { estado.textContent = 'No he podido leer la grabación.'; } };
    rec.start(); actual = 0; marcar(); bEmp.disabled = true; bFin.disabled = false; estado.replaceChildren(h('span', { class: 'rec' }), 'Grabando…');
  };
  bFin.onclick = () => { bFin.disabled = true; rec?.stop(); };
  marcar();
}

/* ---------------- Secciones: piezas + instrucciones propias ---------------- */
function vistaSeccion(dest) {
  const D0 = DESTINOS[dest];
  const head = h('section', { class: 'fab-card', style: `border-color:${D0.color}55` }, h('div', { class: 'fab-row' }, h('h3', { style: `color:${D0.color}` }, `${D0.nombre} · ${D0.cuenta}`), h('button', { type: 'button', class: 'fab-btn go', style: 'margin-left:auto', onclick: () => { S = nuevaSesion(); S.dest = dest; abrir('crear'); } }, '⚡ Nueva pieza')), h('p', { class: 'm' }, D0.resumen));
  cuerpo.append(head);
  // Instrucciones (sin mezclar)
  const notas = (clave, titulo) => { const ta = h('textarea', { rows: 3, placeholder: 'Tus instrucciones para este destino. Mandan sobre todo lo demás.' }); ta.value = D.notas[clave] || ''; const ok = h('span', { class: 'fab-msg' });
    const b = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { D.notas[clave] = ta.value.trim(); await guardarNotas(); ok.textContent = 'Guardado. Se aplica desde la siguiente pieza.'; } }, 'Guardar');
    return h('div', {}, h('span', { class: 'fab-tag' }, titulo), ta, h('div', { class: 'fab-row' }, b, ok)); };
  const ins = h('section', { class: 'fab-card' }, h('h3', {}, 'Instrucciones de ' + D0.nombre));
  if (dest === 'largo') {
    let canal = S.canal || 'jaggerbomb'; const zona = h('div');
    const pintaCanal = () => { const c = CANALES_LARGO.find(x => x.id === canal); zona.replaceChildren(notas('largo:' + canal, 'Notas del jefe · ' + c.nombre), h('details', {}, h('summary', {}, 'Ver lo que lee el equipo para ' + c.nombre), h('pre', { class: 'ins' }, ctxDestino('largo', canal)))); };
    ins.append(h('select', { onchange: e => { canal = e.target.value; pintaCanal(); pintaLista(); } }, CANALES_LARGO.map(c => h('option', { value: c.id, selected: c.id === canal }, c.nombre))), zona); pintaCanal();
    var filtro = p => p.dest === 'largo' && (p.canal || 'jaggerbomb') === canal;
  } else { ins.append(notas(dest, 'Notas del jefe'), h('details', {}, h('summary', {}, 'Ver lo que lee el equipo'), h('pre', { class: 'ins' }, ctxDestino(dest)))); var filtro = p => p.dest === dest; }
  cuerpo.append(ins);
  const lista = h('section', { class: 'fab-card' }); cuerpo.append(lista);
  function pintaLista() {
    const ps = D.piezas.filter(filtro);
    lista.replaceChildren(h('h3', {}, `Piezas (${ps.length})`), ps.length ? null : h('p', { class: 'm' }, 'Todavía no hay piezas aquí. Pulsa «Nueva pieza».'), ...ps.map(p => filaPieza(p)));
  }
  pintaLista();
}
function filaPieza(p) {
  const est = h('span', { class: 'fab-est ' + (p.estado || '') }, p.estado || 'idea');
  const sel = h('select', { onclick: e => e.stopPropagation(), onchange: async e => { p.estado = e.target.value; await guardarPieza(p); est.textContent = p.estado; est.className = 'fab-est ' + p.estado; } }, ESTADOS.map(s => h('option', { value: s, selected: s === p.estado }, s)));
  const fila = h('div', { class: 'fab-pieza' + (S.resaltar === p.id ? ' resaltada' : ''), style: `--c:${COLOR[p.dest]}`, onclick: () => { S = { ...nuevaSesion(), dest: p.dest, canal: p.canal || 'jaggerbomb', tema: p.tema, plan: p.plan, pieza: p }; abrir('crear'); } },
    h('div', { class: 'ph' }), h('div', {}, h('b', {}, p.titulo || p.tema), h('small', {}, `${DESTINOS[p.dest]?.nombre || ''}${p.canal ? ' · ' + (CANALES_LARGO.find(c => c.id === p.canal)?.nombre || '') : ''}${p.fecha ? ' · ' + fmtFecha(p.fecha) + ' ' + (p.hora || '') : ''}`)),
    h('div', { style: 'display:flex;flex-direction:column;gap:4px;align-items:flex-end' }, est, sel));
  if (p.hueco && p.estado === 'programado') fila.children[1].append(h('small', { class: 'hueco' }, '📦 ' + huecoTexto(p.hueco)));
  if (S.resaltar === p.id) { S.resaltar = null; setTimeout(() => fila.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80); }
  return fila;
}

/* ---------------- Almacén ---------------- */
const ORDEN_EST = { listo: 0, programado: 1, publicado: 2 };
function vistaAlmacen() {
  const ps = D.piezas.filter(p => ORDEN_EST[p.estado] !== undefined);
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Almacén de contenido'),
    h('p', { class: 'm' }, 'Cada vídeo es un palet. Los listos esperan en la zona de expedición junto a la paletizadora; al programarlos, un torito los guarda en su pasillo (TikTok 1, Reels 2, Shorts 3, Largo 4) y, al publicarlos, salen por su muelle. Toca un palet en la nave para abrir su pieza.'),
    h('div', { class: 'fab-row' }, ...[['almacen', 'Ver la nave'], ['muelles', 'Muelles'], ['cintas', 'Cintas y paletizadora']].map(([v, t]) => h('button', { type: 'button', class: 'fab-btn', onclick: () => fab?.vistas[v] && OFI.volar(fab.vistas[v]) }, t)))));
  for (const [dest, z] of Object.entries(ZONAS)) {
    const mios = ps.filter(p => p.dest === dest).sort((a, b) => (ORDEN_EST[a.estado] - ORDEN_EST[b.estado]) || String(a.fecha || '').localeCompare(String(b.fecha || '')));
    cuerpo.append(h('section', { class: 'fab-card', style: `--c:${z.color}` }, h('h3', {}, `Pasillo ${z.pasillo} · ${z.nombre} · muelle ${z.muelle}`),
      mios.length ? null : h('p', { class: 'm' }, 'Vacío.'), ...mios.map(p => filaPieza(p))));
  }
}
function abrirPieza(id) { const p = D.piezas.find(x => x.id === id); if (!p) return; S.resaltar = id; abrir(p.dest); }
// Huecos de estantería: cada pieza programada tiene el suyo en el pasillo de su destino
function asignarHuecos() {
  const ocup = new Set(); const cambios = [];
  for (const p of D.piezas) {
    if (p.estado !== 'programado') { if (p.hueco && p.estado !== 'publicado') { delete p.hueco; cambios.push(p); } continue; }
    if (p.hueco && !ocup.has(p.hueco) && p.hueco.split('-')[0] && ZONAS[p.dest]?.caras.includes(p.hueco.split('-')[0])) { ocup.add(p.hueco); continue; }
    p.hueco = null;
  }
  for (const p of D.piezas) if (p.estado === 'programado' && !p.hueco) { p.hueco = huecoEstante(p.dest, ocup); if (p.hueco) ocup.add(p.hueco); cambios.push(p); }
  for (const p of cambios) { if (db) { const { id, _video, _mini, _url, ...d } = p; db.collection('fab_piezas').doc(id).set(limpio(d)).catch(() => {}); } }
  if (cambios.length && !db) local();
}

/* ---------------- Miniaturas ---------------- */
function vistaMiniaturas() {
  let dest = 'shorts', canal = 'jaggerbomb', foto = null;
  const card = h('section', { class: 'fab-card' }, h('h3', {}, 'Generador de miniaturas'), h('p', { class: 'm' }, 'Escribe el título del vídeo: Mía propone 3 portadas distintas en 3D, legibles en pequeño. Gratis, sin créditos.'));
  const sd = h('select', { onchange: e => { dest = e.target.value; sc.style.display = dest === 'largo' ? '' : 'none'; } }, Object.values(DESTINOS).map(d => h('option', { value: d.id, selected: d.id === dest }, d.nombre)));
  const sc = h('select', { style: 'display:none', onchange: e => { canal = e.target.value; } }, CANALES_LARGO.map(c => h('option', { value: c.id }, c.nombre)));
  const tit = h('input', { type: 'text', placeholder: 'Título o tema del vídeo' });
  const ff = h('input', { type: 'file', accept: 'image/*' }); ff.onchange = () => { const f = ff.files[0]; if (!f) return; const im = new Image(); im.onload = () => { foto = im; }; im.src = URL.createObjectURL(f); };
  const msg = h('div', { class: 'fab-msg' }); const res = h('div', { class: 'fab-mini' });
  const b = h('button', { type: 'button', class: 'fab-btn go', onclick: async () => {
    if (!tit.value.trim()) return; b.disabled = true; msg.textContent = 'Mía está pensando 3 portadas…'; res.replaceChildren(); fab.monitor('mini', 0, 'Portada: ' + tit.value);
    try { const M = await motor();
      const r = await claude(`${ctxDestino(dest, canal)}\n\nERES Mía, directora de miniaturas. Vídeo: «${tit.value}». Diseña 3 miniaturas MUY distintas (un foco dominante, 0–4 palabras enormes, contraste alto, legible a 160 px, curiosidad máxima sin mentir). Escenas posibles: ${M.ESCENAS.map(e => e.id).join(', ')}.\nDevuelve JSON {"miniaturas":[{"texto":"...","escena":"...","params":{},"paleta":["#hex","#hex"],"flecha":false,"circulo":false,"idea":"por qué funciona"}]}`, { json: true });
      const vert = DESTINOS[dest].formato === 'vertical';
      for (const [i, spec] of (r?.miniaturas || []).slice(0, 3).entries()) {
        let blob = await M.miniatura(spec, { ancho: vert ? 720 : 1280, alto: vert ? 1280 : 720 });
        if (foto) blob = await conFoto(blob, foto, spec, vert);
        const url = URL.createObjectURL(blob);
        res.append(h('figure', {}, h('img', { src: url, alt: spec.texto || '' }), h('figcaption', {}, `${String.fromCharCode(65 + i)} · ${spec.idea || ''}`), h('button', { type: 'button', class: 'fab-btn', onclick: async () => { msg.textContent = await bajar(blob, `miniatura_${String.fromCharCode(65 + i)}.png`); } }, '⬇ Descargar')));
        if (i === 0) { const im = new Image(); im.onload = () => fab.pantalla('mini', im); im.src = url; }
      }
      msg.textContent = 'Listas. Elige la A, B o C (o pídeme otra tanda).';
    } catch (e) { msg.textContent = e.message; } finally { b.disabled = false; } } }, '✨ Crear 3 miniaturas');
  card.append(h('div', { class: 'fab-row' }, sd, sc), h('div', { class: 'fab-row' }, tit, b), h('div', { class: 'fab-row' }, h('span', { class: 'm' }, 'Foto de fondo opcional (se queda en tu navegador):'), ff), msg, res);
  cuerpo.append(card);
}
// Mezcla una foto propia como fondo, con la miniatura 3D encima en modo «pantalla» y el texto intacto
async function conFoto(blob, foto, spec, vert) {
  const W = vert ? 720 : 1280, H = vert ? 1280 : 720; const c = h('canvas', { width: W, height: H }); const g = c.getContext('2d');
  const k = Math.max(W / foto.width, H / foto.height); g.drawImage(foto, (W - foto.width * k) / 2, (H - foto.height * k) / 2, foto.width * k, foto.height * k);
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, 'rgba(0,0,0,.15)'); gr.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  const im = await createImageBitmap(blob); g.globalCompositeOperation = 'screen'; g.globalAlpha = 0.55; g.drawImage(im, 0, 0, W, H); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
  const t = String(spec.texto || '').toUpperCase(); if (t) { g.font = `900 ${Math.round(H * 0.15)}px "Arial Black", Impact, sans-serif`; g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = H * 0.025; g.strokeStyle = '#000'; g.strokeText(t, W / 2, H * 0.82); g.fillStyle = '#ffd84d'; g.fillText(t, W / 2, H * 0.82); }
  return await new Promise(ok => c.toBlob(ok, 'image/png'));
}

/* ---------------- Calendario ---------------- */
let semana = 0;
function vistaCalendario() {
  const lunes = new Date(); lunes.setHours(12, 0, 0, 0); lunes.setDate(lunes.getDate() - ((lunes.getDay() + 6) % 7) + semana * 7);
  const card = h('section', { class: 'fab-card' }, h('div', { class: 'fab-row' }, h('h3', {}, 'Calendario de publicación'),
    h('button', { type: 'button', class: 'fab-btn', style: 'margin-left:auto', onclick: () => { semana--; abrir('calendario'); } }, '‹'), h('button', { type: 'button', class: 'fab-btn', onclick: () => { semana = 0; abrir('calendario'); } }, 'Hoy'), h('button', { type: 'button', class: 'fab-btn', onclick: () => { semana++; abrir('calendario'); } }, '›')),
    h('p', { class: 'm' }, 'Horas base: TikTok 13:00 · Shorts 13:00 · Reels 19:00 · Largo 18:00. Lo subes tú (o Muse cuando se lo pidas) y lo marcas como publicado.'));
  const cal = h('div', { class: 'fab-cal' });
  for (let d = 0; d < 7; d++) {
    const f = new Date(lunes); f.setDate(lunes.getDate() + d); const iso = f.toISOString().slice(0, 10);
    const its = D.piezas.filter(p => p.fecha === iso).sort((a, b) => String(a.hora).localeCompare(String(b.hora)));
    cal.append(h('div', { class: iso === hoyISO() ? 'hoy' : '' }, h('h4', {}, f.toLocaleDateString('es-ES', { weekday: 'short', day: 'numeric' }).toUpperCase()),
      ...its.map(p => h('div', { class: 'it', style: `--c:${COLOR[p.dest]}`, onclick: () => { S = { ...nuevaSesion(), dest: p.dest, canal: p.canal || 'jaggerbomb', tema: p.tema, plan: p.plan, pieza: p }; abrir('crear'); } }, h('b', {}, `${p.hora || ''} ${DESTINOS[p.dest]?.nombre || ''}`), h('div', {}, p.titulo || p.tema), h('small', {}, p.estado))),
      its.length ? null : h('small', { style: 'color:#5d6684' }, 'Hueco libre')));
  }
  card.append(cal); cuerpo.append(card);
  const listos = D.piezas.filter(p => p.estado === 'listo' && !p.fecha);
  if (listos.length) cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Listos sin fecha'), ...listos.map(filaPieza)));
}

/* ---------------- Tareas ---------------- */
function vistaTareas() {
  const inp = h('input', { type: 'text', placeholder: 'Nueva tarea…' });
  const quien = h('select', {}, h('option', { value: '' }, 'Sin asignar'), ...equipo().map(e => h('option', { value: e.id }, e.nombre)));
  const add = async () => { if (!inp.value.trim()) return; await guardarTarea({ id: uid(), titulo: inp.value.trim(), quien: quien.value, col: 'pendiente', creada: Date.now() }); abrir('tareas'); };
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') add(); });
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Tareas del equipo'), h('div', { class: 'fab-row' }, inp, quien, h('button', { type: 'button', class: 'fab-btn go', onclick: add }, 'Añadir'))));
  const cols = [['pendiente', 'Pendiente'], ['curso', 'En curso'], ['hecho', 'Hecho']];
  cuerpo.append(h('div', { class: 'fab-kanban' }, cols.map(([c, t]) => h('div', {}, h('h3', {}, t), ...D.tareas.filter(x => x.col === c).map(x => {
    const e = equipo().find(m => m.id === x.quien);
    return h('div', { class: 'fab-tarea' }, h('span', {}, x.titulo), e ? h('small', {}, '→ ' + e.nombre) : null, h('div', { class: 'fab-row' },
      c !== 'pendiente' ? h('button', { type: 'button', class: 'fab-btn', onclick: async () => { x.col = cols[cols.findIndex(k => k[0] === c) - 1][0]; await guardarTarea(x); abrir('tareas'); } }, '←') : null,
      c !== 'hecho' ? h('button', { type: 'button', class: 'fab-btn', onclick: async () => { x.col = cols[cols.findIndex(k => k[0] === c) + 1][0]; await guardarTarea(x); abrir('tareas'); } }, '→') : null,
      e && c !== 'hecho' ? h('button', { type: 'button', class: 'fab-btn', onclick: () => { chatActual = e.id; abrir('chats'); setTimeout(() => enviar(`Encárgate de esta tarea y dime el resultado: «${x.titulo}»`), 50); } }, 'Hazla') : null,
      h('button', { type: 'button', class: 'fab-btn warn', onclick: async () => { await borrarTarea(x); abrir('tareas'); } }, '✕')));
  })))));
}

/* ---------------- Chats con todo el equipo ---------------- */
function equipo() {
  const of = (OFI.workers || []).map(w => ({ id: w.id, nombre: w.name, puesto: w.role, ai: w.ai, zona: 'Oficina' }));
  return [{ id: 'nyx', nombre: 'Nyx', puesto: 'Directora', ai: 'claude', zona: 'Dirección' }, ...PLANTILLA.map(p => ({ id: p.id, nombre: p.nombre, puesto: p.puesto, ai: 'claude', zona: 'Fábrica' })), ...of];
}
const AICOL = { claude: '#e0835c', gemini: '#6c9bff', chatgpt: '#22b58c' };
let chatActual = 'nyx', hiloEl = null, chatWeb = false;
function vistaChats() {
  const eq = equipo(); const lista = h('div', { class: 'lista' });
  for (const e of eq) lista.append(h('button', { type: 'button', 'aria-pressed': e.id === chatActual, onclick: () => { chatActual = e.id; abrir('chats'); } },
    h('span', { class: 'fab-av', style: `background:${AICOL[e.ai] || '#999'}` }, e.nombre[0]), h('span', {}, e.nombre, h('small', {}, `${e.puesto}${e.ai !== 'claude' ? ' · ' + (e.ai === 'gemini' ? 'Gemini' : 'ChatGPT') + ' (reserva)' : ''}`))));
  const e = eq.find(x => x.id === chatActual) || eq[0];
  hiloEl = h('div', { class: 'fab-msgs' });
  const inp = h('textarea', { rows: 2, placeholder: `Escribe a ${e.nombre}…` });
  inp.addEventListener('keydown', ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); const t = inp.value.trim(); if (t) { inp.value = ''; enviar(t); } } });
  const web = h('label', { class: 'm', style: 'display:flex;gap:6px;align-items:center' }, h('input', { type: 'checkbox', checked: chatWeb, onchange: ev => { chatWeb = ev.target.checked; } }), 'Buscar en internet');
  const b = h('button', { type: 'button', class: 'fab-btn go', onclick: () => { const t = inp.value.trim(); if (t) { inp.value = ''; enviar(t); } } }, 'Enviar');
  const borrar = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { D.chats[e.id] = []; await guardarChat(e.id); abrir('chats'); } }, 'Nueva conversación');
  cuerpo.append(h('div', { class: 'fab-chat' }, lista, h('div', { class: 'fab-hilo' }, h('div', { class: 'fab-row' }, h('b', {}, `${e.nombre} · ${e.puesto}`), h('span', { style: 'margin-left:auto' }), borrar), hiloEl, inp, h('div', { class: 'fab-row' }, web, h('span', { style: 'flex:1' }), b))));
  cargarChat(e.id).then(pintarHilo);
}
function pintarHilo() {
  if (!hiloEl) return; const m = D.chats[chatActual] || [];
  hiloEl.replaceChildren(...(m.length ? m.map(x => burbuja(x)) : [h('div', { class: 'fab-b sis' }, 'Pídele lo que quieras: ideas, guiones, revisar un texto, crear tareas o empezar una pieza en la fábrica.')]));
  hiloEl.scrollTop = hiloEl.scrollHeight;
}
function burbuja(x) {
  const b = h('div', { class: 'fab-b ' + (x.de === 'yo' ? 'yo' : x.de === 'sis' ? 'sis' : 'el') }, x.texto);
  if (x.fuentes?.length) b.append(h('div', { style: 'margin-top:6px;font-size:11.5px' }, ...x.fuentes.filter(f => /^https?:\/\//.test(f.url)).slice(0, 5).map(f => h('div', {}, '↗ ', h('a', { href: f.url, target: '_blank', rel: 'noopener' }, f.title || f.url)))));
  return b;
}
function persona(e) {
  const formacion = OFI.formacion?.[e.id] || '';
  const piezas = D.piezas.slice(0, 15).map(p => `- [${p.estado}] ${DESTINOS[p.dest]?.nombre}: ${p.titulo || p.tema}${p.fecha ? ` (${p.fecha} ${p.hora || ''})` : ''}`).join('\n') || '(ninguna todavía)';
  const tareas = D.tareas.filter(t => t.col !== 'hecho').slice(0, 15).map(t => `- ${t.titulo}${t.quien ? ' → ' + t.quien : ''}`).join('\n') || '(ninguna)';
  return `Eres ${e.nombre}, ${e.puesto} en «La oficina de Jager», una empresa de contenido con empleados IA. Hablas con Jager (Christian), tu jefe, por el chat interno de la oficina. ${e.id === 'nyx' ? 'Eres la directora: coordinas a todo el equipo, eres segura, directa y resolutiva.' : ''}
${formacion}
Responde en castellano de España, claro y paso a paso, sin relleno. Si te pide algo que puede hacer la fábrica, hazlo con tus herramientas (crear tareas, empezar piezas) en vez de solo explicarlo.
LA FÁBRICA tiene 4 destinos separados (nunca los mezcles): ${Object.values(DESTINOS).map(d => `${d.nombre} (${d.cuenta}): ${d.resumen}`).join(' · ')}. Canales de vídeo largo: ${CANALES_LARGO.map(c => c.nombre).join(', ')}.
${NORMAS_COMUNES}
ESTADO ACTUAL — Piezas:\n${piezas}\nTareas abiertas:\n${tareas}\nFecha de hoy: ${new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}.`;
}
const HERRAMIENTAS = () => [
  { name: 'crear_tarea', description: 'Crea una tarea en el tablero de la oficina.', inputSchema: { type: 'object', properties: { titulo: { type: 'string' }, quien: { type: 'string', description: 'id del empleado: ' + equipo().map(e => e.id).join(', ') } }, required: ['titulo'] },
    execute: async ({ titulo, quien }) => { await guardarTarea({ id: uid(), titulo, quien: quien || '', col: 'pendiente', creada: Date.now() }); return { ok: true }; } },
  { name: 'nueva_pieza', description: 'Empieza una pieza de contenido en la fábrica (queda como idea, el jefe la fabrica con un clic).', inputSchema: { type: 'object', properties: { destino: { type: 'string', enum: Object.keys(DESTINOS) }, tema: { type: 'string' }, canal: { type: 'string', description: 'solo para largo: ' + CANALES_LARGO.map(c => c.id).join(', ') } }, required: ['destino', 'tema'] },
    execute: async ({ destino, tema, canal }) => { if (!DESTINOS[destino]) return { error: 'destino desconocido' }; const p = { id: uid(), dest: destino, canal: destino === 'largo' ? (canal || 'jaggerbomb') : null, tema, titulo: tema, estado: 'idea', creada: Date.now() }; await guardarPieza(p); return { ok: true, id: p.id }; } },
  { name: 'listar_piezas', description: 'Lista las piezas de un destino con su estado y fecha.', inputSchema: { type: 'object', properties: { destino: { type: 'string' } } },
    execute: async ({ destino }) => D.piezas.filter(p => !destino || p.dest === destino).slice(0, 30).map(p => ({ id: p.id, destino: p.dest, titulo: p.titulo || p.tema, estado: p.estado, fecha: p.fecha || null, hora: p.hora || null })) },
  { name: 'programar_pieza', description: 'Pone fecha y hora de publicación a una pieza (estado programado). Solo si el jefe lo pide.', inputSchema: { type: 'object', properties: { id: { type: 'string' }, fecha: { type: 'string', description: 'AAAA-MM-DD' }, hora: { type: 'string', description: 'HH:MM' } }, required: ['id', 'fecha'] },
    execute: async ({ id, fecha, hora }) => { const p = D.piezas.find(x => x.id === id); if (!p) return { error: 'no existe' }; p.fecha = fecha; p.hora = hora || DESTINOS[p.dest].hora; p.estado = 'programado'; await guardarPieza(p); return { ok: true }; } },
  { name: 'ver_instrucciones', description: 'Devuelve las instrucciones completas de un destino (y canal, si es largo).', inputSchema: { type: 'object', properties: { destino: { type: 'string' }, canal: { type: 'string' } }, required: ['destino'] },
    execute: async ({ destino, canal }) => ctxDestino(destino, canal).slice(0, 6000) },
];
async function enviar(texto) {
  const e = equipo().find(x => x.id === chatActual) || equipo()[0]; const id = e.id;
  const msgs = await cargarChat(id); msgs.push({ de: 'yo', texto, t: Date.now() }); pintarHilo();
  const resp = { de: e.id, texto: '…', t: Date.now() }; msgs.push(resp); pintarHilo(); const bur = hiloEl?.lastChild;
  try {
    if (e.ai !== 'claude') {
      if (!(OFI.serverReady?.() && OFI.srvCaps?.()?.[e.ai])) throw new Error(`${e.nombre} usa ${e.ai === 'gemini' ? 'Gemini' : 'ChatGPT'} y es de reserva: necesita el servidor de la oficina con su clave (Ajustes → Conexiones). Mientras, habla con cualquier compañero Claude.`);
      resp.texto = (await OFI.askServer(e.ai, `${persona(e)}\n\nConversación:\n${msgs.slice(-12, -1).map(m => `${m.de === 'yo' ? 'Jager' : e.nombre}: ${m.texto}`).join('\n')}\n${e.nombre}:`, 'default', false)) || 'Sin respuesta.';
    } else {
      const s = await OFI.samplePromise; if (!s) throw new Error('Claude no está disponible en esta vista. Abre la oficina en claude.ai.');
      const hist = msgs.slice(-21, -1).filter(m => m.de !== 'sis').map(m => ({ role: m.de === 'yo' ? 'user' : 'assistant', content: m.texto }));
      const unidos = []; for (const m of hist) { if (unidos.length && unidos[unidos.length - 1].role === m.role) unidos[unidos.length - 1].content += '\n\n' + m.content; else unidos.push({ ...m }); }
      while (unidos.length && unidos[0].role !== 'user') unidos.shift();
      unidos[0] = { role: 'user', content: `${persona(e)}\n\n---\n${unidos[0].content}` }; hist.length = 0; hist.push(...unidos);
      let puedeWeb = false; if (chatWeb) { try { puedeWeb = !!(await s.limits?.())?.webSearch; } catch (er) {} }
      const onText = ({ text }) => { resp.texto = text; if (bur) bur.textContent = text; if (hiloEl) hiloEl.scrollTop = hiloEl.scrollHeight; };
      let r = null;
      if (puedeWeb) { try { r = await s(hist, { cache: false, modelTier: 'default', webSearch: true, onText }); } catch (er) { if (er?.code === 'rate_limited') throw er; } }
      if (!r) r = await s(hist, { cache: false, modelTier: 'default', tools: HERRAMIENTAS(), onText });
      resp.texto = r.text || resp.texto; if (r.sources?.length) resp.fuentes = r.sources;
    }
  } catch (er) { resp.de = 'sis'; resp.texto = er?.code === 'rate_limited' ? 'Has llegado al límite de uso de Claude por ahora. Prueba en un rato.' : (er?.message || 'No ha respondido.'); }
  await guardarChat(id); if (chatActual === id) pintarHilo(); pintarKpis();
}

/* ---------------- 3D: pantallas y monitores reflejan el trabajo real ---------------- */
function sincronizar3D() {
  if (!fab) return;
  asignarHuecos();
  fab.almacen?.inventario(D.piezas.filter(p => ['listo', 'programado', 'publicado'].includes(p.estado)).sort((a, b) => (b.upd || 0) - (a.upd || 0)).map(p => ({ id: p.id, dest: p.dest, titulo: p.titulo || p.tema, fecha: p.fecha, hora: p.hora, estado: p.estado, hueco: p.hueco })));
  fab.parrilla(D.piezas.filter(p => p.fecha).map(p => ({ fecha: p.fecha + 'T12:00', hora: p.hora, titulo: p.titulo || p.tema, estado: p.estado, seccion: p.dest })));
  for (const s of SECCIONES) { const ps = D.piezas.filter(p => p.dest === s.id); ps.slice(0, 3).forEach((p, i) => fab.monitor(s.id, i, `${p.estado.toUpperCase()} · ${p.titulo || p.tema}`)); }
}

/* ---------------- Arranque ---------------- */
export async function iniciar(ofi) {
  OFI = ofi;
  try { FICHAS = await (await fetch(new URL('./fichas.json', import.meta.url))).json(); } catch (e) { FICHAS = {}; }
  fab = crearFabrica({ scene: OFI.scene, makeCharacter: OFI.makeCharacter, sky: OFI.sky, drop: OFI.drop });
  OFI.fabrica = fab;
  // Tocar un palet en la nave abre su pieza
  const lienzo3D = OFI.renderer?.domElement; let pd = null;
  lienzo3D?.addEventListener('pointerdown', e => { pd = [e.clientX, e.clientY]; });
  lienzo3D?.addEventListener('pointerup', e => {
    if (!pd || Math.hypot(e.clientX - pd[0], e.clientY - pd[1]) > 6 || !fab.almacen) return;
    const r = lienzo3D.getBoundingClientRect(); const ndc = new OFI.THREE.Vector2(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
    const id = fab.almacen.pick(ndc, OFI.camera); if (id) abrirPieza(id);
  });
  // La Sala YouTube manda aquí los vídeos largos aprobados: entran como pieza del canal con su guion
  OFI.fabricaPieza = async ({ canal, tema, titulo, guion }) => {
    const c = CANALES_LARGO.find(x => x.id === canal) ? canal : 'jaggerbomb';
    await guardarPieza({ id: uid(), dest: 'largo', canal: c, tema, titulo: titulo || tema, estado: 'idea', creada: Date.now(), guionOficina: guion || '' });
  };
  let t0 = performance.now();
  (function bucle() { const n = performance.now(); try { fab.update(Math.min(0.1, (n - t0) / 1000)); } catch (e) {} t0 = n; requestAnimationFrame(bucle); })();
  montarUI(); await cargarDatos(); pintarKpis(); sincronizar3D();
  if (OFI.hasRuntime) window.claude.use('assets').then(a => { OFI.assets = a; }).catch(() => {});
  const q = new URLSearchParams(location.search).get('fabrica'); if (q) abrir(q === '1' ? 'crear' : q);
  // Tras aceptar el micro la página se recarga: volvemos a la pieza y al teleprompter
  try { const r = JSON.parse(localStorage.getItem('fab.reanudar') || 'null'); const p = r && Date.now() - r.t < 10 * 60e3 && D.piezas.find(x => x.id === r.id);
    if (p?.plan) { S = { ...nuevaSesion(), dest: p.dest, canal: p.canal || 'jaggerbomb', tema: p.tema, plan: p.plan, pieza: p, voz: 'micro' }; abrir('crear'); if (r.tele) teleprompter(); } } catch (e) {}
  return { abrir, fab };
}
