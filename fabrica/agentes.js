// Agentes multiskill: uno por plataforma. Cada agente tiene varias skills (gancho, retención, títulos, hashtags,
// miniatura, horario, análisis, normas, tendencias). Cada skill es una consulta a Claude con el contexto de esa
// plataforma y las piezas reales de la fábrica; devuelve mejoras concretas y priorizadas.
// Regla de oro: nada inventado. Sin cifras que no salgan de los datos que se le pasan.

export const AGENTES = {
  tiktok: { id: 'tiktok', nombre: 'Kai', rol: 'Agente TikTok', color: '#25f4ee', icono: '♪',
    foco: 'TikTok vertical 9:16, 45–62 s. Lo que manda: el primer segundo, la retención hasta el final, el bucle perfecto (el final enlaza con el principio) y que se rehaga/comparta.' },
  reels: { id: 'reels', nombre: 'Ruby', rol: 'Agente Reels', color: '#ff4fa3', icono: '◎',
    foco: 'Instagram Reels vertical, 20–45 s, solo piezas donde sale Christian (sin cara reconocible, como B-roll). Lo que manda: estética cuidada, gancho visual, guardados y envíos por DM.' },
  shorts: { id: 'shorts', nombre: 'Sol', rol: 'Agente Shorts', color: '#ff3b3b', icono: '▶',
    foco: 'YouTube Shorts vertical, 40–59 s, canal Jaggerbomb. Lo que manda: título que se busca, retención sostenida, bucle y que lleve al canal (CTA de suscripción permitido).' },
  largo: { id: 'largo', nombre: 'Marco', rol: 'Agente YouTube largo', color: '#f7b955', icono: '▭',
    foco: 'Vídeo largo horizontal 8–15 min, un canal temático cada vez, sin mezclar canales. Lo que manda: título + miniatura (CTR), los primeros 30 s, la estructura por capítulos y la retención media.' },
};

export const SKILLS = [
  { id: 'gancho', nombre: 'Gancho', icono: '🎣', pide: 'Revisa los ganchos (primeras palabras / primer plano). Propón para cada pieza un gancho mejor, más corto y más concreto, sin mentir.' },
  { id: 'retencion', nombre: 'Retención', icono: '⏱', pide: 'Busca los puntos donde se perdería gente (frases largas, planos repetidos, explicación antes de la intriga) y di cómo arreglarlos: cambios de plano, bucles abiertos, recortes.' },
  { id: 'titulos', nombre: 'Títulos y SEO', icono: '🔤', pide: 'Propón títulos mejores (anti-scroll, verdaderos; clickbait permitido si es cierto) y, si aplica, la descripción y palabras clave.' },
  { id: 'hashtags', nombre: 'Hashtags y texto', icono: '#', pide: 'Propón el texto del post y 3–6 hashtags relevantes por pieza. Nada de listas genéricas de 30 hashtags.' },
  { id: 'miniatura', nombre: 'Miniatura/portada', icono: '🖼', pide: 'Describe la portada/miniatura ideal de cada pieza: escena 3D, texto (máx. 4 palabras), contraste y qué emoción transmite.' },
  { id: 'horario', nombre: 'Calendario', icono: '🗓', pide: 'Revisa el calendario: huecos, días con dos piezas, temas seguidos que se pisan, y propón un orden mejor. Usa solo las fechas que te paso.' },
  { id: 'analisis', nombre: 'Análisis', icono: '📊', pide: 'Analiza lo que hay en la fábrica para esta plataforma (estados, notas del control de calidad, temas) y di qué patrón ves y qué cambiarías. Si no hay datos de resultados, dilo.' },
  { id: 'normas', nombre: 'Normas', icono: '✓', pide: 'Comprueba que se cumplen las normas de la casa y de la plataforma. Señala cada incumplimiento con la pieza y cómo arreglarlo.' },
  { id: 'tendencias', nombre: 'Tendencias', icono: '🔥', web: true, pide: 'Busca qué formatos y temas están funcionando ahora en esta plataforma dentro de nuestros nichos y propón 5 piezas nuevas que encajen con la fábrica. Cita la fuente de cada tendencia; si no puedes comprobarla, dilo.' },
];

const recorte = (t, n) => String(t || '').replace(/\s+/g, ' ').slice(0, n);
export function resumenPiezas(piezas, dest, n = 14) {
  const ps = piezas.filter(p => p.dest === dest).slice(0, n);
  if (!ps.length) return 'Todavía no hay piezas de esta plataforma en la fábrica.';
  return ps.map((p, i) => `${i + 1}. «${recorte(p.titulo || p.tema, 90)}» — estado: ${p.estado || '?'}` +
    (p.fecha ? ` · sale ${p.fecha} ${p.hora || ''}` : '') + (p.qc?.nota != null ? ` · control de calidad: ${p.qc.nota}/10` : '') +
    (p.plan?.texto_voz ? `\n   gancho: «${recorte(String(p.plan.texto_voz).split(/(?<=[.!?¿])\s/)[0], 140)}»\n   guion: ${recorte(p.plan.texto_voz, 380)}` : '') +
    (p.plan?.planos?.length ? ` · ${p.plan.planos.length} planos` : '')).join('\n');
}

export function promptAgente(dest, skillIds, { ctx = '', piezas = '' } = {}) {
  const A = AGENTES[dest]; const sk = SKILLS.filter(s => skillIds.includes(s.id));
  return `Eres ${A.nombre}, ${A.rol} de la Mega Fábrica de contenido de Jager. ${A.foco}

INSTRUCCIONES DE LA PLATAFORMA Y NORMAS DE LA CASA:
${ctx}

PIEZAS ACTUALES EN LA FÁBRICA:
${piezas}

TAREA (${sk.map(s => s.nombre).join(', ')}):
${sk.map(s => `- ${s.nombre}: ${s.pide}`).join('\n')}

REGLAS:
- Nada inventado: no des cifras de visualizaciones, porcentajes ni «estudios» que no estén en los datos de arriba. Si algo es una hipótesis, márcalo como hipótesis.
- No nombres canales ni webs de Jager en textos públicos (salvo el CTA de suscripción a Jaggerbomb). No reveles nada de BOTRADE. Ciro no aparece.
- Mejoras concretas y accionables, ordenadas por impacto. Cada una dice en qué pieza (o «general»).
- En español.

Devuelve SOLO este JSON:
{"resumen":"2-3 frases","mejoras":[{"prioridad":"alta|media|baja","skill":"${sk.map(s => s.id).join('|')}","pieza":"título o general","problema":"…","accion":"qué hacer exactamente","propuesta":"texto listo para usar si aplica (gancho, título, hashtags…) o vacío","hipotesis":false}],"ideas":[{"titulo":"…","gancho":"…","por_que":"…"}]}`;
}
