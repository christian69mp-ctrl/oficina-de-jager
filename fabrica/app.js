// Mega Fábrica de contenido: estudio de creación, chats con el equipo, tareas, calendario y miniaturas.
// Todo piensa con Claude a través de la página (tu plan de claude.ai) y todo se fabrica en tu navegador.
import { simplificarMateriales, precompilar } from './rendimiento.js';
import { crearFabrica, SECCIONES, PLANTILLA, huecoLibre as huecoEstante, huecoTexto, ZONAS, FASES } from './edificio.js';
import { analisisTecnico, revisarPlan, revisarNormas, promptViral, veredicto, UMBRAL } from './calidad.js';
import { DESTINOS, CANALES_LARGO, NORMAS_COMUNES, contexto } from './canales.js';
import { AGENTES, SKILLS, promptAgente, resumenPiezas } from './agentes.js';

let OFI, fab, motorP = null, FICHAS = {};
let MOTOR_TECNICAS = null;
const motor = () => motorP || (motorP = import('./motor.js').then(m => { MOTOR_TECNICAS = m.TECNICAS_3D; return m; }));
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
const ESTADOS = ['idea', 'guion', 'voz', 'vídeo', 'calidad', 'retrabajo', 'listo', 'muelle', 'programado', 'publicado'];   // muelle = delante del muelle, ficha enviada a Muse, esperando que confirme
// Pasa a empaquetado y calendario si el control lo ha dado por apto, si lo has aprobado tú o si es de antes del control
const qcOk = p => !!(p && (p.qc?.apto || p.qc?.forzado || (['listo', 'muelle', 'programado', 'publicado'].includes(p.estado) && !p.qc)));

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
  // flujo nuevo: «programado» solo cuando Muse lo confirma. Las que estaban programadas sin confirmar vuelven al muelle.
  for (const p of D.piezas) if (p.estado === 'programado' && !p.muse?.confirmado) { p.estado = 'muelle'; guardarPieza(p).catch(() => {}); }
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


/* ---------------- Agentes multiskill por plataforma ---------------- */
let agenteSel = 'tiktok'; const skillsSel = new Set(['gancho', 'retencion', 'titulos']); let agenteOcupado = false;
function vistaAgentes() {
  const A = AGENTES[agenteSel]; const guardado = D.notas.agentes?.[agenteSel];
  const fichas = h('div', { class: 'fab-grid' }, Object.values(AGENTES).map(a => h('button', { type: 'button', class: 'fab-dest', style: `--c:${a.color}`, 'aria-pressed': String(a.id === agenteSel), onclick: () => { agenteSel = a.id; abrir('agentes'); } },
    h('b', {}, `${a.icono} ${a.nombre}`), h('small', {}, a.rol))));
  const chips = h('div', { class: 'fab-row fab-wrap' }, SKILLS.map(k => h('button', { type: 'button', class: 'fab-chip', 'aria-pressed': String(skillsSel.has(k.id)), title: k.pide,
    onclick: e => { skillsSel.has(k.id) ? skillsSel.delete(k.id) : skillsSel.add(k.id); e.currentTarget.setAttribute('aria-pressed', skillsSel.has(k.id)); } }, `${k.icono} ${k.nombre}`)));
  const out = h('div', {});
  const lanzar = async (ids, etiqueta) => {
    if (agenteOcupado) return; if (!ids.length) return aviso('Marca al menos una skill.', true);
    agenteOcupado = true; aviso(`${A.nombre} está revisando (${etiqueta})…`); out.replaceChildren(h('p', { class: 'm' }, `${A.nombre} está trabajando…`));
    try {
      const dest = agenteSel, ctx = ctxDestino(dest, dest === 'largo' ? S.canal : null);
      const res = await claude(promptAgente(dest, ids, { ctx, piezas: resumenPiezas(D.piezas, dest) }), { json: true, web: ids.includes('tendencias'), tier: 'default' });
      if (!res || !Array.isArray(res.mejoras)) throw new Error('Respuesta sin mejoras.');
      D.notas.agentes = { ...(D.notas.agentes || {}), [dest]: { t: Date.now(), skills: ids, res } }; await guardarNotas();
      aviso(`${A.nombre}: ${res.mejoras.length} mejoras.`); if (agenteSel === dest) abrir('agentes');
    } catch (e) { aviso(e.message || String(e), true); out.replaceChildren(h('p', { class: 'm' }, 'No se pudo completar: ' + (e.message || e))); }
    finally { agenteOcupado = false; }
  };
  const tarjeta = h('section', { class: 'fab-card', style: `--c:${A.color}` },
    h('h3', {}, `${A.icono} ${A.nombre} · ${A.rol}`), h('p', { class: 'm' }, A.foco),
    h('p', { class: 'm' }, 'Skills: marca las que quieras consultar.'), chips,
    h('div', { class: 'fab-row' },
      h('button', { type: 'button', class: 'fab-btn go', onclick: () => lanzar([...skillsSel], 'skills marcadas') }, 'Consultar skills marcadas'),
      h('button', { type: 'button', class: 'fab-btn', onclick: () => lanzar(SKILLS.filter(k => !k.web).map(k => k.id), 'auditoría completa') }, '🔎 Auditoría completa')),
    h('p', { class: 'm' }, 'Usa solo los datos de la fábrica: sin cifras inventadas. Lo que es hipótesis sale marcado.'));
  if (guardado?.res) {
    const r = guardado.res, col = { alta: '#ff5a5a', media: '#f7b955', baja: '#7fd1a8' };
    const orden = { alta: 0, media: 1, baja: 2 };
    out.append(h('section', { class: 'fab-card' },
      h('h3', {}, `Último informe · ${new Date(guardado.t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}`),
      r.resumen ? h('p', {}, r.resumen) : null,
      h('div', { class: 'fab-list' }, [...r.mejoras].sort((a, b) => (orden[a.prioridad] ?? 3) - (orden[b.prioridad] ?? 3)).map(m => h('div', { class: 'fab-item', style: `border-left:3px solid ${col[m.prioridad] || '#888'};padding-left:8px;margin:8px 0` },
        h('div', {}, h('b', {}, `${(m.prioridad || '').toUpperCase()} · ${SKILLS.find(k => k.id === m.skill)?.nombre || m.skill || ''}`), m.hipotesis ? h('small', {}, ' (hipótesis)') : null, h('small', {}, ` — ${m.pieza || 'general'}`)),
        h('div', {}, m.problema || ''), h('div', {}, h('b', {}, '→ '), m.accion || ''),
        m.propuesta ? h('div', { class: 'm' }, `«${m.propuesta}»`) : null,
        h('div', { class: 'fab-row' },
          m.propuesta ? h('button', { type: 'button', class: 'fab-btn sm', onclick: () => { navigator.clipboard?.writeText(m.propuesta); aviso('Copiado.'); } }, 'Copiar') : null,
          h('button', { type: 'button', class: 'fab-btn sm', onclick: async () => { await guardarTarea({ id: uid(), titulo: `${A.icono} ${m.accion}`.slice(0, 160), quien: A.nombre, col: 'pendiente', creada: Date.now() }); aviso('Añadida a Tareas.'); } }, '+ Tarea'))))),
      r.ideas?.length ? h('div', {}, h('h4', {}, 'Ideas nuevas'), r.ideas.map(i => h('div', { class: 'fab-item' }, h('b', {}, i.titulo), h('div', { class: 'm' }, i.gancho || ''), h('small', {}, i.por_que || ''),
        h('button', { type: 'button', class: 'fab-btn sm', onclick: () => { S.dest = agenteSel; S.tema = i.titulo; abrir('crear'); } }, 'Llevar a Crear')))) : null));
  } else out.append(h('p', { class: 'm' }, 'Sin informes todavía para esta plataforma.'));
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, '🤖 Agentes multiskill'), h('p', { class: 'm' }, 'Un agente por plataforma. Revisa las piezas de la fábrica y dice cómo mejorarlas.'), fichas), tarjeta, out);
}

