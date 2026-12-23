// Instrucciones de cada destino de la fábrica. Cada destino es una marca separada:
// nunca se mezclan audiencia, tono, temas, formato ni normas entre ellos.
// Lo que escribas en la oficina («Notas del jefe») se suma a esto y manda sobre lo general.

export const NORMAS_COMUNES = `NORMAS QUE NUNCA SE ROMPEN (todas las piezas):
- Castellano de España, directo, sin relleno.
- Nada inventado: ni cifras, ni fechas, ni citas, ni comentarios falsos. Si un dato no está claro, se marca [VERIFICAR] y no se usa en el vídeo hasta comprobarlo. Solo cifras defendibles.
- Clickbait agresivo permitido en títulos, portadas y textos (hueco de curiosidad, exageración emocional, preguntas provocadoras, cifras de choque) SIEMPRE que lo prometido esté en el vídeo y sea verdad (D-ESTUDIO-045).
- No nombrar canales ni webs propias en los vídeos, salvo la llamada a suscribirse a Jaggerbomb donde se indique.
- No desvelar nada de BOTRADE. Ciro no sale en vídeos públicos. Los ingresos son CONFIDENCIALES.
- Temas sensibles con respeto a víctimas y familias, sin detalles gráficos, apto para anunciantes.
- No se dice «publicado» ni «programado» hasta que el jefe lo confirme.`;

export const DESTINOS = {
  tiktok: {
    id: 'tiktok', nombre: 'TikTok', cuenta: '@elputojager', formato: 'vertical', dur: [45, 62], color: '#25f4ee', hora: '13:00',
    resumen: 'Vídeos verticales virales para TikTok. Bucle perfecto, alta retención.',
    instrucciones: `DESTINO: TikTok @elputojager (vertical 9:16, 45–60 s).
- Objetivo: millones de visualizaciones. Retención altísima y rewatch: el vídeo DEBE hacer bucle perfecto, también la voz (la última frase desemboca en la primera).
- Gancho en el primer segundo y medio: dato de choque, pregunta imposible o imagen rara. Nada de saludos ni presentaciones.
- Un giro cada 3–5 s; frases cortas; un plano por idea; rótulos de ≤4 palabras.
- Temas que funcionan: historias reales increíbles y poco conocidas (formato «historia en 3D»), datos que parecen mentira, curiosidades de historia/ciencia/dinero, IA y Claude explicado fácil con trucos útiles.
- Sin llamada a seguir en voz (el texto «+ SÍGUEME» lo pone el montaje).
- Texto del post: 1 línea con hueco de curiosidad + 3–5 hashtags relevantes.`,
  },
  reels: {
    id: 'reels', nombre: 'Reels', cuenta: '@elputochriis', formato: 'vertical', dur: [20, 45], color: '#ff4fa3', hora: '19:00', clips: true,
    resumen: 'Solo reels en los que sale Christian, con sus clips.',
    instrucciones: `DESTINO: Instagram @elputochriis (vertical 9:16, 20–45 s).
- SOLO piezas en las que sale Christian: se montan con SUS clips (escena "clip"). Si no hay clips suyos, no se hace el reel.
- Su cara no debe reconocerse: sus clips son B-roll (de espaldas, manos, plano lejano, silueta). Nunca momentos fumando: si hay tabaco a la vista, se recorta o se descarta ese tramo.
- Tono personal y aspiracional: vida, proyectos, construir cosas, IA aplicada a su día a día. Frases cortas en pantalla, música con ritmo.
- Bucle perfecto con el inicio. Gancho en el primer segundo y medio.
- Texto del post: corto y personal, 2–4 hashtags.`,
  },
  shorts: {
    id: 'shorts', nombre: 'Shorts', cuenta: 'Jaggerbomb', formato: 'vertical', dur: [40, 59], color: '#ff3b3b', hora: '13:00',
    resumen: 'Shorts de YouTube para Jaggerbomb.',
    instrucciones: `DESTINO: YouTube Shorts del canal Jaggerbomb (vertical 9:16, 40–59 s, nunca más de 60 s).
- Mismo nivel viral que TikTok pero pensado para YouTube: el título lleva la palabra clave que la gente busca + hueco de curiosidad.
- Gancho en el primer segundo y medio, giro cada 3–5 s, bucle perfecto (voz incluida).
- Al final, como mucho una frase corta: «Suscríbete a Jaggerbomb» (es la única mención de canal permitida).
- Descripción: 1–2 líneas + 3 hashtags (#shorts incluido).`,
  },
  largo: {
    id: 'largo', nombre: 'Vídeo largo', cuenta: 'por canal', formato: 'horizontal', dur: [480, 900], color: '#f7b955', hora: '18:00',
    resumen: 'Vídeos largos 16:9, cada canal con su ficha.',
    instrucciones: `DESTINO: vídeo largo de YouTube (horizontal 16:9). Cada canal es una marca independiente: usa SOLO la ficha del canal elegido.
- Motor 3D dinámico (D-ESTUDIO-043): zooms, cambios de escena, transiciones, música, sonido y textos. Miniatura B en 3D y título antiscroll.
- Plantilla de alta retención: super gancho 0:00–0:30 (momento de máxima tensión o el dato más fuerte verificado, sin saludo); bienvenida de máximo 2 frases; actos de 2–3 min que abren un bucle y cierran otro; micro gancho cada 45–90 s; cierre que lleva al siguiente vídeo.
- Rigor: fuentes fiables, nada inventado; las dramatizaciones se marcan como tales.`,
  },
};

