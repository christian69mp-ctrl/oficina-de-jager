import sys; sys.argv=sys.argv
from motor import *
for clave in (sys.argv[1:] or ('p22','p02','p11')):
    P=PIEZAS[clave]; g=P['gancho']
    im=Fondo(P['tema']).get(0).copy(); d=ImageDraw.Draw(im)
    for txt,c,y in [(g[0],BLANCO,560),(g[1],ROJO,690)]:
        fs=100; f=F(PS,fs)
        while f.getlength(txt)>1000: fs-=4; f=F(PS,fs)
        texto_c(d,(540,y),txt,f,c,10)
    f=F(PS,44); w=f.getlength(g[2])+60
    caja(d,(540-w/2,790,540+w/2,880),AMAR,(0,0,0),5); texto_c(d,(540,835),g[2],f,(12,12,20))
    av=avatar('saluda',16); im.paste(av,(540-av.width//2,1000),av)
    im.save(f'out/portada_pixel_{clave}.jpg',quality=93)
print('ok')