/* ---------------- Interfaz ---------------- */
let raiz, cuerpo, pestana = 'crear';
const TABS = [
  ['crear', '⚡ Crear'], ['reels', 'Reels'], ['tiktok', 'TikTok'], ['shorts', 'Shorts'], ['largo', 'Largo'], ['calidad', '✓ Calidad'],
  ['produccion', '🏭 Producción'], ['agentes', '🤖 Agentes'], ['almacen', 'Almacén'], ['miniaturas', 'Miniaturas'], ['calendario', 'Calendario'], ['tareas', 'Tareas'], ['chats', 'Chats'],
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
const VISTA_TAB = { agentes: 'control', crear: 'fabrica', reels: 'reels', tiktok: 'tiktok', shorts: 'shorts', largo: 'largo', miniaturas: 'mini', calendario: 'control', tareas: 'control', chats: 'fabrica', almacen: 'almacen', calidad: 'calidad', produccion: 'linea' };
function abrir(t) {
  const misma = pestana === t && raiz.classList.contains('on'), y = cuerpo.scrollTop;
  pestana = t; raiz.classList.add('on'); document.body.dataset.fabAbierta = '1'; requestAnimationFrame(() => desplazarVista(true));
  raiz.querySelectorAll('.fab-nav button').forEach(b => b.setAttribute('aria-pressed', b.dataset.t === t));
  const v = fab?.vistas[VISTA_TAB[t]]; if (v && !misma) OFI.volar(v);
  cuerpo.replaceChildren(); cuerpo.scrollTop = 0;
  if (misma) requestAnimationFrame(() => { if (!S.irA) cuerpo.scrollTop = y; });
  ({ crear: vistaCrear, reels: vistaSeccion, tiktok: vistaSeccion, shorts: vistaSeccion, largo: vistaSeccion, miniaturas: vistaMiniaturas, almacen: vistaAlmacen, calendario: vistaCalendario, tareas: vistaTareas, chats: vistaChats, calidad: vistaCalidad, produccion: vistaProduccion, agentes: vistaAgentes })[t](t);
  pintarKpis();
}
// Primera visita: el recinto desde la calle, la entrada, la línea, la pasarela de cristal y el almacén
const espera = ms => new Promise(r => setTimeout(r, ms));
async function recorrido() {
  const V = (x, y, z) => new OFI.THREE.Vector3(x, y, z);
  const v = k => fab.vistas[k] ? [fab.vistas[k].pos, fab.vistas[k].target] : null;
  const pasos = fab.vistas.recinto
    ? [[...v('recinto'), 2600], [...v('fachada'), 2400], [...v('entrada'), 2200], [...v('linea'), 2200], [...v('pasarela'), 2200], [...v('almacen'), 2200], [...v('fabrica'), 1200]]
    : [[V(14, 2.4, 0.2), V(30, 1.8, 0.2), 1600], [V(27, 2.2, 0.2), V(40, 2, -2), 1700], [V(40, 5, 6), V(52, 2, -10), 1900], [V(66, 7, 9), V(58, 2, -8), 1900], [...v('almacen'), 2200], [...v('fabrica'), 1200]];
  for (const [pos, target, ms] of pasos) { OFI.volar({ pos, target }); await espera(ms); }
}
function cerrar() { raiz.classList.remove('on'); document.body.dataset.fabAbierta = ''; desplazarVista(false); }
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
    h('span', { class: 'fab-kpi' }, 'En control ', h('b', {}, n(['calidad', 'retrabajo']))),
    h('span', { class: 'fab-kpi' }, 'Listos ', h('b', {}, n(['listo']))),
    h('span', { class: 'fab-kpi' }, 'En muelle (Muse) ', h('b', {}, n(['muelle']))),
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
  const pasos = ['Destino', 'Tema', 'Voz', 'Guion', 'Vídeo', 'Calidad', 'Paquete'];
  const paso = !S.dest ? 0 : !S.tema ? 1 : !S.plan ? 2 : !S.pieza?.videoOk ? 4 : !qcOk(S.pieza) ? 5 : 6;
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
    S.plan = M.normalizarPlan({ ...plan, formato: D0.formato }, { usadas: tecnicasUsadas() });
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
// D-047: técnicas 3D de las piezas más recientes (para que cada pieza estrene una)
const tecnicasUsadas = () => D.piezas.filter(p => p.plan?.novedad_3d && p.id !== S.pieza?.id).sort((a, b) => (b.upd || b.creada || 0) - (a.upd || a.creada || 0)).map(p => p.plan.novedad_3d);
function pintarGuion() {
  const D0 = DESTINOS[S.dest]; const card = h('section', { class: 'fab-card' });
  card.append(h('h3', {}, '4 · Guion'), h('p', { class: 'm' }, `${S.plan.planos.length} planos · música ${S.plan.estilo_musica || 'auto'}. Toca cualquier texto para cambiarlo.`));
  if (S.plan.novedad_3d && MOTOR_TECNICAS) card.append(h('div', { class: 'fab-msg' }, `🎥 Novedad 3D: ${MOTOR_TECNICAS[S.plan.novedad_3d] || S.plan.novedad_3d}. El motor reencuadra cada ~2,8 s, gradúa en color con grano y desenfoque de movimiento, y deja el volumen en −14 LUFS.`));
  const lista = h('div', { style: 'display:flex;flex-direction:column;gap:6px;max-height:340px;overflow-y:auto' });
  S.plan.planos.forEach((pl, i) => {
    const ta = h('textarea', { rows: 2 }); ta.value = pl.texto_voz || ''; ta.oninput = () => { pl.texto_voz = ta.value; };
    const ro = h('input', { type: 'text', value: pl.rotulo || '', placeholder: 'Rótulo (≤4 palabras)' }); ro.oninput = () => { pl.rotulo = ro.value; };
    lista.append(h('div', { class: 'fab-plano' }, h('span', {}, i + 1), h('div', {}, h('div', { class: 'meta' }, `${pl.escena} · ${(+pl.dur || 0).toFixed(1)} s${pl.efecto ? ' · ' + pl.efecto : ''}${pl.camara ? ' · 🎥 ' + pl.camara : ''}`), ta, ro)));
  });
  card.append(lista);
  const fb = h('input', { type: 'text', placeholder: 'Pide un cambio: «más gancho al principio», «más corto»…' });
  const bFb = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { if (!fb.value.trim()) return; bFb.disabled = true; aviso('Reescribiendo…');
    try { const M = await motor(); const p = await claude(`${ctxDestino(S.dest, S.canal)}\n\n${M.GUIA_PLAN}\n\nPLAN ACTUAL:\n${JSON.stringify(S.plan)}\n\nCAMBIO QUE PIDE EL JEFE: ${fb.value}\nDevuelve el plan completo corregido, SOLO JSON.`, { json: true });
      S.plan = M.normalizarPlan({ ...p, formato: D0.formato }, { usadas: tecnicasUsadas() }); S.pieza.plan = S.plan; await guardarPieza(S.pieza); abrir('crear'); } catch (e) { aviso(e.message, true); } finally { bFb.disabled = false; } } }, 'Aplicar');
  card.append(h('div', { class: 'fab-row' }, fb, bFb));
  const bPre = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { bPre.disabled = true; aviso('Teo revisa el gancho y la retención del guion…');
    try { await preControl(S.pieza); aviso(''); abrir('crear'); } catch (e) { aviso(e.message, true); } finally { bPre.disabled = false; } } }, S.pieza?.preqc ? '↻ Repetir pre-control' : '🔎 Pre-control del guion');
  card.append(h('div', { class: 'fab-row' }, bPre, h('small', { class: 'm' }, 'Antes de mandarlo a la planta: Teo puntúa gancho y retención y propone arreglos.')));
  if (S.pieza?.preqc) card.append(informe(S.pieza.preqc, { arreglar: true }));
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
  if (S.pieza?.videoOk) { pintarCalidad(); if (qcOk(S.pieza)) pintarPaquete(); }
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
    S.pieza._video = r; S.pieza.videoOk = true; S.pieza.estado = 'calidad'; S.pieza.dur = r.dur; S.pieza.mime = r.mime; delete S.pieza.qc;
    if (OFI.assets) { try { const a = await OFI.assets.upload(new Blob([r.blob], { type: r.mime.split(';')[0] })); S.pieza.videoId = a.id; } catch (e) { /* sin permiso de subir: queda en el navegador */ } }
    S.irA = 6; await guardarPieza(S.pieza); est.textContent = `Vídeo listo · ${r.dur.toFixed(1)} s · ${(r.blob.size / 1048576).toFixed(1)} MB`;
    abrir('crear'); pasarControl(S.pieza);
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
  const p = S.pieza; const card = h('section', { class: 'fab-card' }, h('h3', {}, '7 · Paquete para publicar'));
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
  const bC = h('button', { type: 'button', class: 'fab-btn', title: 'Pasa al muelle y manda la ficha completa a Muse para que lo programe', onclick: async () => { if (!qcOk(p)) { msg.textContent = 'Antes tiene que pasar el control de calidad.'; return; } p.fecha = f.value; p.hora = t.value; p.estado = 'muelle'; await guardarPieza(p); sincronizar3D(); msg.textContent = `Al muelle para el ${fmtFecha(p.fecha)} a las ${p.hora}. Enviando la ficha a Muse…`; msg.textContent = await enviarAMuse(p);; } }, '📅 Poner en el calendario');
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
  const fila = h('div', { class: 'fab-pieza' + (S.resaltar === p.id ? ' resaltada' : ''), style: `--c:${COLOR[p.dest]}`, onclick: () => { S = { ...nuevaSesion(), dest: p.dest, canal: p.canal || 'jaggerbomb', tema: p.tema, gancho: p.gancho, plan: p.plan, pieza: p }; abrir('crear'); } },
    h('div', { class: 'ph' }), h('div', {}, h('b', {}, p.titulo || p.tema), h('small', {}, `${DESTINOS[p.dest]?.nombre || ''}${p.canal ? ' · ' + (CANALES_LARGO.find(c => c.id === p.canal)?.nombre || '') : ''}${p.fecha ? ' · ' + fmtFecha(p.fecha) + ' ' + (p.hora || '') : ''}`)),
    h('div', { style: 'display:flex;flex-direction:column;gap:4px;align-items:flex-end' }, est, sel));
  if (p.qc) fila.children[1].append(h('small', { class: 'hueco', style: `color:${p.qc.apto || p.qc.forzado ? '#34d399' : '#ffb020'}` }, `✓ Control: ${p.qc.nota != null ? String(p.qc.nota).replace('.', ',') : '—'} · ${p.qc.apto ? 'apto' : p.qc.forzado ? 'aprobado por ti' : 'retocar'}`));
  if (p.hueco && p.estado === 'programado') fila.children[1].append(h('small', { class: 'hueco' }, '📦 ' + huecoTexto(p.hueco)));
  if (p.estado === 'muelle') fila.children[1].append(h('small', { class: 'hueco', style: 'color:#ffb020' }, p.muse?.enviado ? `🚚 En el muelle · ficha enviada a Muse ${new Date(p.muse.enviado).toLocaleString('es-ES', { day: 'numeric', month: 'numeric', hour: '2-digit', minute: '2-digit' })} · esperando que lo programe` : '🚚 En el muelle · ficha sin enviar a Muse'), p.muse?.enviado ? null : h('button', { type: 'button', class: 'fab-btn sm', onclick: async e => { e.stopPropagation(); e.target.textContent = 'Enviando…'; e.target.textContent = await enviarAMuse(p); } }, 'Enviar ficha a Muse'));
  if (p.estado === 'programado' && p.muse?.confirmado) fila.children[1].append(h('small', { class: 'hueco', style: 'color:#34d399' }, '✓ Muse confirmó que está programado · cargado en el camión'));
  if (S.resaltar === p.id) { S.resaltar = null; setTimeout(() => fila.scrollIntoView({ behavior: 'smooth', block: 'center' }), 80); }
  return fila;
}

/* ---------------- Muelle → Muse → camión ----------------
   Al programar, la pieza baja de la estantería al muelle (estado «muelle») y se manda a Drive su ficha completa para Muse.
   Muse la programa; cuando Jager confirma HECHO, Muse deja en la misma carpeta un archivo «CONFIRMADO · <id>».
   La fábrica lo ve, la pasa a «programado» y el palet entra en el camión, que sale. */
function fichaMuse(p) {
  const k = p.paquete || {}, D0 = DESTINOS[p.dest] || {};
  const guion = (p.plan?.planos || []).map((x, i) => `${i + 1}. ${x.texto_voz || ''}${x.rotulo ? `  [rótulo: ${x.rotulo}]` : ''}`).join('\n');
  const minis = (k.miniaturas || []).map((m, i) => `${i + 1}. ${typeof m === 'string' ? m : (m.texto || m.titulo || '') + (m.descripcion ? ' — ' + m.descripcion : '')}`).join('\n');
  return [
    `FICHA PARA PROGRAMAR · ${p.titulo || p.tema}`, `ID: ${p.id}`, '',
    `Plataforma: ${D0.nombre || p.dest}${p.canal ? ' · canal ' + (CANALES_LARGO.find(c => c.id === p.canal)?.nombre || p.canal) : ''}`,
    `Fecha y hora: ${p.fecha ? fmtFecha(p.fecha) : '—'} ${p.hora || ''} (hora de Madrid)`,
    `Archivo de vídeo: ${nombreArchivo(p, '.' + ext(p._video?.blob?.type || 'mp4'))}${p._video?.blob ? '' : ' (pedirlo a la Oficina si no está en la carpeta)'}`,
    `Control de calidad: ${p.qc ? `${p.qc.nota ?? '—'} · ${p.qc.apto ? 'apto' : p.qc.forzado ? 'aprobado por Christian' : 'pendiente'}` : '—'}`, '',
    `TÍTULO: ${k.titulo || p.titulo || ''}`, '', `TEXTO DEL POST:\n${k.texto_post || ''}`, '', `HASHTAGS: ${(k.hashtags || []).join(' ')}`, '',
    `GANCHO: ${p.gancho || p.plan?.planos?.[0]?.texto_voz || ''}`, '', guion ? `GUION:\n${guion}` : '', minis ? `\nMINIATURAS:\n${minis}` : '', '',
    'NORMAS: etiqueta de contenido IA si lleva voz clonada o imagen generada · nada de la cara de Christian · no nombrar canales ni webs · nada de BOTRADE · cifras solo verificadas.', '',
    'INSTRUCCIONES PARA MUSE:',
    '1) Programa esta pieza en su plataforma a la fecha y hora indicadas (o propón otra si choca).',
    '2) Cuando Jager confirme HECHO, crea en esta misma carpeta un archivo llamado exactamente:',
    `   CONFIRMADO · ${p.id}`,
    '   (puede ir vacío o con la hora real y el enlace). Al verlo, la fábrica carga el palet en el camión y sale.',
    '3) Si no se puede programar, crea «RECHAZADO · ' + p.id + '» con el motivo y la pieza vuelve a la estantería.',
  ].filter(x => x !== null).join('\n');
}
async function enviarAMuse(p) {
  const mcp = await OFI.mcpPromise;
  if (!mcp) return 'En el muelle. No hay Drive en esta vista: la ficha no se ha enviado (pulsa «Enviar ficha a Muse» desde la app de Claude).';
  try {
    const folder = OFI.store?.drive?.id ? { parentId: OFI.store.drive.id } : {};
    const r = await mcp.callTool('Google Drive', 'create_file', { title: `MUSE · PROGRAMAR · ${p.id} · ${(p.titulo || p.tema || '').slice(0, 60)}.txt`, textContent: fichaMuse(p), contentMimeType: 'text/plain', disableConversionToGoogleType: true, ...folder });
    let extra = '';
    const blob = await blobVideo(p).catch(() => null);
    if (blob) extra = ' Vídeo: ' + await aDrive(blob, nombreArchivo(p, '.' + ext(blob.type)), blob.type || 'video/mp4');
    p.muse = { ...(p.muse || {}), enviado: Date.now(), ficha: r?.payload?.id || r?.payload?.file?.id || null }; await guardarPieza(p);
    return 'En el muelle. Ficha enviada a Muse: en cuanto confirme que está programado, se carga en el camión y sale.' + extra;
  } catch (e) { return 'En el muelle, pero no se pudo enviar la ficha: ' + (OFI.mcpFix ? OFI.mcpFix('Google Drive', e) : e.message); }
}
async function revisarMuse() {
  const pend = D.piezas.filter(p => p.estado === 'muelle'); if (!pend.length) return;
  const mcp = await OFI.mcpPromise; if (!mcp) return;
  try {
    const r = await mcp.callTool('Google Drive', 'search_files', { query: "(title contains 'CONFIRMADO · ' or title contains 'RECHAZADO · ') and trashed = false", excludeContentSnippets: true, pageSize: 50 });
    const titulos = (r.payload?.files || []).map(f => f.title || '');
    let n = 0;
    for (const p of pend) {
      if (titulos.some(t => t.includes('CONFIRMADO · ' + p.id))) { p.estado = 'programado'; p.muse = { ...(p.muse || {}), confirmado: Date.now() }; p.upd = Date.now(); await guardarPieza(p); n++; }
      else if (titulos.some(t => t.includes('RECHAZADO · ' + p.id))) { p.estado = 'listo'; p.muse = { ...(p.muse || {}), rechazado: Date.now() }; p.upd = Date.now(); await guardarPieza(p); n++; }
    }
    if (n) sincronizar3D();
  } catch (e) { /* sin Drive ahora: se reintenta en la próxima vuelta */ }
}

