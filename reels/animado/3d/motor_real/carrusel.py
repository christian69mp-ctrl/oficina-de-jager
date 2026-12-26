# carrusel 5 láminas 1080x1350 estilo IA1: python3 carrusel.py
from PIL import Image, ImageDraw, ImageFont
import textwrap, os
F='/mnt/skills/examples/canvas-design/canvas-fonts/BricolageGrotesque-Bold.ttf'
def f(s): return ImageFont.truetype(F,s)
BG=(17,21,32); W=(255,255,255); Y=(255,204,51); R=(225,45,60); G=(110,231,140); GR=(150,158,175)
def nueva(): im=Image.new('RGB',(1080,1350),BG); return im,ImageDraw.Draw(im)
def centro(d,y,t,s,c):
    fo=f(s); w=d.textlength(t,font=fo)
    while w>980: s-=4; fo=f(s); w=d.textlength(t,font=fo)
    d.text(((1080-w)/2,y),t,font=fo,fill=c); return y+s*1.25
def caja(d,y,t,fondo,s=44):
    fo=f(s); lines=[]
    for p in t.split('\n'): lines+=textwrap.wrap(p,34) or ['']
    h=len(lines)*s*1.3+70; d.rounded_rectangle((70,y,1010,y+h),26,fill=fondo)
    for i,l in enumerate(lines): d.text((110,y+35+i*s*1.3),l,font=fo,fill=W)
    return y+h
def hacer(carpeta,g1,g2,antes,nota_antes,truco,pasos,despues,pie_d):
    os.makedirs(carpeta,exist_ok=True)
    im,d=nueva(); centro(d,130,'NO LE HABLES ASÍ A LA IA',40,Y); y=520; y=centro(d,y,g1,78,W); centro(d,y+10,g2,78,Y); centro(d,1160,'DESLIZA →',40,GR); im.save(f'{carpeta}/1.png')
    im,d=nueva(); centro(d,130,'ANTES',96,R); caja(d,320,antes,(40,52,78)); y=860
    for l in nota_antes: y=centro(d,y,l,46,GR)
    im.save(f'{carpeta}/2.png')
    im,d=nueva(); centro(d,140,'EL TRUCO',56,GR); centro(d,250,truco,72,Y); y=480
    for i,p in enumerate(pasos):
        d.ellipse((150,y,250,y+100),fill=Y); n=f(60); d.text((200-d.textlength(str(i+1),font=n)/2,y+12),str(i+1),font=n,fill=BG)
        fo=f(52); ls=textwrap.wrap(p,24)
        for j,l in enumerate(ls): d.text((290,y+20+j*64-(len(ls)-1)*32),l,font=fo,fill=W)
        y+=240
    im.save(f'{carpeta}/3.png')
    im,d=nueva(); centro(d,130,'DESPUÉS',96,G); y=caja(d,320,despues,(36,90,58)); centro(d,max(y+90,1050),pie_d,46,Y); im.save(f'{carpeta}/4.png')
    im,d=nueva(); centro(d,470,'GUÁRDALO',110,Y); centro(d,610,'para la próxima vez',52,W); centro(d,820,'PÁSASELO',96,W); centro(d,950,'a quien sigue usando la IA así',46,GR); im.save(f'{carpeta}/5.png')
E='entrega/'
hacer(E+'IA4_dale_un_ejemplo/carrusel','TUS TEXTOS CON IA','SUENAN A ROBOT',
 'Escríbeme un post para Instagram.',['Respuesta de anuncio,','con emojis y hashtags vacíos'],
 'DALE UN EJEMPLO',['Pega un texto tuyo que te guste','Pídele el mismo tono','Y la misma longitud'],
 'Escríbelo con este tono: «Llevo tres semanas sin tocar el móvil antes de dormir. Spoiler: duermo como un bebé.»','Cópialo y pega tu ejemplo')
hacer(E+'IA5_dale_un_papel/carrusel','SI NO ENTIENDES','LO QUE TE EXPLICA',
 'Explícame qué es la inflación.',['Definición de libro,','que no se entiende'],
 'DALE UN PAPEL',['Eres un profesor paciente','Como si tuviera 12 años','Con un ejemplo real'],
 'Eres un profesor paciente. Explícamelo como si tuviera 12 años, con un ejemplo de la vida real: [tema].','Cópialo y cambia el tema')
hacer(E+'IA6_pidele_que_sea_duro/carrusel','TU IA TE DA','LA RAZÓN EN TODO',
 '¿Está bien mi currículum?',['Te dice que todo está genial.','No te sirve de nada'],
 'PÍDELE QUE SEA DURO',['Dile: sé duro','Pide 3 fallos concretos','Y cómo arreglar cada uno'],
 'Sé duro: dime 3 cosas por las que no me llamarían, y cómo arreglarlas.','Sirve para currículum, web, proyecto…')
print('ok')
