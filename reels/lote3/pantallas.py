# Pantallas, tarjetas y planos de cada capítulo del lote 3.
# Frases: 1 = gancho/intro (Nyx) · 2, 3, 4 = pasos 1-3 (Nyx) · 5 = pregunta de Jager · 6 = cierre (Nyx).
# Referencias de tiempo: [frase], [frase, '#trozo'] o [frase, 'palabra'] (palabra en minúsculas, sin signos).
P1, P2, P3 = 'PASO 1/3', 'PASO 2/3', 'PASO 3/3'
FIN = 'PREG'  # se cambia por el momento en que sale la pregunta final

PANTALLAS = {
36: dict(rojas=['trampa'], amarillas=['captura', 'fútbol', 'minuto', 'examen'],
  pregunta=['¿Cuál vas a', 'probar primero?'], preg_extra=dict(ops=['1', '2', '3'], cols=['#22d67e', '#ffd400', '#5ce8ff']),
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='prompt', txt='Explícamelo con un ejemplo de fútbol', desde=[2, '«explícamelo'], hasta=[2, 'fútbol»'],
         respA=[2, 'pillas'], resp=['⚽ Piensa en un partido…', '…y el defensa es el antivirus 😄']),
    dict(a=[3], b=[4], paso=P2, tipo='prompt', txt='Dame la versión de un minuto', desde=[3, '«dame'], hasta=[3, 'minuto»'],
         respA=[3, 'si'], resp=['⏱️ En 1 minuto:', '1 idea · 1 ejemplo · 1 consejo']),
    dict(a=[4], b=[5], paso=P3, tipo='prompt', txt='Hazme un examen de diez preguntas y corrígeme', desde=[4, '«hazme'], hasta=[4, 'corrígeme»'],
         respA=[4, 'corrígeme»', .3], resp=['Pregunta 1/10: ¿…?', dict(txt='✅ ¡Bien! Siguiente', ok=True)]),
    dict(a=[6], b=FIN, tipo='titulo', emo='📸', txt='HAZ CAPTURA', sub='3 códigos trampa'),
  ]),
37: dict(rojas=['aprendiendo'], amarillas=['privacidad', 'memoria', 'incógnito', 'hoy'],
  pregunta=['¿Le has contado a una IA', 'algo muy tuyo?'],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='ajustes', ruta='Ajustes › Privacidad', filas=[
        dict(txt='¿Tus chats mejoran el modelo?', on=True, cambia=[2, 'desactivas'], a=[2, 'mira'])]),
    dict(a=[3], b=[4], paso=P2, tipo='ajustes', ruta='Ajustes › Memoria', filas=[
        dict(txt='Recuerda: trabajas de noche', a=[3, 'lee']), dict(txt='Recuerda: tu ex se llama…', a=[3, 'recuerda'], tachar=[3, 'borra']),
        dict(txt='Recuerda: te gusta el fútbol', a=[3, 'ti'])]),
    dict(a=[4], b=[5], paso=P3, tipo='titulo', emo='🕶️', txt='CHAT DE INCÓGNITO', sub='para lo que no quieres que recuerde'),
    dict(a=[6], b=FIN, tipo='titulo', emo='👀', txt='MÍRALO HOY', sub='busca en Ajustes › Privacidad'),
  ]),
38: dict(rojas=['manías'], amarillas=['tuyos', 'lista', 'amigo'],
  pregunta=['¿Te han pillado', 'escribiendo con IA?'],
  tarjetas=[dict(a=[1, '#1'], txt='«SIN DUDA» · «NO SOLO… SINO»', size=54, y=900, bg='#ff2d3f')],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='prompt', adj=['📎 texto 1', '📎 texto 2', '📎 texto 3'], txt='Escribe como yo', desde=[2, '«escribe'], hasta=[2, 'yo»']),
    dict(a=[3], b=[4], paso=P2, tipo='lista', titulo='PROHIBIDO ESCRIBIR:', filas=[
        dict(txt='«Sin duda…»', mal=True, a=[3, 'prohíbele']), dict(txt='«No solo esto, sino también…»', mal=True, a=[3, 'manías']),
        dict(txt='«En resumen…»', mal=True, a=[3, 'lista'])]),
    dict(a=[4], b=[5], paso=P3, tipo='prompt', txt='Ahora más corto, como se lo dirías a un amigo', desde=[4, '«ahora'], hasta=[4, 'amigo»'],
         respA=[4, 'amigo»', .2], resp=[dict(txt='Oye, el viernes no llego. ¿Lo movemos al lunes?', ok=True)]),
    dict(a=[6], b=FIN, tipo='titulo', emo='📌', txt='GUÁRDALO', sub='se nota mucho menos'),
  ]),