/* ---------------- Almacén ---------------- */
const ORDEN_EST = { listo: 0, muelle: 1, programado: 2, publicado: 3 };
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
    if (!['listo', 'muelle', 'programado'].includes(p.estado)) { if (p.hueco && p.estado !== 'publicado') { delete p.hueco; cambios.push(p); } continue; }
    if (p.hueco && !ocup.has(p.hueco) && p.hueco.split('-')[0] && ZONAS[p.dest]?.caras.includes(p.hueco.split('-')[0])) { ocup.add(p.hueco); continue; }
    p.hueco = null;
  }
  for (const p of D.piezas) if (['listo', 'muelle', 'programado'].includes(p.estado) && !p.hueco) { p.hueco = huecoEstante(p.dest, ocup); if (p.hueco) ocup.add(p.hueco); cambios.push(p); }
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
    h('p', { class: 'm' }, 'Horas base: TikTok 13:00 · Shorts 13:00 · Reels 19:00 · Largo 18:00. Al programar, el palet va delante de su muelle y su ficha completa a Muse; cuando Muse confirma que está programado, se carga en el camión y sale.'));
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
  cuerpo.append(catalogo());
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Tareas del equipo'), h('div', { class: 'fab-row' }, inp, quien, h('button', { type: 'button', class: 'fab-btn go', onclick: add }, 'Añadir'))));
  const cols = [['pendiente', 'Pendiente'], ['curso', 'En curso'], ['hecho', 'Hecho']];
  cuerpo.append(h('div', { class: 'fab-kanban' }, cols.map(([c, t]) => h('div', {}, h('h3', {}, t), ...D.tareas.filter(x => x.col === c && !x.resultado).map(x => {
    const e = equipo().find(m => m.id === x.quien);
    return h('div', { class: 'fab-tarea' }, h('span', {}, x.titulo), e ? h('small', {}, '→ ' + e.nombre) : null, h('div', { class: 'fab-row' },
      c !== 'pendiente' ? h('button', { type: 'button', class: 'fab-btn', onclick: async () => { x.col = cols[cols.findIndex(k => k[0] === c) - 1][0]; await guardarTarea(x); abrir('tareas'); } }, '←') : null,
      c !== 'hecho' ? h('button', { type: 'button', class: 'fab-btn', onclick: async () => { x.col = cols[cols.findIndex(k => k[0] === c) + 1][0]; await guardarTarea(x); abrir('tareas'); } }, '→') : null,
      e && c !== 'hecho' ? h('button', { type: 'button', class: 'fab-btn', onclick: () => { chatActual = e.id; abrir('chats'); setTimeout(() => enviar(`Encárgate de esta tarea y dime el resultado: «${x.titulo}»`), 50); } }, 'Hazla') : null,
      h('button', { type: 'button', class: 'fab-btn warn', onclick: async () => { await borrarTarea(x); abrir('tareas'); } }, '✕')));
  })))));  const res = resultados(); if (res) cuerpo.append(res);
}

/* ---------------- Control de calidad ---------------- */
const QC_EN_CURSO = new Set(), QC_MSG = {};
const coma = n => String(n).replace('.', ',');
const textosPieza = p => [p.titulo, p.paquete?.titulo, p.paquete?.texto_post, ...(p.plan?.planos || []).flatMap(x => [x.texto_voz, x.rotulo])];
function normasChecks(p) {
  const n = revisarNormas(textosPieza(p), { dest: p.dest, canal: p.canal, canales: CANALES_LARGO });
  return n.length ? n.map((x, i) => ({ id: 'norma' + i, nombre: 'Normas', nivel: x.nivel, detalle: x.detalle })) : [{ id: 'normas', nombre: 'Normas', nivel: 'ok', detalle: 'Sin canales, webs, BOTRADE, ingresos ni datos sin verificar' }];
}
async function revisionViral(p, conVideo) {
  return await claude(promptViral({ ctx: ctxDestino(p.dest, p.canal), D0: DESTINOS[p.dest], plan: p.plan, titulo: p.paquete?.titulo || p.titulo, post: p.paquete?.texto_post, conVideo }), { json: true });
}
// Pre-control del guion (antes de mandarlo a la planta)
async function preControl(p) {
  if (!p?.plan) throw new Error('Primero hace falta el guion.');
  const tec = [...revisarPlan(p.plan, DESTINOS[p.dest]), ...normasChecks(p)];
  const viral = await revisionViral(p, false);
  p.preqc = { t: Date.now(), tecnico: tec, viral, ...veredicto(tec, viral) }; await guardarPieza(p); return p.preqc;
}
// Control completo: medidas del vídeo + ritmo + normas + revisión viral
async function controlCalidad(p, msg = () => {}, opt = {}) {
  const D0 = DESTINOS[p.dest], propia = S.pieza?.id === p.id;
  const med = opt.med || await analisisTecnico(await blobVideo(p).catch(() => null), { D0, plan: p.plan, vozDur: p._vozDur || (propia ? S.vozBuf?.duration || 0 : 0), durConocida: p.dur || 0, conVoz: p._conVoz ?? (propia && S.voz !== 'ninguna'), onPaso: msg });
  const tecnico = [...med, ...revisarPlan(p.plan, D0), ...normasChecks(p)];
  let viral = null, error = '';
  msg('Teo revisa gancho, retención y normas…');
  try { viral = await revisionViral(p, true); } catch (e) { error = e.message; }
  const v = veredicto(tecnico, viral);
  p.qc = { t: Date.now(), tecnico, viral, ...v, lufs: med.lufs ?? null, forzado: false, ...(error ? { error } : {}) };
  if (['vídeo', 'calidad', 'retrabajo', 'listo'].includes(p.estado)) p.estado = v.apto ? 'listo' : viral ? 'retrabajo' : 'calidad';
  await guardarPieza(p); if (viral) fab?.linea?.inspeccion(v.apto);
  if (error) throw new Error('Medidas hechas, pero falta la revisión viral: ' + error);
  return p.qc;
}
const refrescar = () => { if (raiz?.classList.contains('on')) abrir(pestana); };
async function pasarControl(p, rerender = true) {
  if (!p || QC_EN_CURSO.has(p.id)) return; QC_EN_CURSO.add(p.id);
  const msg = t => { QC_MSG[p.id] = t; document.querySelectorAll(`[data-qcmsg="${p.id}"]`).forEach(el => { el.textContent = t; }); };
  msg('Empezando el control…'); if (rerender) refrescar();
  try { await controlCalidad(p, msg); msg(''); if (S.pieza?.id === p.id && qcOk(p)) S.irA = 7; } catch (e) { msg(e.message); }
  finally { QC_EN_CURSO.delete(p.id); if (rerender) refrescar(); }
}
const NOMBRE_P = { gancho: 'Gancho', retencion: 'Retención', claridad: 'Claridad', promesa: 'Promesa', bucle: 'Bucle', titulo: 'Título', compartir: 'Compartir' };
function informe(qc, { arreglar = false } = {}) {
  const v = qc.viral || {}, P = v.puntos || {};
  const est = qc.apto ? 'ok' : qc.forzado ? 'forz' : 'ko';
  const box = h('div', { class: 'fab-qc' }, h('div', { class: 'fab-qc-cab ' + est }, h('b', {}, qc.apto ? '✓ APTO' : qc.forzado ? '✓ APROBADO POR TI' : '✕ RETOCAR'),
    qc.nota != null ? h('span', { class: 'nota' }, coma(qc.nota)) : null, h('small', {}, qc.apto ? (v.resumen || '') : (qc.motivos || []).join(' · '))));
  const barras = Object.entries(P).filter(([, x]) => x != null && x !== '').map(([k, x]) => h('div', { class: 'fab-qc-bar' }, h('span', {}, NOMBRE_P[k] || k),
    h('i', {}, h('u', { style: `width:${Math.max(0, Math.min(10, +x)) * 10}%;background:${+x >= 8 ? '#34d399' : +x >= 6.5 ? '#f7b955' : '#ff6b7a'}` })), h('b', {}, coma(x))));
  if (barras.length) box.append(h('div', { class: 'fab-qc-bars' }, barras));
  box.append(h('div', { class: 'fab-qc-checks' }, (qc.tecnico || []).map(c => h('div', { class: 'c ' + c.nivel }, h('i', {}, c.nivel === 'ok' ? '✓' : c.nivel === 'aviso' ? '!' : '✕'), h('b', {}, c.nombre), h('span', {}, c.detalle)))));
  if (v.caidas?.length) box.append(h('details', {}, h('summary', {}, `Dónde se iría la gente (${v.caidas.length})`), ...v.caidas.map(c => h('div', { class: 'm' }, `${c.t || ''} · ${c.motivo || ''}`))));
  if (v.normas?.filter(Boolean).length) box.append(h('div', { class: 'fab-msg err' }, 'Normas: ' + v.normas.filter(Boolean).join(' · ')));
  if (v.arreglos?.length) box.append(h('div', {}, h('span', { class: 'fab-tag' }, 'Arreglos que propone Teo'), h('ol', { class: 'fab-qc-arr' }, v.arreglos.map(a => h('li', {}, a)))));
  if (arreglar && v.arreglos?.length) { const b = h('button', { type: 'button', class: 'fab-btn go', onclick: async () => { b.disabled = true; try { await aplicarArreglos(v.arreglos); } catch (e) { aviso(e.message, true); b.disabled = false; } } }, '🛠 Aplicar estos arreglos al guion'); box.append(b); }
  box.append(h('small', { class: 'm' }, `Revisado el ${new Date(qc.t).toLocaleString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. Umbral: nota ≥ ${coma(UMBRAL.nota)} y gancho ≥ ${UMBRAL.gancho}. La nota viral es una estimación de Claude, no garantiza visitas.`));
  return box;
}
async function aplicarArreglos(arreglos) {
  const M = await motor(); const D0 = DESTINOS[S.dest]; aviso('Reescribiendo el guion con los arreglos de Teo…');
  const p = await claude(`${ctxDestino(S.dest, S.canal)}\n\n${M.GUIA_PLAN}\n\nPLAN ACTUAL:\n${JSON.stringify(S.plan)}\n\nARREGLOS DEL CONTROL DE CALIDAD (aplícalos todos sin inventar datos):\n${arreglos.map((a, i) => `${i + 1}. ${a}`).join('\n')}\nDevuelve el plan completo corregido, SOLO JSON.`, { json: true });
  S.plan = M.normalizarPlan({ ...p, formato: D0.formato }, { usadas: tecnicasUsadas() }); S.pieza.plan = S.plan; delete S.pieza.preqc;
  if (S.pieza.videoOk) { S.pieza.videoOk = false; S.pieza.estado = 'guion'; delete S.pieza.qc; }
  await guardarPieza(S.pieza); aviso('Guion corregido. Pásale el pre-control o fabrica el vídeo otra vez.'); S.irA = 4; abrir('crear');
}
function pintarCalidad() {
  const p = S.pieza; const card = h('section', { class: 'fab-card' }, h('h3', {}, '6 · Control de calidad'),
    h('p', { class: 'm' }, 'Teo mide el vídeo de verdad (duración, formato, negros, imagen parada, bucle, volumen y pico), revisa el ritmo y las normas, y con Claude puntúa gancho y retención. Solo pasa a empaquetado si es apto o si lo apruebas tú.'));
  const m = h('div', { class: 'fab-msg', 'data-qcmsg': p.id }, QC_MSG[p.id] || '');
  if (QC_EN_CURSO.has(p.id)) card.append(h('div', { class: 'fab-bar indet' }, h('i')), m);
  else if (!p.qc) card.append(h('div', { class: 'fab-row' }, h('button', { type: 'button', class: 'fab-btn go', onclick: () => pasarControl(p) }, '🔎 Pasar control de calidad'), m));
  else {
    card.append(informe(p.qc), m);
    const fila = h('div', { class: 'fab-row' }, h('button', { type: 'button', class: 'fab-btn', onclick: () => pasarControl(p) }, '↻ Repetir control'));
    if (!p.qc.apto && !p.qc.forzado) {
      if (p.qc.viral?.arreglos?.length) { const b = h('button', { type: 'button', class: 'fab-btn go', onclick: async () => { b.disabled = true; try { await aplicarArreglos(p.qc.viral.arreglos); } catch (e) { aviso(e.message, true); b.disabled = false; } } }, '🛠 Corregir el guion y volver a fabricar'); fila.append(b); }
      fila.append(h('button', { type: 'button', class: 'fab-btn warn', onclick: async () => { p.qc.forzado = true; p.estado = 'listo'; await guardarPieza(p); S.irA = 7; abrir('crear'); } }, 'Aprobar igualmente (lo decido yo)'));
    }
    card.append(fila);
  }
  cuerpo.append(card);
}
const INFO_FASES = {
  recepcion: 'La orden llega de la oficina con el guion ya investigado y aprobado (ahí se hace el pre-control).',
  voz: 'Tu voz con el teleprompter o un audio subido; el vídeo se ajusta a su duración.',
  render: 'El motor 3D genera las escenas en tu navegador.',
  montaje: '✓ Se mide el ritmo: encuadre nuevo cada 2–4 s y sin repetir el mismo tipo de escena seguido.',
  sonido: '✓ Se mide el volumen (≈ −14 LUFS) y el pico (≤ −1,5 dB).',
  acabado: 'Rótulos y subtítulos (.srt desde Tareas).',
  calidad: '✓ Control técnico + revisión viral con veredicto. Si falla, va a retrabajo con los arreglos.',
  paquete: 'Título antiscroll, texto del post y 3 miniaturas; luego, al almacén.',
};
function vistaCalidad() {
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Planta de producción y control de calidad'),
    h('p', { class: 'm' }, 'La investigación y el guion se hacen en la oficina. A la planta llega la orden de producción y la pieza pasa por 8 máquinas. Lo marcado con ✓ se comprueba de verdad.'),
    h('div', { class: 'fab-fases' }, FASES.map(f => h('div', { style: `--c:${f.color}` }, h('b', {}, f.n), h('div', {}, h('strong', {}, f.nombre), h('small', {}, INFO_FASES[f.id] || f.sub))))),
    h('div', { class: 'fab-row' }, ...[['recinto', 'Ver el recinto'], ['fachada', 'Ver las fachadas'], ['linea', 'Ver la línea'], ['pasarela', 'Ver la pasarela'], ['calidad', 'Ver el control de calidad']].map(([v, t]) => h('button', { type: 'button', class: 'fab-btn', onclick: () => fab?.vistas[v] && OFI.volar(fab.vistas[v]) }, t)))));
  const cola = D.piezas.filter(p => p.estado === 'calidad' || (p.estado === 'vídeo' && p.videoOk));
  const retr = D.piezas.filter(p => p.estado === 'retrabajo');
  const hechos = D.piezas.filter(p => p.qc).sort((a, b) => b.qc.t - a.qc.t).slice(0, 12);
  const fila = p => { const f = filaPieza(p); const m = h('div', { class: 'fab-msg', 'data-qcmsg': p.id }, QC_MSG[p.id] || '');
    return h('div', { class: 'fab-qc-fila' }, f, h('div', { class: 'fab-row' }, h('button', { type: 'button', class: 'fab-btn', disabled: QC_EN_CURSO.has(p.id), onclick: () => pasarControl(p) }, QC_EN_CURSO.has(p.id) ? 'Revisando…' : p.qc ? '↻ Repetir control' : '🔎 Pasar control'), m)); };
  const bLote = h('button', { type: 'button', class: 'fab-btn go', disabled: !cola.length, onclick: async () => { bLote.disabled = true; for (const p of cola) await pasarControl(p, false); refrescar(); } }, `Pasar control a toda la cola (${cola.length})`);
  cuerpo.append(h('section', { class: 'fab-card' }, h('div', { class: 'fab-row' }, h('h3', {}, `Cola de control (${cola.length})`), h('span', { style: 'margin-left:auto' }), bLote),
    cola.length ? null : h('p', { class: 'm' }, 'Nada esperando. Cada vídeo que fabriques entra aquí solo.'), ...cola.map(fila)));
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, `Retrabajo (${retr.length})`), retr.length ? null : h('p', { class: 'm' }, 'Nada rechazado.'),
    ...retr.map(p => h('div', {}, fila(p), p.qc?.motivos?.length ? h('small', { class: 'm' }, 'Motivo: ' + p.qc.motivos.join(' · ')) : null))));
  if (hechos.length) cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Últimos controles'), ...hechos.map(p => h('details', {}, h('summary', {}, `${p.qc.apto ? '✓' : p.qc.forzado ? '✓·' : '✕'} ${coma(p.qc.nota ?? '—')} · ${DESTINOS[p.dest]?.nombre} · ${p.titulo || p.tema}`), informe(p.qc)))));
}
// Datos reales para las pantallas de la línea 3D
function datosLinea() {
  const n = e => D.piezas.filter(p => e.includes(p.estado)).length;
  const ult = f => { const p = D.piezas.filter(f).sort((a, b) => (b.upd || 0) - (a.upd || 0))[0]; return p ? (p.titulo || p.tema) : ''; };
  const medPlano = (() => { const ps = D.piezas.filter(p => p.plan?.planos?.length && ['vídeo', 'calidad', 'retrabajo', 'listo', 'programado', 'publicado'].includes(p.estado)); if (!ps.length) return null;
    return ps.reduce((a, p) => a + p.plan.planos.reduce((x, y) => x + (+y.dur || 0), 0) / p.plan.planos.length, 0) / ps.length; })();
  const qcs = D.piezas.filter(p => p.qc).sort((a, b) => b.qc.t - a.qc.t), aptos = qcs.filter(p => p.qc.apto || p.qc.forzado).length;
  const lufs = qcs.find(p => p.qc.lufs != null)?.qc.lufs, u = qcs[0];
  return {
    linea: {
      recepcion: { cifra: n(['guion']), etiqueta: 'guiones aprobados esperando', ultimo: ult(p => p.estado === 'guion'), barra: n(['guion']) / 10 },
      voz: { cifra: n(['voz']), etiqueta: 'piezas en locución', ultimo: ult(p => p.estado === 'voz'), barra: n(['voz']) / 10 },
      render: { cifra: n(['vídeo']), etiqueta: 'en render', ultimo: ult(p => p.estado === 'vídeo'), barra: n(['vídeo']) / 5 },
      montaje: { cifra: medPlano ? coma(medPlano.toFixed(1)) + ' s' : '—', etiqueta: 'duración media por plano', barra: medPlano ? Math.min(1, 3 / medPlano) : 0 },
      sonido: { cifra: lufs != null ? coma(lufs) + ' LUFS' : '—', etiqueta: 'última medida (objetivo −14)', barra: lufs != null ? Math.max(0, 1 - Math.abs(lufs + 14) / 6) : 0 },
      acabado: { cifra: n(['calidad']), etiqueta: 'esperando el control', ultimo: ult(p => p.estado === 'calidad'), barra: n(['calidad']) / 10 },
      calidad: { cifra: `${aptos}/${qcs.length}`, etiqueta: 'aptos / revisados', ultimo: u ? (u.titulo || u.tema) : '', barra: qcs.length ? aptos / qcs.length : 0 },
      paquete: { cifra: D.piezas.filter(p => p.paquete).length, etiqueta: 'con título, texto y miniaturas', barra: 0.5 },
    },
    calidad: { titulo: u ? (u.titulo || u.tema) : '', nota: u?.qc.nota ?? null, apto: !!u?.qc.apto, forzado: !!u?.qc.forzado, aptos, retrabajo: n(['retrabajo']), cola: n(['calidad']) },
  };
}