// Canales de vídeo largo. Los 5 del estudio leen su ficha del repositorio Estudio-youtube.
export const CANALES_LARGO = [
  { id: 'jaggerbomb', nombre: 'Jaggerbomb', repo: null, color: '#ff3b3b',
    instrucciones: `Canal Jaggerbomb: vídeos largos del formato que mejor funcione en el canal (historias reales increíbles, construcciones y retos, IA). Mismo tono que los Shorts del canal pero desarrollado. Título antiscroll y miniatura 3D.` },
  { id: 'jager-aviacion', nombre: 'Jager Aviación', repo: 'jager-aviacion', color: '#6c9bff', instrucciones: '' },
  { id: 'codigo-mafia', nombre: 'Código Mafia', repo: 'codigo-mafia', color: '#c8264a', instrucciones: '' },
  { id: 'jager-crime', nombre: 'HistoriasProhibidas (Jager Crime)', repo: 'jager-crime', color: '#8a1f2b', instrucciones: '' },
  { id: 'archivos-sagrados', nombre: 'Archivos Sagrados', repo: 'archivos-sagrados', color: '#c9a227', instrucciones: '' },
  { id: 'jager-explica', nombre: 'Jager Explica', repo: 'jager-explica', color: '#34d399', instrucciones: '' },
];

// Contexto completo para Claude: destino (+ canal si es largo) + notas del jefe + normas comunes.
// fichaRepo(repoId) devuelve el texto de la ficha del canal (IDENTIDAD, ESTILO, APRENDIZAJES…) o ''.
export function contexto(destinoId, canalId, notas = {}, fichaRepo = () => '') {
  const d = DESTINOS[destinoId]; if (!d) return NORMAS_COMUNES;
  let s = d.instrucciones;
  if (destinoId === 'largo') {
    const c = CANALES_LARGO.find(x => x.id === canalId) || CANALES_LARGO[0];
    s += `\n\nCANAL ELEGIDO: ${c.nombre}. No uses nada de otros canales.`;
    if (c.instrucciones) s += `\n${c.instrucciones}`;
    const f = c.repo ? fichaRepo(c.repo) : ''; if (f) s += `\n\nFICHA DEL CANAL (repositorio Estudio-youtube, manda sobre lo general):\n${f}`;
    const n = notas['largo:' + c.id]; if (n) s += `\n\nNOTAS DEL JEFE PARA ${c.nombre.toUpperCase()} (mandan sobre todo lo demás):\n${n}`;
  } else {
    const n = notas[destinoId]; if (n) s += `\n\nNOTAS DEL JEFE PARA ${d.nombre.toUpperCase()} (mandan sobre todo lo demás):\n${n}`;
  }
  return s + '\n\n' + NORMAS_COMUNES;
}
