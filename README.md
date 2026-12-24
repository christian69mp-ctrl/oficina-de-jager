# La oficina de Jager

Empresa virtual en 3D donde trabajadores IA se reparten el trabajo de tus canales de YouTube y de tus proyectos (como la Ruleta Caliente):

- **Nyx** (Claude) es la directora y la única que habla. Aparece en el ventilador holográfico con su avatar (`nyx.png`) como en una videollamada de hackers: nunca está quieta, gesticula (ladea la cabeza, se acerca, gira, asiente), parpadea y mueve la boca al ritmo de su voz, mientras la señal se llena de interferencias azules. No tiene frases fijas: todo lo que dice lo piensa Claude en el momento, responde a cualquier cosa que le preguntes y recuerda la conversación. Recibe las órdenes de Jager (el jefe) y reparte el trabajo. El resto del equipo trabaja en silencio.
- **Sala Proyectos**: Max (Claude) ordena la idea, Leo (Claude) programa y Vera (Claude) revisa el código. Si Vera pide cambios, se lo devuelve a Leo.
- **Sala YouTube**: Nora (Claude) escribe el guion de los vídeos largos, Gema (Gemini, reserva) las miniaturas, Tito (ChatGPT, reserva) los títulos y el SEO, y Paco (Claude) prepara el paquete de producción y lo lleva por la pasarela a la **Mega Fábrica**, donde se monta el vídeo en 3D. Ya no se encarga nada fuera.
- **Sala de Análisis**: Lía (Claude, tendencias y viralidad), Rui (Claude, CTR y empaquetado) y Sam (Claude, retención y rentabilidad). Se reúnen en la **mesa de debate**: cada uno propone desde su especialidad, se responden en una segunda ronda y votan el acuerdo más viral y rentable. Debaten el enfoque de cada vídeo, qué tema viral producir y el plan de mejora tras ver las métricas.

## Mega Fábrica de contenido

Rascacielos de al lado, unido a la oficina por una pasarela de cristal (botón **Fábrica** abajo o **⚡ Mega Fábrica**). Todo el equipo es Claude; solo Gema (Gemini) y Tito (ChatGPT) quedan de reserva.

- **Secciones**: Reels (@elputochriis, solo con tus clips), TikTok (@elputojager), Shorts (Jaggerbomb) y Vídeo largo, con un puesto por canal (Jaggerbomb, Jager Aviación, Código Mafia, HistoriasProhibidas, Archivos Sagrados, Jager Explica). Cada destino y cada canal tiene sus propias instrucciones (`fabrica/canales.js` + la ficha del repositorio Estudio-youtube en `fabrica/fichas.json`) y tus notas, sin mezclar nada.
- **Crear en un clic**: eliges destino → tema (o «Sorpréndeme»: temas virales buscados en internet) → voz (sin voz, la lees tú con el teleprompter, o subes un audio) → Claude escribe un guion de alta retención con bucle perfecto → el vídeo se fabrica en 3D en tu navegador (`fabrica/motor.js`), con música, efectos y transiciones distintas en cada pieza → título, texto del post y 3 miniaturas → descargar, subir a Drive y poner en el calendario.
- **Recinto en tierra firme**: las Oficinas Jager están encima de la Fábrica Jager (planta de producción) y el Almacén Jager va pegado al lado, unidos por una pasarela de cristal con cortinas de lamas por la que pasa la cinta. Fuera hay verja con puerta, barreras y caseta de seguridad, aparcamiento, monolito JAGER, mástiles, jardines, camión en los muelles, torre de escalera y ascensor a las oficinas, y gente entrando y saliendo. Las fachadas llevan rótulo luminoso con el nombre de cada edificio.
- **Planta de producción** (sin escritorios: la investigación y el guion se hacen en la oficina): cada destino tiene su generador industrial, que recibe por tubo neumático el guion aprobado y saca el vídeo a su ramal. La línea tiene 8 máquinas: recepción, voz, render 3D, montaje, sonido, acabado, control de calidad y empaquetado. Hay puente grúa, operarios con casco y un jefe de línea que hace la ronda. Las pantallas de cada máquina muestran datos reales.
- **Control de calidad** (pestaña Calidad y paso 6 del asistente): mide el vídeo en el navegador (duración, formato, negros, imagen parada, bucle, volumen ≈ LUFS y pico), revisa el ritmo de planos y las normas, y Teo (Claude) puntúa gancho, retención, claridad, promesa, bucle, título y potencial de compartir. Es apto con nota ≥ 7,5, gancho ≥ 7 y sin fallos; si no, va a retrabajo con los arreglos o lo apruebas tú. Antes de grabar está el pre-control del guion.
- **Trabajos de fábrica** (pestaña Tareas): radar de tendencias, serie, ganchos alternativos, adaptar a otro destino, reciclar en Shorts, A/B de títulos, plan de la semana, subtítulos .srt, auditoría de normas, pre-control en lote e informe.
- **Almacén** (nave contigua): cintas de rodillos desde cada sección hasta una paletizadora robotizada; cada vídeo es un palet con su etiqueta (destino, título, fecha y hueco). Los listos esperan en expedición; al programarlos, un torito con conductor los sube a su estantería (pasillo 1 TikTok, 2 Reels, 3 Shorts, 3-4 Largo) y, al publicarlos, salen por su muelle. Transpaletas eléctricas y operarios con casco y chaleco en los muelles. Tocar un palet abre su pieza.
- **Miniaturas**: generador de 3 portadas 3D por título (opcionalmente con tu foto de fondo, que no sale de tu navegador).
- **Calendario**, **Tareas** y **Chats**: hablas con cualquier empleado como en Claude; pueden crear tareas, empezar piezas y programarlas.
- Claude funciona con tu plan de claude.ai (la oficina publicada en claude.ai). Los vídeos y miniaturas se hacen en tu navegador, sin créditos. Publicar en TikTok, Instagram y YouTube lo haces tú (o con vidIQ si tienes créditos).