/* ---------------- Trabajos de fábrica (catálogo) ---------------- */
const SALIDA_JSON = '\n\nNada inventado: si un dato no está claro, márcalo [VERIFICAR]. Devuelve SOLO JSON: {"resumen":"1–2 frases","items":[{"titulo":"...","detalle":"..."}],"ideas":[{"dest":"tiktok|reels|shorts|largo","canal":"solo si es largo","tema":"...","gancho":"...","fecha":"AAAA-MM-DD o vacío"}]} (deja vacío lo que no aplique).';
const guionTxt = p => (p.plan?.planos || []).map(x => x.texto_voz).filter(Boolean).join(' ').slice(0, 6000) || '(sin guion todavía)';
const yaHechos = dest => D.piezas.filter(p => !dest || p.dest === dest).slice(0, 40).map(p => '- ' + (p.titulo || p.tema)).join('\n') || '(ninguno)';
const TRABAJOS = [
  { id: 'radar', icono: '🔭', fase: 'Oficina · tendencias', quien: 'kira', nombre: 'Radar de tendencias', desc: '10 temas virales (de actualidad y eternos) con gancho y por qué funcionan.', pide: ['dest'], web: true,
    p: ({ dest, canal }) => `${ctxDestino(dest, canal)}\n\nERES el equipo de tendencias. Busca lo que está funcionando AHORA (vídeos con millones de visualizaciones) y propón 10 temas con ángulo propio para este destino. Nada ya hecho:\n${yaHechos(dest)}\nRellena "ideas" (10) con dest="${dest}"${canal ? ` y canal="${canal}"` : ''}; en "items" pon las 3 tendencias de fondo que has visto.` },
  { id: 'serie', icono: '📚', fase: 'Oficina · guion', quien: 'elsa', nombre: 'Planificar una serie', desc: 'Una serie de 5–8 capítulos sobre un tema, cada uno con su gancho y cliffhanger.', pide: ['dest', 'texto'],
    p: ({ dest, canal, texto }) => `${ctxDestino(dest, canal)}\n\nPlanifica una SERIE sobre: ${texto}\n5–8 capítulos; cada uno con gancho propio y un final que lleve al siguiente. Rellena "ideas" (un capítulo por idea, dest="${dest}").` },
  { id: 'ganchos', icono: '🪝', fase: 'Oficina · gancho', quien: 'hugo', nombre: '10 ganchos alternativos', desc: 'Diez primeros 1,5 s distintos para una pieza, del más fuerte al más flojo.', pide: ['pieza'],
    p: ({ p }) => `${ctxDestino(p.dest, p.canal)}\n\nPIEZA: ${p.titulo || p.tema}\nGUION: ${guionTxt(p)}\n\nEscribe 10 ganchos alternativos (lo que se dice y se ve en el primer 1,5 s), del más fuerte al más flojo. En "items": titulo = el gancho, detalle = qué se ve y por qué para el scroll.` },
  { id: 'adaptar', icono: '🔁', fase: 'Oficina · guion', quien: 'alba', nombre: 'Adaptar a otro destino', desc: 'Convierte una pieza en una versión para otro destino, sin mezclar sus instrucciones.', pide: ['pieza', 'dest'],
    p: ({ p, dest, canal }) => `${ctxDestino(dest, canal)}\n\nPIEZA ORIGINAL (${DESTINOS[p.dest].nombre}): ${p.titulo || p.tema}\nGUION: ${guionTxt(p)}\n\nAdáptala a ${DESTINOS[dest].nombre} siguiendo SOLO las instrucciones de este destino. Rellena "ideas" (1–2, dest="${dest}") y en "items" qué cambia y por qué.` },
  { id: 'recorte', icono: '✂️', fase: 'Planta · montaje', quien: 'marco', nombre: 'Reciclar en Shorts', desc: 'Saca de una pieza larga 3–5 Shorts con gancho propio.', pide: ['pieza'],
    p: ({ p }) => `${ctxDestino('shorts')}\n\nVÍDEO LARGO: ${p.titulo || p.tema}\nGUION: ${guionTxt(p)}\n\nSaca 3–5 Shorts autónomos (cada uno se entiende sin ver el largo). Rellena "ideas" con dest="shorts".` },
  { id: 'titulos', icono: '🏷️', fase: 'Planta · empaquetado', quien: 'mia', nombre: 'A/B de títulos y portadas', desc: '10 títulos antiscroll y 3 conceptos de portada para probar.', pide: ['pieza'],
    p: ({ p }) => `${ctxDestino(p.dest, p.canal)}\n\nPIEZA: ${p.titulo || p.tema}\nGUION: ${guionTxt(p)}\n\nPropón 10 títulos antiscroll (clickbait agresivo pero verdadero) y 3 conceptos de portada (texto + qué se ve). En "items" pon todo (detalle = por qué funciona); en "resumen", cuál probar primero contra cuál.` },
  { id: 'semana', icono: '🗓️', fase: 'Sala de control', quien: 'muse', nombre: 'Plan de la semana', desc: 'Mira los huecos de los próximos 7 días y propone qué fabricar para cada uno.', pide: [],
    p: () => { const dias = [...Array(7)].map((_, i) => { const d = new Date(); d.setDate(d.getDate() + i + 1); return d.toISOString().slice(0, 10); });
      const hueco = dias.map(f => `${f}: ${Object.keys(DESTINOS).filter(k => !D.piezas.some(p => p.dest === k && p.fecha === f)).join(', ') || 'completo'}`).join('\n');
      return `La fábrica publica en TikTok, Reels, Shorts y vídeo largo.\n${NORMAS_COMUNES}\nHUECOS LIBRES por día (destinos sin pieza):\n${hueco}\nPIEZAS YA HECHAS:\n${yaHechos()}\nPropón qué fabricar para cubrir los huecos más importantes (máximo 10, sin pasarse de producción). Rellena "ideas" con dest, tema, gancho y fecha.`; } },
  { id: 'srt', icono: '💬', fase: 'Planta · acabado', quien: 'gael', nombre: 'Subtítulos .srt', desc: 'Archivo de subtítulos con los tiempos del guion. Al instante, sin gastar Claude.', pide: ['pieza'], local: true },
  { id: 'normas', icono: '🛡️', fase: 'Control de calidad', quien: 'teo', nombre: 'Auditoría de normas', desc: 'Revisa todas las piezas sin publicar: canales, webs, BOTRADE, ingresos, [VERIFICAR].', pide: [], local: true },
  { id: 'lote', icono: '🧪', fase: 'Control de calidad', quien: 'teo', nombre: 'Pre-control en lote', desc: 'Pasa el pre-control (gancho y retención) a hasta 8 guiones que aún no lo tienen.', pide: [], local: true },
  { id: 'informe', icono: '📊', fase: 'Dirección', quien: 'nyx', nombre: 'Informe de la fábrica', desc: 'Piezas por fase, aptos, retrabajo y nota media. Solo datos reales.', pide: [], local: true },
];
function srtDe(plan) {
  const f = s => { const ms = Math.round(s * 1000), hh = Math.floor(ms / 3600000), mm = Math.floor(ms / 60000) % 60, ss = Math.floor(ms / 1000) % 60; return `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
  let t = 0, n = 0; const out = [];
  for (const pl of plan?.planos || []) { const d = +pl.dur || 0, pal = String(pl.texto_voz || '').split(/\s+/).filter(Boolean);
    const trozos = []; for (let i = 0; i < pal.length; i += 7) trozos.push(pal.slice(i, i + 7).join(' '));
    trozos.forEach((tx, i) => { const a = t + d * i / trozos.length, b = t + d * (i + 1) / trozos.length; out.push(`${++n}\n${f(a)} --> ${f(b)}\n${tx}\n`); }); t += d; }
  return out.join('\n');
}
async function hacerTrabajo(T, inp, msg) {
  let r, objetivo = inp.p ? ` · ${inp.p.titulo || inp.p.tema}` : inp.dest ? ` · ${DESTINOS[inp.dest].nombre}${inp.canal ? ' ' + (CANALES_LARGO.find(c => c.id === inp.canal)?.nombre || '') : ''}` : '';
  if (T.id === 'srt') { if (!inp.p?.plan) throw new Error('Esa pieza aún no tiene guion.'); const txt = srtDe(inp.p.plan); msg(await bajar(new Blob([txt], { type: 'text/plain' }), nombreArchivo(inp.p, '.srt'))); r = { resumen: `Subtítulos de «${inp.p.titulo || inp.p.tema}»: ${txt.split('-->').length - 1} líneas con los tiempos del guion (si grabaste tu voz, revisa que encajen).` }; }
  else if (T.id === 'normas') { const ps = D.piezas.filter(p => p.estado !== 'publicado'); const items = ps.map(p => ({ p, n: normasChecks(p).filter(c => c.nivel !== 'ok') })).filter(x => x.n.length).map(x => ({ titulo: `${DESTINOS[x.p.dest]?.nombre} · ${x.p.titulo || x.p.tema}`, detalle: x.n.map(c => c.detalle).join(' · ') }));
    r = { resumen: items.length ? `${items.length} de ${ps.length} piezas sin publicar tienen algo que revisar.` : `Revisadas ${ps.length} piezas sin publicar: ninguna incumple las normas que se pueden comprobar en el texto.`, items }; }
  else if (T.id === 'informe') { const items = ESTADOS.map(e => ({ titulo: e, detalle: Object.keys(DESTINOS).map(k => `${DESTINOS[k].nombre} ${D.piezas.filter(p => p.dest === k && p.estado === e).length}`).join(' · ') }));
    const qcs = D.piezas.filter(p => p.qc), notas = qcs.map(p => p.qc.nota).filter(x => x != null), pre = D.piezas.filter(p => p.preqc?.nota != null);
    items.push({ titulo: 'Control de calidad', detalle: `${qcs.length} revisadas · ${qcs.filter(p => p.qc.apto).length} aptas · ${qcs.filter(p => p.qc.forzado).length} aprobadas por ti · nota media ${notas.length ? coma((notas.reduce((a, b) => a + b, 0) / notas.length).toFixed(1)) : '—'}` });
    items.push({ titulo: 'Pre-control de guiones', detalle: `${pre.length} guiones · nota media ${pre.length ? coma((pre.reduce((a, p) => a + p.preqc.nota, 0) / pre.length).toFixed(1)) : '—'}` });
    r = { resumen: `${D.piezas.length} piezas en total, ${D.tareas.filter(t => t.col !== 'hecho').length} tareas abiertas. Datos de la base de la oficina; sin visitas ni ingresos.`, items }; }
  else if (T.id === 'lote') { const ps = D.piezas.filter(p => p.plan?.planos?.length && !p.preqc && ['guion', 'voz', 'idea'].includes(p.estado)).slice(0, 8); if (!ps.length) throw new Error('No hay guiones sin pre-control.');
    const items = []; for (const [i, p] of ps.entries()) { msg(`Revisando ${i + 1} de ${ps.length}: ${p.titulo || p.tema}…`); try { const q = await preControl(p); items.push({ titulo: `${q.apto ? '✓' : '✕'} ${coma(q.nota ?? '—')} · ${p.titulo || p.tema}`, detalle: q.apto ? (q.viral?.resumen || '') : (q.motivos || []).join(' · ') + (q.viral?.arreglos?.length ? ' — ' + q.viral.arreglos[0] : '') }); } catch (e) { items.push({ titulo: p.titulo || p.tema, detalle: e.message }); } }
    r = { resumen: `${items.length} guiones revisados; ${items.filter(x => x.titulo.startsWith('✓')).length} aptos para mandar a la planta.`, items }; }
  else { msg(`${equipo().find(e => e.id === T.quien)?.nombre || 'El equipo'} está en ello…`); r = await claude(T.p(inp) + SALIDA_JSON, { json: true, web: !!T.web }); if (!r) throw new Error('No ha llegado respuesta.'); }
  const res = { resumen: String(r.resumen || ''), items: (r.items || []).slice(0, 30).map(x => ({ titulo: String(x.titulo || ''), detalle: String(x.detalle || '') })), ideas: (r.ideas || []).filter(x => DESTINOS[x.dest] && x.tema).slice(0, 15).map(x => ({ dest: x.dest, canal: x.canal || '', tema: String(x.tema), gancho: String(x.gancho || ''), fecha: /^\d{4}-\d\d-\d\d$/.test(x.fecha || '') ? x.fecha : '' })) };
  await guardarTarea({ id: uid(), titulo: `${T.icono} ${T.nombre}${objetivo}`, quien: T.quien || '', col: 'hecho', creada: Date.now(), trabajo: T.id, resultado: res });
}
function catalogo() {
  const destOps = () => [...['tiktok', 'reels', 'shorts'].map(k => h('option', { value: k }, DESTINOS[k].nombre)), ...CANALES_LARGO.map(c => h('option', { value: 'largo|' + c.id }, 'Largo · ' + c.nombre))];
  const piezaOps = () => D.piezas.slice(0, 60).map(p => h('option', { value: p.id }, `${DESTINOS[p.dest]?.nombre} · ${(p.titulo || p.tema || '').slice(0, 50)}`));
  const grid = h('div', { class: 'fab-trabajos' });
  for (const T of TRABAJOS) {
    const campos = {}; const fila = h('div', { class: 'fab-row' });
    if (T.pide.includes('pieza')) { if (!D.piezas.length) continue; campos.pieza = h('select', {}, piezaOps()); fila.append(campos.pieza); }
    if (T.pide.includes('dest')) { campos.dest = h('select', {}, destOps()); fila.append(campos.dest); }
    if (T.pide.includes('texto')) { campos.texto = h('input', { type: 'text', placeholder: 'Tema de la serie…' }); fila.append(campos.texto); }
    const msg = h('div', { class: 'fab-msg' });
    const b = h('button', { type: 'button', class: 'fab-btn go', onclick: async () => {
      const inp = {}; if (campos.pieza) inp.p = D.piezas.find(x => x.id === campos.pieza.value); if (campos.dest) { const [d, c] = campos.dest.value.split('|'); inp.dest = d; inp.canal = c || null; }
      if (campos.texto) { inp.texto = campos.texto.value.trim(); if (!inp.texto) { msg.textContent = 'Escribe el tema.'; return; } }
      b.disabled = true; msg.classList.remove('err'); msg.textContent = 'En marcha…';
      try { await hacerTrabajo(T, inp, t => { msg.textContent = t; }); abrir('tareas'); setTimeout(() => cuerpo.querySelector('.fab-res')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80); }
      catch (e) { msg.textContent = e.message; msg.classList.add('err'); } finally { b.disabled = false; } } }, T.local ? '▶ Hacer' : '▶ Encargar');
    fila.append(b);
    grid.append(h('div', { class: 'fab-trab' }, h('div', { class: 'fab-row' }, h('span', { class: 'ico' }, T.icono), h('div', {}, h('b', {}, T.nombre), h('small', {}, `${T.fase} · ${equipo().find(e => e.id === T.quien)?.nombre || ''}${T.local ? ' · sin gastar Claude' : ''}`))), h('p', { class: 'm' }, T.desc), fila, msg));
  }
  return h('section', { class: 'fab-card' }, h('h3', {}, 'Trabajos de fábrica'), h('p', { class: 'm' }, 'Encargos que el equipo hace con un clic. Lo de la oficina prepara lo que luego entra en la planta; las ideas que salgan las mandas a la fábrica con «＋».'), grid);
}
function resultados() {
  const ts = D.tareas.filter(t => t.resultado).sort((a, b) => (b.creada || 0) - (a.creada || 0)).slice(0, 25);
  if (!ts.length) return null;
  return h('section', { class: 'fab-card fab-res' }, h('h3', {}, 'Resultados de los trabajos'), ...ts.map((t, k) => { const r = t.resultado;
    return h('details', { open: k === 0 }, h('summary', {}, `${t.titulo} · ${new Date(t.creada).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })}`),
      r.resumen ? h('p', {}, r.resumen) : null,
      r.items?.length ? h('ol', { class: 'fab-qc-arr' }, r.items.map(x => h('li', {}, h('b', {}, x.titulo), x.detalle ? ' — ' + x.detalle : ''))) : null,
      ...(r.ideas || []).map(x => { const b = h('button', { type: 'button', class: 'fab-btn', onclick: async () => { b.disabled = true; await guardarPieza({ id: uid(), dest: x.dest, canal: x.dest === 'largo' ? (CANALES_LARGO.find(c => c.id === x.canal) ? x.canal : 'jaggerbomb') : null, tema: x.tema, titulo: x.tema, gancho: x.gancho, estado: 'idea', creada: Date.now() }); b.textContent = '✓ En la fábrica como idea'; } }, '＋ A la fábrica');
        return h('div', { class: 'fab-idea', style: `--c:${COLOR[x.dest]}` }, h('div', {}, h('b', {}, x.tema), h('small', {}, `${DESTINOS[x.dest].nombre}${x.fecha ? ' · ' + fmtFecha(x.fecha) : ''}${x.gancho ? ' · ' + x.gancho : ''}`)), b); }),
      h('button', { type: 'button', class: 'fab-btn warn', onclick: async () => { await borrarTarea(t); abrir('tareas'); } }, 'Borrar resultado')); }));
}

/* ---------------- Chats con todo el equipo ---------------- */
function equipo() {
  const of = (OFI.workers || []).map(w => ({ id: w.id, nombre: w.name, puesto: w.role, ai: w.ai, zona: 'Oficina' }));
  return [{ id: 'nyx', nombre: 'Nyx', puesto: 'Directora', ai: 'claude', zona: 'Dirección' }, ...PLANTILLA.map(p => ({ id: p.id, nombre: p.nombre, puesto: p.puesto, ai: 'claude', zona: p.oficina ? 'Oficina' : 'Planta' })), ...of];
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
  { name: 'programar_pieza', description: 'Pone fecha y hora a una pieza: pasa al muelle y se manda su ficha a Muse para que la programe (queda «muelle» hasta que Muse confirme). Solo si el jefe lo pide.', inputSchema: { type: 'object', properties: { id: { type: 'string' }, fecha: { type: 'string', description: 'AAAA-MM-DD' }, hora: { type: 'string', description: 'HH:MM' } }, required: ['id', 'fecha'] },
    execute: async ({ id, fecha, hora }) => { const p = D.piezas.find(x => x.id === id); if (!p) return { error: 'no existe' }; if (!qcOk(p)) return { error: 'No ha pasado el control de calidad: primero el control (pestaña Calidad) o que el jefe la apruebe.' }; p.fecha = fecha; p.hora = hora || DESTINOS[p.dest].hora; p.estado = 'muelle'; await guardarPieza(p); sincronizar3D(); return { ok: true, muse: await enviarAMuse(p) }; } },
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

/* ---------------- Producción en cadena: lotes, fases reales y grabación del proceso ---------------- */
// La orden sale de la OFICINA con los guiones aprobados y la voz hecha; la pieza baja a la planta, pasa por las
// 8 máquinas (cada una hace su trabajo de verdad), sube por la pasarela al ALMACÉN y espera en el MUELLE a Jager.
const CADENA = [
  { id: 'oficina', nombre: 'OFICINA', color: '#ffd84a', sub: 'Sale la orden de producción con el guion aprobado', camaras: ['@general'], min: 4500 },
  ...FASES.map(f => ({ id: f.id, nombre: f.nombre, color: f.color, sub: {
    recepcion: 'Entra la orden: se comprueban guion y normas', voz: 'Se carga la locución y se ajustan los tiempos de cada plano',
    render: 'El motor 3D fabrica el vídeo fotograma a fotograma', montaje: 'Encuadre nuevo cada 2–4 s y ninguna escena repetida seguida',
    sonido: 'Se mide el volumen: −14 LUFS y pico por debajo de −1,5 dB', acabado: 'Subtítulos y acabado de color',
    calidad: 'Control técnico y revisión viral: apto o retrabajo', paquete: 'Título antiscroll, texto del post y miniaturas' }[f.id] || f.sub,
    camaras: f.id === 'recepcion' ? ['entrada_linea', 'f_recepcion'] : f.id === 'render' ? ['f_render', 'f2_render', 'linea'] : ['f_' + f.id, 'f2_' + f.id], min: f.id === 'calidad' ? 5000 : 4000 })),
  { id: 'almacen', nombre: 'ALMACÉN', color: '#ffb020', sub: 'Por la pasarela de cristal al almacén: se guarda en su pasillo', camaras: ['cintas', 'almacen'], min: 6500 },
  { id: 'muelle', nombre: 'MUELLE', color: '#25f4ee', sub: 'Lista en el muelle: Jager la mete en el calendario', camaras: ['muelles'], min: 4000 },
];
const CAD = { on: false, ab: null, fase: null, pieza: null, i: 0, n: 0, auto: true, rec: null, ultimas: [], log: [] };
const ENSAYO = { id: 'ensayo', nombre: 'Ensayo general (sin voz, sin créditos)', dest: 'tiktok', ensayo: true, piezas: [{ id: 'e1', tema: 'Así se fabrica un vídeo en la Fábrica Jager', titulo: 'ASÍ SE FABRICA UN VÍDEO',
  plan: { titulo: 'Así se fabrica un vídeo', loop: true, estilo_musica: 'tecno', planos: [
    { escena: 'texto', texto_voz: 'Esto es una fábrica de vídeos.', rotulo: 'UNA FÁBRICA DE VÍDEOS', params: { texto: 'FÁBRICA' }, dur: 2.4 },
    { escena: 'cifra', texto_voz: 'Ocho máquinas en cadena.', rotulo: '8 MÁQUINAS', params: { hasta: 8 }, dur: 2.6 },
    { escena: 'objeto', texto_voz: 'Cada pieza pasa un control de calidad.', rotulo: 'CONTROL', dur: 2.8, camara: 'orbita' },
    { escena: 'mapa', texto_voz: 'Y sale al almacén lista para publicar.', rotulo: 'AL ALMACÉN', dur: 2.8 },
    { escena: 'texto', texto_voz: 'Esto es una fábrica de vídeos.', rotulo: 'UNA FÁBRICA DE VÍDEOS', params: { texto: 'FÁBRICA' }, dur: 2.4 } ] } }] };

async function cargarLotes() {
  try { const r = await fetch(new URL('./lotes/indice.json', import.meta.url), { cache: 'no-store' }); if (!r.ok) return [];
    const idx = await r.json(); const out = [];
    for (const it of idx.lotes || []) { try { const l = await (await fetch(new URL('./lotes/' + it.archivo, import.meta.url), { cache: 'no-store' })).json(); out.push(l); } catch (e) { out.push({ id: it.id, nombre: it.nombre || it.id, error: 'No se pudo leer ' + it.archivo, piezas: [] }); } }
    return out; } catch (e) { return []; }
}
const idPieza = (lote, it) => `${lote.id}-${it.id}`;

// ---- HUD flotante (fuera del panel, para ver la planta entera mientras trabaja) ----
let hud = null;
function pintarHud() {
  if (!CAD.on) { hud?.remove(); hud = null; return; }
  if (!hud) { hud = h('div', { class: 'fab-hud' }); document.body.append(hud); }
  const f = CADENA.find(x => x.id === CAD.fase) || { nombre: 'VUELO DE DRON', color: '#ffd84a', sub: '' }, k = CADENA.indexOf(f);
  const t = CAD.rec ? Math.floor((performance.now() - CAD.rec.t0) / 1000) : 0;
  hud.replaceChildren(
    h('div', { class: 'fab-hud-top' }, CAD.rec ? h('b', { class: 'rec' }, `● GRABANDO ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`) : h('b', {}, '▶ PRODUCIENDO'),
      h('span', {}, `Pieza ${CAD.i + 1}/${CAD.n}`)),
    h('div', { class: 'fab-hud-fase', style: `--c:${f.color}` }, k >= 0 ? `${k}/${CADENA.length - 1} · ${f.nombre}` : f.nombre),
    h('div', { class: 'fab-hud-sub' }, CAD.pieza ? (CAD.pieza.titulo || CAD.pieza.tema) : ''),
    h('div', { class: 'fab-hud-msg' }, CAD.msg || f.sub),
    h('div', { class: 'fab-hud-barra' }, CADENA.map((x, i) => h('i', { style: `--c:${x.color}`, class: i < k ? 'ok' : i === k ? 'on' : '' }))),
    CAD.prev || '',
    h('div', { class: 'fab-row' },
      h('label', { class: 'fab-hud-chk' }, (() => { const c = h('input', { type: 'checkbox' }); c.checked = CAD.auto; c.onchange = () => { CAD.auto = c.checked; }; return c; })(), ' Cámara automática'),
      h('button', { type: 'button', class: 'fab-btn warn', onclick: () => { CAD.ab?.abort(); CAD.msg = 'Deteniendo…'; pintarHud(); } }, '■ Detener'),
      h('button', { type: 'button', class: 'fab-btn', onclick: () => abrir('produccion') }, 'Panel')));
}
setInterval(() => { if (CAD.on && CAD.rec) { const el = hud?.querySelector('.rec'); if (el) { const t = Math.floor((performance.now() - CAD.rec.t0) / 1000); el.textContent = `● GRABANDO ${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`; } } }, 1000);

// ---- Director de cámara: cambia de plano cada ~5 s dentro de la fase ----
let dirT = null;
function dirigir(f) {
  clearInterval(dirT); let j = 0;
  if (CAD.modoCam === 'dron' || CAD.modoCam === 'pov') { if (!CAD.auto) return; const pov = CAD.modoCam === 'pov';
    if (pov && f.id === 'oficina') { soltarCamLibre(); OFI.setView?.('general'); return; }
    if (!OFI.camaraLibre) OFI.volar(fab.vistas.linea); OFI.camaraLibre = pov ? camPov(f.id) : camDron(f.id); return; }
  soltarCamLibre();
  const ir = () => { if (!CAD.auto) return; const k = f.camaras[j++ % f.camaras.length];
    if (k[0] === '@') { OFI.setView?.(k.slice(1)); return; } const v = fab.vistas[k]; if (v) OFI.volar(v); };
  ir(); if (f.camaras.length > 1) dirT = setInterval(ir, 5200);
}

// ---- Cámaras libres: dron FPV y POV de un trabajador (para reels del proceso) ----
const V3 = (x = 0, y = 0, z = 0) => new OFI.THREE.Vector3(x, y, z);
let OFFW = null;   // desplazamiento mundo ← coordenadas locales de la planta
const offW = () => OFFW || (fab?.vistas?.f_render ? (OFFW = fab.vistas.f_render.target.clone().sub(V3(49.6, 1.25, 4.2))) : V3());
const L = (x, y, z) => V3(x, y, z).add(offW());
// estado común de la cámara libre: posición, punto de mira y alabeo suavizados
const CL = { pos: null, mira: null, roll: 0, t: 0, ultDir: null };
function aplicarCam(cam, pos, mira, roll = 0) {
  cam.position.copy(pos); cam.up.set(0, 1, 0); cam.lookAt(mira); if (roll) cam.rotateZ(roll);
  OFI.controls?.target.copy(mira);
}
function suave(cur, obj, k) { if (!cur) return obj.clone(); return cur.lerp(obj, k); }
// objetivo de la fase: la caja dorada, el torito que lleva carga, el camión del muelle o la oficina
function objetivoFase(id) {
  const v = V3();
  if (id === 'oficina') return { p: V3(0, 5, 0), tipo: 'oficina' };
  if (id === 'almacen' || id === 'muelle') {
    const veh = fab.almacen?.vehiculos?.(); const tor = veh && ([veh.T2, veh.T3].find(x => x.carga) || veh.T2);
    if (id === 'almacen' && tor) return { p: tor.g.getWorldPosition(v).add(V3(0, 1.2, 0)), tipo: 'torito', veh: tor };
    const cam = fab.almacen?.camiones?.[CAD.pieza?.dest || 'tiktok']; if (cam) return { p: cam.g.getWorldPosition(v).add(V3(0, 2, 0)), tipo: 'camion', camion: cam };
  }
  if (fab.linea?.piezaVisible?.()) return { p: fab.linea.piezaPos(v), tipo: 'pieza' };
  const k = 'f_' + id; if (fab.vistas[k]) return { p: fab.vistas[k].target.clone(), tipo: 'maquina' };
  return { p: fab.vistas.linea.target.clone(), tipo: 'linea' };
}
// DRON: vuela en círculos bajos alrededor del objetivo, se inclina en los giros y sigue a la pieza
function camDron(id) {
  CL.t = 0;
  return (cam, dt) => {
    CL.t += dt; const o = objetivoFase(id);
    const R = o.tipo === 'oficina' ? 30 : o.tipo === 'camion' ? 11 : o.tipo === 'torito' ? 5.5 : 4.6, H = o.tipo === 'oficina' ? 16 : o.tipo === 'camion' ? 5 : 2.3;
    const a = CL.t * (o.tipo === 'oficina' ? 0.12 : 0.32) + 0.6;
    const obj = o.p.clone().add(V3(Math.sin(a) * R, H + Math.sin(CL.t * 0.7) * 0.35, Math.cos(a) * R));
    const prev = CL.pos ? CL.pos.clone() : obj.clone();
    CL.pos = suave(CL.pos, obj, Math.min(1, dt * 1.6)); CL.mira = suave(CL.mira, o.p, Math.min(1, dt * 3));
    const vel = CL.pos.clone().sub(prev); const lat = vel.x * Math.cos(a) - vel.z * Math.sin(a);
    CL.roll += (Math.max(-0.35, Math.min(0.35, -lat * 6)) - CL.roll) * Math.min(1, dt * 3);
    aplicarCam(cam, CL.pos, CL.mira, CL.roll);
  };
}
// POV: ojos de un trabajador. En la planta camina por el pasillo hasta la máquina; en el almacén va subido al torito;
// en el muelle mira el camión desde la puerta.
function camPov(id) {
  CL.t = 0; let paso = 0;
  return (cam, dt) => {
    CL.t += dt; const o = objetivoFase(id);
    if (o.tipo === 'torito') {
      const g = o.veh.g; const ojo = g.localToWorld(V3(0, 1.8, 0.34)), fr = g.localToWorld(V3(0, 1.2, 3.4));   // justo delante de la cabeza del conductor
      CL.pos = suave(CL.pos, ojo, Math.min(1, dt * 8)); CL.mira = suave(CL.mira, fr, Math.min(1, dt * 5));
      aplicarCam(cam, CL.pos.clone().add(V3(0, Math.sin(CL.t * 13) * 0.008, 0)), CL.mira, Math.sin(CL.t * 0.9) * 0.01); return;
    }
    if (o.tipo === 'camion' || o.tipo === 'oficina') {
      const base = o.tipo === 'camion' ? o.p.clone().add(V3(-2.6, -0.3, 4.6)) : V3(4, 1.7, 9);   // muellista junto al camión
      CL.pos = suave(CL.pos, base, Math.min(1, dt * 1.2)); CL.mira = suave(CL.mira, o.p, Math.min(1, dt * 2.5));
      aplicarCam(cam, CL.pos.clone().add(V3(0, Math.sin(CL.t * 1.3) * 0.02, 0)), CL.mira); return;
    }
    // caminar por el pasillo de la línea (lado +z), a la altura de los ojos, hasta quedar al lado de la pieza
    const suelo = o.p.y - (0.82 + 0.22);
    const lejos = o.tipo === 'maquina' ? 3.4 : 2.1;   // sin pieza a la vista: un paso atrás para ver la máquina entera
    const meta = V3(o.p.x - 1.3, suelo + 1.66, o.p.z + lejos);
    if (!CL.pos) CL.pos = meta.clone().add(V3(-3, 0, 0));
    const d = meta.clone().sub(CL.pos); d.y = 0; const dist = d.length(), vel = Math.min(1.45, dist * 1.5);
    if (dist > 0.03) { CL.pos.addScaledVector(d.normalize(), Math.min(dist, vel * dt)); paso += dt * vel * 2.2; }
    CL.pos.y += (meta.y - CL.pos.y) * Math.min(1, dt * 4);
    const bob = vel > 0.15 ? Math.sin(paso * Math.PI) * 0.035 : Math.sin(CL.t * 1.4) * 0.006;
    CL.mira = suave(CL.mira, o.p.clone().add(V3(0, 0.15, 0)), Math.min(1, dt * 3));
    aplicarCam(cam, CL.pos.clone().add(V3(0, bob, 0)), CL.mira, vel > 0.15 ? Math.sin(paso * Math.PI / 2) * 0.012 : 0);
  };
}
function soltarCamLibre() {
  if (!OFI.camaraLibre) return; OFI.camaraLibre = null; CL.pos = CL.mira = null; CL.roll = 0;
  const dir = V3(); OFI.camera.getWorldDirection(dir); OFI.controls?.target.copy(OFI.camera.position).addScaledVector(dir, 6);
}
// VUELO DE DRON por todo el recinto: de fuera, entra por arriba a la planta, recorre la línea a ras de rodillos,
// cruza la pasarela de cristal, vuela por un pasillo de estanterías y sale por los muelles hasta los camiones.
function vueloDron(dur = 48) {
  const T = OFI.THREE;
  const pts = [L(18, 34, 100), L(48, 24, 52), L(54, 14, 20), L(50, 8.5, 14.5), L(41, 3.0, 8.4), L(50, 2.3, 7.2), L(62, 2.2, 7.0), L(72, 2.4, 6.6), L(77.6, 2.1, 2.8),
    L(82.6, 2.1, 2.8), L(88, 2.6, 1.4), L(98, 3.1, 1.2), L(108, 2.8, 1.2), L(113, 3.4, 0.2), L(117.5, 6.5, -0.2), L(128, 12, -6), L(150, 24, -22)];
  const curva = new T.CatmullRomCurve3(pts, false, 'centripetal');
  const largo = curva.getLength(); let u = 0, t = 0;
  OFI.volar(fab.vistas.recinto || fab.vistas.fabrica);
  return new Promise(res => {
    CL.pos = null; CL.mira = null; CL.roll = 0; let dPrev = null;
    OFI.camaraLibre = (cam, dt) => {
      t += dt; const zona = u > 0.2 && u < 0.8 ? 0.75 : 1.15;   // más despacio por dentro
      u = Math.min(1, u + dt * zona / dur * (largo / largo));
      const p = curva.getPointAt(u), q = curva.getPointAt(Math.min(1, u + 0.03)), dir = q.clone().sub(p).normalize();
      const mira = p.clone().addScaledVector(dir, 6).add(V3(0, u < 0.25 ? -2.5 : -0.6, 0));
      let giro = 0; if (dPrev) { const cr = dPrev.x * dir.z - dPrev.z * dir.x; giro = Math.max(-0.5, Math.min(0.5, cr / Math.max(dt, 1e-3) * 0.35)); } dPrev = dir;
      CL.roll += (giro - CL.roll) * Math.min(1, dt * 2.5); CL.mira = suave(CL.mira, mira, Math.min(1, dt * 4));
      aplicarCam(cam, p, CL.mira, CL.roll);
      if (u >= 1) { soltarCamLibre(); res(); }
    };
  });
}

// ---- Grabadora: compone el 3D (a 1080×1920 o 1920×1080 reales) + rótulos + PiP del vídeo en fabricación ----
function crearGrabadora({ formato = 'vertical', rotulos = true } = {}) {
  const [W, H] = formato === 'vertical' ? [1080, 1920] : [1920, 1080];
  OFI.formatoGrabacion?.(formato);
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  const mime = ['video/mp4;codecs=avc1.640028', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm'].find(m => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mime) throw new Error('Este navegador no puede grabar vídeo.');
  const st = cv.captureStream(30); const rec = new MediaRecorder(st, { mimeType: mime, videoBitsPerSecond: 9e6 });
  const trozos = []; rec.ondataavailable = e => { if (e.data?.size) trozos.push(e.data); };
  const G = { t0: performance.now(), capitulos: [], pip: null, W, H, formato };
  const S2 = formato === 'vertical' ? 1 : 0.8;
  OFI.trasRender = src => {
    g.drawImage(src, 0, 0, W, H);
    if (G.pip && G.pip.width) { const pw = Math.round(W * (formato === 'vertical' ? 0.3 : 0.2)), ph = Math.round(pw * G.pip.height / G.pip.width), px = W - pw - 40, py = formato === 'vertical' ? 190 : 60;
      g.fillStyle = '#ffd84a'; g.fillRect(px - 6, py - 6, pw + 12, ph + 12); g.drawImage(G.pip, px, py, pw, ph);
      g.fillStyle = 'rgba(11,15,28,.85)'; g.fillRect(px - 6, py + ph + 6, pw + 12, 44); g.fillStyle = '#ffd84a'; g.font = `800 ${24 * S2}px "Chakra Petch", "Arial Black", sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('SALIENDO DEL HORNO 3D', px + pw / 2, py + ph + 28); }
    if (!rotulos) return;
    const f = CADENA.find(x => x.id === CAD.fase); if (!f) return; const k = CADENA.indexOf(f);
    g.textAlign = 'left'; g.textBaseline = 'middle';
    // marca arriba
    g.fillStyle = 'rgba(11,15,28,.78)'; g.beginPath(); g.roundRect(40, 60, 470 * S2, 64 * S2, 32 * S2); g.fill();
    g.fillStyle = '#ff3b3b'; g.beginPath(); g.arc(40 + 34 * S2, 60 + 32 * S2, 11 * S2, 0, 7); g.fill();
    g.fillStyle = '#fff'; g.font = `800 ${30 * S2}px "Chakra Petch", "Arial Black", sans-serif`; g.fillText('FÁBRICA JAGER', 40 + 58 * S2, 60 + 33 * S2);
    // rótulo de fase
    const by = formato === 'vertical' ? H - 470 : H - 250, bw = formato === 'vertical' ? W - 80 : 980;
    g.fillStyle = 'rgba(11,15,28,.86)'; g.beginPath(); g.roundRect(40, by, bw, 300 * S2, 26); g.fill();
    g.fillStyle = f.color; g.fillRect(40, by, 14, 300 * S2);
    g.fillStyle = f.color; g.font = `800 ${34 * S2}px "Chakra Petch", "Arial Black", sans-serif`; g.fillText(k ? `FASE ${k} DE ${CADENA.length - 1}` : 'ORDEN DE PRODUCCIÓN', 84, by + 56 * S2);
    g.fillStyle = '#fff'; g.font = `800 ${76 * S2}px "Chakra Petch", "Arial Black", sans-serif`; g.fillText(f.nombre, 84, by + 130 * S2);
    g.fillStyle = '#c9d3ee'; g.font = `600 ${32 * S2}px Figtree, sans-serif`; const sub = CAD.msgPub || f.sub; let fs = 32 * S2;
    while (g.measureText(sub).width > bw - 90 && fs > 20) { fs -= 2; g.font = `600 ${fs}px Figtree, sans-serif`; } g.fillText(sub, 84, by + 200 * S2);
    if (CAD.pieza) { g.fillStyle = '#ffd84a'; g.font = `700 ${28 * S2}px Figtree, sans-serif`; g.fillText(`▶ ${(CAD.pieza.titulo || CAD.pieza.tema || '').slice(0, 48)}`, 84, by + 258 * S2); }
    // barra de fases
    const sy = formato === 'vertical' ? H - 120 : H - 46, sw = (bw - 20) / CADENA.length;
    CADENA.forEach((x, i) => { g.fillStyle = i < k ? x.color : i === k ? x.color : 'rgba(255,255,255,.18)'; g.globalAlpha = i === k ? 0.6 + 0.4 * Math.sin(performance.now() / 160) : 1; g.fillRect(40 + i * sw + 3, sy, sw - 6, 14); g.globalAlpha = 1; });
  };
  rec.start(1000);
  G.marcar = (fase, pieza) => G.capitulos.push({ t: +((performance.now() - G.t0) / 1000).toFixed(2), fase, nombre: (CADENA.find(x => x.id === fase) || {}).nombre || fase, pieza: pieza || '' });
  G.parar = () => new Promise(res => { rec.onstop = () => { OFI.trasRender = null; OFI.formatoGrabacion?.(null); res(new Blob(trozos, { type: mime.split(';')[0] })); }; rec.stop(); });
  return G;
}