39: dict(rojas=['nadie'], amarillas=['ia', 'tranquilo', 'tomas', 'mejor'],
  pregunta=['¿Habías notado', 'que era IA?'],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='lista', titulo='ELIGE UNA VOZ', filas=[
        dict(txt='🎙️ Voz cálida', a=[2, 'abres']), dict(txt='🎙️ Voz grave', a=[2, 'eliges']), dict(txt='🎙️ Voz tranquila ✅', ok=True, a=[2, 'quieras'])]),
    dict(a=[3], b=[4], paso=P2, tipo='ajustes', ruta='Tu guion › Tono', filas=[
        dict(txt='📝 Guion pegado', a=[3, 'pegas']), dict(txt='Tono: tranquilo', a=[3, 'eliges'], check=[3, 'tranquilo'])]),
    dict(a=[4], b=[5], paso=P3, tipo='lista', titulo='VARIAS TOMAS', filas=[
        dict(txt='🔊 Toma 1   ▶', a=[4, 'varias']), dict(txt='🔊 Toma 2   ▶', a=[4, 'tomas']), dict(txt='🔊 Toma 3   ✅ la mejor', ok=True, a=[4, 'mejor'])]),
    dict(a=[6], b=FIN, tipo='titulo', emo='🎙️', txt='ESTA VOZ ES DE IA', sub='con permiso de su dueño'),
  ]),
40: dict(rojas=['tonterías'], amarillas=['chat', 'edita', 'trozo', 'dura'],
  pregunta=['¿Te has quedado', 'sin mensajes?'],
  tarjetas=[dict(a=[1, '#1'], txt='⏳ 3 HÁBITOS', size=64, y=900, bg='#ffd400', color='#111')],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='lista', titulo='UN TEMA = UN CHAT', filas=[
        dict(txt='💬 Chat: viaje', a=[2, 'tema']), dict(txt='💬 Chat: trabajo', a=[2, 'chat']), dict(txt='💬 Chat eterno de todo', mal=True, a=[2, 'eternos'], tachar=[2, 'cada'])]),
    dict(a=[3], b=[4], paso=P2, tipo='lista', titulo='SI SE EQUIVOCA…', filas=[
        dict(txt='«así no»  «así no»  «así no»', mal=True, a=[3, 'escribas'], tachar=[3, 'veces']), dict(txt='✏️ Editar mi mensaje', ok=True, a=[3, 'edita'])]),
    dict(a=[4], b=[5], paso=P3, tipo='lista', titulo='PEGA SOLO LO QUE IMPORTA', filas=[
        dict(txt='📄 documento de 80 páginas', mal=True, a=[4, 'documento'], tachar=[4, 'entero']), dict(txt='📋 solo el párrafo que importa', ok=True, a=[4, 'trozo'])]),
    dict(a=[6], b=FIN, tipo='titulo', emo='🔋', txt='TE DURA MÁS', sub='3 hábitos'),
  ]),
41: dict(rojas=['clics'], amarillas=['extensión', 'tabla', 'permiso', 'decides'],
  pregunta=['¿Dejarías que una IA', 'hiciera clics por ti?'],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='titulo', emo='🧩', txt='EXTENSIÓN DEL NAVEGADOR', size=60, sub='la instalas una vez'),
    dict(a=[3], b=[4], paso=P2, tipo='prompt', txt='Compara estos tres hoteles y hazme una tabla', desde=[3, '«compara'], hasta=[3, 'tabla»'],
         respA=[3, 'abre'], resp=['Hotel A · ⭐ 8,7 · centro', 'Hotel B · ⭐ 9,1 · playa', dict(txt='Hotel C · ⭐ 8,9 · desayuno ✅', ok=True)]),
    dict(a=[4], b=[5], paso=P3, tipo='permiso', txt='¿Confirmo el pago?', sub='tú decides'),
    dict(a=[6], b=FIN, tipo='titulo', emo='🖱️', txt='MIRAS Y DECIDES'),
  ]),
42: dict(rojas=['cincuenta'], amarillas=['conectores', 'respuesta', 'resume', 'tú'],
  pregunta=['¿Tienes más de 100', 'correos sin leer?'],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='ajustes', ruta='Ajustes › Conectores', filas=[
        dict(txt='＋ Tu correo', a=[2, 'conectores'], check=[2, 'correo'])]),
    dict(a=[3], b=[4], paso=P2, tipo='prompt', txt='¿Qué correos de esta semana necesitan respuesta?', desde=[3, '«¿qué'], hasta=[3, 'respuesta?»'],
         respA=[3, 'respuesta?»', .2], resp=['1. Factura del seguro', '2. Cita del dentista', '3. Tu jefe: el informe']),
    dict(a=[4], b=[5], paso=P3, tipo='prompt', txt='Resúmeme cada uno en una línea.', desde=[4, '«resúmeme'], hasta=[4, 'línea»'],
         respA=[4, 'línea»', .2], resp=['Seguro: falta pagar la factura', 'Dentista: confirmar el martes', dict(txt='Jefe: quiere el informe el viernes', ok=True)]),
    dict(a=[6], b=FIN, tipo='titulo', emo='📨', txt='CONTESTAR: TÚ', sub='él te los resume'),
  ]),
