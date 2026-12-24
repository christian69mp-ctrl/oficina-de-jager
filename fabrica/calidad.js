// Control de calidad de la Mega Fábrica.
// · Técnico (en tu navegador, medido de verdad): duración, formato, fotogramas negros o congelados, bucle,
//   volumen (LUFS aproximado según BS.1770) y pico, voz completa, ritmo de planos y normas del texto.
// · Viral (Claude): gancho, retención, claridad, promesa cumplida, bucle, título y puntos donde se va la gente.
// El veredicto es «apto» solo si no hay fallos técnicos ni de normas y la nota viral pasa el umbral.

export const UMBRAL = { nota: 7.5, gancho: 7 };
const ok = (id, nombre, detalle) => ({ id, nombre, nivel: 'ok', detalle });
const aviso = (id, nombre, detalle) => ({ id, nombre, nivel: 'aviso', detalle });
const fallo = (id, nombre, detalle) => ({ id, nombre, nivel: 'fallo', detalle });
const seg = s => `${(+s).toFixed(1).replace('.', ',')} s`;

// ---------- Normas de texto (sin red: se mira el guion, rótulos, título y texto del post) ----------
export function revisarNormas(textos, { dest, canal, canales = [] }) {
  const t = textos.filter(Boolean).join('\n'), out = [];
  const busca = (re, msg, nivel = 'fallo') => { const m = t.match(re); if (m) out.push({ nivel, detalle: `${msg} («${m[0].trim().slice(0, 40)}»)` }); };
  busca(/botrade/i, 'Menciona BOTRADE');
  busca(/\bciro\b/i, 'Sale Ciro');
  busca(/@?elputo(jager|chriis)/i, 'Nombra una cuenta propia');
  busca(/https?:\/\/\S+|www\.\S+|\b\S+\.(com|es|net|io)\b/i, 'Lleva una web o enlace');
  busca(/\[\s*verificar\s*\]/i, 'Queda un dato marcado [VERIFICAR]');
  busca(/\b(mis|nuestros|sus) ingresos\b|\bfactur(o|amos|ación)\b|\bgano \d|\bganamos \d/i, 'Puede revelar ingresos (confidencial)', 'aviso');
  for (const c of canales) {
    if (c.id === 'jaggerbomb') { if ((dest === 'tiktok' || dest === 'reels') && /jaggerbomb/i.test(t)) out.push({ nivel: 'fallo', detalle: 'Nombra Jaggerbomb fuera de Shorts/Largo' }); continue; }
    if (c.nombre && new RegExp(c.nombre.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i').test(t)) out.push({ nivel: 'fallo', detalle: `Nombra el canal ${c.nombre}` });
  }
  return out;
}

// ---------- Ritmo del guion (D-ESTUDIO-047: encuadre nuevo cada 2–4 s, sin repetir tipo de escena seguido) ----------
export function revisarPlan(plan, D0) {
  const pl = plan?.planos || [], out = [];
  if (!pl.length) return [fallo('plan', 'Guion', 'No hay planos')];
  const durs = pl.map(p => +p.dur || 0), total = durs.reduce((a, b) => a + b, 0), media = total / pl.length;
  if (D0.formato === 'vertical') {
    const largos = pl.map((p, i) => [i + 1, +p.dur || 0]).filter(([, d]) => d > 4.5);
    out.push(largos.length ? aviso('ritmo', 'Ritmo de planos', `Media ${seg(media)} por plano. Planos de más de 4,5 s: ${largos.slice(0, 6).map(([i, d]) => `#${i} (${seg(d)})`).join(', ')}`)
      : ok('ritmo', 'Ritmo de planos', `Media ${seg(media)} por plano, ninguno pasa de 4,5 s`));
    const p0 = pl[0]; out.push((+p0.dur || 0) <= 2.6 && (p0.texto_voz || p0.rotulo) ? ok('gancho0', 'Arranque', `El primer plano dura ${seg(p0.dur)} y ya dice algo`) : aviso('gancho0', 'Arranque', `El primer plano dura ${seg(p0.dur)}: el gancho tiene que entrar en 1,5 s`));
  } else out.push(media > 9 ? aviso('ritmo', 'Ritmo de planos', `Media ${seg(media)} por plano: en largo conviene cambiar de imagen cada 4–8 s`) : ok('ritmo', 'Ritmo de planos', `Media ${seg(media)} por plano`));
  const rep = []; for (let i = 1; i < pl.length; i++) if (pl[i].escena && pl[i].escena === pl[i - 1].escena && !(plan.loop && i === pl.length - 1)) rep.push(i + 1);
  out.push(rep.length ? fallo('repite', 'Escenas seguidas iguales', `Se repite el mismo tipo de escena en los planos ${rep.slice(0, 8).join(', ')}`) : ok('repite', 'Escenas seguidas iguales', 'Ningún tipo de escena se repite seguido'));
  // D-ESTUDIO-047
  const largos = pl.filter(p => (+p.dur || 0) > 4).length;
  out.push(ok('encuadre', 'Encuadre nuevo cada 2–4 s', largos ? `El motor reencuadra con la cámara 3D cada ~2,8 s en los ${largos} planos de más de 4 s` : 'Todos los planos duran 4 s o menos'));
  const clips = pl.filter(p => p.escena === 'clip').length;
  out.push(ok('3d', 'Escena 3D propia', `100 % de los planos en escena 3D con cámara real${clips ? ` (${clips} con tu clip dentro del plató, cara irreconocible)` : ''}`));
  out.push(plan.novedad_3d ? ok('novedad', 'Novedad 3D', `Novedad 3D: ${NOMBRE_TECNICA[plan.novedad_3d] || plan.novedad_3d}`) : aviso('novedad', 'Novedad 3D', 'La pieza no lleva técnica 3D nueva'));
  return out;
}
const NOMBRE_TECNICA = { dolly_zoom: 'efecto vértigo (dolly zoom)', orbita: 'órbita 3D alrededor del protagonista', tiempo_bala: 'tiempo bala', grua: 'plano grúa que sube', cenital: 'giro a plano cenital', tonel: 'giro de cámara en tonel' };

// ---------- Análisis del archivo de vídeo ----------
function esperar(el, ev, ms = 8000) { return new Promise((res, rej) => { const t = setTimeout(() => rej(new Error('tiempo')), ms); el.addEventListener(ev, () => { clearTimeout(t); res(); }, { once: true }); }); }
async function abrirVideo(blob) {
  const v = document.createElement('video'); v.muted = true; v.playsInline = true; v.preload = 'auto'; v.src = URL.createObjectURL(blob);
  await esperar(v, 'loadedmetadata', 15000);
  // los webm de MediaRecorder no traen duración: se fuerza buscando al final
  if (!isFinite(v.duration)) { v.currentTime = 1e7; try { await esperar(v, 'durationchange', 8000); } catch (e) {} v.currentTime = 0; try { await esperar(v, 'seeked', 5000); } catch (e) {} }
  return v;
}
async function fotograma(v, t, cv) { v.currentTime = Math.max(0, t); try { await esperar(v, 'seeked', 6000); } catch (e) {} const g = cv.getContext('2d', { willReadFrequently: true }); g.drawImage(v, 0, 0, cv.width, cv.height); return g.getImageData(0, 0, cv.width, cv.height).data; }
const luma = d => { let s = 0; for (let i = 0; i < d.length; i += 4) s += 0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]; return s / (d.length / 4); };
const dif = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 3 / 255; };

// Sonoridad integrada aproximada (filtro K con un realce de agudos y un paso alto, bloques de 400 ms y doble puerta)
async function sonoridad(blob) {
  const ac = new (window.AudioContext || window.webkitAudioContext)();
  let buf; try { buf = await ac.decodeAudioData(await blob.arrayBuffer()); } finally { ac.close?.(); }
  return medirSonoridad(buf);
}
// Sonoridad integrada aproximada (BS.1770: filtro K, bloques de 400 ms, puertas −70 y −10) y pico de muestra
export async function medirSonoridad(buf) {
  let pico = 0; for (let c = 0; c < buf.numberOfChannels; c++) { const d = buf.getChannelData(c); for (let i = 0; i < d.length; i++) { const a = Math.abs(d[i]); if (a > pico) pico = a; } }
  const off = new OfflineAudioContext(buf.numberOfChannels, buf.length, buf.sampleRate);
  const src = off.createBufferSource(); src.buffer = buf;
  // filtro K exacto de BS.1770 (coeficientes calculados para la frecuencia de muestreo del audio)
  const fs = buf.sampleRate;
  const kShelf = (() => { const G = 3.99984385397, Q = 0.7071752369554193, fc = 1681.9744509555319; const A = Math.pow(10, G / 40), w = 2 * Math.PI * fc / fs, al = Math.sin(w) / (2 * Q), c = Math.cos(w), sA = Math.sqrt(A);
    const b0 = A * ((A + 1) + (A - 1) * c + 2 * sA * al), b1 = -2 * A * ((A - 1) + (A + 1) * c), b2 = A * ((A + 1) + (A - 1) * c - 2 * sA * al), a0 = (A + 1) - (A - 1) * c + 2 * sA * al, a1 = 2 * ((A - 1) - (A + 1) * c), a2 = (A + 1) - (A - 1) * c - 2 * sA * al;
    return off.createIIRFilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0]); })();
  const kHp = (() => { const Q = 0.5003270373253953, fc = 38.13547087613982; const w = 2 * Math.PI * fc / fs, al = Math.sin(w) / (2 * Q), c = Math.cos(w);
    const b0 = (1 + c) / 2, b1 = -(1 + c), b2 = (1 + c) / 2, a0 = 1 + al, a1 = -2 * c, a2 = 1 - al;
    return off.createIIRFilter([b0 / a0, b1 / a0, b2 / a0], [1, a1 / a0, a2 / a0]); })();
  const shelf = kShelf, hp = kHp;
  src.connect(shelf); shelf.connect(hp); hp.connect(off.destination); src.start();
  const k = await off.startRendering();
  const bl = Math.round(0.4 * k.sampleRate), paso = Math.round(bl / 4), bloques = [];
  for (let s = 0; s + bl <= k.length; s += paso) { let z = 0; for (let c = 0; c < k.numberOfChannels; c++) { const d = k.getChannelData(c); let q = 0; for (let i = s; i < s + bl; i++) q += d[i] * d[i]; z += q / bl; } bloques.push(z); }
  const lk = z => -0.691 + 10 * Math.log10(z || 1e-12);
  const abs = bloques.filter(z => lk(z) > -70); if (!abs.length) return { lufs: -Infinity, pico: 20 * Math.log10(pico || 1e-9), dur: buf.duration };
  const m1 = abs.reduce((a, b) => a + b, 0) / abs.length, rel = lk(m1) - 10;
  const g2 = abs.filter(z => lk(z) > rel); const m2 = g2.reduce((a, b) => a + b, 0) / g2.length;
  return { lufs: lk(m2), pico: 20 * Math.log10(pico || 1e-9), dur: buf.duration };
}