// ---- Una fase: marca, cámara, pantallas, trabajo real y tiempo mínimo para que se vea ----
async function fase(id, p, trabajo = async () => {}) {
  if (CAD.ab?.signal.aborted) throw new DOMException('Producción detenida', 'AbortError');
  const f = CADENA.find(x => x.id === id); CAD.fase = id; CAD.msg = ''; CAD.msgPub = ''; CAD.rec?.marcar(id, p.titulo || p.tema);
  CAD.log.push({ t: Date.now(), pieza: p.id, fase: id });
  dirigir(f);
  if (FASES.some(x => x.id === id)) { const d = datosLinea(); if (d.linea[id]) d.linea[id].ultimo = 'EN CURSO: ' + (p.titulo || p.tema); fab.linea?.estado(d); fab.linea?.pieza(id, p.titulo || p.tema); }
  pintarHud();
  const t0 = performance.now(); const r = await trabajo(f);
  const falta = f.min - (performance.now() - t0); if (falta > 0) await espera(falta);
  return r;
}
const aviso2 = (txt, pub) => { CAD.msg = txt; if (pub !== undefined) CAD.msgPub = pub; pintarHud(); };

async function producirPieza(lote, it) {
  const M = await motor(); const dest = it.dest || lote.dest || 'tiktok', D0 = DESTINOS[dest];
  const id = idPieza(lote, it); let p = D.piezas.find(x => x.id === id);
  if (p && ['listo', 'programado', 'publicado'].includes(p.estado)) return { p, saltada: true };
  p = { ...(p || {}), id, dest, canal: it.canal || null, tema: it.tema, titulo: it.titulo || it.tema, estado: 'guion', creada: p?.creada || Date.now(), lote: lote.id, ensayo: !!lote.ensayo,
    plan: M.normalizarPlan({ ...it.plan, formato: D0.formato }, { usadas: tecnicasUsadas() }) };
  delete p.qc; delete p.preqc; delete p.videoOk; CAD.pieza = p;
  let voz = null, blob = null, med = null;
  await fase('oficina', p, async () => { aviso2('Nyx firma la orden: guion aprobado por el jefe', 'Guion aprobado: sale la orden hacia la planta'); if (!lote.ensayo) await guardarPieza(p); });
  await fase('recepcion', p, async () => {
    fab.linea?.pieza('entrada', p.titulo); await espera(600); fab.linea?.pieza('recepcion', p.titulo);
    const tec = [...revisarPlan(p.plan, D0), ...normasChecks(p)];
    const f = tec.filter(c => c.nivel === 'fallo' && c.id !== 'repite'); p._tecPlan = tec;
    aviso2(f.length ? '⚠ ' + f.map(c => c.nombre + ': ' + c.detalle).join(' · ') : `Normas OK · ${p.plan.planos.length} planos · Novedad 3D: ${MOTOR_TECNICAS?.[p.plan.novedad_3d]?.split(':')[0] || p.plan.novedad_3d}`, `${p.plan.planos.length} planos · normas comprobadas`);
    if (f.some(c => /^norma/.test(c.id))) throw new Error('No pasa las normas: ' + f.map(c => c.detalle).join(' · '));
  });
  await fase('voz', p, async () => {
    p.estado = 'voz';
    if (it.voz) { aviso2('Cargando la locución…'); const r = await fetch(new URL(it.voz, new URL('./lotes/', import.meta.url))); if (!r.ok) throw new Error('No encuentro la voz ' + it.voz);
      voz = await decodificar(await r.blob()); p._vozDur = voz.duration; p._conVoz = true;
      aviso2(`Locución de ${voz.duration.toFixed(1).replace('.', ',')} s · tiempos ${p.plan.tiempos_exactos ? 'medidos palabra a palabra' : 'repartidos por texto'}`, `Locución de ${Math.round(voz.duration)} s ajustada plano a plano`); }
    else { p._conVoz = false; aviso2('Sin locución (ensayo): texto en pantalla y música', 'Sin locución: texto en pantalla y música'); }
  });
  await fase('render', p, async () => {
    p.estado = 'vídeo'; const cv = document.createElement('canvas'); cv.className = D0.formato === 'vertical' ? 'v' : 'h'; CAD.prev = h('div', { class: 'fab-hud-prev' }, cv); pintarHud();
    if (CAD.rec) CAD.rec.pip = cv;
    const r = await M.renderVideo(p.plan, { canvas: cv, voz, clips: [], signal: CAD.ab.signal, onProgress: (q, m) => { aviso2(m || `Renderizando ${Math.round(q * 100)} %`, `Fabricando el vídeo: ${Math.round(q * 100)} %`); fab.pantalla?.(dest, cv); } });
    if (CAD.rec) CAD.rec.pip = null; CAD.prev = null;
    p._video = r; p.videoOk = true; p.dur = r.dur; p.mime = r.mime; blob = r.blob;
    if (OFI.assets && !lote.ensayo) { try { const a = await OFI.assets.upload(new Blob([r.blob], { type: r.mime.split(';')[0] })); p.videoId = a.id; } catch (e) { } }
  });
  await fase('montaje', p, async () => {
    const pl = p.plan.planos, media = pl.reduce((a, x) => a + x.dur, 0) / pl.length;
    const rep = pl.some((x, i) => i && x.escena === pl[i - 1].escena && !(p.plan.loop && i === pl.length - 1));
    aviso2(`Media ${media.toFixed(1).replace('.', ',')} s por plano · ${rep ? '⚠ escena repetida seguida' : 'ninguna escena repetida seguida'} · reencuadre 3D en planos largos`, `Un plano nuevo cada ${media.toFixed(1).replace('.', ',')} s de media`);
  });
  await fase('sonido', p, async () => {
    med = await analisisTecnico(blob, { D0, plan: p.plan, vozDur: p._vozDur || 0, durConocida: p.dur || 0, conVoz: p._conVoz, onPaso: m => aviso2(m) });
    aviso2(med.lufs != null ? `Volumen ${String(med.lufs).replace('.', ',')} LUFS (objetivo −14)` : 'Medido', med.lufs != null ? `Volumen medido: ${String(med.lufs).replace('.', ',')} LUFS` : undefined);
  });
  await fase('acabado', p, async () => { p.srt = srtDe(p.plan); aviso2(`Subtítulos listos (${p.srt.split('\n\n').filter(Boolean).length} bloques) · color, grano y desenfoque de movimiento aplicados`, 'Subtítulos, color y grano'); });
  let apto = false;
  await fase('calidad', p, async () => {
    aviso2('Teo revisa gancho, retención y normas…', 'Revisión técnica y viral');
    try { const qc = await controlCalidad(p, m => aviso2(m), { med }); apto = qc.apto; aviso2(`${apto ? '✓ APTO' : '✕ RETRABAJO'} · nota ${coma(qc.nota ?? '—')}${qc.motivos?.length ? ' · ' + qc.motivos.join(' · ') : ''}`, apto ? 'Veredicto: APTO' : 'Veredicto: vuelve a retrabajo'); }
    catch (e) { aviso2('Control incompleto: ' + e.message, 'Control técnico hecho'); apto = !!p.qc?.apto; }
    if (!apto && lote.ensayo) { aviso2(`Veredicto real: ${p.qc?.motivos?.join(' · ') || 'no apto'}. En el ensayo la pieza sigue igualmente para probar el almacén y el muelle.`, 'Ensayo: la pieza sigue hasta el almacén'); apto = true; return; }
    if (!apto) fab.linea?.rechazarPieza();
  });
  if (!apto) { p.estado = 'retrabajo'; if (!lote.ensayo) await guardarPieza(p); fab.linea?.pieza(null); return { p, apto: false }; }
  await fase('paquete', p, async () => {
    if (lote.ensayo) { aviso2('Ensayo: el empaquetado no se pide a Claude', 'Título, texto del post y miniaturas'); return; }
    try { aviso2('Mia escribe el título antiscroll y el texto del post…'); await hacerPaquete(p); aviso2('Título: ' + p.titulo, 'Título y texto del post listos'); }
    catch (e) { aviso2('Empaquetado pendiente: ' + e.message, 'Empaquetado'); }
  });
  await fase('almacen', p, async () => {
    p.estado = 'listo'; p.upd = Date.now(); if (!lote.ensayo) await guardarPieza(p);
    await fab.linea?.pieza('salida', p.titulo); fab.linea?.pieza(null); fab.almacen?.entregar?.(); sincronizar3D();
    aviso2('Palet en su pasillo del almacén', 'Palet guardado en el almacén');
  });
  await fase('muelle', p, async () => { aviso2(lote.ensayo ? 'Ensayo terminado: la pieza de prueba no se guarda' : 'En el muelle: lista para que Jager la meta en el calendario', 'Lista para publicar'); });
  return { p, apto: true };
}

