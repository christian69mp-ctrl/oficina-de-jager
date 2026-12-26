---
name: formato-explica-3d
description: Formato «Explicado en 3D» de la Mega Fábrica de Jager: historias, dilemas y curiosidades contados con escenas 3D, portada-gancho y narración. Úsalo para elegir temas, escribir guiones, diseñar portadas y producir piezas de este formato pensadas para millones de vistas.
---

# Formato «Explicado en 3D»

Referencia del formato (captura de un perfil de 40,3 mil seguidores, 26/12/2026): las piezas con millones son
«cómo echar a las palomas de tu balcón» (18,9 mill., ~470× sus seguidores), «un hoyo en tu jardín se convierte en un búnker nuclear» (2,2 mill.)
y «encuentro 20 millones de euros… ¿qué hago? PARTE 1» (2,7 mill.). Las flojas (15–50 mil) eran temas raros sin relación con la vida diaria.

## Reglas que funcionan
1. **Escenario cotidiano + solución desmesurada**: algo que todos tienen (balcón, jardín, coche, nevera, ascensor) llevado a un extremo absurdo pero explicado en serio.
2. **Portada = pregunta o promesa en 2–3 líneas**, una palabra clave en amarillo/verde, un icono (☢️ 💶 🐦) y la escena 3D que ya enseña el resultado.
3. **Corte en sección** (ver por dentro la tierra, la pared, el coche): es lo que hace que la gente pare.
4. **Una cifra concreta en pantalla** («99,9 % de radiación frenada») que sea verdad o claramente parte del juego.
5. **Dilemas de dinero o supervivencia** con «¿qué hago?» y **PARTE 1** para que sigan la serie.
6. Tema fuera de la vida diaria = pocas vistas. Si el espectador no se ve dentro, se descarta.

## Variante B · «Metáfora en contraste» (sin voz)
Referencia: cuenta de monigotes con 117 mill. (CEO/mánager/empleado), 25,7 mill. (tu plan / el plan de Dios), 11,1 mill. (ego / amor).
- Pantalla partida o dos momentos con **dos palabras grandes** que se oponen; se entiende en 0,5 s y sin idioma.
- **Una sola idea universal** (trabajo, pareja, esfuerzo, dinero). Muchas etiquetas = menos vistas.
- Fondo oscuro, personajes simples y claros, un objeto de color (oro, corazón) como foco. 10–25 s, bucle.

## Variante C · «Temas absurdos explicados en serio»
- Pregunta absurda o cotidiana llevada al extremo («¿Cómo echar a los mosquitos de tu habitación?», «Esto le pasa a tu coche si lo dejas un año»), contada con tono de documental serio.
- Escalada por niveles o por tiempo (nivel 1→5, semana 1→1 año): cada nivel es un plano.
- Mezcla obligatoria: datos reales comprobables (p. ej. «solo pican las hembras», «el ventilador funciona de verdad») + remate absurdo final que no es una instrucción real.
- Nada peligroso como consejo: lo absurdo se ve claramente como broma.

## Estilo PELÍCULA (D-ESTUDIO-049, por defecto desde 26-12-2026)
- Franja de cine 16:9 en el centro del 9:16, fondo desenfocado del propio plano, título fijo arriba en dos líneas (blanco + amarillo) y subtítulo palabra a palabra debajo.
- Un plano por frase, cámara de cine (dolly, picado, contrapicado, planos detalle), luz nocturna cálida, gradación con contraste y grano.
- Personajes SIN CARA (cabeza lisa). Rótulo pequeño dentro de la franja para cada paso. Cierre con pregunta + parte 2.
- SIN LOGO en estas piezas (el logo es solo para los canales que lo llevan).
- Herramientas: m3/kit.js (escena), m3/planos.py (un plano por frase), m3/audcine.py (audio), m3/cine.py (composición).

## Estructura (35–55 s, 9:16)
- 0–1 s: la imagen final ya visible (el búnker, el dinero) + la frase de la portada dicha en voz.
- 1–4 s: el problema en primera persona («Las palomas me destrozan el balcón…»).
- 4–35 s: paso a paso en 3D, un paso nuevo cada 2–4 s, escalando hasta lo absurdo; corte en sección en el paso clave.
- Cifra en pantalla en el clímax.
- Final: giro o consecuencia graciosa + bucle con la primera frase. Si es serie: «¿Qué harías tú? Parte 2 mañana».

## Producción en la fábrica
- Escena 3D propia con `m3/mundo.js` (estilo C), cámara real 3D, plano nuevo cada 2–4 s (D-ESTUDIO-047).
- Voz «Jager» (ElevenLabs `eleven_v4`, una sola toma), narración informal en primera persona.
- Rótulos grandes en zona segura; portada y 2 miniaturas (D-ESTUDIO-048).
- Audio −14 LUFS, pico ≤ −1,5 dBTP. Música y sonidos alternados, sin canciones con derechos en el archivo final.

## Normas de la casa (siempre)
- Temas y guiones originales: se usa el formato, nunca se recrea un vídeo concreto de otro creador.
- Nada peligroso como instrucción real (armas, explosivos, venenos): lo extremo es visual y de broma.
- Nada inventado presentado como dato real. No se revela nada de BOTRADE. Ciro no aparece.