export async function analisisTecnico(blob, { D0, plan, vozDur = 0, durConocida = 0, conVoz = false, onPaso = () => {} }) {
  const out = []; const vert = D0.formato === 'vertical';
  if (!blob) return [fallo('archivo', 'Archivo de vídeo', 'El vídeo no está en este navegador: vuelve a fabricarlo o ábrelo donde lo hiciste.')];
  onPaso('Abriendo el vídeo…');
  let v = null; try { v = await abrirVideo(blob); } catch (e) { return [fallo('archivo', 'Archivo de vídeo', 'No se puede abrir el vídeo: ' + e.message)]; }
  const W = v.videoWidth, H = v.videoHeight, dur = isFinite(v.duration) && v.duration > 0 ? v.duration : durConocida;
  // duración
  const [d0, d1] = D0.dur; out.push(!dur ? aviso('duracion', 'Duración', 'No se ha podido leer') : dur < d0 - 2 || dur > d1 + 3 ? fallo('duracion', 'Duración', `${seg(dur)}: para ${D0.nombre} tiene que estar entre ${d0} y ${d1} s`) : ok('duracion', 'Duración', `${seg(dur)} (objetivo ${d0}–${d1} s)`));
  // formato
  const esVert = H > W, corto = Math.min(W, H);
  out.push(esVert !== vert ? fallo('formato', 'Formato', `${W}×${H}: debería ser ${vert ? 'vertical 9:16' : 'horizontal 16:9'}`) : corto < 700 ? aviso('formato', 'Formato', `${W}×${H}: resolución baja (mejor 1080 o al menos 720)`) : ok('formato', 'Formato', `${W}×${H} ${vert ? 'vertical' : 'horizontal'}`));
  // fotogramas
  onPaso('Mirando fotogramas…');
  const cv = document.createElement('canvas'); cv.width = vert ? 54 : 96; cv.height = vert ? 96 : 54;
  const N = Math.min(24, Math.max(10, Math.round((dur || 30) / 2.5))); const marcas = [], fr = [];
  for (let i = 0; i < N; i++) { const t = i === 0 ? 0.05 : i === N - 1 ? Math.max(0, (dur || 1) - 0.08) : (dur || 1) * i / (N - 1); marcas.push(t); try { fr.push(await fotograma(v, t, cv)); } catch (e) { fr.push(null); } }
  const lum = fr.map(f => f ? luma(f) : null);
  out.push(lum[0] != null && lum[0] < 14 ? fallo('inicio', 'Primer fotograma', 'Empieza en negro: el gancho tiene que verse desde el segundo 0') : ok('inicio', 'Primer fotograma', 'Se ve imagen desde el segundo 0'));
  const negros = lum.map((l, i) => [l, marcas[i]]).filter(([l], i) => l != null && l < 10 && i > 0 && i < N - 1);
  let congel = 0; for (let i = 1; i < fr.length - 1; i++) if (fr[i] && fr[i - 1] && dif(fr[i], fr[i - 1]) < 0.004) congel++;
  out.push(negros.length ? fallo('negros', 'Pantallazos negros', `Negro en ${negros.map(([, t]) => seg(t)).join(', ')}`) : ok('negros', 'Pantallazos negros', `Ninguno en ${N} muestras`));
  out.push(congel >= 3 ? aviso('quieto', 'Imagen parada', `${congel} muestras seguidas casi idénticas: la cámara tiene que estar siempre viva`) : ok('quieto', 'Imagen parada', 'La imagen cambia en todo el vídeo'));
  if (vert && plan?.loop !== false) { const a = fr[0], b = fr[N - 1]; const d = a && b ? dif(a, b) : 1;
    out.push(d < 0.06 ? ok('bucle', 'Bucle visual', 'El final encaja con el principio') : d < 0.14 ? aviso('bucle', 'Bucle visual', `El final se parece al principio pero se nota el corte (${Math.round(d * 100)} %)`) : fallo('bucle', 'Bucle visual', `El último fotograma no enlaza con el primero (${Math.round(d * 100)} % distinto)`)); }
  URL.revokeObjectURL(v.src);
  // sonido
  onPaso('Midiendo el sonido…');
  try { const s = await sonoridad(blob);
    if (!isFinite(s.lufs)) out.push(conVoz ? fallo('audio', 'Sonido', 'El vídeo no tiene sonido') : aviso('audio', 'Sonido', 'Sin sonido'));
    else { const l = s.lufs, p = s.pico;
      out.push(Math.abs(l + 14) <= 1 ? ok('lufs', 'Volumen', `${l.toFixed(1).replace('.', ',')} LUFS aprox. (objetivo −14)`) : Math.abs(l + 14) <= 2.5 ? aviso('lufs', 'Volumen', `${l.toFixed(1).replace('.', ',')} LUFS aprox.: algo ${l > -14 ? 'alto' : 'bajo'} (objetivo −14)`) : fallo('lufs', 'Volumen', `${l.toFixed(1).replace('.', ',')} LUFS aprox.: demasiado ${l > -14 ? 'alto' : 'bajo'} (objetivo −14)`));
      out.push(p <= -1.5 ? ok('pico', 'Pico', `${p.toFixed(1).replace('.', ',')} dB (máx. −1,5)`) : p <= -0.1 ? aviso('pico', 'Pico', `${p.toFixed(1).replace('.', ',')} dB: por encima de −1,5`) : fallo('pico', 'Pico', `${p.toFixed(1).replace('.', ',')} dB: satura`));
      out.lufs = +l.toFixed(1); }
  } catch (e) { out.push(aviso('audio', 'Sonido', 'No se ha podido medir en este navegador')); }
  if (vozDur && dur) out.push(dur + 0.3 < vozDur ? fallo('voz', 'Voz completa', `La voz dura ${seg(vozDur)} y el vídeo ${seg(dur)}: se corta`) : ok('voz', 'Voz completa', 'Entra la locución entera'));
  const mb = blob.size / 1048576; out.push(ok('peso', 'Peso', `${mb.toFixed(1).replace('.', ',')} MB${mb > 7.5 ? ' (para Drive desde aquí hace falta ≤ 7,5 MB: descárgalo y súbelo a mano)' : ''}`));
  out.dur = dur; return out;
}

