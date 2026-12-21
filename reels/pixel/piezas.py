# Guiones visuales de las 3 piezas de prueba. 'at' = índice de palabra (0-based) dentro de la línea.
PIEZAS = {
'p22': dict(
  titulo='No pulses ese enlace', tema=(255,70,90),
  gancho=('NO PULSES','ESE ENLACE','haz esto antes · 10 s'),
  escenas=[
    dict(tipo='sms', sms='Tu paquete está retenido. Paga 1,99 € aquí:', link='paquetes-envio24.top/pago', stop=4),
    dict(tipo='sms', sms='Tu paquete está retenido. Paga 1,99 € aquí:', link='paquetes-envio24.top/pago', resalta_link=True),
    dict(tipo='captura'),
    dict(tipo='prompt', texto='¿Esto es una estafa? Dime qué señales ves.'),
    dict(tipo='pensando'),
    dict(tipo='lista', titulo='SEÑALES DE ESTAFA', items=['El enlace NO es de la empresa','Te mete PRISA','Poco dinero > tu TARJETA'], n=1, color=(255,80,90)),
    dict(tipo='lista', titulo='SEÑALES DE ESTAFA', items=['El enlace NO es de la empresa','Te mete PRISA','Poco dinero > tu TARJETA'], n=2, color=(255,80,90)),
    dict(tipo='lista', titulo='SEÑALES DE ESTAFA', items=['El enlace NO es de la empresa','Te mete PRISA','Poco dinero > tu TARJETA'], n=3, color=(255,80,90)),
    dict(tipo='banner', l1='NO ES INFALIBLE', l2='pero te frena antes de pulsar', icono='escudo'),
    dict(tipo='banner', l1='MÁNDASELO', l2='a tu madre', icono='enviar', grande=True),
  ]),
'p02': dict(
  titulo='Te hace apps', tema=(90,200,255),
  gancho=('NO SOLO CHATEA','TE HACE APPS','en 1 minuto'),
  escenas=[
    dict(tipo='iconos', at=8),
    dict(tipo='prompt', texto='', vacio=True),
    dict(tipo='prompt', texto='Hazme una calculadora para dividir los gastos del piso entre 3.'),
    dict(tipo='pensando'),
    dict(tipo='app', fase='construir'),
    dict(tipo='app', fase='rellenar', ats=[1,3,6,9]),
    dict(tipo='app', fase='deudas', ats=[4,9]),
    dict(tipo='banner', l1='ARTIFACTS', l2='listas · juegos · calculadoras', icono='cubo'),
    dict(tipo='banner', l1='GUÁRDALO', l2='para la próxima discusión por la luz', icono='guardar', grande=True),
  ]),
'p11': dict(
  titulo='Que te pregunte primero', tema=(255,211,77),
  gancho=('NO LE PIDAS','LAS COSAS ASÍ','una frase lo arregla'),
  escenas=[
    dict(tipo='prompt', texto='Hazme un plan para ponerme en forma.', tachado=True, ya=True),
    dict(tipo='prompt', texto='Hazme un plan para ponerme en forma.'),
    dict(tipo='resp', lineas=['1. Come sano','2. Duerme bien','3. Haz ejercicio'], ats=[7,9,11], sello=('GENÉRICO',(255,80,90))),
    dict(tipo='banner', l1='AÑADE ESTO', l2='al final de tu petición ↓', icono='flecha'),
    dict(tipo='prompt', texto='Antes de responder, hazme 3 preguntas.', resalta=True),
    dict(tipo='resp', titulo='TE PREGUNTA:', lineas=['¿Cuántos días puedes?','¿Casa o gimnasio?','¿Alguna lesión?'], ats=[3,7,13], contador=True),
    dict(tipo='resp', titulo='TU PLAN:', lineas=['L · X · V — 30 min','En casa, sin material','Sin saltos (rodilla)'], ats=[2,4,6], sello=('A TU MEDIDA',(80,220,120))),
    dict(tipo='lista', titulo='FUNCIONA CON TODO', items=['Un viaje','Un regalo','Un currículum'], ats=[4,6,8], color=(90,200,255)),
    dict(tipo='tarjeta', texto='«Antes de responder, hazme 3 preguntas.»', l1='GUÁRDALA'),
  ]),
}