async function producirLote(lote, { grabar = false, formato = 'vertical', rotulos = true, camara = 'planos' } = {}) {
  if (CAD.on) return aviso('Ya hay una producción en marcha.', true);
  const its = (lote.piezas || []).filter(it => { const q = D.piezas.find(x => x.id === idPieza(lote, it)); return !q || !['listo', 'programado', 'publicado'].includes(q.estado); });
  if (!its.length) return aviso('Todas las piezas de este lote ya están fabricadas.');
  Object.assign(CAD, { on: true, ab: new AbortController(), i: 0, n: its.length, fase: 'oficina', pieza: null, msg: '', prev: null, log: [], modoCam: camara });
  cerrar();
  const res = [];
  try {
    if (grabar) CAD.rec = crearGrabadora({ formato, rotulos });
    for (let i = 0; i < its.length; i++) { CAD.i = i;
      try { res.push(await producirPieza(lote, its[i])); }
      catch (e) { if (e.name === 'AbortError') throw e; res.push({ p: CAD.pieza, error: e.message }); aviso2('✕ ' + e.message); fab.linea?.pieza(null); await espera(2500); } }
  } catch (e) { if (e.name !== 'AbortError') aviso(e.message, true); }
  finally {
    clearInterval(dirT); fab.linea?.pieza(null); soltarCamLibre();
    let video = null;
    if (CAD.rec) { const G = CAD.rec; CAD.rec = null; try { const b = await G.parar(); video = { blob: b, capitulos: G.capitulos, formato: G.formato, dur: (performance.now() - G.t0) / 1000 }; } catch (e) { } }
    CAD.on = false; CAD.fase = null; CAD.pieza = null; CAD.prev = null; pintarHud();
    CAD.ultimas.unshift({ t: Date.now(), lote: lote.nombre || lote.id, res: res.map(r => ({ titulo: r.p?.titulo || r.p?.tema, apto: r.apto, saltada: r.saltada, error: r.error })), video });
    if (lote.ensayo) for (const r of res) if (r.p?.ensayo && D.piezas.some(x => x.id === r.p.id)) await borrarPieza(r.p).catch(() => {});
    sincronizar3D(); abrir('produccion');
  }
}