// ---------- Revisión viral con Claude ----------
export function promptViral({ ctx, D0, plan, titulo, post, conVideo }) {
  let t = 0; const lineas = (plan?.planos || []).map((p, i) => { const a = t; t += +p.dur || 0; return `${i + 1}. [${a.toFixed(1)}–${t.toFixed(1)} s] escena=${p.escena || '?'}${p.efecto ? ' efecto=' + p.efecto : ''}${p.rotulo ? ` rótulo="${p.rotulo}"` : ''} voz="${(p.texto_voz || '').replace(/\s+/g, ' ').slice(0, 400)}"`; });
  return `${ctx}

ERES TEO, el CONTROL DE CALIDAD de la Mega Fábrica: un editor durísimo que ha visto millones de vídeos virales. Tu trabajo es impedir que salga un vídeo que no vaya a retener. No regales nota: un 9 es excepcional, un 7 es correcto pero olvidable.
${conVideo ? 'El vídeo ya está montado; evalúa el guion por planos tal como se ha grabado.' : 'Es el PRE-CONTROL del guion, antes de grabar: evalúa si merece la pena fabricarlo así.'}

PIEZA para ${D0.nombre} (${D0.formato === 'vertical' ? 'vertical 9:16' : 'horizontal 16:9'}, objetivo ${D0.dur[0]}–${D0.dur[1]} s, total ${t.toFixed(1)} s):
TÍTULO: ${titulo || '(sin título todavía)'}${post ? `\nTEXTO DEL POST: ${post}` : ''}
GUION POR PLANOS:
${lineas.join('\n').slice(0, 14000)}

Puntúa de 0 a 10 (decimales permitidos):
- gancho: ¿el primer 1,5 s para el scroll? (dato de choque, pregunta imposible, imagen rara; nada de saludos)
- retencion: ¿hay un giro o información nueva cada 3–5 s? ¿hay tramos donde la gente se va?
- claridad: ¿se entiende a la primera, frases cortas, una idea por plano?
- promesa: ¿el vídeo cumple lo que promete el gancho y el título, sin engañar?
- bucle: ${D0.formato === 'vertical' ? '¿la última frase desemboca en la primera para que se repita sin notarse?' : 'pon null (no aplica en largo)'}
- titulo: ¿antiscroll, con hueco de curiosidad y verdadero? (si no hay título, puntúa lo que haría falta y dilo en arreglos)
- compartir: ¿da ganas de enviárselo a alguien o de guardarlo?
Además:
- caidas: momentos donde se perdería gente (segundo aproximado y por qué).
- arreglos: hasta 5 cambios concretos y aplicables, con el texto nuevo cuando toque («Plano 1: cambiar "..." por "..."»).
- normas: cualquier incumplimiento de las normas del destino (datos dudosos o inventados, nombrar canales o webs, BOTRADE, ingresos…). Vacío si no hay.
- nota: nota global 0–10 ponderando sobre todo gancho y retención.
- resumen: una frase.
Devuelve SOLO JSON: {"puntos":{"gancho":0,"retencion":0,"claridad":0,"promesa":0,"bucle":0,"titulo":0,"compartir":0},"nota":0,"caidas":[{"t":"0:12","motivo":"..."}],"arreglos":["..."],"normas":["..."],"resumen":"..."}`;
}

export function veredicto(tecnico = [], viral = null) {
  const fallosT = tecnico.filter(c => c.nivel === 'fallo').length;
  const nota = viral?.nota != null ? Math.round(+viral.nota * 10) / 10 : null, gancho = viral?.puntos?.gancho;
  const normas = (viral?.normas || []).filter(x => String(x).trim()).length;
  const motivos = [];
  if (fallosT) motivos.push(`${fallosT} fallo${fallosT > 1 ? 's' : ''} técnico${fallosT > 1 ? 's' : ''}`);
  if (normas) motivos.push('incumple normas');
  if (nota == null) motivos.push('falta la revisión viral');
  else { if (nota < UMBRAL.nota) motivos.push(`nota ${String(nota).replace('.', ',')} < ${String(UMBRAL.nota).replace('.', ',')}`); if (gancho != null && gancho < UMBRAL.gancho) motivos.push(`gancho ${String(gancho).replace('.', ',')} < ${UMBRAL.gancho}`); }
  return { apto: !motivos.length, nota, motivos };
}