## Ciclo de mejora

1. Lía estudia el tema (o propone temas virales).
2. Nora, Gema y Tito preparan guion, miniaturas y títulos usando el **manual del canal**.
3. Rui estima el CTR de cada combinación y elige la ganadora.
4. Tú apruebas y Paco lleva el paquete a la Mega Fábrica (sección Vídeo largo del canal).
5. Cuando el vídeo esté publicado, añades sus métricas de YouTube Studio.
6. Rui y Sam las analizan, comparan lo previsto con lo real y añaden lecciones al manual, que el equipo aplica en los siguientes vídeos.

Nada se envía sin tu aprobación.

## Cómo abrirla

Abre `index.html` en Chrome. No hace falta instalar nada.

El avatar de Nyx es `nyx.png`, junto a `index.html`. Para cambiarlo, sustituye ese archivo (o pon un vídeo `nyx.mp4`). Mejor con fondo negro, que en el ventilador se ve transparente.

## Ventilador holográfico

El ventilador no admite HDMI, así que no puede mostrar a Jager en directo. En **Ventilador de Jager** puedes grabar un clip de 10 s de cada estado (esperando, escuchando, hablando, trabajo listo) y subirlo con la app del ventilador.

## Estado actual

- Sin simulación: la oficina arranca vacía y solo trabaja con encargos reales. Sin IA conectada, Nyx no acepta encargos; si una IA falla, se avisa en lugar de inventar.
- Nyx solo habla cuando el jefe le pregunta (por escrito o con el micro) o pulsa «Escuchar a Nyx». Los avisos de la oficina salen por escrito, sin gastar voz.
- Cada puesto tiene su formación (constante `FORMACION` en `index.html`): estrategia de tendencias, guion documental con retención, miniaturas, títulos y SEO, test de CTR, paquete de producción para la Fábrica, retención y rentabilidad, y desarrollo web.

## Siguientes pasos

1. Servidor pequeño (Node) que guarde las claves de API y llame a Claude, Gemini y ChatGPT.
2. Cambiar los resultados de ejemplo de `GEN` por llamadas reales.
3. Guardar encargos y resultados para no perderlos al cerrar.

## Conexiones

- **Google Drive**: al aprobar un vídeo, Paco guarda el paquete completo (encargo, guion, títulos, test de CTR y acuerdo de la mesa) en tu carpeta de guiones en Drive.
- **Servidor propio** (carpeta `servidor/`): con tus claves, Nyx piensa con Claude y habla con su voz real de ElevenLabs, Lía y Gema usan Gemini (con miniaturas reales) y Rui, Tito y Max usan ChatGPT. Ver `servidor/README.md`.

Drive funciona en la versión publicada en claude.ai. El servidor propio solo funciona en la versión del repositorio abierta en tu ordenador.

## Biblioteca del estudio (repositorio Estudio-youtube)

La oficina usa el repositorio [Estudio-youtube](https://github.com/christian69mp-ctrl/Estudio-youtube) como memoria de los 5 canales: identidad, estilo, estrategia, ideas, aprendizajes, decisiones, métricas, protocolos, temas cubiertos y cómo trabajar con la Fábrica (voces por canal incluidas).

- Cada trabajador recibe lo que necesita de la ficha del canal activo: Lía la estrategia, las ideas y los temas cubiertos; Nora la plantilla de guion largo y un guion de ejemplo del canal; Gema, Tito y Rui el protocolo de título y miniatura; Paco la ficha de la Fábrica; Rui y Sam el protocolo de métricas y el plan de monetización; Nyx el estado del estudio.
- Se lee en directo desde GitHub al abrir la oficina (se refresca cada hora o con «Actualizar desde GitHub»). Lo que cambies en Estudio-youtube lo usa la oficina en la siguiente lectura.
- En el panel, **Ver ficha del canal** enseña la ficha y los proyectos de vídeo del canal elegido.

## Varios canales

Arriba del panel eliges el canal de YouTube con el que trabajas o creas uno nuevo. Cada canal tiene su nicho, sus vídeos, sus métricas y su propio manual de lecciones. Los proyectos de programación no dependen del canal.
- **Motor de vídeo según D-ESTUDIO-047**: reencuadre con cámara 3D real cada ~2,8 s (sin zoom 2D de base), una técnica 3D nueva por pieza («Novedad 3D»: vértigo, órbita, tiempo bala, grúa, cenital, tonel; elige la menos usada últimamente), clips del creador dentro de un plató 3D con la cara irreconocible (mosaico + duotono), LUT cinematográfica, grano de película y desenfoque de movimiento, y volumen medido antes de grabar y ajustado a −14 LUFS con pico ≤ −1,5 dB. El control de calidad falla si se repite el mismo tipo de escena seguido.
- **Producción en cadena** (pestaña 🏭 Producción): las órdenes de `fabrica/lotes/` (guion aprobado + voz) recorren 10 fases reales — oficina, recepción, voz, render 3D, montaje, sonido, acabado, calidad, empaquetado, almacén y muelle — con una caja dorada que para en cada máquina mientras su trabajo se hace de verdad. Cámara automática por fase y **grabación del proceso** a 1080×1920 o 1920×1080 reales, con rótulos de fase, ventanita del vídeo saliendo del horno y archivo de capítulos. Incluye un ensayo general sin voz que no gasta créditos.