async function grabarVuelo({ formato = 'vertical', rotulos = true } = {}) {
  if (CAD.on) return aviso('Ya hay una producción en marcha.', true);
  Object.assign(CAD, { on: true, ab: new AbortController(), i: 0, n: 1, fase: null, pieza: null, msg: 'Vuelo de dron por la fábrica', prev: null, log: [], modoCam: 'dron' });
  cerrar(); let video = null;
  try {
    CAD.rec = crearGrabadora({ formato, rotulos: false }); pintarHud();
    await espera(400); await vueloDron(50);
  } finally {
    soltarCamLibre();
    if (CAD.rec) { const G = CAD.rec; CAD.rec = null; try { const b = await G.parar(); video = { blob: b, capitulos: G.capitulos, formato: G.formato, dur: (performance.now() - G.t0) / 1000 }; } catch (e) { } }
    CAD.on = false; pintarHud(); CAD.ultimas.unshift({ t: Date.now(), lote: 'Vuelo de dron', res: [], video }); abrir('produccion');
  }
}
async function vistaProduccion() {
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Cadena de producción'),
    h('p', { class: 'm' }, 'La orden sale de la oficina con el guion aprobado y la voz hecha. La pieza baja a la planta como una caja dorada y para en cada máquina mientras esa fase se hace de verdad. Luego cruza la pasarela al almacén y espera en el muelle a que Jager la programe.'),
    h('div', { class: 'fab-fases' }, CADENA.map((f, i) => h('div', { style: `--c:${f.color}` }, h('b', {}, i), h('div', {}, h('strong', {}, f.nombre), h('small', {}, f.sub)))))));
  if (CAD.on) { cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'En marcha'), h('p', {}, `Pieza ${CAD.i + 1}/${CAD.n} · ${CAD.pieza?.titulo || ''} · ${CAD.fase}`), h('button', { type: 'button', class: 'fab-btn warn', onclick: () => CAD.ab?.abort() }, '■ Detener'))); return; }
  // opciones de grabación
  const selF = h('select', {}, h('option', { value: 'vertical' }, 'Vertical 9:16 (1080×1920)'), h('option', { value: 'horizontal' }, 'Horizontal 16:9 (1920×1080)'));
  const chkR = h('input', { type: 'checkbox' }); chkR.checked = true;
  const selC = h('select', {}, h('option', { value: 'planos' }, 'Planos de máquina (cambia cada 5 s)'), h('option', { value: 'dron' }, 'Dron FPV siguiendo la pieza'), h('option', { value: 'pov' }, 'POV de un trabajador (a pie y en el torito)'));
  cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Grabación del proceso'),
    h('p', { class: 'm' }, 'Graba la planta en 3D a tamaño real (no recorta la pantalla), con cámara automática que sigue a la pieza, rótulo de cada fase y el vídeo saliendo del horno en una ventanita. Al terminar se descarga el vídeo y un archivo con los capítulos (segundo de cada fase) para montar. La grabación va sin sonido: la voz y la música se ponen en el montaje.'),
    h('div', { class: 'fab-row' }, h('span', {}, 'Formato:'), selF, h('label', {}, chkR, ' Rótulos de fase')),
    h('div', { class: 'fab-row' }, h('span', {}, 'Cámara:'), selC),
    h('div', { class: 'fab-row' }, h('button', { type: 'button', class: 'fab-btn', onclick: () => grabarVuelo(opts()) }, '● Grabar vuelo de dron por toda la fábrica (≈50 s)'))));
  const opts = () => ({ formato: selF.value, rotulos: chkR.checked, camara: selC.value });
  const lotes = await cargarLotes();
  const tarjeta = (l) => {
    const fil = (l.piezas || []).map(it => { const q = D.piezas.find(x => x.id === idPieza(l, it)); const est = q?.estado || 'pendiente';
      return h('div', { class: 'fab-plano' }, h('span', {}, it.id), h('div', {}, h('div', { class: 'meta' }, `${est.toUpperCase()}${it.voz ? ' · con voz' : ' · sin voz'}${it.plan?.planos ? ` · ${it.plan.planos.length} planos` : ''}`), h('div', {}, it.titulo || it.tema))); });
    return h('section', { class: 'fab-card' }, h('h3', {}, l.nombre || l.id), l.error ? h('p', { class: 'fab-msg err' }, l.error) : null,
      h('p', { class: 'm' }, `${(l.piezas || []).length} piezas · destino ${DESTINOS[l.dest]?.nombre || l.dest || '—'}${l.nota ? ' · ' + l.nota : ''}`), ...fil,
      h('div', { class: 'fab-row' },
        h('button', { type: 'button', class: 'fab-btn go', onclick: () => producirLote(l, { ...opts(), grabar: false }) }, '▶ Producir'),
        h('button', { type: 'button', class: 'fab-btn', onclick: () => producirLote(l, { ...opts(), grabar: true }) }, '● Producir y grabar el proceso')));
  };
  if (!lotes.length) cuerpo.append(h('section', { class: 'fab-card' }, h('h3', {}, 'Órdenes de producción'), h('p', { class: 'm' }, 'Todavía no hay ningún lote preparado. Cuando el jefe apruebe los guiones y se graben las voces, el lote aparece aquí listo para producir.')));
  for (const l of lotes) cuerpo.append(tarjeta(l));
  cuerpo.append(tarjeta(ENSAYO));
  for (const u of CAD.ultimas.slice(0, 4)) {
    const card = h('section', { class: 'fab-card' }, h('h3', {}, `Última producción · ${u.lote}`),
      ...u.res.map(r => h('div', {}, `${r.saltada ? '↷' : r.error ? '✕' : r.apto ? '✓' : '↺'} ${r.titulo || ''}${r.error ? ' — ' + r.error : r.saltada ? ' (ya estaba fabricada)' : r.apto ? ' — en el almacén' : ' — a retrabajo'}`)));
    if (u.video) { const ext = u.video.blob.type.includes('mp4') ? 'mp4' : 'webm', msg = h('div', { class: 'fab-msg' });
      card.append(h('p', { class: 'm' }, `Grabación: ${Math.round(u.video.dur)} s · ${(u.video.blob.size / 1048576).toFixed(1)} MB · ${u.video.capitulos.length} capítulos`),
        h('div', { class: 'fab-row' },
          h('button', { type: 'button', class: 'fab-btn go', onclick: async () => { msg.textContent = await bajar(u.video.blob, `fabrica_proceso_${new Date(u.t).toISOString().slice(0, 16).replace(/[:T]/g, '-')}.${ext}`); } }, '⬇ Vídeo del proceso'),
          h('button', { type: 'button', class: 'fab-btn', onclick: async () => { msg.textContent = await bajar(new Blob([JSON.stringify(u.video.capitulos, null, 1)], { type: 'application/json' }), 'capitulos_proceso.json'); } }, '⬇ Capítulos')), msg); }
    cuerpo.append(card);
  }
}