43: dict(rojas=['ias'], amarillas=['muse', 'guion', 'voz', 'sí'],
  pregunta=['¿Te gustaría un', 'equipo de IAs así?'],
  pantallas=[
    dict(a=[2], b=[3], paso=P1, tipo='lista', app='MUSE · DIRECTORA', titulo='HOY TOCA…', filas=[
        dict(txt='📊 Qué ha funcionado', a=[2, 'funcionado']), dict(txt='🎯 El vídeo de hoy', ok=True, a=[2, 'decide'])]),
    dict(a=[3], b=[4], paso=P2, tipo='lista', app='LA OFICINA', titulo='EL ENCARGO', filas=[
        dict(txt='📝 Guion', a=[3, 'guion']), dict(txt='🎙️ Voz', a=[3, 'voz']), dict(txt='🎬 Vídeo con código', ok=True, a=[3, 'graba'])]),
    dict(a=[4], b=[5], paso=P3, tipo='titulo', emo='🔒', txt='NADA SE PUBLICA', sub='sin el sí del jefe'),
    dict(a=[6], b=FIN, tipo='titulo', emo='👑', txt='EL JEFE DECIDE'),
  ]),
}

def PLANOS(ep):
    # Primer plano distinto en cada capítulo (gancho). En los pasos, la cámara mira por encima de la cabeza
    # para que Nyx quede en la mitad de abajo y la pantalla arriba (formato «pantalla + presentador»).
    v = ep % 8
    ini = [
        dict(tipo='nyx', a0=-0.5, a1=-0.3, d0=1.4, d1=1.15, h0=1.74, h1=1.72, ty=1.7, fov=38),
        dict(tipo='nyx', a0=0.6, a1=0.4, d0=2.6, d1=2.0, h0=2.3, h1=2.0, ty=1.6, fov=42),
        dict(tipo='nyx', a0=0.0, a1=0.0, d0=3.6, d1=1.6, h0=1.75, h1=1.75, ty=1.68, fov=40),
        dict(tipo='nyx', a0=-0.9, a1=-0.6, d0=2.2, d1=1.8, h0=1.5, h1=1.62, ty=1.7, fov=40),
        dict(tipo='nyx', a0=0.35, a1=0.15, d0=1.2, d1=1.0, h0=1.76, h1=1.74, ty=1.72, fov=36),
        dict(tipo='nyx', a0=-0.25, a1=0.25, d0=2.4, d1=2.4, h0=1.9, h1=1.8, ty=1.66, fov=42),
        dict(tipo='nyx', a0=0.8, a1=0.5, d0=1.8, d1=1.5, h0=1.7, h1=1.72, ty=1.7, fov=38),
        dict(tipo='nyx', a0=0.1, a1=-0.1, d0=4.2, d1=2.2, h0=2.5, h1=1.9, ty=1.6, fov=44),
    ][v]
    pasos = lambda a0, a1, d0, d1: dict(tipo='nyx', a0=a0, a1=a1, d0=d0, d1=d1, h0=1.8, h1=1.78, ty=1.98, fov=42)
    return [
        dict(a=0, cam=ini),
        dict(a=[1, '#1'], cam=dict(tipo='nyx', a0=-ini['a0'] * .6, a1=-ini['a1'] * .6, d0=2.0, d1=1.7, h0=1.78, h1=1.75, ty=1.7, fov=40)),
        dict(a=[2], cam=pasos(-0.35, -0.2, 2.5, 2.2)),
        dict(a=[2, '#1'], cam=pasos(0.3, 0.42, 2.3, 2.1)),
        dict(a=[3], cam=pasos(0.05, -0.1, 2.0, 1.85)),
        dict(a=[3, '#1'], cam=pasos(-0.5, -0.38, 2.6, 2.3)),
        dict(a=[4], cam=pasos(0.45, 0.3, 2.2, 1.95)),
        dict(a=[4, '#1'], cam=pasos(-0.15, 0.0, 2.4, 2.1)),
        dict(a=[5], cam=dict(tipo='jager', a0=0.3, a1=0.18, d0=2.7, d1=2.3, h0=1.5, h1=1.45)),
        dict(a=[6], cam=pasos(-0.2, -0.05, 2.1, 1.9)),
    ]