/* ---------------- 3D: pantallas y monitores reflejan el trabajo real ---------------- */
function sincronizar3D() {
  if (!fab) return;
  asignarHuecos();
  fab.almacen?.inventario(D.piezas.filter(p => ['listo', 'muelle', 'programado', 'publicado'].includes(p.estado)).sort((a, b) => (b.upd || 0) - (a.upd || 0)).map(p => ({ id: p.id, dest: p.dest, titulo: p.titulo || p.tema, fecha: p.fecha, hora: p.hora, estado: p.estado, hueco: p.hueco })));
  fab.parrilla(D.piezas.filter(p => p.fecha).map(p => ({ fecha: p.fecha + 'T12:00', hora: p.hora, titulo: p.titulo || p.tema, estado: p.estado, seccion: p.dest })));
  fab.linea?.estado(datosLinea());
  for (const s of SECCIONES) { const ps = D.piezas.filter(p => p.dest === s.id); ps.slice(0, 3).forEach((p, i) => fab.monitor(s.id, i, `${p.estado.toUpperCase()} · ${p.titulo || p.tema}`)); }
}

/* ---------------- Arranque ---------------- */
export async function iniciar(ofi) {
  ofi.camarasFab = { vueloDron: d => vueloDron(d), dron: id => (OFI.camaraLibre = camDron(id)), pov: id => (OFI.camaraLibre = camPov(id)), soltar: () => soltarCamLibre() };
  OFI = ofi;
  try { FICHAS = await (await fetch(new URL('./fichas.json', import.meta.url))).json(); } catch (e) { FICHAS = {}; }
  fab = crearFabrica({ scene: OFI.scene, makeCharacter: OFI.makeCharacter, sky: OFI.sky, drop: OFI.drop });
  // la fábrica se compila en paralelo antes de enseñarla (antes: un parón de varios segundos al aparecer)
  try { fab.group.visible = false; simplificarMateriales(fab.group); await precompilar(OFI.renderer, fab.group, OFI.camera, OFI.scene, 8000); } catch (e) { } finally { fab.group.visible = true; }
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
  // a la hora de salida la pieza entra en el camión: el almacén se revisa cada 30 s
  setInterval(() => { try { fab.almacen?.inventario && sincronizar3D(); } catch (e) {} }, 30000);
  setTimeout(revisarMuse, 8000); setInterval(revisarMuse, 90000);   // ¿Muse ha confirmado alguna?
  if (OFI.hasRuntime) window.claude.use('assets').then(a => { OFI.assets = a; }).catch(() => {});
  const q = new URLSearchParams(location.search).get('fabrica'); if (q) abrir(q === '1' ? 'crear' : q);
  // Tras aceptar el micro la página se recarga: volvemos a la pieza y al teleprompter
  try { const r = JSON.parse(localStorage.getItem('fab.reanudar') || 'null'); const p = r && Date.now() - r.t < 10 * 60e3 && D.piezas.find(x => x.id === r.id);
    if (p?.plan) { S = { ...nuevaSesion(), dest: p.dest, canal: p.canal || 'jaggerbomb', tema: p.tema, plan: p.plan, pieza: p, voz: 'micro' }; abrir('crear'); if (r.tele) teleprompter(); } } catch (e) {}
  return { abrir, fab };
}
